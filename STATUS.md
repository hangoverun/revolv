# REVOLV 프로젝트 현황판 (STATUS.md)
> 최종 갱신: 2026-12-02 (28차) | 갱신 주체: PM (CrazyGames 반려 대응 1차: T-44·T-45·T-46)
> 규칙: 모든 작업 상태는 이 파일이 기준. "완료" = 코드 작성 + push + 배포 확인까지 끝난 상태.

## 🚨 장애 발생·복구 (8/2) — Supabase 프로젝트 일시정지로 리더보드 3일 이상 마비
- 진행중 항목 점검 중 RANK 버튼 클릭 시 "Could not load the leaderboard" 오류 확인. 원인 추적 결과 Supabase REST 엔드포인트(`ipuxxeypzmhpqqwjdooc.supabase.co`) 자체가 응답 없음(최초엔 연결 자체 실패, 이후 Cloudflare 521 Web server is down)
- Supabase 상태 페이지는 전체 장애 없음(All Systems Operational) → 이 프로젝트만의 문제로 판단. 무료 플랜은 일정 기간(통상 7일) API 호출이 없으면 자동 일시정지(pause)되는 정책이 있음
- Wan님 확인 결과 **7/31부터 pause 상태였음**. 대시보드에서 resume 처리 → 8/2 정상화 확인(리더보드 정상 로드, 1위 Com 160,710점 등 실데이터 확인)
- **영향**: 7/31~8/2 사이 리더보드에 접속한 유저는 전원 오류만 봤을 것 → "리더보드 피드백 3건" 트리거가 0/3에 머문 원인 중 하나일 가능성
- **재발 방지 필요**: 현재 별도 조치 없으면 다시 7일 비활성 시 pause됨. Phase 3.5 후보에 주기적 핑(예: GitHub Actions cron으로 REST 엔드포인트 정기 호출) 추가 검토 필요

## 📬 8/2~11/30 공백기 메일 확인 결과 (11/30)
- **CrazyGames 반려(8/5)**: 품질 기준 미달 판정. 11/30 품질 가이드라인 원문 대조 + Playwright 실화면 분석 → 개선 과제 T-43~T-49 도출(📋 예정 참조). 전략: 개선 후 재제출
- **Newgrounds**: 공개 URL(portal/view/1045030) 접속 시 "That submission doesn't exist". 12/2 Wan님 확인 결과 프로젝트 상태 **Un-Published**(Created/Modified 모두 8/2), 운영진 메시지·삭제 알림 메일 없음. 원인 미확인(심사 투표 탈락 또는 공개 절차 미완료 추정) → 현재 Newgrounds 노출 0
- **리더보드 실데이터(11/30 조회)**: 누적 24명, 8/2 이후 신규 **2명**(8/27·9/11, 모두 모바일). Newgrounds 공개 후 5주간(8/2~10/6) 유입 사실상 0. 10/6~11/30은 리더보드 정지로 데이터 없음
- **Supabase**: 'going to be paused' 경고 메일 여러 차례 → 10/6 pause. 11/30 restore 완료(T-41)
- **⚠️ Netlify 10/11 Free 플랜으로 다운그레이드**: 월 300크레딧, 초과 시 프로젝트 전체 정지. **Wan님 의도한 다운그레이드**(유입 증가로 필요해지면 재업그레이드) → 배포 횟수를 아껴야 함(작업을 모아서 PR 1개로 머지, 하트비트 커밋은 `[skip ci]`로 배포 없음)

## 📉 성장 진단 (8/2) — 유입 정지, 리텐션은 정상

**한 줄 결론: 게임은 문제가 없고 유입 채널이 전멸했다.**

**트래픽 실측**
- GA4(Netlify+GitHub) 최근 30일: 활성 75명 / 이벤트 3.2천
- GA4 **최근 7일: 활성 2명 · 신규 1명 · 이벤트 21건** (전주 대비 -66~75%)
- 일별 그래프상 **7/14 이후 완전 평탄(≈0)** — 3주째 신규 유입 없음
- itch 30일: Views 81 / Plays 32 / **별점 0 · 댓글 0 · 컬렉션 0**
- GA4 동종업계(아케이드·코인게임) 30일 중앙값 95명 대비 REVOLV 75명 — 숫자만 보면 중앙값 근처지만
  **전량이 7/5~7/13에 몰린 과거 유산**이고 현재 유입률은 0

**리더보드 실데이터(등록 22명) 가입일 분포 — 유입 곡선이 그대로 보임**
7/11 3명 → **7/12 11명(피크, devlog #3 효과)** → 7/13 2명 → 7/14 3명 → 7/15 1명 → 7/18 1명 → 7/24 1명 → **7/25~8/2 0명**

**그런데 리텐션 지표는 건강함 (중요)**
- 22명 중 **8명이 이후 재접속해 자기 최고기록을 갱신**(updated_at > created_at). Ungtum은 5일 뒤 재방문
- 상위권 플레이타임 85~252초 — 한 판 30초~2분 게임에서 연속 플레이했다는 뜻
- 플랫폼 분포: 모바일 17 : PC 5 (**모바일 77%**)
- → **"들어온 사람은 잘 논다. 들어오는 사람이 없다."** 병목은 제품이 아니라 유입

**원인 분석**
itch 태그는 이미 9개(arcade/hyper-casual/one-button/score-attack 등)로 최적화되어 더 손댈 게 없다.
문제는 **REVOLV가 올라가 있는 채널 자체에 트래픽이 없다는 것** — itch.io는 무명 게임에 월 81뷰를 주는 곳이고,
개인 인스타·카톡·레딧은 한 번 쏘면 몇 시간 내 꺼진다. 7/12 피크도 devlog가 만든 일회성 스파이크였다.
→ **대응: 트래픽이 있는 곳(웹게임 포털)으로 게임을 옮긴다. T-39 참조.**

**참고**: 상위 1위 Com(160,710점 / 105초, 초당 1,530점)은 2위권(초당 780~1,080점) 대비 이례적으로 높다.
명백한 조작 수준은 아니나 Phase 3.5(부정방지 정교화) 착수 시 첫 번째 검토 대상으로 기록해 둔다.

## ✅ 배포 블로커 해제 (7/11) — Netlify Personal 업그레이드 완료
- 사용자가 Netlify Personal 플랜($9/월, 월 1000크레딧)으로 업그레이드 완료, 프로덕션 배포 정상 재개
- T-33, T-34 push + 배포 확인 완료 → 완료 처리 (아래 완료 테이블 참조)
- 1인 개발 + 낮은 배포 빈도 특성상 월 1000크레딧(≈66회 프로덕션 배포)이면 당분간 충분할 것으로 예상 — 다만 트래픽 급증(홍보 효과) 시 대역폭 크레딧도 함께 소모되니 참고

## 🚨 로드맵 위치 — Phase 3 완료, Phase 4 준비
- Phase 1 (웹 배포) ✅ 완료
- Phase 2 (검증 & 폴리시) ✅ 사실상 완료, 관찰 지속
- **Phase 3 (글로벌 랭킹) ✅ 완료 (7/11 공개 배포, Netlify+itch.io 정상 작동 확인)**
  - 트리거(3개 중 1개 충족 시 성립): 주간 game_start 150+ **(126/150, 84%, 미충족)** / 주간 재방문 10+ **(10명, ✅ 충족 — T-30 확정)** / 리더보드 피드백 3건 **(0/3, 미충족)**
  - 확정 설계 4건: 닉네임=1회 입력 후 저장 / 노출=상위100+내순위 / 부정방지=절대상한(score cap)+RPC전용쓰기(MVP), 정교한 검증은 Phase 3.5로 연기 / 저장정책=게스트당최고기록만(A) / Supabase소유=기존자산소유계정 / 공개오픈=백엔드 완성 즉시
  - 상세 설계·SQL은 **PHASE3_LEADERBOARD_DESIGN.md** 참조
  - 참고 사례: Spherun(리더보드+게스트→계정 전환 UX)
  - **Phase 3.5 후보**: 리더보드 실제 데이터가 쌓이면 부정방지 기준 정교화 재검토
  - **Phase 3.5 후보 (8/2 추가)**: Supabase 무료플랜 자동 pause 재발 방지용 주기적 핑 설정(장애 이력 참조)
- Phase 4 (안드로이드 앱 + AdMob) — 착수 대기
- Phase 5 (iOS) — 이후

## 📊 7/11 지표 스냅샷 (GA4 + itch 대조)
**netlify/GitHub (GA4, 7/3~7/11)**
- 주간 game_start: **126/150 (84%)**
- 총사용자 47명 → game_start 27명(57.5%) → game_over 23명(완주율 85%) → milestone 도달 19명(도달률 70%)
- milestone 총 164건 / 도달유저 19명 = **1인당 평균 8.6회 재도달** → 반복 플레이 루프 작동 확인
- 재방문 사용자 수치: **10명 (7/5~7/11, 7일 정확 재확인 완료, 9일 창 확인치와 일치 — 신뢰도 높음). Phase 3 트리거 충족 ✅**
  - 추이: 7/7 피크(15명) → 점감 → 7/10 소폭 반등(8명) → 7/11 유지 흐름

**itch (대시보드, 최근 30일)**
- 누적 Views 66 / Browser Plays 스파이크 7/7~7/10 집중
- Referrer 확인 유입 5건(IG 2, FB 2, itch profile 1) = 약 8%, **나머지 92% 출처 불명(카카오톡·Reddit 인앱 등 리퍼러 소실 구조적 한계)**
- → T-20은 itch에 한해 "정확 귀속"이 아닌 "타이밍 상관관계 추정" 수준으로 운용 (PM 승인)

## ✅ 완료 (검증됨)
| ID | 작업 | 비고 |
|---|---|---|
| T-01~T-27 | (이전 갱신 참조) | 웹배포·GA4·SEO·itch런칭·유저피드백3건·devlog#1~3 등 전부 완료 |
| T-28 | r/playmygame 생존 확인 | 스팸필터 해제 확인됨, 게시 유지중 |
| T-33 | 게임오버 화면 SHARE/COPY 버튼 재시작 오작동 수정 | `.share-btn`이 전역 pointerdown 예외 목록에 없어 재시작 로직이 먼저 실행되던 버그. 7/11 push+배포 확인 완료 |
| T-34 | SHARE SCORE / COPY LINK 콘텐츠 분리 + 이미지 공유 강화 | COPY LINK는 순수 링크만 복사하도록 분리, SHARE SCORE는 결과 이미지 공유 폴백 경로 보강. 7/11 push+배포 확인 완료 |
| T-30 | GA4 재방문 사용자 수치 확인 | 주간 재방문 10명 확정(7일 재검증 완료), Phase 3 트리거 1건 성립 |
| T-29 | Supabase 글로벌 리더보드 (Phase 3) | 스키마+RPC(submit_score/my_rank) 구축, index.html 연동(닉네임 등록+상위100+내순위 UI), 배경 겹침 가독성 버그 수정. Netlify+itch.io 양쪽에서 정상 작동 및 상호 연동 확인(7/11) |
| T-35 | 음소거(🔊) 버튼 무반응 버그 수정 | 근본원인: btn-sound에 이벤트 리스너 미바인딩 + setMuted가 죽은 코드(BGM.nodes) 참조 + BGM 볼륨 복원 경로 4곳이 muted 무시. applyMusicVol() 헬퍼로 통일. 7/11 배포 완료 |
| T-36 | 개인정보처리방침 개정 (리더보드 반영) | privacy.html 한/영 9개 섹션으로 재작성(동종업계 벤치마킹 반영해 슬림화), 닉네임 입력화면 공개 경고 추가. 7/11 Netlify+itch.io 배포 완료 |
| — | Devlog #3 발행 (글로벌 리더보드 오픈) | 영문 작성(기존 devlog 관례), "itch.io+Netlify 리더보드 공유" 각도로 PM 초안 작성 → Wan 발행. [링크](https://playrevolv.itch.io/revolv/devlog/1587171/youre-now-competing-with-the-whole-world-) |
| T-37 | Supabase 프로젝트 일시정지 장애 복구 | 7/31 자동 pause(무료플랜 비활성 정책) → 리더보드 조회 전면 불가 → 8/2 Wan님이 대시보드에서 resume, 정상화 확인. 상세는 하단 T-37 상세 참조 |
| T-38 | Supabase 재pause 방지 자동 핑 | `.github/workflows/supabase-keepalive.yml` 추가 — 매일 UTC 03:00(KST 정오) `GET /rest/v1/scores?select=score&limit=1` 호출로 7일 무활동 pause 카운트다운 리셋. index.html에 이미 하드코딩된 공개용(publishable) anon key 재사용 (RLS 읽기전용이라 노출 안전). 실패 시 워크플로 자체가 실패 처리되어 Actions 탭/이메일로 확인 가능 |
| T-39 | 웹게임 포털 입점 패키지 제작 | 포털 규정 대응 빌드(42KB)+커버 3종(1920x1080/800x1200/800x800)+영문 스토어 문구+제출 가이드 완성. Playwright 자동검증 13/15 통과(잔여 2건은 검증 샌드박스의 외부도메인 차단이 원인). `portal/` 폴더 및 **PORTAL_SUBMISSION.md** 참조. 계정 생성·업로드는 Wan님 진행 대기 |
| T-40 | CrazyGames·Newgrounds 제출 | CrazyGames: 8/2 제출 → **8/5 반려**(사유: "The overall quality of the game does not yet meet the expectations of our platform" — 품질 가이드라인 미달. 버그/저작권/연동 문제가 아닌 품질 판정). Newgrounds: 8/2 즉시 공개 완료 → https://www.newgrounds.com/portal/view/1045030 . 프리뷰 영상 2종은 PM이 Playwright로 제작(`portal/preview/`). 상세는 하단 T-40 상세 참조 |
| T-41 | keepalive 워크플로 60일 자동 비활성화 대응 | 10/2 이후 워크플로 정지(GitHub 정책: 공개 저장소 60일 무커밋 시 schedule 비활성화) → Supabase 재pause(**10/6 pause 확인 메일**, 약 8주 리더보드 불통 — 사전 경고 메일 다수 수신했으나 미확인). 11/30 Wan님 restore + 워크플로 Enable. `repo-keepalive` job(45일 무커밋 시 `[skip ci]` 하트비트 커밋) 추가, ping 실패 원인 로깅 보강. PR #1 머지 후 main에서 수동 실행 성공(run #65) 확인 |
| T-42 | 아이패드 작업 체계 전환 | PROJECT_NOTE.md '작업 환경' 섹션(클라우드 세션 → PR → 아이패드 머지 → 자동 배포, itch 아이패드 업로드 절차), NEW_CHAT_STARTER_PROMPT.txt 재작성, `revolv-itch.zip` 현재 빌드로 재생성. PR #1 머지. itch 게시본에 RANK 버튼·리더보드 조회 정상 확인(11/30, Wan님) |

## 🔶 진행중
| ID | 작업 | 담당 | 다음 행동 |
|---|---|---|---|
| T-31 | r/LetsPlayMyGame 리포스트 생존 확인 | 홍보팀 | 7/11 게시, 추후 확인 |
| T-32 | 카카오톡 지인 유입 간접 확인 | 홍보팀 | 지인에게 별점/댓글 요청 (귀속불가 채널 유일 확인수단) |
| T-18 | Reddit 카르마 빌드업 | 홍보팀 | 진행중 |
| T-44 | 숫자 가독성 | PM | 숫자(0~9)만 Oxanium 서브셋 폰트로 대체(Orbitron의 사선 0 제거), DOM·캔버스·공유이미지 모두 적용. **PR #2 머지 대기** |
| T-45 | 플레이 중 온보딩 | PM | 게임 정지 텍스트 카드 3장 제거 → 첫 판에 실제 스파이크 앞에서 오브 감속·정지 + '탭해서 방향 전환!' + SKIP(키보드 기기는 'TAP / SPACE'). 스킬은 첫 충전 시 버튼 옆 말풍선(게임 정지 없음). **PR #2 머지 대기** |
| T-46 | 첫 게임오버 흐름 | PM | 결과를 가리던 자동 닉네임 팝업 제거 → 결과 화면 안 '세계 랭킹에 등록' 버튼(닉네임 있으면 숨김, 자동 제출 유지). **PR #2 머지 대기** |
| T-50 | itch.io 업로드 자동화 | PM/Wan | butler + itch API 키(클라우드 환경 Network secret)로 클라우드 세션에서 직접 업로드. `scripts/itch-push.sh` 추가. 12/6 첫 push 성공(html5 채널 upload #21141558, 버전 2026.12.06-3413e22). **남은 행동(Wan)**: itch 편집 화면에서 새 업로드에 'played in the browser' 체크 + 기존 수동 업로드 삭제 → 게임 페이지 확인 |

> **T-33 상세**: 원인은 전역 `pointerdown` 리스너가 `.btn`/`.skill` 클래스만 예외 처리하고 SHARE/COPY 버튼의 실제 클래스(`.share-btn`)는 누락 — 버튼 탭 시 `click` 핸들러(공유 로직)보다 `pointerdown`이 먼저 발동해 게임오버 화면의 재시작 로직(`primaryAction`)이 실행됨. `.share-btn`을 예외 목록에 추가해 해결. `shareScore`/`copyToClipboard` 자체 로직은 기존부터 정상이었음.

> **T-34 상세**: (1) COPY LINK가 SHARE SCORE와 동일한 전체 캡션 텍스트를 복사하던 버그 수정 — `SHARE_URL` 상수를 신설해 COPY LINK는 순수 링크(`https://playrevolv.netlify.app`)만 복사하도록 분리. (2) SHARE SCORE는 결과 이미지(REVOLV 로고+점수+CTA 카드)를 Web Share API 파일 공유로 우선 전달하도록 유지하되, 파일 공유 미지원 환경(주로 PC 브라우저)에서 텍스트만 공유되어 이미지가 누락되던 폴백 경로를 수정 — 이제는 이미지가 항상 새 탭에 열려 저장/공유 가능하고 캡션은 클립보드에 별도 복사됨.

> **참고(7/11)**: GA4 탐색에서 "사용자 의사 ID"를 측정기준으로 검색해도 결과 없음 — REVOLV 총사용자(47명)가 적어 GA4 개인정보 임계값(data thresholding)이 사용자 식별 차원을 숨기는 것으로 추정됨. 향후 유저 단위 세부 분석이 필요할 때 이 한계를 먼저 고려할 것 (대안: BigQuery Export 연동).

> **T-29 구현 상세(7/11)**: 시작화면·게임오버화면에 🏆 RANK 버튼 추가 → 상위100+내순위 리더보드 오버레이. 최초 게임오버 시(닉네임 없으면) 0.9초 후 닉네임 등록 오버레이 자동 노출, "나중에 하기" 선택 시 이후 자동 재노출 안 함(RANK 버튼으로 언제든 등록 가능). 닉네임 있으면 매 게임오버마다 조용히 자동 제출(신기록일 때만 서버가 갱신). 리더보드/닉네임 오버레이가 열려있는 동안 배경 탭으로 인한 재시작 오작동 방지 처리 포함. Supabase 자격증명(URL/publishable key)은 index.html에 하드코딩(공개 키라 안전, RLS+RPC가 실제 보안 경계).

> **T-36 상세(7/11)**: 리더보드 도입으로 데이터 처리 성격 변경됨(로컬 저장 → 서버 저장 + 공개 표시). privacy.html을 한/영 이중언어 9개 섹션으로 재작성 — 수집항목/이용목적/보유기간/처리위탁(Supabase 서울리전·GA4·Netlify·itch)/제3자제공/이용자권리/아동/안전성조치/문의.
> **동종업계 벤치마킹 결과 반영**: PolyTrack(브라우저 하이퍼캐주얼+공개 리더보드+itch.io 배포, REVOLV와 거의 동일 구조)은 아동 조항이 아예 없음. 반면 Hyper-Casual.Games·CasualGamerInc 등은 1~2문장 수준으로 둠. → 초안의 과도했던 아동 조항을 업계 표준 수준(2문장)으로 축소, 전체 섹션도 슬림화. 닉네임 공개 경고는 RageQuitGames·OE Games 등이 동일하게 두고 있어 유지(모범사례 검증됨). 처리위탁 표·보호책임자·KISA 연락처는 한국 PIPA 요구사항이라 유지(PolyTrack은 비한국 사업자라 불필요했던 것).
> 게임 내 닉네임 입력화면에도 "닉네임은 모든 플레이어에게 공개되니 실명·이메일 등 개인정보 사용 금지" 경고 추가.
> ⚠️ **법률 검토 권장**: 본 방침은 PM(Claude)이 작성한 것으로 법률 자문이 아님. 실제 개인정보를 수집·공개하는 서비스이므로 전문가 검토 권장.

> **리더보드 초기 관찰(7/11, devlog 발행 직후)**: 20명 등록 확인(스크린샷). 11위 35,210점 ~ 20위 10점까지 완만한 분포, 이상치(비정상 점수) 없음. 절대상한 외 부정방지 장치가 없는 상태이므로 계속 육안 모니터링 필요 — 이상 발견 시 Phase 3.5(부정방지 정교화) 조기 착수 검토.

> **T-37 상세(8/2)**: Cowork 세션에서 로컬 저장소(`C:\SWS\revolv`)에 직접 연동해 진행 상황을 인수인계받는 과정에서, "진행중 항목 점검" 요청에 따라 실제 배포 사이트(playrevolv.netlify.app)의 RANK 버튼을 눌러본 결과 "Could not load the leaderboard" 오류 재현. index.html의 `fetchLeaderboard()`는 Supabase REST(`/rest/v1/scores`, `/rest/v1/rpc/my_rank`)를 fetch로 직접 호출하는 구조(SDK 미사용)라, 원인 파악을 위해 해당 엔드포인트에 브라우저로 직접 접속 — 처음엔 네트워크 요청 자체가 잡히지 않는 완전 연결 실패, 이후엔 Cloudflare 521(origin host down)로 전환되는 것을 확인. Supabase 상태 페이지는 전체 정상이라 프로젝트 단위 문제로 특정. Wan님이 Supabase 대시보드에서 직접 확인 → **7/31부터 pause 상태**였음을 확인 후 resume 처리. Resume 직후엔 Cloudflare 521이 잠시 유지되다(오리진 기동 과도기) 약 1~2분 내 완전 정상화됨 — REST 엔드포인트가 실제 스코어 데이터(1위 Com 160,710점 등)를 정상 반환, 게임 내 RANK 버튼도 정상 작동 확인.
> ⚠️ **재발 가능성**: pause 정책 자체가 해제된 것이 아니라 이번엔 수동으로 resume한 것뿐이므로, 이후 7일 이상 API 호출이 없으면 다시 pause될 수 있음. 근본 해결을 위해 Phase 3.5 후보로 주기적 핑(예: GitHub Actions 등에서 하루 1회 REST 엔드포인트 호출) 추가 필요.

> **T-39 상세(8/2)**: CrazyGames는 **독점을 요구하지 않아**(공식 FAQ: 이미 itch.io/Steam 등에 출시된 게임도 배포 권리만 있으면 등록 가능) 기존 Netlify·itch 채널을 유지한 채 병행 가능. 포털 규정("게임 내에서 외부 게임·플랫폼으로 유도 금지, 단 개인정보처리방침 링크와 메뉴 내 커뮤니티 링크는 예외")에 맞춰 원본에서 4가지만 변경한 별도 빌드를 생성: (1) `SHARE_URL`(netlify 주소) 제거, (2) COPY LINK 버튼 제거(유일 기능이 외부 URL 복사였음), (3) 결과 공유 이미지 하단의 `playrevolv.netlify.app` → `ONE TAP · REVERSE ORBIT`, (4) canonical/og:url 메타 제거. **게임 로직은 무변경** — gameOver/update/submitScore/fetchLeaderboard/openBoard 및 리더보드 코드 블록 전체가 원본과 바이트 단위 동일함을 검증.
> 변환은 `portal/build_portal.py`로 자동화되어 있어, 게임 업데이트 시 원본 index.html에 스크립트만 다시 돌리면 포털 빌드가 재생성된다(원본은 손대지 않음).
> **규정 충족 확인**: 초기 다운로드 42KB(모바일 홈 노출 기준 20MB를 압도적 충족) / 상대경로만 사용 / 마우스·키보드·터치 지원 / `user-select:none` 및 iOS AudioContext resume 이미 적용되어 있었음 / 자체 전체화면 버튼 없음 / 영문 로컬라이제이션 보유 / 1클릭 게임 진입 / PEGI12 / privacy.html 동봉.
> **커버 3종**은 Revolv.png 키아트(타이틀 외 문구 없음 — CrazyGames는 커버에 "Play now" 등 부가 문구를 금지)에서 `portal/make_covers.py`로 생성.
> **보류**: Poki는 외부 네트워크 요청이 기본 차단이라 Supabase 리더보드가 막히고 16:9 강제 요구도 있어 현재 구조로는 부적합 → 후순위. GamePix·GameDistribution은 CrazyGames 결과 확인 후 판단.
> **후속 후보**: Google Fonts 외부 의존(Megrim/Orbitron/Gothic A1) 제거 — 폰트 로드 실패 시 폴백으로 렌더되며, Poki 대응 시에는 필수 작업.

> **T-40 상세(8/2)**: CrazyGames Details 단계에서 Category/Tags는 자유 입력이 아니라 정해진 목록 중에서만 고를 수 있는 컨트롤드 보캐뷸러리임을 실제 폼에서 확인 — 애초 `PORTAL_SUBMISSION.md`에 초안으로 적어둔 "arcade/one-button/hyper-casual/space" 등은 선택 자체가 불가능한 항목들이었음. 실제 제공 목록을 확인해 Category: **Arcade**, Tags: **Avoid · Skill · 1 Player · Obstacle · Survival** 로 최종 선택(핵심 동작=스파이크 회피, 반사신경 기반, 싱글플레이, 생존형 엔드리스 루프를 가장 정확히 반영).
> Details 단계에서 **Preview videos(가로/세로, 필수)** 요구사항을 새로 발견 — 포털 패키지 준비 시 누락되어 있었음. `docs.crazygames.com/requirements/game-covers` 확인 후 스펙(가로 1920x1080·세로 1080x1620, 15~20초, 무음, 정적 커버로 오프닝, 최대 50MB) 맞춰 제작. 무작위 클릭 대신 게임 내부 상태(`P.angle`/`P.dir`/`items`)를 Playwright로 직접 읽어 스파이크 충돌 직전에만 반전시키는 방식으로 녹화 — 덕분에 실제 콤보·스코어가 쌓이는 플레이 화면 확보(최종 콤보 x3~x7). `portal/preview/`, `portal/record_preview2.js` 참조.
> 브라우저 탭이 중간에 닫히는 사고가 있었으나 CrazyGames 드래프트는 서버에 저장되어 있어 유실 없이 이어서 제출 완료. 제출일 8/2, 상태 AWAITING REVIEW.

> **T-40 완료 상세(8/2)**: CrazyGames는 Details 단계까지 Wan님이 직접 마무리해 제출 완료(브라우저 탭이 중간에 닫혔지만 드래프트는 서버 저장되어 유실 없음) — 현재 AWAITING REVIEW, 결과는 이메일 통보 예정. 병행해서 Newgrounds도 같은 날 제출: 프로젝트 옵션 중 Touchscreen friendly만 체크(Gamepad/iFrame scrolling/SharedArrayBuffer는 해당 없어 미체크), Allow Embedding 체크(노출 극대화 목적), Login 요구·전체화면 버튼 숨김·Award 옵트아웃·projectVars는 전부 미체크(진입장벽·노출기회 축소 방지), Publish on 날짜는 비워 즉시 공개로 발행 → **https://www.newgrounds.com/portal/view/1045030** 로 공개 완료.
> 이제 웹게임 포털 2곳(CrazyGames 심사중 + Newgrounds 공개) 모두 제출 완료 상태. **다음 관찰 포인트**: Newgrounds 유입이 GA4/리더보드 신규 등록에 잡히는지 며칠 지켜볼 것 — 3주째 0이던 신규 유입 회복 여부의 첫 신호가 될 수 있음.

## 📋 예정
| ID | 작업 | 시점 |
|---|---|---|
| T-19-2 | Instagram 5번째 피드 | 챌린지 반응 기반 소재 기획 + 공유 버튼 정상화(T-33/T-34) 언급 반영 |
| T-27 | Long-form devlog (BGM원리/난이도삼질기) | 다음 업데이트 확정 시 PM 작성 |
| T-43 | 🅿1 플레이 화면 비주얼 강화 | CrazyGames 반려 대응 핵심. 얇은 링+점 몇 개뿐인 빈 화면 → 코어 발광/애니메이션, 링 두께·글로우·눈금, 성운 배경, 아이템·파티클 확대, 수집/충돌 피드백 강화. 가이드라인 "Graphics should be of high quality / attractive visuals" |
| T-47 | 🅿2 초반 페이싱 | 첫 이벤트 5,000점(자동플레이 기준 1분+)까지 같은 화면 반복 → 첫 이벤트를 앞당기고 60초 내 변화 2~3회, HUD에 다음 목표 진행 바. 가이드라인 "well-paced / no repetitive tasks / clear goals" |
| T-48 | 🅿3 메타 진행 | 마일스톤 달성으로 오브 스킨 해금 또는 미션 — 재방문 동기. 가이드라인 "clear goals" |
| T-49 | 🅿3 CrazyGames 재제출 준비 | SDK 연동 필요 여부(Technical/Advertisement 요구사항) 확인, 커버·영상 재제작, 재제출 |

## 🚫 종결/보류
| ID | 작업 | 사유 |
|---|---|---|
| T-17 | 디시인사이드 | 보류 |
| — | Measurement Protocol | 보류, Phase 3 진행하며 재검토 가능성 상향 |
| T-21, T-22 | netlify.toml / 커스텀 도메인 | 각각 종결 / Phase 4 재검토 |

## 관찰 지표

**⚠️ 아래 7/11 수치는 이미 과거 값이다. 8/2 현재 실측은 「성장 진단(8/2)」 섹션 기준.**

| 지표 | 7/11 | 8/2 | 비고 |
|---|---|---|---|
| GA4 활성 사용자(최근 7일) | — | **2명** | 사실상 정지 |
| GA4 활성 사용자(최근 30일) | — | 75명 | 전량 7/5~7/13 유산 |
| 리더보드 신규 등록 | 20명 누적 | 22명 누적 (**9일째 신규 0**) | 유입 정지의 가장 명확한 지표 |
| itch Views / Plays (30일) | 66 / — | 81 / 32 | 별점 0 · 댓글 0 |
| 재방문(기록 갱신) 유저 | 10명 | 22명 중 8명 | **리텐션은 정상** |
| 밀스톤 도달률 / 완주율 | 70% / 85% | (7/11 값 유지) | 건강한 지표, 참고용 |

**다음 판단 기준**: T-40(포털 제출) 이후 유입이 회복되는지를 최우선으로 관찰.
포털에서 트래픽이 들어오기 시작하면 Phase 3.5(부정방지 정교화)와 Phase 4(수익화) 우선순위를 재검토한다.
