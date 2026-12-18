#!/usr/bin/env python3
"""
REVOLV — 웹게임 포털(CrazyGames / Newgrounds 등) 제출용 빌드 생성기

원본 index.html 을 읽어 포털 심사 규정에 맞춘 변형본을 만든다.
게임 로직은 건드리지 않고, 포털이 금지하는 "외부 플랫폼 유도" 요소만 제거한다.

변경 내용
  1) SHARE_URL(= playrevolv.netlify.app) 제거
     -> CrazyGames 규정: 게임 내에서 외부 플랫폼으로 유도하는 링크 금지
        (개인정보처리방침/이용약관 링크는 예외로 허용)
  2) COPY LINK 버튼 제거 (버튼의 유일한 기능이 외부 URL 복사였음)
  3) 공유 텍스트 끝의 빈 줄 정리

유지되는 것
  - SHARE SCORE(결과 이미지 공유): 외부 URL 없이 이미지만 공유 -> 규정 위반 아님
  - 리더보드(Supabase), GA4, 개인정보처리방침 링크, Instagram(메뉴 내 커뮤니티 링크)

사용법:  python3 build_portal.py <원본 index.html> <출력 index.html>
"""
import re
import sys


def patch(src: str) -> str:
    # ---- 1) SHARE_URL 무력화 + 포털 빌드 플래그 -----------------------------
    old_url = "const SHARE_URL = 'https://playrevolv.netlify.app';"
    assert old_url in src, "SHARE_URL 선언부를 찾지 못함 — 원본이 변경되었는지 확인"
    src = src.replace(
        old_url,
        "const PORTAL_BUILD = true;      // 웹게임 포털 제출용 빌드\n"
        "const SHARE_URL = '';           // 포털 규정상 외부 플랫폼 유도 링크 제거",
        1,
    )

    # ---- 2) COPY LINK 버튼 제거 --------------------------------------------
    btn_copy = re.compile(
        r"[ \t]*<button class=\"share-btn\" id=\"btn-copy\">.*?</button>\n", re.S
    )
    src, n = btn_copy.subn("", src)
    # T-59(12/18): 원본에서도 링크 복사 버튼을 없앰(공유 버튼이 대신함) → 0개면 그대로 통과
    assert n in (0, 1), f"COPY LINK 버튼은 0~1개여야 하는데 {n}개 매치됨"

    # 클릭 핸들러도 함께 제거 (버튼이 없어도 if 가드로 안전하지만, 죽은 코드 정리)
    handler = re.compile(
        r"if \(\$\('btn-copy'\)\) \$\('btn-copy'\)\.addEventListener\(.*?\n\}\);\n", re.S
    )
    src, n = handler.subn("", src)
    assert n in (0, 1), f"btn-copy 핸들러는 0~1개여야 하는데 {n}개 매치됨"

    # ---- 3) 공유 텍스트 꼬리 공백 정리 --------------------------------------
    old_text = "  const text = L[lang].shareText(score);"
    assert old_text in src, "shareScore 내 text 생성부를 찾지 못함"
    src = src.replace(
        old_text,
        "  const text = L[lang].shareText(score).replace(/\\s+$/, '');",
        1,
    )

    # ---- 4) 결과 공유 이미지에 찍히던 Netlify 주소 -> 중립 태그라인 ----------
    old_img = "  c.fillText('playrevolv.netlify.app', w/2, h - 36);"
    assert old_img in src, "공유 이미지의 주소 렌더링부를 찾지 못함"
    src = src.replace(
        old_img,
        "  c.fillText('ONE TAP \\u00B7 REVERSE ORBIT', w/2, h - 36);",
        1,
    )

    # ---- 5) iframe 안에서 무의미한 SEO 메타 제거 (canonical/og:url) ---------
    #        포털 페이지가 정본이므로 외부 사이트를 정본으로 가리키면 안 됨
    for pat in (
        r'<link rel="canonical" href="https://playrevolv\.netlify\.app/">\n',
        r'<meta property="og:url" content="https://playrevolv\.netlify\.app/">\n',
    ):
        src, n = re.subn(pat, "", src)
        assert n == 1, f"메타 태그 제거 실패: {pat}"

    return src


def main() -> None:
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    src_path, out_path = sys.argv[1], sys.argv[2]
    with open(src_path, encoding="utf-8") as f:
        src = f.read()

    out = patch(src)

    # 잔여 외부 URL 검사 (허용 목록 외에 netlify 링크가 남아있으면 실패)
    leftovers = [
        m for m in re.findall(r"https?://[^\s\"'<>)]+", out)
        if "playrevolv.netlify.app" in m and "og-cover" not in m
    ]
    assert not leftovers, f"제거되지 않은 외부 링크: {leftovers}"

    with open(out_path, "w", encoding="utf-8") as f:
        f.write(out)
    print(f"OK  {src_path} -> {out_path}  ({len(out):,} bytes)")


if __name__ == "__main__":
    main()
