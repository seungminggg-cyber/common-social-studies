# 마더텅 PDF(벡터)에서 문항 난이도 표시(상·중·하 동그라미)와 정답 체크 위치를 찾는다.
# 사용: python3 -I scan.py <PDF> <출력 json>
import sys, json, warnings
warnings.filterwarnings('ignore')
import pymupdf as fitz
LV = {(0.17, 0.63, 0.85): '중', (0.88, 0.37, 0.37): '상', (0.99, 0.73, 0.3): '하'}
CHECK = (0.0, 0.68, 0.94)
d = fitz.open(sys.argv[1])
out = []
for i, p in enumerate(d):
    badges, checks = [], []
    for dr in p.get_drawings():
        f = dr['fill']; r = dr['rect']
        if not f: continue
        k = tuple(round(x, 2) for x in f[:3])
        if k in LV and 8 < r.width < 11 and 8 < r.height < 11 and len(dr['items']) == 4:
            badges.append({'lv': LV[k], 'x': round(r.x0, 1), 'y': round(r.y0, 1)})
        elif k == CHECK and 7 < r.width < 12 and 7 < r.height < 12:
            checks.append([round(r.x0, 1), round(r.y0, 1), round(r.x1, 1), round(r.y1, 1)])
    out.append({'page': i + 1, 'badges': badges, 'checks': checks})
json.dump(out, open(sys.argv[2], 'w'), ensure_ascii=False)
