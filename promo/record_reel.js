// 인스타그램 릴스(1080x1920) 홍보 영상용 클립 녹화
// 사용법: node record_reel.js <index.html 경로> <출력 폴더>
// 720x1280으로 녹화 → make_reel.sh에서 1080x1920으로 확대(게임 요소가 1.5배 크게 보이도록)
// 녹화 중에는 die를 무력화(연출용). 게임 코드는 건드리지 않는다.
const { chromium } = require('playwright');
const fs = require('fs');
const [FILE, OUT] = process.argv.slice(2);
const VIEW = { width: 720, height: 1280 };

const CLIPS = [
  { name: 'look', skin: 'nova', dur: 3,
    setup: () => { S.score = 420; S.combo = 3; S.comboTimer = 4; } },
  { name: 'rush', skin: 'ember', dur: 3,
    setup: () => { S.score = 760; S.combo = 4; S.comboTimer = 4; },
    at: [[0.5, () => { S.score = 1000; }]] },
  { name: 'bh', skin: 'violet', dur: 3,
    setup: () => { S.rushDone = true; S.score = 2800; S.combo = 6; S.comboTimer = 4; },
    at: [[0.4, () => { S.score = 3000; }]] },
  { name: 'fever', skin: 'aurora', dur: 3,
    setup: () => { S.rushDone = true; S.eventIdx = 1; S.nextEvent = 8000; S.score = 7700; S.combo = 7; S.comboTimer = 4; },
    at: [[0.3, () => { S.score = 8000; }]] },
  { name: 'dual', skin: 'prism', dur: 4,
    setup: () => { S.rushDone = true; S.eventIdx = 3; S.nextEvent = 23000; S.score = 19200; S.combo = 9; S.comboTimer = 4; },
    at: [[0.3, () => { cometT = 0.2; }], [1.6, () => { switchOrbit(); }], [2.4, () => { cometT = 0.1; }]] },
  // 스킨 화면: 8종을 빠르게 넘기며 장착
  { name: 'skins', skin: 'nova', dur: 2.6, menu: true,
    setup: () => { D.days = 7; saveDaily(); renderSkins(); $('skins').classList.add('show'); },
    at: ['ember', 'aurora', 'violet', 'solar', 'prism', 'lunar', 'nebula'].map((id, i) => [0.3 + i * 0.32, new Function(`setSkin('${id}')`)]) },
  // 데일리 미션: 플레이 중 미션 완료 알림 → 미션 화면
  { name: 'missions', skin: 'solar', dur: 2.8,
    setup: () => {
      ensureDaily();
      D.m = [{ k: 'plays', t: 'sum', n: 3, p: 3, done: true }, { k: 'combo', t: 'max', n: 8, p: 7, done: false }, { k: 'bh', t: 'sum', n: 1, p: 0, done: false }];
      D.all = false; saveDaily(); S.score = 1500; S.rushDone = true; S.combo = 7; S.comboTimer = 4;
    },
    at: [[0.25, () => { collectSpark(CX, CY - R); }], [1.3, () => { renderDaily(); $('daily').classList.add('show'); }]] },
];

(async () => {
  const b = await chromium.launch();
  const meta = [];
  for (const clip of CLIPS){
    const ctx = await b.newContext({ viewport: VIEW, recordVideo: { dir: OUT, size: VIEW } });
    await ctx.addInitScript((skin) => {
      for (const k of ['revolv_tut1', 'revolv_tip_shield', 'revolv_tip_magnet']) localStorage.setItem(k, '1');
      localStorage.setItem('revolv_lang', 'en');
      localStorage.setItem('revolv_best', '40000');
      localStorage.setItem('revolv_skin', skin);
      localStorage.setItem('revolv_nick', 'Player');
    }, clip.skin);
    const page = await ctx.newPage();
    const t0 = Date.now();
    await page.goto('file://' + FILE);
    await page.waitForTimeout(1500);
    await page.evaluate((menu) => {
      Object.assign(seen, { bh: true, comet: true, dual: true });
      window.die = () => {};
      if (!menu){ startGame(); $('tap-hint').style.display = 'none'; }
    }, !!clip.menu);
    await page.evaluate(clip.setup);
    if (!clip.menu) await page.evaluate(() => {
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
    await page.waitForTimeout(600);
    const start = (Date.now() - t0) / 1000;
    let last = 0;
    for (const [t, fn] of (clip.at || [])){ await page.waitForTimeout((t - last) * 1000); await page.evaluate(fn); last = t; }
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
