# 사상가 초상을 동그라미 정중앙에 얼굴이 오도록 정사각형으로 잘라 둔다 (2026-12-14 강사 요청)
#   python3 tools/photos/face-crop.py <사진 id 목록 파일>
#   → assets/photos/face/<id>.jpg (400×400), 결과 표 assets/photos/face/crops.json
# 얼굴 찾기: OpenCV Haar(정면 → 정면 alt2 → 옆얼굴). 못 찾거나 잘못 찾은 사진은 MANUAL에 직접 적는다.
#   MANUAL[id] = (가운데 x 비율, 가운데 y 비율, 한 변 비율(사진 짧은 변 기준))
# 원본은 assets/photos/<id>.jpg 그대로 두고, 출처·라이선스도 원본과 같다(credits.json).
import sys, json, os
import cv2

ROOT = os.path.join(os.path.dirname(__file__), '..', '..', 'assets', 'photos')
OUT = os.path.join(ROOT, 'face')
os.makedirs(OUT, exist_ok=True)
MANUAL = {}
mf = os.path.join(OUT, 'manual.json')
if os.path.exists(mf):
    MANUAL = {k: tuple(v) for k, v in json.load(open(mf, encoding='utf-8')).items()}

cas = [cv2.CascadeClassifier(cv2.data.haarcascades + n) for n in
       ('haarcascade_frontalface_default.xml', 'haarcascade_frontalface_alt2.xml', 'haarcascade_profileface.xml')]

def find_face(gray):
    h, w = gray.shape
    for c in cas:
        for flip in (False, True):
            g = cv2.flip(gray, 1) if flip else gray
            fs = c.detectMultiScale(g, scaleFactor=1.05, minNeighbors=6, minSize=(max(24, w // 12), max(24, w // 12)))
            if len(fs):
                x, y, fw, fh = max(fs, key=lambda r: r[2] * r[3])
                if flip: x = w - x - fw
                return int(x), int(y), int(fw), int(fh)
    return None

res = {}
for pid in [l.strip() for l in open(sys.argv[1], encoding='utf-8') if l.strip()]:
    src = os.path.join(ROOT, pid + '.jpg')
    if not os.path.exists(src):
        res[pid] = 'no-file'; continue
    img = cv2.imread(src)
    h, w = img.shape[:2]
    if pid in MANUAL:
        cxr, cyr, sr = MANUAL[pid]
        cx, cy, side = cxr * w, cyr * h, sr * min(w, h)
        how = 'manual'
    else:
        f = find_face(cv2.equalizeHist(cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)))
        if not f:
            res[pid] = 'no-face'; continue
        x, y, fw, fh = f
        # 얼굴(이마~턱)이 동그라미 높이의 약 48%, 얼굴 가운데가 정중앙보다 살짝 위
        side = fh / 0.48
        cx, cy = x + fw / 2, y + fh * 0.56
        how = 'auto'
    side = min(side, w, h)
    s = int(round(side))
    if how == 'manual':
        # 직접 적은 가운데는 그대로 지킨다(사진 밖으로 나가면 가장자리 색을 늘여 채움: 맨 위 머리처럼)
        x0, y0 = int(round(cx - side / 2)), int(round(cy - side / 2))
        P = s
        big = cv2.copyMakeBorder(img, P, P, P, P, cv2.BORDER_REPLICATE)
        crop = big[y0 + P:y0 + P + s, x0 + P:x0 + P + s]
    else:
        x0 = int(round(min(max(cx - side / 2, 0), w - side)))
        y0 = int(round(min(max(cy - side / 2, 0), h - side)))
        crop = img[y0:y0 + s, x0:x0 + s]
    crop = cv2.resize(crop, (400, 400), interpolation=cv2.INTER_AREA)
    cv2.imwrite(os.path.join(OUT, pid + '.jpg'), crop, [cv2.IMWRITE_JPEG_QUALITY, 90])
    res[pid] = {'how': how, 'box': [x0, y0, s], 'img': [w, h]}
json.dump(res, open(os.path.join(OUT, 'crops.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
for k, v in res.items(): print(k, v if isinstance(v, str) else v['how'])
