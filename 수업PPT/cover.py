# MINIMAP 앞표지(유성우 G3)를 수업 PPT 표지용으로 줄여 out/art/에 둔다.
# 먼저 기출변형에서: node cover/build-cover.mjs mmapnight2 G3 quick  (통합사회1 내신판)
#   통합사회2 권은 quick 없이 → MINIMAP-G3-통합사회2-앞표지.png
# 실행: python3 -I cover.py
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parent
SRC = ROOT.parent / '기출변형/out/cover/png'
for vol in ['통합사회1', '통합사회2']:
    p = SRC / f'MINIMAP-G3-{vol}-앞표지.png'
    if not p.exists():
        print('없음:', p); continue
    im = Image.open(p).convert('RGB')
    im.thumbnail((1100, 1600))
    out = ROOT / f'out/art/cover-{"t1" if vol.endswith("1") else "t2"}.jpg'
    im.save(out, quality=90)
    print(out, im.size)
