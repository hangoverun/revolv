# 커버 키아트 (12/18, T-60)

- `keyart-*.png`: Figma AI 이미지 생성(gpt-image-2.5-flare)으로 만든 배경. 글자 없음.
- `compose.html` + `render.js`: 배경 위에 게임 로고와 같은 Megrim 서체로 REVOLV 타이틀을 얹어
  `../revolv-cover-*.png` 3종을 렌더링한다(흰 획으로 두껍게 + 시안·보라 글로우 → 작은 썸네일에서도 읽힘).
- 가로형 원본은 1536×864라서 먼저 1920×1080으로 키운다:
  `ffmpeg -i keyart-16x9.png -vf "scale=1920:1080:flags=lanczos,unsharp=5:5:0.4:5:5:0" keyart-16x9-up.png`
- 그다음 `node render.js` (Playwright).
- 미리보기 영상은 새 커버를 첫 장면으로 `../../make_preview.sh`로 다시 조립했다(게임플레이 클립은 12/17 녹화본 그대로).
