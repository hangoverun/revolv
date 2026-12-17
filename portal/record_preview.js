// CrazyGames 프리뷰 영상용 게임플레이 클립 녹화 (T-49, T-57에서 프레임 단위 녹화로 교체)
// 사용법: node record_preview.js <index.html 경로> <출력 폴더> <landscape|portrait>
// framecap.js가 게임 시간을 가상화해 한 프레임씩 캡처 → 녹화 기기가 느려도 매끄럽고, WebGL 효과(최고)까지 담김
// 결과: clip-*.mp4 + clips.json. ffmpeg 조립은 make_preview.sh 참조
const record = require('./framecap');
const [FILE, OUT, MODE] = process.argv.slice(2);
const SIZE = MODE === 'portrait' ? { width: 1080, height: 1620 } : { width: 1920, height: 1080 };
// 뷰포트는 최종 크기의 1/1.5, 캡처 배율 1.5 → 게임 요소·글자가 1.5배 크게, 해상도는 그대로 선명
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

record({ file: FILE, out: OUT, view: VIEW, clips: CLIPS });
