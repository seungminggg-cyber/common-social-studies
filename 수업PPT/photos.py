# 수업 PPT 사진 받기 — 위키미디어 공용(자유 라이선스)에서 out/art/ph-*.jpg 로
# 실행: python3 photos.py   (CLAUDE.md: upload.wikimedia.org 대신 thumb.php로 받아야 잘 됨)
# 출처·라이선스는 lib.mjs의 PHOTOS와 마지막 '사진 출처' 화면에 같이 적는다.
import os, time, urllib.parse, urllib.request
from PIL import Image

PHOTOS = {
    'ph-elephant': 'Blind_monks_examining_an_elephant.jpg',     # 하나부사 잇초, 퍼블릭 도메인
    'ph-dubai': 'Dubai-Schokolade-Riegel-Angeschnitten.jpg',      # WiseWoman, CC BY 4.0
}
UA = 'common-social-studies class slides (https://github.com/seungminggg-cyber/common-social-studies)'
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out/art')
os.makedirs(OUT, exist_ok=True)
for name, f in PHOTOS.items():
    dst = os.path.join(OUT, name + '.jpg')
    if os.path.exists(dst):
        continue
    url = 'https://commons.wikimedia.org/w/thumb.php?f=' + urllib.parse.quote(f) + '&w=1600'
    raw = dst + '.part'
    with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA})) as r, open(raw, 'wb') as o:
        o.write(r.read())
    im = Image.open(raw).convert('RGB'); im.thumbnail((1400, 1400)); im.save(dst, quality=88); os.remove(raw)
    print(name, im.size); time.sleep(3)
