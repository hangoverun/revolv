// 인스타그램 릴스(1080x1920) 홍보 영상용 클립 녹화 (T-57에서 프레임 단위 녹화로 교체)
// 사용법: node record_reel.js <index.html 경로> <출력 폴더>
// 720x1280 뷰포트를 1.5배로 캡처 → 1080x1920. 게임 시간을 가상화해 매끄럽게, WebGL 효과(최고)까지 담김
const record = require('../portal/framecap');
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
  // 스킨 화면: 꼬리 미리보기와 함께 8종을 넘기며 장착
  { name: 'skins', skin: 'nova', dur: 2.6, menu: true,
    setup: () => { D.days = 7; saveDaily(); renderSkins(); $('skins').classList.add('show'); SkinPV.start(); },
    at: ['ember', 'aurora', 'violet', 'solar', 'prism', 'lunar', 'nebula'].map((id, i) => [0.3 + i * 0.32, new Function(`setSkin('${id}')`)]) },
  // 신기록 결과 화면: 점수 카운트업 → 신기록 도장 → 불꽃놀이
  { name: 'record', skin: 'solar', dur: 3.2,
    setup: () => { S.score = 15420; S.best = 12000; S.rushDone = true; },
    at: [[0.2, () => { showGameOver(); }]] },
];
      D.all = false; saveDaily(); S.score = 1500; S.rushDone = true; S.combo = 7; S.comboTimer = 4;
    },
    at: [[0.25, () => { collectSpark(CX, CY - R); }], [1.3, () => { renderDaily(); $('daily').classList.add('show'); }]] },
];

record({ file: FILE, out: OUT, view: VIEW, clips: CLIPS });
