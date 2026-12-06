# REVOLV — PROJECT_NOTE.md
> 새 대화창 인수인계용 요약. 최종 갱신: 2026-11-30
> 작업 상태의 최신 기준은 항상 **STATUS.md**. 이 문서는 프로젝트 배경·작업 방식 요약.

---

## 프로젝트 개요

**REVOLV** — 1인 개발 하이퍼캐주얼 아케이드 게임. "REVOLVE"에서 착안한 이름, 태그라인 "One Tap · Reverse Orbit".

- **메커니즘**: 중심 코어를 도는 오브를 탭으로 방향 반전. 스파크(◆) 수집, 스파이크(✕) 회피, 콤보 시스템
- **기술 스택**: 단일 HTML 파일(바닐라 JS + Canvas + Web Audio API). 외부 에셋 파일 없음 — BGM도 절차 생성
- **지원**: 한국어/영어(기기 언어 자동 감지, 수동 전환 가능), 모바일/PC, 세로/가로 화면
- **개발 원칙**: 솔로 개발, 인앱결제 없이 향후 광고(AdMob)로만 수익화 계획

## 배포 현황 (3채널, 동일 빌드로 통일 관리)

| 채널 | URL | 역할 |
|---|---|---|
| Netlify | https://playrevolv.netlify.app | **공식 URL**, 모든 홍보에 이걸 사용 |
| GitHub Pages | hangoverun.github.io/revolv | 보조 |
| itch.io | https://playrevolv.itch.io/revolv | 게임 플랫폼 입점, devlog 3건 게시 |

포털: CrazyGames(심사 제출 8/2) · Newgrounds(https://www.newgrounds.com/portal/view/1045030, 8/2 공개). 상세는 STATUS.md T-39/T-40.

## 작업 환경 (2026-11-30부터 아이패드 중심)

Wan님은 **아이패드로 작업**한다. 로컬 PC(`C:\SWS\revolv`, Windows)는 더 이상 기본 환경이 아니다.

| 누가 | 어디서 | 하는 일 |
|---|---|---|
| Claude | Claude Code 클라우드 세션 (저장소 `hangoverun/revolv` 연결됨) | 코드 수정·문법 검증·Playwright 테스트·이미지/영상 제작·커밋·push·PR 생성·Actions 로그 확인 |
| Wan님 | 아이패드 (GitHub 앱 / Safari) | PR 머지, 대시보드 확인(GA4·Supabase·itch·포털), itch.io zip 업로드, 스크린샷 공유 |

**배포 흐름**
1. Claude가 작업 브랜치(`claude/...`)에 커밋·push → PR 생성
2. Wan님이 아이패드에서 PR 머지 → main 반영 → **Netlify·GitHub Pages 자동 재배포**
3. itch.io는 머지로 자동 배포되지 않음 → Claude가 `scripts/itch-push.sh`로 업로드(아래)
4. 포털(CrazyGames/Newgrounds)은 `portal/build_portal.py`로 Claude가 포털 빌드 zip을 재생성 → Wan님이 각 포털 대시보드에서 업로드

**itch.io 업로드 (자동, 2026-12-06~)**
- Claude가 클라우드 세션에서 `scripts/itch-push.sh` 실행 → butler로 `playrevolv/revolv:html5` 채널에 main 배포본 업로드
- Wan님은 "itch 반영해줘"라고만 하면 됨. 같은 업로드 자리를 덮어쓰므로 브라우저 실행 설정 유지
- itch API 키는 클라우드 환경 "Cloud"의 Network secret(api.itch.io)에 저장(채팅·저장소에 키 노출 없음). 키를 재발급하면 환경 설정에서 교체

**itch.io 수동 업로드 (자동화가 막힐 때 대비)**
1. Claude가 최신 `index.html`로 `revolv-itch.zip`을 만들어 파일로 전달(루트에 index.html 1개)
2. 아이패드 '파일' 앱에 저장
3. Safari(일반 탭) → itch.io 대시보드 → REVOLV Edit → Uploads에서 파일 교체 → 'This file will be played in the browser' 체크 → Save
   - 로그인 시 "human verification" 오류: 개인정보 보호 탭·콘텐츠 차단기·IP 주소 가리기를 끄고 재시도

**아이패드에서 주의할 것**
- GitHub 워크플로 Enable/Disable 같은 일부 설정은 GitHub 앱에 없을 수 있음 → Safari로 github.com 접속
- 큰 이미지·영상은 Claude가 만든 파일을 '파일' 앱에 저장해 업로드
- Claude 세션 컨테이너는 일시적이므로, 작업 결과는 반드시 push/PR까지 끝내야 보존됨

**계정**: Gmail/Instagram 모두 `playrevolv`로 통일. 기존 애드센스 승인 개인 계정은 별도로 두고 GA4/AdMob 등 수익 자산 소유용으로 사용 (공개 채널과 자산 소유를 의도적으로 분리).

## 게임 내 주요 시스템

- **스킬**: 무적(Shield, 7초 충전→3초 방어), 자석(Magnet, 10초 충전→전체 스파크 흡수)
- **점수 마일스톤**: 5,000(블랙홀, 궤도 70% 축소 10초) → 10,000(슈퍼노바 피버, 점수×2+스파크5개 10초) → 12,000(듀얼 오빗, 바깥 궤도 해금) → 19,000(혜성, 궤도 관통 위협)
- **튜토리얼**: 첫 판 3단계 자동 안내 + 각 마일스톤 최초 등장 시 SKIP 카드(일시정지 후 수동 닫기, 반사 탭 방지 0.5초 락) + 홈 화면 `?` 도움말 페이지
- **일시정지 + 3-2-1 카운트다운**: 튜토리얼 카드를 닫거나 일시정지 해제 시 즉시 재개 대신 카운트다운 후 재개 (유저 피드백으로 추가 — "카드 닫자마자 죽는" 문제 해결)
- **가로화면 대응**: HUD가 좌상단(점수)/우측세로(스킬버튼)로 재배치, 버튼 크기는 vh 비례
- **공유 기능**: 게임오버 화면에 SHARE SCORE(Web Share API, 결과이미지 자동생성)/COPY LINK 버튼. 다음 목표 배너("NEXT EVENT: 840 pts to Black Hole")를 시작화면·게임오버 화면에 노출
- **분석**: GA4(측정ID G-K7D00GHNNV), 커스텀 이벤트(game_start/game_over/milestone/tutorial_complete/language_select)에 platform·score·play_time·type·language 파라미터. `?dev`로 개발자 기기 영구 제외 가능(netlify/GitHub만 유효, itch는 구조상 GA4 미수신)

## 최근 해결한 주요 버그 (참고용)

1. **iOS 사파리 뷰포트 잘림** → visualViewport API + body fixed로 해결
2. **초광각 화면에서 궤도 미표시** (오늘 수정) → 공유 기능 추가 시 게임오버 화면 버튼 HTML 삽입이 누락되어 `btn-share` null 참조로 초기화 스크립트 전체가 죽는 버그. HTML 보완 + 모든 요소 참조에 방어 코드(존재 확인 후 실행) 추가로 재발 방지

## 로드맵 & 현재 위치

- Phase 1 (웹 배포) ✅ 완료
- Phase 2 (검증 & 폴리시) ✅ 사실상 완료
- Phase 3 (글로벌 랭킹) ✅ 완료 (7/11 공개, Supabase). 설계는 PHASE3_LEADERBOARD_DESIGN.md
  - Supabase 무료플랜 7일 비활성 pause 대비 `.github/workflows/supabase-keepalive.yml`이 매일 핑 (T-38, T-41)
  - itch 채널은 GA4로 추적 불가(iframe 샌드박스 구조적 한계) → itch 자체 대시보드로 별도 측정
- Phase 4 (안드로이드 앱 + AdMob, 보상형 광고 중심) — 착수 대기 (유입 회복 여부 보고 판단)
- Phase 5 (iOS) — 이후

## 홍보 운영 체계 (별도 세션 존재)

**중요**: 홍보/마케팅은 **별도의 다른 채팅 세션**("홍보팀")에서 운영 중입니다. 이 대화(PM 세션)는 기술 개발 + 전략 판단 + 홍보팀 보고 취합을 담당합니다. 두 세션은 자동 동기화되지 않으므로, 홍보팀 보고는 사용자가 수동으로 이 세션에 복붙하고, PM 결정은 사용자가 홍보팀 세션에 복붙 전달하는 방식으로 운영됩니다.

**채널 현황**: Instagram(@playrevolv, 피드 4건, bio링크=itch), itch.io devlog 3건, Reddit(r/playmygame 게시 생존중, r/LetsPlayMyGame 리포스트, r/WebGames는 카르마 20~30 도달 시 게시 예정), 디시인사이드는 보류(재검토 조건부).

**보고 원칙**: 매일이 아니라 "의미 있는 변화가 생겼을 때" 또는 주 1회 일괄. 각 작업은 STATUS.md의 T-번호로 참조.

## STATUS.md — 단일 진실 공급원

프로젝트의 모든 작업 상태(완료/진행중/예정/보류)는 git 저장소에 있는 **STATUS.md** 파일 하나로 관리합니다. "완료"의 정의는 "코드 작성 + push + 배포 확인까지 끝난 상태"입니다. 새 대화에서도 이 파일을 최신 기준으로 삼아야 합니다. 클라우드 세션에는 저장소가 연결되어 있으므로 파일을 첨부할 필요 없이 Claude가 직접 읽습니다.

## 새 대화 시작하는 법 (아이패드)

1. Claude Code 클라우드 세션을 `hangoverun/revolv` 저장소를 선택해 시작
2. `NEW_CHAT_STARTER_PROMPT.txt` 내용을 첫 메시지로 붙여넣기 (파일 첨부 불필요)
3. Claude가 STATUS.md·이 문서를 읽고 현재 상태 요약 + 다음 할 일 제안

---
*이 문서는 새 대화 시작용 요약이며, 세부 구현 결정(정확한 CSS 값, 함수명 등)은 저장소의 index.html 소스가 최종 근거입니다.*
