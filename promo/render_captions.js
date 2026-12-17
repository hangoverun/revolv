// 릴스 자막 PNG + 세로 커버(1080x1920) 렌더
// 사용법: node render_captions.js <promo/caption.html> <portal/cover.html> <출력 폴더>
const { chromium } = require('playwright');
const [HTML, COVER, OUT] = process.argv.slice(2);
const CAPS = {
  'intro-top':   { k: 'GRAPHICS UPDATE', y: 0.17 },
  'intro-bot':   { s: 'One tap. Reverse your orbit.', y: 0.775 },
  look:          { k: 'NEW', t: 'NEON GLOW', s: 'Real light bloom & particles', y: 0.735 },
  rush:          { k: 'NEW', t: 'SKIN TRAILS', s: 'Every orb leaves its own trail', y: 0.735 },
  bh:            { k: 'NEW', t: 'GRAVITY LENS', s: 'Black holes bend space', y: 0.735 },
  fever:         { k: 'BIGGER', t: 'SUPERNOVA FEVER', s: 'Double score', y: 0.735 },
  dual:          { k: 'LATE GAME', t: 'DUAL ORBIT', s: 'Switch rings. Dodge comets.', y: 0.735 },
  skins:         { k: 'NEW', t: 'TRAIL PREVIEW', s: 'See every skin in motion', y: 0.765 },
  record:        { k: 'NEW', t: 'RECORD FIREWORKS', s: 'Beat your best in style', y: 0.765 },
  'outro-top':   { k: 'FREE TO PLAY', t: 'PLAY NOW', y: 0.17 },
  'outro-bot':   { s: 'No install · Link in bio', k: '@PLAYREVOLV', y: 0.775 },
};
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (const [name, c] of Object.entries(CAPS)){
    const qs = new URLSearchParams(Object.fromEntries(Object.entries(c).map(([k, v]) => [k, String(v)])));
    await p.goto('file://' + HTML + '?' + qs);
    await p.waitForFunction(() => document.title === 'ready');
    await p.screenshot({ path: `${OUT}/cap-${name}.png`, omitBackground: true });
  }
  // 인트로/아웃트로 배경: 커버 렌더러를 세로 1080x1920으로
  await p.goto('file://' + COVER + '?w=1080&h=1920');
  await p.waitForFunction(() => document.title === 'ready');
  await p.screenshot({ path: `${OUT}/cover-1080x1920.png` });
  await b.close();
  console.log('ok');
})();
