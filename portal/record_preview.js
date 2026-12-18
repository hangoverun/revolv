// CrazyGames 프리뷰 영상용 게임플레이 클립 녹화 (T-49, T-57에서 프레임 단위 녹화로 교체)
// 사용법: node record_preview.js <index.html 경로> <출력 폴더> <landscape|portrait>
// framecap.js가 게임 시간을 가상화해 한 프레임씩 캡처 → 녹화 기기가 느려도 매끄럽고, WebGL 효과(최고)까지 담김
// 결과: clip-*.mp4 + clips.json. ffmpeg 조립은 make_preview.sh 참조
const record = require('./framecap');
const [FILE, OUT, MODE] = process.argv.slice(2);
const SIZE = MODE === 'portrait' ? { width: 1080, height: 1620 } : { width: 1920, height: 1080 };
// 뷰포트는 최종 크기의 1/2.4, 캡처 배율 2.4 → 오브·스파이크가 궤도에 비해 크게 보여 회피가 잘 드러남(T-61, 기존 1/1.5)
const DSF = 2.4;
const VIEW = { width: Math.round(SIZE.width / DSF), height: Math.round(SIZE.height / DSF) };

// T-61 (12/18): 더 생동감 있게 — 이벤트가 클립 시작과 동시에 터지고, 스파이크를 충돌 직전에 피하는 '간발의 회피'를
// 연출용 스파이크(spikeAt)로 확실히 만들어 슬로모션(slowmo 횟수)으로 강조. 듀얼 오빗에서는 궤도 전환으로 회피.
const CLIPS = [
  // 이름, 스킨, 길이(초), 슬로모션 횟수, 시작 세팅, 연출 타이밍(초)에 실행할 코드
  { name: 'rush', skin: 'nova', dur: 4.4, slowmo: 2,
    setup: () => { S.collected = 16; S.score = 960; S.combo = 4; S.comboTimer = 4; adaptT = 0; P.speed = targetSpeed(); },
    at: [[0.12, () => { S.score = 1000; }],
         [1.2, () => { spikeAt(1.25); spikeAt(-1.05, undefined, 0.7); }]] },
  { name: 'bh', skin: 'violet', dur: 4.0, slowmo: 1,
    setup: () => { S.collected = 36; S.rushDone = true; S.score = 2950; S.combo = 5; S.comboTimer = 4; adaptT = 0; P.speed = targetSpeed(); },
    at: [[0.12, () => { S.score = 3000; }],
         [1.5, () => { adaptT = 0; spikeAt(1.3); }]] },
  { name: 'fever', skin: 'aurora', dur: 3.2, slowmo: 0,
    setup: () => { S.collected = 58; S.rushDone = true; S.eventIdx = 1; S.nextEvent = 8000; S.score = 7950; S.combo = 6; S.comboTimer = 4; adaptT = 0; P.speed = targetSpeed(); },
    at: [[0.12, () => { S.score = 8000; }]] },
  { name: 'dual', skin: 'prism', dur: 5.0, slowmo: 2,
    setup: () => { S.collected = 72; S.rushDone = true; S.eventIdx = 2; S.nextEvent = 13000; S.score = 11950; S.combo = 8; S.comboTimer = 4; adaptT = 0; P.speed = targetSpeed(); },
    at: [[0.1, () => { S.score = 12000; }],
         [1.0, () => { spikeGrace = 0; adaptT = 0; spikeAt(1.3, P.ring || 0); }],
         [2.9, () => { spikeAt(1.25, P.ring || 0); spikeAt(1.0, P.ring ? 0 : 1, 0.7); }]] },
];

// ONLY=rush,dual 처럼 일부 클립만 다시 녹화 가능 (기존 clips.json은 덮어씀)
const only = process.env.ONLY ? process.env.ONLY.split(',') : null;
record({ file: FILE, out: OUT, view: VIEW, dsf: DSF, clips: only ? CLIPS.filter(c => only.includes(c.name)) : CLIPS });
