// 홍보 영상용 프레임 단위 녹화기 (T-57)
// 게임 시간을 가상화해 한 프레임씩 진행하며 캡처한다. 녹화 기기가 느려도(예: CPU WebGL) 영상은 항상 매끄럽다.
// - performance.now / requestAnimationFrame / setTimeout / setInterval을 가상 시계로 교체
// - CSS 애니메이션·트랜지션도 가상 시계에 맞춰 진행
// - 클립: { name, skin, dur, setup, at: [[초, 함수]], menu } — 녹화 중 사망은 무력화(연출용)
// 결과: <out>/clip-<name>.mp4 + clips.json (start=0)
const { chromium } = require('playwright');
const fs = require('fs');
const { execFileSync } = require('child_process');

function virtualClock(){
  let vt = 0, tid = 1e6;
  const rafs = new Map(), timers = [], anims = new Map();
  performance.now = () => vt;
  window.requestAnimationFrame = cb => { rafs.set(++tid, cb); return tid; };
  window.cancelAnimationFrame = i => { rafs.delete(i); };
  window.setTimeout = (fn, ms, ...a) => { timers.push({ id: ++tid, t: vt + (ms || 0), fn, a }); return tid; };
  window.setInterval = (fn, ms, ...a) => { timers.push({ id: ++tid, t: vt + Math.max(ms || 0, 1), fn, a, every: Math.max(ms || 0, 1) }); return tid; };
  window.clearTimeout = window.clearInterval = i => { const k = timers.findIndex(x => x.id === i); if (k >= 0) timers.splice(k, 1); };
  window.__vstep = ms => {
    const end = vt + ms;
    for (;;){
      timers.sort((a, b) => a.t - b.t);
      const x = timers[0];
      if (!x || x.t > end) break;
      vt = x.t;
      if (x.every) x.t += x.every; else timers.shift();
      try { if (typeof x.fn === 'function') x.fn(...x.a); } catch(e){ console.error(e); }
    }
    vt = end;
    const list = [...rafs.values()]; rafs.clear();
    for (const cb of list){ try { cb(vt); } catch(e){ console.error(e); } }
    for (const a of document.getAnimations()){
      if (!anims.has(a)){ anims.set(a, vt); a.pause(); }
      a.currentTime = vt - anims.get(a);
    }
  };
}

// 자동 조종 (12/18 T-61: '간발의 회피' 연출)
// - 스파이크는 충돌 직전 마지막 프레임에 반전(듀얼 오빗이면 반대 궤도가 비어 있을 때 궤도 전환)으로 피한다
// - 스파이크에 다가가는 순간부터 짧은 슬로모션(__slowK) → 회피 직후 정상 속도로 복귀
// - 그 외에는 스파크를 쫓아 반전·궤도 전환을 자주 해서 플레이가 살아 보이게
function autopilotInit(){
  let cd = 0, slowCd = 0;
  window.__slowLeft = 0; window.__slowMax = 0; window.__dodges = 0; // 슬로모션 횟수는 녹화 직전에 클립별로 지정
  // 프레임마다 게임 시간 배율: 슬로모션 구간은 0.35배, 끝 5프레임은 서서히 복귀
  window.__slowK = () => {
    if (window.__slowLeft <= 0) return 1;
    const f = window.__slowLeft--;
    return f > 5 ? 0.35 : 1 - f * 0.13;
  };
  window.__auto = dt => {
    if (S.mode !== 'playing' || dt <= 0) return;
    cd -= dt; slowCd -= dt;
    const TAUv = Math.PI * 2;
    const ahead = it => { let d = ((it.angle - P.angle) * P.dir) % TAUv; return d < 0 ? d + TAUv : d; };
    const ringOf = it => it.ring || 0;
    const pr = R * (P.ring ? RING_OUT : 1);
    const v = Math.max(1, P.speed * pr);                 // px/s
    const hitPx = P.r + 10;                               // 게임의 스파이크 충돌 거리
    const danger = (ring, maxGap) => {                    // 해당 궤도에서 진행 방향으로 가장 가까운 '위험한' 스파이크
      let best = null, bestGap = maxGap;
      for (const it of items){
        if (it.kind !== 'spike' || ringOf(it) !== ring || it.life - it.t < 0.5) continue;
        const gap = ahead(it) * R * (ring ? RING_OUT : 1) - hitPx;
        if (it.t + Math.max(0, gap) / v < it.warn) continue;      // 도착 전 무장 안 됨 → 무해
        if (gap < bestGap){ best = it; bestGap = gap; }
      }
      return best ? bestGap : null;
    };
    const near = danger(P.ring || 0, 1e9);
    // 접근 슬로모션: 충돌 0.13초 전부터 약 0.3초(게임 시간) → 회피 순간이 슬로모션 한가운데
    if (near !== null && near < v * 0.13 && slowCd <= 0 && window.__slowMax > 0){
      window.__slowLeft = 22; window.__slowMax--; slowCd = 1.2;
    }
    // 마지막 순간 회피: 다음 프레임 이동량 안쪽으로 들어오면
    if (near !== null && near < v * dt * 1.3 + 1.5){
      const other = P.ring ? 0 : 1;
      const otherClear = S.dual && S.orbitCd <= 0 && !items.some(it => it.kind === 'spike' && ringOf(it) === other &&
        Math.abs(((it.angle - P.angle + Math.PI * 3) % TAUv) - Math.PI) < 0.45);
      if (otherClear) switchOrbit(); else reverse();
      window.__dodges++; cd = 0.3;
      return;
    }
    if (cd > 0) return;
    // 듀얼: 바로 앞 반대 궤도에 스파크가 있으면 궤도를 갈아타 수집
    if (S.dual && S.orbitCd <= 0){
      const other = P.ring ? 0 : 1;
      const grab = items.some(it => it.kind === 'spark' && ringOf(it) === other && ahead(it) < 0.4);
      if (grab && danger(other, 60) === null){ switchOrbit(); cd = 0.5; return; }
    }
    // 뒤쪽 스파크가 확실히 더 가깝고, 그 사이에 스파이크가 없으면 반전
    let fwd = 9, back = 9, spikeBack = 9;
    for (const it of items){
      if (ringOf(it) !== (P.ring || 0)) continue;
      const d = ahead(it);
      if (it.kind === 'spark'){ fwd = Math.min(fwd, d); back = Math.min(back, TAUv - d); }
      else if (it.kind === 'spike') spikeBack = Math.min(spikeBack, TAUv - d);
    }
    if (back < fwd * 0.6 && back < spikeBack){ reverse(); cd = 0.45; }
  };
}

// 연출용 스파이크: 진행 방향 기준 off(rad) 위치에 경고 원이 잠깐 보인 뒤 무장되도록 배치
function spikeAt(off, ring = P.ring || 0, telegraph = 0.35){
  items.push({ kind: 'spike', angle: P.angle + P.dir * off, ring, t: 0.9 - telegraph, warn: 0.9, life: 0.9 + 4.6 });
}

module.exports = async function record({ file, out, view, dsf = 1.5, fps = 25, clips, query = '?fx=high', lang = 'en' }){
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const meta = [], dtMs = 1000 / fps;
  for (const clip of clips){
    const ctx = await b.newContext({ viewport: view, deviceScaleFactor: dsf });
    await ctx.addInitScript(virtualClock);
    await ctx.addInitScript(({ skin, lang }) => {
      for (const k of ['revolv_tut1', 'revolv_tip_shield', 'revolv_tip_magnet']) localStorage.setItem(k, '1');
      localStorage.setItem('revolv_lang', lang);
      localStorage.setItem('revolv_best', '40000');   // 모든 점수 스킨 해금
      localStorage.setItem('revolv_skin', skin);
      localStorage.setItem('revolv_nick', 'Player');  // 게임오버 랭킹 버튼 등 숨김
    }, { skin: clip.skin, lang });
    const page = await ctx.newPage();
    page.on('pageerror', e => console.log('  pageerror', clip.name, e.message));
    await page.goto('file://' + file + query);
    await page.waitForTimeout(1500); // 폰트 로딩 (실시간)
    await page.evaluate(autopilotInit);
    await page.evaluate(`window.spikeAt = ${spikeAt.toString()}`);
    await page.evaluate(menu => {
      Object.assign(seen, { bh: true, comet: true, dual: true });
      window.die = () => {};
      window.dailyEvent = () => {}; // 데일리 미션 완료 팝업이 연출을 가리지 않게
      if (!menu){ startGame(); $('tap-hint').style.display = 'none'; }
    }, !!clip.menu);
    // 프레임마다 __slowK() 배율만큼 게임 시간을 진행 (슬로모션 구간은 0.3배)
    const step = n => page.evaluate(([n, dtMs]) => { for (let i = 0; i < n; i++){ const k = __slowK(); __auto(dtMs * k / 1000); __vstep(dtMs * k); } }, [n, dtMs]);
    await step(Math.round(0.5 * fps));      // 시작 연출 안정화
    await page.evaluate(clip.setup);
    await page.evaluate(() => { if (S.mode === 'playing'){ $('score').textContent = S.score; updateCombo(); } }); // HUD를 세팅 점수에 맞춤
    await step(Math.round(0.4 * fps));
    const dir = `${out}/frames-${clip.name}`;
    fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir);
    await page.evaluate(n => { window.__slowMax = n; window.__dodges = 0; }, clip.slowmo ?? 2);
    const at = (clip.at || []).slice();
    const n = Math.round(clip.dur * fps);
    for (let f = 0; f < n; f++){
      const t = f / fps;
      while (at.length && at[0][0] <= t){ await page.evaluate(at.shift()[1]); await page.evaluate(() => { if (S.mode === 'playing') $('score').textContent = S.score; }); }
      await step(1);
      await page.screenshot({ path: `${dir}/${String(f).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 93 });
    }
    const dodges = await page.evaluate(() => __dodges);
    await ctx.close();
    const path = `${out}/clip-${clip.name}.mp4`;
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', `${dir}/%05d.jpg`,
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '15', '-pix_fmt', 'yuv420p', path]);
    fs.rmSync(dir, { recursive: true, force: true });
    meta.push({ name: clip.name, path, start: 0, dur: clip.dur });
    console.log(clip.name, 'ok', n, 'frames, dodges', dodges);
  }
  fs.writeFileSync(`${out}/clips.json`, JSON.stringify(meta, null, 1));
  await b.close();
};
