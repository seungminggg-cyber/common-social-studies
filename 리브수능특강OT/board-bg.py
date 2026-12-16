# 초록 칠판 배경 그림 만들기 → out/art/board.jpg (1920×1080, 16:9)
# 강사 요청(2026-12-16): 1타 강사 OT 영상처럼 초록 바탕 + 옅은 격자. 화이트보드에 빔으로 쏘면
# 색이 연해지므로 영상보다 조금 진한 초록을 쓴다.
#   python3 board-bg.py
import random
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

W, H = 1920, 1080
OUT = Path(__file__).resolve().parent / 'out' / 'art'
OUT.mkdir(parents=True, exist_ok=True)

CENTER = (50, 124, 86)   # 가운데(왼쪽 위로 조금 치우침) — 가장 밝은 초록
EDGE = (33, 92, 62)      # 가장자리 — 어두운 초록
GRID = 42                # 격자 칸(픽셀)

img = Image.new('RGB', (W, H))
px = img.load()
cx, cy = W * 0.42, H * 0.42
maxd = ((W * 0.62) ** 2 + (H * 0.62) ** 2) ** 0.5
for y in range(H):
    for x in range(W):
        d = min(1.0, (((x - cx) ** 2 + ((y - cy) * 1.25) ** 2) ** 0.5) / maxd)
        t = d ** 1.6
        px[x, y] = tuple(round(CENTER[i] + (EDGE[i] - CENTER[i]) * t) for i in range(3))

# 옅은 격자(칠판 줄)
grid = Image.new('L', (W, H), 0)
g = ImageDraw.Draw(grid)
for x in range(GRID // 2, W, GRID):
    g.line([(x, 0), (x, H)], fill=26, width=1)
for y in range(GRID // 2, H, GRID):
    g.line([(0, y), (W, y)], fill=26, width=1)
light = Image.new('RGB', (W, H), (150, 210, 170))
img = Image.composite(light, img, grid)

# 칠판 결(아주 옅은 얼룩)
random.seed(7)
noise = Image.effect_noise((W // 4, H // 4), 18).resize((W, H), Image.BICUBIC).filter(ImageFilter.GaussianBlur(6))
img = Image.blend(img, Image.merge('RGB', [noise] * 3).point(lambda v: v * 0.35 + 40), 0.06)

img.save(OUT / 'board.jpg', quality=92)
print('완성:', OUT / 'board.jpg')
