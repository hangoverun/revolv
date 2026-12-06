#!/usr/bin/env bash
# REVOLV → itch.io 업로드 (butler, html5 채널)
#
# 사용: scripts/itch-push.sh [git-ref]   (기본: origin/main = Netlify 배포본)
#
# - itch.io API 키는 Claude 클라우드 환경 "Cloud"의 Network secret(api.itch.io)에
#   저장되어 있고, 프록시가 요청에 자동으로 넣는다. 그래서 BUTLER_API_KEY에는
#   자리표시자만 넣는다 (실제 키를 여기에 쓰지 말 것).
# - 필요한 네트워크 허용 호스트: broth.itch.zone(butler 다운로드), itch.io, api.itch.io
set -euo pipefail

REF="${1:-origin/main}"
TARGET="playrevolv/revolv:html5"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

cd "$(git rev-parse --show-toplevel)"
git fetch -q origin main

# butler 준비 (없으면 공식 배포처에서 내려받음)
BUTLER="${BUTLER:-$WORK/butler}"
if [ ! -x "$BUTLER" ]; then
  curl -sSL --max-time 120 -o "$WORK/butler.zip" https://broth.itch.zone/butler/linux-amd64/LATEST/archive/default
  unzip -oq "$WORK/butler.zip" -d "$WORK"
  chmod +x "$WORK/butler"
  BUTLER="$WORK/butler"
fi

mkdir -p "$WORK/build"
git show "$REF:index.html" > "$WORK/build/index.html"
VERSION="$(date -u +%Y.%m.%d)-$(git rev-parse --short "$REF")"

export BUTLER_API_KEY="${BUTLER_API_KEY:-proxy-injected}"
"$BUTLER" push "$WORK/build" "$TARGET" --userversion "$VERSION"
sleep 5
"$BUTLER" status "$TARGET"
