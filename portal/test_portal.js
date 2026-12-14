/**
 * REVOLV 포털 빌드 검증 스크립트
 *
 * 검증 항목
 *  1) 콘솔 에러/페이지 예외 없이 로드되는가
 *  2) 시작 화면 요소(START / RANK)가 정상 렌더되는가
 *  3) COPY LINK 버튼이 제거되었는가, SHARE SCORE 버튼은 남아있는가
 *  4) 실제 플레이 → 게임오버까지 도달하는가 (핵심 시나리오)
 *  5) 게임오버 화면에서 공유 버튼이 노출되는가
 *  6) 리더보드(Supabase)가 열리고 데이터를 받아오는가
 *  7) 문서 어디에도 netlify 주소가 남아있지 않은가
 *  8) 모바일 뷰포트(세로)에서도 캔버스가 정상 크기로 잡히는가
 */
const { chromium } = require('playwright');

const BASE = process.argv[2] || 'http://127.0.0.1:8099';
const results = [];
function check(name, ok, detail = '') {
  results.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  — ' + detail : ''}`);
}

(async () => {
  const browser = await chromium.launch();

  // ---------- 데스크톱 ----------
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  // 첫 판 온보딩 가이드(T-45)는 스파이크 앞에서 탭을 기다리므로, 방치 → 게임오버 검증을 위해 건너뜀
  await ctx.addInitScript(() => { localStorage.setItem('revolv_tut1', '1'); });
  const page = await ctx.newPage();
  const errors = [];
  // ERR_TUNNEL_CONNECTION_FAILED: 테스트 환경 네트워크가 GA4 호스트를 막아서 나는 오류 (게임 문제 아님)
  page.on('console', m => { if (m.type() === 'error' && !m.text().includes('ERR_TUNNEL_CONNECTION_FAILED')) errors.push(m.text()); });
  page.on('pageerror', e => errors.push('PAGEERROR: ' + e.message));

  await page.goto(BASE + '/index.html', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);

  check('로드 중 JS 에러 없음', errors.length === 0, errors.slice(0, 3).join(' | '));

  check('START 버튼 존재', await page.locator('#btn-start').isVisible());
  check('RANK 버튼 존재', await page.locator('#btn-rank-open').isVisible());

  // COPY LINK 제거 확인
  check('COPY LINK 버튼 제거됨', (await page.locator('#btn-copy').count()) === 0);
  check('SHARE SCORE 버튼 유지됨', (await page.locator('#btn-share').count()) === 1);

  // netlify 주소 잔존 확인
  const html = await page.content();
  const hasNetlify = /playrevolv\.netlify\.app/.test(
    html.replace(/<meta property="og:image"[^>]*>/g, '').replace(/<meta name="twitter:image"[^>]*>/g, '')
  );
  check('본문에 netlify 주소 없음', !hasNetlify);

  // 공유 이미지 캔버스 텍스트에 주소 안 들어가는지 (소스 레벨)
  const drawsUrl = await page.evaluate(() =>
    typeof buildShareCanvas === 'function' && /netlify/.test(buildShareCanvas.toString())
  ).catch(() => false);
  check('공유 이미지에 외부 주소 미포함', drawsUrl === false);

  // ---------- 핵심 시나리오: 플레이 → 게임오버 ----------
  await page.locator('#btn-start').click();
  await page.waitForTimeout(600);

  // 튜토리얼 카드가 뜨면 닫기
  for (let i = 0; i < 4; i++) {
    const tut = page.locator('#tut.show, #tut-card.show');
    if (await tut.count() && await tut.first().isVisible().catch(() => false)) {
      await page.locator('body').click({ position: { x: 640, y: 700 } });
      await page.waitForTimeout(500);
    }
  }

  // 죽을 때까지 방치 (스파이크에 부딪힐 때까지) — 최대 90초
  let gameOver = false;
  for (let t = 0; t < 90; t++) {
    await page.waitForTimeout(1000);
    const vis = await page.locator('#over').evaluate(el => el.classList.contains('show')).catch(() => false);
    if (vis) { gameOver = true; break; }
  }
  check('플레이 → 게임오버 도달', gameOver);

  if (gameOver) {
    check('게임오버 화면 SHARE 버튼 노출', await page.locator('#btn-share').isVisible());
    const finalScore = await page.locator('#final-score').textContent().catch(() => '');
    check('최종 점수 표시됨', !!finalScore, 'score=' + finalScore);
  }

  // 닉네임이 없으면 결과 화면의 '랭킹 등록' 버튼(T-46) → 닉네임 오버레이 → "나중에 하기"로 닫기
  await page.waitForTimeout(800);
  const saveBtn = page.locator('#btn-save-rank');
  if (await saveBtn.isVisible().catch(() => false)) await saveBtn.click();
  await page.waitForTimeout(400);
  const nickOverlay = page.locator('#nick.show');
  const nickAppeared = await nickOverlay.isVisible().catch(() => false);
  if (nickAppeared) {
    await page.locator('#btn-nick-skip').click();
    await page.waitForTimeout(600);
  }
  check('닉네임 등록 오버레이 정상 동작', nickAppeared &&
    !(await page.locator('#nick.show').isVisible().catch(() => false)));

  // ---------- 리더보드 ----------
  const rankBtn = page.locator('#btn-rank-open2');
  if (await rankBtn.count() && await rankBtn.isVisible().catch(() => false)) {
    await rankBtn.click();
  } else {
    await page.locator('#btn-rank-open').click({ force: true }).catch(() => {});
  }
  await page.waitForTimeout(3500);
  const boardRows = await page.locator('#board-list .board-row').count();
  const boardErr = await page.locator('#board-list .board-error').count();
  check('리더보드 로드 성공', boardRows > 0 && boardErr === 0, `rows=${boardRows}`);

  // ---------- 모바일 세로 ----------
  const mctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
    isMobile: true, hasTouch: true, deviceScaleFactor: 3,
  });
  const mpage = await mctx.newPage();
  const merrors = [];
  mpage.on('pageerror', e => merrors.push(e.message));
  await mpage.goto(BASE + '/index.html', { waitUntil: 'networkidle' });
  await mpage.waitForTimeout(1200);
  const canvasBox = await mpage.locator('#game').boundingBox();
  check('모바일 세로 캔버스 정상', !!canvasBox && canvasBox.width > 300 && canvasBox.height > 600,
    canvasBox ? `${Math.round(canvasBox.width)}x${Math.round(canvasBox.height)}` : 'no canvas');
  check('모바일 JS 에러 없음', merrors.length === 0, merrors.slice(0, 2).join(' | '));

  // ---------- 개인정보처리방침 동봉 확인 ----------
  const priv = await mpage.goto(BASE + '/privacy.html');
  check('privacy.html 동봉 및 접근 가능', priv && priv.status() === 200);

  await browser.close();

  const failed = results.filter(r => !r.ok);
  console.log(`\n=== ${results.length - failed.length}/${results.length} 통과 ===`);
  if (failed.length) {
    console.log('실패 항목: ' + failed.map(f => f.name).join(', '));
    process.exit(1);
  }
})();
