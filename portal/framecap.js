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

// 자동 조종: 진행 방향 스파이크는 반전으로 피하고, 뒤쪽 스파크가 더 가까우면 반전해 수집
function autopilotInit(){
  let cd = 0;
  window.__auto = dt => {
    if (S.mode !== 'playing') return;
    cd -= dt;
    const ahead = it => { let d = ((it.angle - P.angle) * P.dir) % (Math.PI * 2); return d < 0 ? d + Math.PI * 2 : d; };
    const same = it => (it.ring || 0) === (P.ring || 0);
    for (const it of items){ if (it.kind === 'spike' && same(it) && ahead(it) < 0.5){ if (cd <= 0.15){ reverse(); cd = 0.35; } return; } }
    if (cd > 0) return;
    let fwd = 9, back = 9;
    for (const it of items){ if (it.kind !== 'spark' || !same(it)) continue; const d = ahead(it); fwd = Math.min(fwd, d); back = Math.min(back, Math.PI * 2 - d); }
    if (back < fwd * 0.6){ reverse(); cd = 0.5; }
  };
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
    await page.evaluate(menu => {
      Object.assign(seen, { bh: true, comet: true, dual: true });
      window.die = () => {};
      if (!menu){ startGame(); $('tap-hint').style.display = 'none'; }
    }, !!clip.menu);
    const step = n => page.evaluate(([n, dtMs]) => { for (let i = 0; i < n; i++){ __auto(dtMs / 1000); __vstep(dtMs); } }, [n, dtMs]);
    await step(Math.round(0.5 * fps));      // 시작 연출 안정화
    await page.evaluate(clip.setup);
    await page.evaluate(() => { if (S.mode === 'playing'){ $('score').textContent = S.score; updateCombo(); } }); // HUD를 세팅 점수에 맞춤
    await step(Math.round(0.4 * fps));
    const dir = `${out}/frames-${clip.name}`;
    fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir);
    const at = (clip.at || []).slice();
    const n = Math.round(clip.dur * fps);
    for (let f = 0; f < n; f++){
      const t = f / fps;
      while (at.length && at[0][0] <= t){ await page.evaluate(at.shift()[1]); await page.evaluate(() => { if (S.mode === 'playing') $('score').textContent = S.score; }); }
      await step(1);
      await page.screenshot({ path: `${dir}/${String(f).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 93 });
    }
    await ctx.close();
    const path = `${out}/clip-${clip.name}.mp4`;
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', `${dir}/%05d.jpg`,
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '15', '-pix_fmt', 'yuv420p', path]);
    fs.rmSync(dir, { recursive: true, force: true });
    meta.push({ name: clip.name, path, start: 0, dur: clip.dur });
    console.log(clip.name, 'ok', n, 'frames');
  }
  fs.writeFileSync(`${out}/clips.json`, JSON.stringify(meta, null, 1));
  await b.close();
};
