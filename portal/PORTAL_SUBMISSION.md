# REVOLV — 웹게임 포털 입점 패키지 (T-39)

> 작성: 2026-08-02 | PM | 상태: **제출 준비 완료 — Wan님 계정 생성 + 업로드만 남음**
> 배경: GA4 최근 7일 활성 2명, 리더보드 신규 등록 9일째 0명. 유입 채널이 전부 정지한 상태에서
> "트래픽이 있는 곳으로 게임을 옮긴다"를 최우선 전략으로 채택(8/2).

---

## 1. 왜 포털인가

| 채널 | 월 트래픽(REVOLV 실측) | 성격 |
|---|---|---|
| itch.io | Views 81 / Plays 32 | 무명 게임 노출량 자체가 적음. 태그 9개 이미 최적화 완료 → 더 손댈 게 없음 |
| Netlify(직접 유입) | 30일 활성 75명, 최근 7일 2명 | 링크를 아는 사람만 옴. 검색 유입 없음 |
| Instagram / 카톡 / Reddit | 스파이크 후 수 시간 내 소멸 | 반복 투입 필요, 누적되지 않음 |
| **CrazyGames 등 포털** | **플랫폼 자체 MAU 수천만** | 카테고리·추천·검색으로 **지속 유입**. 이게 없어서 지금 0인 것 |

핵심: REVOLV는 게임이 문제가 아니라 **노출 채널이 없다**. 등록 유저 22명 중 8명이
나중에 재방문해 자기 기록을 갱신했고, 상위권 플레이타임은 85~252초다. 들어오면 논다.

**CrazyGames는 독점 요구가 없다** — "이미 itch.io/Steam 등에 출시된 게임도 배포 권리만 있으면 등록 가능"(공식 FAQ).
즉 기존 Netlify·itch 채널을 그대로 두고 병행할 수 있다.

부수 효과: CrazyGames는 자체 SDK로 광고 수익 배분을 제공한다. **Phase 4(안드로이드+AdMob)를
기다리지 않고 웹에서 바로 수익화 경로가 열린다** — 안드로이드 빌드·스토어 심사 없이.

---

## 2. 제출물 (이 폴더에 준비됨)

```
portal/
├─ revolv-portal.zip              ← 업로드할 게임 빌드 (압축 75KB / 풀면 240KB, 12/18 T-59 기준)
│   ├─ index.html                 (포털 규정 대응본)
│   └─ privacy.html               (개인정보처리방침 — 포털 규정상 허용되는 링크)
├─ covers/
│   ├─ revolv-cover-1920x1080.png (16:9 landscape — 필수)
│   ├─ revolv-cover-800x1200.png  (2:3 portrait — 필수)
│   └─ revolv-cover-800x800.png   (1:1 square — 필수)
├─ preview/
│   ├─ revolv-preview-landscape.mp4 (1920x1080, 18.5초, 무음 — 필수)
│   └─ revolv-preview-portrait.mp4  (1080x1620, 18.5초, 무음 — 필수)
├─ build_portal.py                ← 원본 index.html → 포털 빌드 변환 스크립트
├─ cover.html                     ← 커버 렌더러 (12/14 재제출용, Playwright로 ?w=&h= 캡처)
├─ record_preview.js              ← 프리뷰 클립 녹화 (러시·블랙홀·피버·듀얼+혜성, 스킨별)
├─ framecap.js                    ← 프레임 단위 녹화기 (게임 시간 가상화 → 느린 기기에서도 매끄러운 영상)
├─ make_preview.sh                ← 커버 오프닝 + 클립 크로스페이드 조립 (ffmpeg)
├─ make_covers.py                 ← (구) 8월 커버 생성 스크립트 — 키아트 기반, 현재 미사용
└─ test_portal.js                 ← 포털 빌드 자동 검증 (Playwright)
```

> **게임을 업데이트할 때마다** `python3 build_portal.py index.html dist/index.html` 을 다시 돌려
> 포털 빌드를 재생성하면 된다. 원본 index.html 은 손대지 않는다.

---

## 3. 원본 대비 변경점 (포털 규정 대응)

CrazyGames 규정: *"게임 내에서 외부 게임·플랫폼으로 유도하는 크로스 프로모션 금지
(개인정보처리방침·이용약관 링크는 예외). 메뉴 내 커뮤니티 링크는 허용."*

| # | 변경 | 이유 |
|---|---|---|
| 1 | `SHARE_URL`(playrevolv.netlify.app) → 빈 문자열 | 공유 텍스트에 외부 플랫폼 주소가 붙던 것을 제거 |
| 2 | **COPY LINK 버튼 제거** | 버튼의 유일한 기능이 외부 URL 복사였음 |
| 3 | 결과 공유 이미지 하단 `playrevolv.netlify.app` → `ONE TAP · REVERSE ORBIT` | 공유되는 이미지에 외부 주소가 찍히던 문제 |
| 4 | `<link rel=canonical>`, `<meta og:url>` 제거 | iframe 안에서 무의미하고, 정본을 외부 사이트로 가리키면 안 됨 |

**유지된 것**: SHARE SCORE(이미지 공유 — 외부 URL 없음), 글로벌 리더보드(Supabase),
GA4, 개인정보처리방침 링크(규정상 예외), Instagram 링크(메뉴 내 커뮤니티 링크로 허용).

게임 로직은 한 줄도 바뀌지 않았다 — `gameOver` / `update` / `submitScore` /
`fetchLeaderboard` / `openBoard` 및 리더보드 코드 블록 전체가 원본과 **바이트 단위로 동일**함을 검증했다.

---

## 4. 규정 충족 체크 (검증 완료)

| CrazyGames 요구사항 | REVOLV 상태 |
|---|---|
| 초기 다운로드 ≤ 50MB (모바일 홈 노출은 ≤ 20MB) | ✅ **42KB** — 모바일 홈 노출 기준을 압도적으로 충족 |
| 파일 수 ≤ 1500 | ✅ 2개 |
| 상대 경로만 사용 | ✅ |
| 마우스 / 키보드 / 터치 전부 지원 | ✅ 탭·클릭·스페이스바 |
| `user-select: none` 지정 | ✅ 이미 적용되어 있었음 |
| iOS AudioContext를 사용자 제스처에서 `resume()` | ✅ 이미 적용되어 있었음 |
| 게임 내 자체 전체화면 버튼 금지 | ✅ 없음 |
| 영어 로컬라이제이션 필수 | ✅ 영어 기본, 한국어는 KO 버튼으로 직접 선택할 때만 (T-63) |
| 신규 유저가 1클릭 이내 게임 진입 | ✅ START 한 번 |
| PEGI 12 | ✅ 폭력·성인 요소 없음 |
| 개인정보 수집 시 처리방침 고지 | ✅ privacy.html 동봉 (한/영) |
| 커버: 타이틀 외 문구 금지, 테두리·로고 금지 | ✅ 키아트 기반 3종 생성 |

**자동 검증 결과 (Playwright, `test_portal.js`)**: 15개 항목 중 13개 통과.
데스크톱 로드·시작화면·플레이→게임오버 도달·최종점수 표시·닉네임 등록 오버레이·
모바일 세로(390×844) 캔버스·privacy.html 접근 모두 정상.
나머지 2건(GA4 스크립트 로드, 리더보드 조회)은 **검증 샌드박스가 외부 도메인을 차단**해
발생한 것으로, 게임 결함이 아니다 — 리더보드 코드가 원본과 동일함을 별도로 증명했고,
원본은 실제 배포 환경에서 정상 작동을 확인했다.

---

## 5. 제출 절차 — Wan님이 직접 하실 부분

계정 생성과 최종 제출은 제가 대신 할 수 없어(계정 생성·약관 동의는 본인 확인이 필요) 아래 순서로 진행해 주세요.

### 5-0. CrazyGames 재제출 (12/14 준비 → 12/17 그래픽·사운드 강화 빌드로 갱신 — 8/5 반려 후)

반려 사유가 "전체 품질"이었으므로 그동안의 개선(T-43 비주얼, T-44 숫자 가독성, T-45 플레이 중 온보딩,
T-46 결과 화면 흐름, T-47 초반 페이싱, T-48 스킨, T-51 데일리 미션)에 더해, 12/17 그래픽·사운드 대폭 강화
(T-54 WebGL 블룸·블랙홀 렌즈, T-55 파티클·스킨별 꼬리·연출, T-56 적응형 음악·효과음, T-57 UI 모션)를 반영한 새 빌드로 다시 제출한다.

> ⚠️ **기존(반려된) 게임을 수정하지 말고 `Add a new game`으로 새로 제출한다.** (12/18 정정)
> CrazyGames FAQ "Can I submit a game again if it didn't make it through the first time?" 원문:
> "Absolutely, as long as you've made clear improvements to the game … Before resubmitting **(as a new submission)**,
> check your game against those three points" — 세 가지 = 분명한 목표, 매끄럽고 다듬어진 플레이, 바로 이해되는 온보딩.
> 작은 수정만으로 다시 내면 결과가 같을 가능성이 높다고 명시돼 있다.

1. 개발자 포털에서 `Add a new game` → HTML5 → 새 빌드 업로드: `dist/index.html` + `dist/privacy.html` 두 파일을 압축 없이 함께 선택 (CrazyGames는 zip을 받지 않음: "Archive files are not supported.", 12/19 확인)
2. 커버 3종 업로드: `covers/` (굵은 타이틀 + 오브·스파크·스파이크로 장르가 보이게 새로 제작, 12/17 리본 꼬리·빛 번짐 반영)
3. 프리뷰 영상 2종 업로드: `preview/` (커버로 시작 → 스파크 러시·블랙홀·피버·듀얼 오빗/혜성, 스킨 4종 노출, 12/17 WebGL 효과 최고 품질로 재촬영)
4. 설명·조작법은 아래 6번 최신 문구, Category/Tags는 T-40 때와 같게(Arcade / Avoid · Skill · 1 Player · Obstacle · Survival)
5. 개발자 메모(심사자에게 전달되는 칸이 있으면)에 8/5 반려 이후 달라진 점을 구체적으로 적기
6. QA 도구로 미리보기 → 제출
7. 통과 시 Basic Launch(7~21일): 평균 플레이시간·D1 리텐션·1분 전환율·썸네일 CTR 4개 지표로 평가
   - Basic Launch 재시작은 게임당 1회, 시작 후 7일 안에만 가능(이후 통계만 반영) → 초반 지표가 나쁘면 고친 뒤 쓰는 카드로 남겨둘 것

**12/14 요구사항 원문 확인 결과**: Basic Launch는 SDK 불필요(Full Launch 선정 시 필수), 광고는 SDK로만
허용(우리는 광고 없음), 용량 50MB 이하(170KB), SDK 외 개인정보 수집 시 새 플레이어에게 막지 않는
개인정보 안내 필요 → 홈 화면·닉네임 창에 안내 문구 추가 완료. iOS 오디오 interrupted 재개 처리 추가.

### 5-1. CrazyGames (1순위 — 트래픽·수익 모두 가장 큼)

1. https://developer.crazygames.com/ 에서 개발자 계정 생성
   - 계정은 **기존 자산 소유 계정**(GA4·AdMob·Supabase와 동일)으로 통일 권장
2. `Add a new game` → HTML5 선택
3. **게임 빌드**: `dist/index.html`, `dist/privacy.html` 두 파일을 압축 없이 업로드 (zip은 거부됨)
4. **커버 3종** 업로드: `covers/` 안의 1920x1080 / 800x1200 / 800x800
5. **메타데이터**: 아래 6번 문구를 그대로 붙여넣기
6. QA 도구(Developer Portal 내 Quality Assurance Tool)로 자체 점검 후 제출
7. 심사 대기 — 통과 시 Basic Launch로 공개됨(SDK 없이도 가능).
   추후 SDK 붙이면 Full Launch + 광고 수익 배분

> ⚠️ **SDK 관련**: 지금은 SDK 없이 Basic Launch로 먼저 올리는 걸 권합니다.
> 심사 통과 여부와 초기 반응을 본 뒤 SDK(광고) 연동을 붙이는 게 순서상 안전합니다.
> SDK 연동이 필요해지면 그때 제가 코드 작업을 맡겠습니다.

### 5-2. Newgrounds (2순위 — 심사 게이트 없이 즉시 공개)

1. https://www.newgrounds.com/ 계정 생성 → `Submit` → `Game`
2. `revolv-portal.zip` 업로드 (HTML5 게임으로 등록)
3. 썸네일: `revolv-cover-800x800.png` 사용
4. 설명: 6번 문구 사용 / 태그: `arcade, one-button, high-score, minimalist, endless`

즉시 공개되므로 **CrazyGames 심사를 기다리는 동안 트래픽을 먼저 확보**할 수 있습니다.

### 5-3. 이후 검토 (지금은 보류)

- **GamePix / GameDistribution**: 승인 난이도 낮고 여러 사이트로 재배포됨. CrazyGames 결과 본 뒤 판단.
- **Poki**: 외부 네트워크 요청이 기본 차단이라 **Supabase 리더보드가 막힘**. 16:9 강제 요구도 있음.
  지금 구조로는 부적합 — 별도 대응이 필요해 후순위.

---

## 6. 제출용 문구 (영문 — 그대로 복사)

### Title
```
REVOLV
```

### Short description (한 줄)
```
One tap flips your orbit. Collect sparks, dodge spikes, chase the world record.
```

### Description
```
REVOLV is a one-tap arcade game built around a single decision, made over and over:
reverse your orbit — or don't.

Your orb circles a central core. Tap anywhere to flip its direction. Collect sparks to
build your combo, dodge the spikes, and survive. That's the whole game — and it takes
about four seconds to learn.

Runs last from thirty seconds to a couple of minutes, which is roughly long enough to
say "one more try" about fifteen times.

THE SCORE HIDES THINGS
Push your score high enough and the game starts changing around you:
- 1,000 — Spark Rush: extra sparks flood your orbit
- 3,000 — Black Hole: your orbit collapses inward
- 8,000 — Supernova Fever: double score and a shower of sparks
- 12,000 — Dual Orbit: a second ring unlocks
- 19,000 — Comet Zone: telegraphed projectiles cut straight through your path
A progress bar always shows how close the next event is.

DAILY MISSIONS & ORB SKINS
Three new missions every day. Clear them all to build a streak and earn exclusive
mission skins — or beat your best score to unlock six more orbs, up to the
color-shifting Prism.

SKILLS
Charge and fire a Shield to smash through spikes, or a Magnet to pull in every spark
on the orbit at once. Knowing when to spend them is most of the skill ceiling.

STARDUST & UPGRADES
Every run turns your sparks into Stardust. Spend it between runs on permanent upgrades —
longer Shield, faster recharges, a wider combo window, a once-per-run Second Chance —
or on any orb skin you haven't unlocked yet. Upgrades are capped, so the leaderboard
still comes down to skill.

GLOBAL LEADERBOARD
Every run is ranked against players worldwide. Pick a nickname once and your best score
is tracked automatically — no account, no sign-up.

FEATURES
- No install, no account — plays instantly in your browser
- Works on desktop and mobile, portrait or landscape
- An adaptive soundtrack that builds with your combo, fever and black hole moments
- Progress saved in your browser
- English and Korean
```

### Instructions / Controls
```
Tap the screen (or click, or press SPACE) to reverse your orbit direction.
Collect the sparks. Avoid the spikes.
Q — Shield (smash through spikes)
E — Magnet (pull in every spark)
S — Switch orbit (after Dual Orbit unlocks)
On mobile, use the on-screen buttons.
```

### Category / Tags
```
Category: Arcade  (2순위: Casual)
Tags: arcade, one-button, hyper-casual, high-score, minimalist, endless,
      reflex, score-attack, singleplayer, space
```

---

## 7. 후속 개선 후보 (지금은 미적용)

1. **Google Fonts 외부 의존 제거** — 현재 Megrim/Orbitron/Gothic A1 을 fonts.googleapis.com 에서
   불러온다. 폰트 로드가 실패해도 게임은 돌아가지만 폴백 폰트로 렌더된다. 포털 환경에서 로딩
   속도·안정성을 높이려면 서브셋을 인라인 임베드하는 편이 낫다. (Poki 대응 시에는 **필수**)
2. **CrazyGames SDK 연동** — Full Launch 및 광고 수익 배분 조건. Full Launch 선정 시 필수
   (Gameplay start/stop 이벤트, 진행 저장은 Data 모듈, 계정 연동은 User 모듈). 선정 후 착수.
3. **포털별 리더보드 표기** — 유입이 늘면 platform 컬럼처럼 유입 채널을 구분해 저장하는 것도 검토.
