#!/usr/bin/env python3
"""
CrazyGames 제출용 커버 3종 생성 (1920x1080 / 800x1200 / 800x800)

소스: Revolv.png (1254x1254 정사각 키아트 — 타이틀 외 텍스트 없음)
CrazyGames 커버 규정에 맞춤:
  - 게임 타이틀 외 문구 금지 ("Play now" 등)  -> 키아트는 타이틀만 있어 적합
  - 테두리/스토어 로고/아이콘 금지            -> 없음
  - 흐릿하거나 픽셀 깨짐 금지                 -> 1254px 소스에서 축소 위주로 생성
  - 3종 커버의 톤이 일관될 것                 -> 동일 소스 사용

정사각 소스를 가로/세로로 확장할 때는 가장자리 픽셀을 늘려 배경(어두운 성운)을 잇고,
확장 영역에 소스와 같은 톤의 별을 절차적으로 뿌려 이음매가 보이지 않게 한다.
"""
import random

from PIL import Image, ImageFilter

SRC = "/mnt/user-data/uploads/revolv/Revolv.png"
OUT_DIR = "covers"

random.seed(20260802)  # 재현 가능하게


def extend_bg(src: Image.Image, w: int, h: int) -> Image.Image:
    """소스를 중앙에 두고, 남는 영역을 가장자리 픽셀 확장 + 별로 메운 배경을 만든다."""
    canvas = Image.new("RGB", (w, h))

    # 소스를 캔버스에 '맞춰' 넣을 크기 (짧은 쪽 기준 = contain)
    scale = min(w / src.width, h / src.height)
    sw, sh = int(src.width * scale), int(src.height * scale)
    art = src.convert("RGB").resize((sw, sh), Image.LANCZOS)
    ox, oy = (w - sw) // 2, (h - sh) // 2

    # 1) 좌우 확장: 아트의 첫/마지막 열을 늘려 채움
    if ox > 0:
        left = art.crop((0, 0, 1, sh)).resize((ox, sh), Image.NEAREST)
        right = art.crop((sw - 1, 0, sw, sh)).resize((w - ox - sw, sh), Image.NEAREST)
        canvas.paste(left, (0, oy))
        canvas.paste(right, (ox + sw, oy))
    # 2) 상하 확장: 아트의 첫/마지막 행을 늘려 채움
    if oy > 0:
        top = art.crop((0, 0, sw, 1)).resize((sw, oy), Image.NEAREST)
        bot = art.crop((0, sh - 1, sw, sh)).resize((sw, h - oy - sh), Image.NEAREST)
        canvas.paste(top, (ox, 0))
        canvas.paste(bot, (ox, oy + sh))
        # 모서리(코너)는 좌우 확장분의 행을 다시 늘려 메움
        if ox > 0:
            for cx, cw in ((0, ox), (ox + sw, w - ox - sw)):
                col = canvas.crop((cx, oy, cx + cw, oy + 1)).resize((cw, oy), Image.NEAREST)
                canvas.paste(col, (cx, 0))
                col2 = canvas.crop((cx, oy + sh - 1, cx + cw, oy + sh)).resize(
                    (cw, h - oy - sh), Image.NEAREST)
                canvas.paste(col2, (cx, oy + sh))

    # 3) 확장 영역이 밋밋하지 않도록 살짝 블러 + 별 추가
    canvas = canvas.filter(ImageFilter.GaussianBlur(1.2))
    px = canvas.load()
    n_stars = int((w * h - sw * sh) / 5200)
    for _ in range(max(0, n_stars)):
        x, y = random.randrange(w), random.randrange(h)
        if ox <= x < ox + sw and oy <= y < oy + sh:
            continue  # 아트 영역은 건드리지 않음
        b = random.choice([70, 90, 120, 160, 210])
        r = 1 if random.random() < 0.82 else 2
        for dx in range(-r + 1, r):
            for dy in range(-r + 1, r):
                xx, yy = x + dx, y + dy
                if 0 <= xx < w and 0 <= yy < h:
                    o = px[xx, yy]
                    px[xx, yy] = (max(o[0], b - 20), max(o[1], b - 6), max(o[2], b))

    # 4) 마지막에 아트를 다시 얹어 선명도 유지
    canvas.paste(art, (ox, oy))
    return canvas


def main() -> None:
    import os
    os.makedirs(OUT_DIR, exist_ok=True)
    src = Image.open(SRC)
    print(f"소스: {src.size[0]}x{src.size[1]}")

    specs = [
        ("revolv-cover-1920x1080.png", 1920, 1080, "landscape 16:9"),
        ("revolv-cover-800x1200.png", 800, 1200, "portrait 2:3"),
        ("revolv-cover-800x800.png", 800, 800, "square 1:1"),
    ]
    for name, w, h, label in specs:
        if w == h:  # 정사각은 단순 축소로 최고 화질
            img = src.convert("RGB").resize((w, h), Image.LANCZOS)
        else:
            img = extend_bg(src, w, h)
        path = f"{OUT_DIR}/{name}"
        img.save(path, "PNG", optimize=True)
        print(f"  {label:<16} -> {path}  ({os.path.getsize(path)//1024}KB)")


if __name__ == "__main__":
    main()
