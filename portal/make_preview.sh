#!/usr/bin/env bash
# CrazyGames 프리뷰 영상 조립 (T-49): 정적 커버 오프닝 + 게임플레이 클립 4개, 0.3초 크로스페이드, 무음 H.264
# T-57: 최고 품질 화면의 필름 그레인이 압축을 방해 → 약한 노이즈 제거(hqdn3d) + crf 23 (38MB → 약 4MB)
# 사용법: make_preview.sh <커버 png> <record_preview.js 출력 폴더> <출력 mp4> <가로> <세로>
set -euo pipefail
COVER=$1; DIR=$2; OUT=$3; W=$4; H=$5
FADE=0.3; COVER_DUR=${COVER_DUR:-2.2}; FPS=25  # T-61: COVER_DUR 환경변수로 커버 노출 시간 조정

# clips.json → "경로 시작 길이" 줄
mapfile -t CLIPS < <(python3 -c "
import json,sys
for c in json.load(open(sys.argv[1])): print(c['path'], c['start'], c['dur'])
" "$DIR/clips.json")

inputs=(-loop 1 -t "$COVER_DUR" -i "$COVER")
for line in "${CLIPS[@]}"; do
  read -r path start dur <<<"$line"
  inputs+=(-ss "$start" -t "$dur" -i "$path")
done

norm="hqdn3d=2:2:6:6,scale=${W}:${H}:force_original_aspect_ratio=decrease:flags=lanczos,pad=${W}:${H}:(ow-iw)/2:(oh-ih)/2,fps=${FPS},format=yuv420p,setsar=1,settb=AVTB"
filter="[0:v]${norm}[v0];"
for i in $(seq 1 ${#CLIPS[@]}); do filter+="[${i}:v]${norm},setpts=PTS-STARTPTS[v${i}];"; done

# 크로스페이드 체인: 각 offset = 지금까지 길이 합 - 페이드 누적
acc=$COVER_DUR; prev="v0"
for i in $(seq 1 ${#CLIPS[@]}); do
  read -r _ _ dur <<<"${CLIPS[$((i-1))]}"
  off=$(python3 -c "print(round($acc - $FADE, 3))")
  filter+="[${prev}][v${i}]xfade=transition=fade:duration=${FADE}:offset=${off}[x${i}];"
  acc=$(python3 -c "print(round($acc - $FADE + $dur, 3))")
  prev="x${i}"
done
filter=${filter%;}

ffmpeg -y -loglevel error "${inputs[@]}" -filter_complex "$filter" -map "[$prev]" -an \
  -c:v libx264 -preset slow -crf 23 -pix_fmt yuv420p -movflags +faststart "$OUT"
echo "OK $OUT (${acc}s)"
