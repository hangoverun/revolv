#!/usr/bin/env bash
# 인스타그램 릴스 조립 (1080x1920, 25fps, 무음 H.264)
# 사용법: make_reel.sh <record_reel.js 출력 폴더> <자막·커버 PNG 폴더> <출력 mp4>
# 구성: 인트로(커버+자막) → 게임 클립 7개(각 자막) → 아웃트로(커버+자막), 0.25초 크로스페이드
# 음악은 넣지 않음 — 인스타그램 앱에서 음원 라이브러리로 추가하는 것을 권장
set -euo pipefail
CLIPDIR=$1; CAPDIR=$2; OUT=$3
W=1080; H=1920; FPS=25; FADE=0.25
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT

capfade="format=rgba,fade=in:st=0.15:d=0.3:alpha=1"
enc=(-an -c:v libx264 -preset slow -crf 19 -pix_fmt yuv420p -r $FPS)

# 정지 화면 구간: 커버 + 상·하단 자막, 천천히 줌인
still(){ # 이름 길이 위자막 아래자막 어둡게(0~1)
  local name=$1 dur=$2 top=$3 bot=$4 dim=$5
  local frames; frames=$(python3 -c "print(int($dur*$FPS))")
  ffmpeg -y -loglevel error -loop 1 -t "$dur" -i "$CAPDIR/cover-1080x1920.png" \
    -loop 1 -t "$dur" -i "$CAPDIR/cap-$top.png" -loop 1 -t "$dur" -i "$CAPDIR/cap-$bot.png" \
    -filter_complex "[0:v]scale=2160:3840,zoompan=z='1+0.05*on/$frames':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=$frames:s=${W}x${H}:fps=$FPS,eq=brightness=-$dim[bg];[1:v]$capfade[c1];[2:v]$capfade[c2];[bg][c1]overlay[t1];[t1][c2]overlay,format=yuv420p" \
    -t "$dur" "${enc[@]}" "$TMP/$name.mp4"
}

# 게임 클립 구간: 잘라내기 → 1.5배 확대 → 자막
clip(){ # 이름
  local name=$1 path start dur
  read -r path start dur < <(python3 -c "
import json,sys
c=[x for x in json.load(open(sys.argv[1])) if x['name']==sys.argv[2]][0]; print(c['path'], c['start'], c['dur'])
" "$CLIPDIR/clips.json" "$name")
  ffmpeg -y -loglevel error -ss "$start" -t "$dur" -i "$path" -loop 1 -t "$dur" -i "$CAPDIR/cap-$name.png" \
    -filter_complex "[0:v]hqdn3d=2:2:6:6,scale=${W}:${H}:flags=lanczos,fps=$FPS,setpts=PTS-STARTPTS[v];[1:v]$capfade[c];[v][c]overlay,format=yuv420p" \
    -t "$dur" "${enc[@]}" "$TMP/$name.mp4"
}

still intro 2.0 intro-top intro-bot 0
for n in look rush bh fever dual skins record; do clip "$n"; done
still outro 2.6 outro-top outro-bot 0.12

ORDER=(intro look rush bh fever dual skins record outro)
inputs=(); filter=""; acc=0; prev=""
for i in "${!ORDER[@]}"; do
  f="$TMP/${ORDER[$i]}.mp4"; inputs+=(-i "$f")
  d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$f")
  filter+="[$i:v]settb=AVTB,setpts=PTS-STARTPTS[s$i];"
  if [ "$i" -eq 0 ]; then prev="s0"; acc=$d; continue; fi
  off=$(python3 -c "print(round($acc-$FADE,3))")
  filter+="[$prev][s$i]xfade=transition=fade:duration=$FADE:offset=$off[x$i];"
  prev="x$i"; acc=$(python3 -c "print(round($acc-$FADE+$d,3))")
done
ffmpeg -y -loglevel error "${inputs[@]}" -filter_complex "${filter%;}" -map "[$prev]" \
  -an -c:v libx264 -preset slow -crf 23 -pix_fmt yuv420p -movflags +faststart "$OUT"
echo "OK $OUT (${acc}s)"
