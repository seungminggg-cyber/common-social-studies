# 표지용 지형 음영 그림(두 가지 색 계열) — relief.mjs가 부른다.
# 사용: python3 -I relief.py 작업이름 출력.png '{"landDark":"#..","landLight":"#..","seaDeep":"#..","seaShallow":"#..","ve":3,"seaVe":0.6}'
#   작업이름.f32(고도, mosaic.py) · 작업이름.json(격자) · 작업이름.mask(육지 1, 바다 0)
import sys, json, math
import numpy as np
from PIL import Image
work, out, pal = sys.argv[1], sys.argv[2], json.loads(sys.argv[3])
meta = json.load(open(work + '.json'))
R, C, z = meta['R'], meta['C'], meta['z']
h = np.fromfile(work + '.f32', np.float32).reshape(R, C)
try:
    mask = np.fromfile(work + '.mask', np.uint8).reshape(R, C).astype(bool)
except Exception:
    mask = h > 0
def hexrgb(s): s = s.lstrip('#'); return np.array([int(s[i:i + 2], 16) for i in (0, 2, 4)], np.float32)
N = 256 * 2 ** z
# 칸 크기(m): 가운데 위도 기준
ymid = meta['Y0'] + R / 2
lat = math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * ymid / N))))
cell = 40075016 * math.cos(math.radians(lat)) / N
def shade(elev, ve, az=315, alt=42):
    gy, gx = np.gradient(elev * ve, cell)
    slope = np.arctan(np.hypot(gx, gy))
    aspect = np.arctan2(-gx, gy)
    a, b = math.radians(az), math.radians(alt)
    s = np.sin(b) * np.cos(slope) + np.cos(b) * np.sin(slope) * np.cos(a - aspect)
    return np.clip(s, 0, 1)
land_s = shade(np.where(mask, np.maximum(h, 0), 0), pal.get('ve', 3))
sea_s = shade(np.where(mask, 0, np.minimum(h, 0)), pal.get('seaVe', 0.6))
e = np.clip(np.maximum(h, 0) / pal.get('top', 2600), 0, 1) ** 0.6
d = np.clip(-np.minimum(h, 0) / 6000, 0, 1) ** 0.55
LD, LL, SD, SS = (hexrgb(pal[k]) for k in ('landDark', 'landLight', 'seaDeep', 'seaShallow'))
# 육지: 음영(빛 받는 면은 밝게) × 높이(높을수록 조금 밝게)
flat = math.sin(math.radians(42))  # 평지의 밝기(빛 높이 42°)
tl = np.clip(pal.get('lift', 0.5) + pal.get('gain', 1.0) * (land_s - flat) + pal.get('elevW', 0.25) * e, 0, 1)[..., None]
land = LD * (1 - tl) + LL * tl
# 바다: 깊을수록 짙게, 해저 기복은 옅게
ts = np.clip(0.75 * (1 - d) + 0.25 * (sea_s - 0.5), 0, 1)[..., None]
sea = SD * (1 - ts) + SS * ts
img = np.where(mask[..., None], land, sea)
im = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8))
im.save(out, optimize=True)
im.save(out[:-4] + '.jpg', quality=90)  # 표지 PDF에 넣을 가벼운 판
print('relief', out, img.shape)
