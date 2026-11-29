# 마더텅 PDF 쪽에서 문항을 그림으로 잘라 낸다(정답 체크 지움, 원래 문항 번호 줄은 뺌).
# 사용: python3 -I crop.py <PDF> <scan.json> <list.json> <출력 폴더>
#   list.json: [{"id":"06-1","page":57,"col":"L","idx":0}, ...]  idx = 그 단의 몇 번째 문항(0부터)
import sys, json, os, warnings
warnings.filterwarnings('ignore')
import pymupdf as fitz
from PIL import Image
import numpy as np

DPI = 250
K = DPI / 72
pdf, scanf, listf, outd = sys.argv[1:5]
os.makedirs(outd, exist_ok=True)
d = fitz.open(pdf)
scan = {p['page']: p for p in json.load(open(scanf))}
items = json.load(open(listf))

def cols(page):
    # 홀수 쪽은 오른쪽에 엄지 색인이 있다
    if page % 2: return {'L': (55, 322), 'R': (326, 594)}
    return {'L': (44, 314), 'R': (316, 582)}

def badges_in(page, col):
    x0, x1 = cols(page)[col]
    bs = [b for b in scan[page]['badges'] if x0 - 10 <= b['x'] - 30 <= x1]
    return sorted(bs, key=lambda b: b['y'])

cache = {}
def page_img(page):
    if page not in cache:
        cache.clear()
        pm = d[page - 1].get_pixmap(dpi=DPI)
        im = np.array(Image.frombytes('RGB', (pm.width, pm.height), pm.samples)).copy()
        # 정답 체크 지우기: 체크 상자 안의 파란 픽셀을 흰색으로
        for (a, b, c, e) in scan[page]['checks']:
            ys, ye, xs, xe = int((b - 2) * K), int((e + 2) * K), int((a - 2) * K), int((c + 2) * K)
            sub = im[ys:ye, xs:xe].astype(int)
            blue = (sub[..., 2] - sub[..., 0] > 12)  # 회색 글자는 남기고 파란 기운만
            sub[blue] = 255
            im[ys:ye, xs:xe] = sub
        cache[page] = im
    return cache[page]

meta = {}
for it in items:
    page, col, idx = it['page'], it['col'], it['idx']
    bs = badges_in(page, col)
    b = bs[idx]
    x0, x1 = cols(page)[col]
    top = b['y'] + 12          # 번호·난이도 줄 아래부터
    bot = (bs[idx + 1]['y'] - 14) if idx + 1 < len(bs) else 790
    im = page_img(page)
    reg = im[int(top * K):int(bot * K), int(x0 * K):int(x1 * K)]
    # 위아래 빈 줄 자르기
    dark = (reg.min(axis=2) < 200).sum(axis=1)
    rows = np.where(dark > 0)[0]
    if len(rows) == 0: print('빈 영역', it); continue
    # 맨 위에 남은 번호 글자 조각(짧은 줄 + 큰 빈칸)은 버린다
    segs, st = [], rows[0]
    for a, b in zip(rows, rows[1:]):
        if b - a > 1: segs.append((st, a)); st = b
    segs.append((st, rows[-1]))
    if len(segs) > 1 and segs[0][1] - segs[0][0] < 14 and segs[1][0] - segs[0][1] > 18:
        rows = rows[rows >= segs[1][0]]
    reg = reg[max(rows[0] - 6, 0):rows[-1] + 8]
    Image.fromarray(reg).save(os.path.join(outd, it['id'] + '.png'))
    # 체크 위치(정답 추정용)
    ck = [c for c in scan[page]['checks'] if x0 - 5 <= c[0] <= x1 and top <= c[1] <= bot]
    meta[it['id']] = {'w': reg.shape[1], 'h': reg.shape[0], 'check': ck, 'colx': x0}
json.dump(meta, open(os.path.join(outd, '_meta.json'), 'w'), ensure_ascii=False, indent=0)
print(len(meta), '문항')
