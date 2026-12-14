// CrazyGames 프리뷰 영상용 게임플레이 클립 녹화 (T-49)
// 사용법: node record_preview.js <index.html 경로> <출력 폴더> <landscape|portrait>
// 클립마다 새 페이지에서 상태를 세팅하고 실제 게임 루프를 녹화한다.
// - 자동 조종: 진행 방향의 스파이크는 반전으로 피하고, 뒤쪽 스파크가 더 가까우면 반전해 수집
// - 녹화 중 사망 방지(die 무력화) — 영상 연출용, 게임 코드는 건드리지 않음
// 결과: clip-*.webm + clips.json(각 클립의 잘라낼 시작 시각). ffmpeg 조립은 make_preview.sh 참조
const { chromium } = require('playwright');
const fs = require('fs');
const [FILE, OUT, MODE] = process.argv.slice(2);
const SIZE = MODE === 'portrait' ? { width: 1080, height: 1620 } : { width: 1920, height: 1080 };
// 화면을 1/1.5 크기로 녹화한 뒤 조립 단계에서 최종 크기로 확대 → 게임 요소·글자가 1.5배 크게 보임
// (Playwright 녹화는 deviceScaleFactor를 반영하지 않아 이 방식을 사용)
const VIEW = { width: Math.round(SIZE.width / 1.5), height: Math.round(SIZE.height / 1.5) };

const CLIPS = [
  // 이름, 스킨, 길이(초), 시작 세팅, 연출 타이밍(초)에 실행할 코드
  { name: 'rush', skin: 'nova', dur: 4, setup: () => { S.score = 640; S.combo = 3; S.comboTimer = 4; },
    at: [[1.2, () => { S.score = 1000; }]] },
  { name: 'bh', skin: 'violet', dur: 4, setup: () => { S.rushDone = true; S.score = 2700; S.combo = 5; S.comboTimer = 4; },
    at: [[0.8, () => { S.score = 3000; }]] },
  { name: 'fever', skin: 'aurora', dur: 4, setup: () => { S.rushDone = true; S.eventIdx = 1; S.nextEvent = 8000; S.score = 7600; S.combo = 6; S.comboTimer = 4; },
    at: [[0.6, () => { S.score = 8000; }]] },
  { name: 'dual', skin: 'prism', dur: 5.5, setup: () => { S.rushDone = true; S.eventIdx = 3; S.nextEvent = 23000; S.score = 19200; S.combo = 8; S.comboTimer = 4; },
    at: [[0.4, () => { cometT = 0.3; }], [2.2, () => { switchOrbit(); }], [3.4, () => { cometT = 0.1; }]] },
];

(async () => {
  const b = await chromium.launch();
  const meta = [];
  for (const clip of CLIPS){
    const ctx = await b.newContext({ viewport: VIEW, recordVideo: { dir: OUT, size: VIEW } });
    await ctx.addInitScript((skin) => {
      for (const k of ['revolv_tut1', 'revolv_tip_shield', 'revolv_tip_magnet']) localStorage.setItem(k, '1');
      localStorage.setItem('revolv_lang', 'en');
      localStorage.setItem('revolv_best', '40000');   // 모든 점수 스킨 해금
      localStorage.setItem('revolv_skin', skin);
      localStorage.setItem('revolv_nick', 'Player');  // 게임오버 랭킹 버튼 등 숨김
    }, clip.skin);
    const page = await ctx.newPage();
    const t0 = Date.now();
    await page.goto('file://' + FILE);
    await page.waitForTimeout(1500);
    await page.evaluate(() => {
      Object.assign(seen, { bh: true, comet: true, dual: true });
      window.die = () => {};          // 연출용: 사망 무시
      startGame();
      $('tap-hint').style.display = 'none';
    });
    await page.evaluate(clip.setup);
    // 자동 조종
    await page.evaluate(() => {
      let cd = 0;
      setInterval(() => {
        if (S.mode !== 'playing') return;
        cd -= 0.03;
        const ahead = it => { let d = ((it.angle - P.angle) * P.dir) % (Math.PI * 2); return d < 0 ? d + Math.PI * 2 : d; };
        const same = it => (it.ring || 0) === (P.ring || 0);
        for (const it of items){ if (it.kind === 'spike' && same(it) && ahead(it) < 0.5){ reverse(); cd = 0.35; return; } }
        if (cd > 0) return;
        let fwd = 9, back = 9;
        for (const it of items){ if (it.kind !== 'spark' || !same(it)) continue; const d = ahead(it); fwd = Math.min(fwd, d); back = Math.min(back, Math.PI * 2 - d); }
        if (back < fwd * 0.6){ reverse(); cd = 0.5; }
      }, 30);
    });
    await page.waitForTimeout(700); // 상태 안정화 후 녹화 구간 시작
    const start = (Date.now() - t0) / 1000;
    let last = 0;
    for (const [t, fn] of clip.at){ await page.waitForTimeout((t - last) * 1000); await page.evaluate(fn); last = t; }
    await page.waitForTimeout((clip.dur - last) * 1000 + 300);
    const video = page.video();
    await ctx.close();
    const path = `${OUT}/clip-${clip.name}.webm`;
    await video.saveAs(path); await video.delete();
    meta.push({ name: clip.name, path, start, dur: clip.dur });
    console.log(clip.name, 'start', start.toFixed(2));
  }
  fs.writeFileSync(`${OUT}/clips.json`, JSON.stringify(meta, null, 1));
  await b.close();
})();
