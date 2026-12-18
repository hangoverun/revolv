const { chromium } = require('playwright');
const D = __dirname; // portal/covers/art
const JOBS = [
  // name, w, h, bg, title center x, y, font size
  ['revolv-cover-1920x1080', 1920, 1080, 'keyart-16x9-up.png', 500, 520, 200],
  ['revolv-cover-800x1200', 800, 1200, 'keyart-2x3.png', 400, 290, 146],
  ['revolv-cover-800x800', 800, 800, 'keyart-1x1.png', 400, 165, 124],
];
(async () => {
  const b = await chromium.launch();
  for (const [name, w, h, bg, x, y, fs] of JOBS){
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.goto(`file://${D}/compose.html?w=${w}&h=${h}&x=${x}&y=${y}&fs=${fs}&bg=${encodeURIComponent(D + '/' + bg)}`);
    await p.waitForFunction(() => document.body.dataset.ready, null, { timeout: 15000 });
    await p.waitForTimeout(300);
    const box = await p.evaluate(() => { const r = document.getElementById('tt').getBoundingClientRect(); return [r.left, r.right, r.top, r.bottom].map(Math.round); });
    await p.screenshot({ path: `${D}/../${name}.png` });
    console.log(name, 'title box', box.join(','));
    await p.close();
  }
  await b.close();
})();
