# 사상가 얼굴을 같은 펜화 방식으로 새로 그림: 얼굴 크기·위치 맞춤 → 배경 지우기 → 윤곽선 + 빗금
import sys, os, cv2, numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from ann import T, to_src
import seg as SEG
HERE = os.path.dirname(__file__)
N = 1000
NIGHT = np.array([0x0B, 0x1B, 0x3A], float); CREAM = np.array([0xFB, 0xF6, 0xEA], float)
K = float(os.environ.get('K', 5.4))

def aligned(n):
    im = cv2.imread(f'{HERE}/src/{n}.jpg'); H, W = im.shape[:2]; a = T[n]
    ex, ey = to_src(n, W, H, a['eyes']); mx, my = to_src(n, W, H, a['mouth'])
    m = max(20, my - ey)
    side = a.get('k', K) * m
    cx = ex + a.get('dx', 0) * m; cy = ey + a.get('dy', 0.35) * m
    s = N / side
    M = np.float32([[s, 0, N / 2 - cx * s], [0, s, N / 2 - cy * s]])
    out = cv2.warpAffine(im, M, (N, N), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    pts = [tuple((np.array(to_src(n, W, H, p)) * s + [M[0, 2], M[1, 2]])) for p in a.get('pupils', [])]
    return out, m * s, pts

def subject_mask(im, kind):
    if kind in ('rubbing',):
        return np.ones(im.shape[:2], np.float32)
    small = cv2.resize(im, (400, 400), interpolation=cv2.INTER_AREA)
    mp = 400 / K; ey = 200 - 0.35 * mp          # 맞춘 뒤 눈 높이(작은 그림 기준)
    mask = np.full((400, 400), cv2.GC_PR_BGD, np.uint8)
    cv2.ellipse(mask, (200, int(ey + 0.2 * mp)), (int(2.3 * mp), int(2.5 * mp)), 0, 0, 360, cv2.GC_PR_FGD, -1)
    cv2.ellipse(mask, (200, int(ey + 0.45 * mp)), (int(0.75 * mp), int(1.05 * mp)), 0, 0, 360, cv2.GC_FGD, -1)
    mask[:4, :] = cv2.GC_BGD; mask[:, :4] = cv2.GC_BGD; mask[:, -4:] = cv2.GC_BGD
    bg, fg = np.zeros((1, 65), np.float64), np.zeros((1, 65), np.float64)
    try:
        cv2.grabCut(small, mask, None, bg, fg, 6, cv2.GC_INIT_WITH_MASK)
        m = np.where((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD), 1, 0).astype(np.uint8)
    except cv2.error:
        m = np.ones((400, 400), np.uint8)
    k, lab, st, _ = cv2.connectedComponentsWithStats(m)
    if k > 1:
        big = 1 + np.argmax(st[1:, cv2.CC_STAT_AREA]); m = (lab == big).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
    m = cv2.resize(m.astype(np.float32), (N, N))
    return np.clip(cv2.GaussianBlur(m, (0, 0), 6) * 1.2, 0, 1)

def radial(n, k0=0.72, k1=0.98):
    y, x = np.mgrid[0:n, 0:n]; r = np.hypot(x - n / 2, y - n / 2) / (n / 2)
    return np.clip((k1 - r) / (k1 - k0), 0, 1)

def hatch(n, ang, step, w):
    y, x = np.mgrid[0:n, 0:n].astype(np.float32); a = np.deg2rad(ang)
    d = (x * np.cos(a) + y * np.sin(a)) % step
    return (np.minimum(d, step - d) < w / 2).astype(np.float32)

H1, H2, H3 = hatch(N, 45, 11, 2.2), hatch(N, -45, 11, 2.0), hatch(N, 90, 11, 1.8)

def draw(n):
    im, m, pupils = aligned(n); kind = T[n]['kind']
    lab = cv2.cvtColor(im, cv2.COLOR_BGR2LAB); L = lab[..., 0]
    sm = L.copy()
    for _ in range(2): sm = cv2.bilateralFilter(sm, 9, 30, 7)
    eye_y = N / 2 - T[n].get('dy', 0.35) * m; eye_x = N / 2 - T[n].get('dx', 0) * m
    if kind == 'rubbing':
        mask = np.ones((N, N), np.float32)
    else:
        sg = SEG.seg(im); mask = np.clip((sg - 0.25) / 0.45, 0, 1).astype(np.float32)
        mask = cv2.GaussianBlur(mask, (0, 0), 2.5)
    # 아래쪽(받침대·몸)은 부드럽게 사라지게
    yy = np.arange(N, dtype=np.float32)[:, None]
    fade = np.clip((eye_y + T[n].get('fade', 3.1) * m - yy) / (0.9 * m), 0, 1) * np.ones((1, N), np.float32)
    g = sm.astype(np.float32) / 255
    sel = g[mask > 0.5] if (mask > 0.5).sum() > 1000 else g.ravel()
    lo, hi = np.percentile(sel, 2), np.percentile(sel, 98)
    g = np.clip((g - lo) / max(1e-3, hi - lo), 0, 1)
    if kind == 'statue':
        g = np.clip((g - 0.5) * 1.3 + 0.52, 0, 1)
    if kind == 'rubbing':
        bw = cv2.GaussianBlur(g, (0, 0), 1.0)
        ink = np.clip((bw - 0.52) / 0.18, 0, 1).astype(np.float32)
    else:
        inv = 255 - g * 255; bl = cv2.GaussianBlur(inv, (0, 0), 9)
        sk = np.clip(g * 255 * 255 / np.maximum(1, 255 - bl), 0, 255) / 255
        line = np.clip((1 - sk) ** 0.85 * 2.4, 0, 1); line[line < 0.08] = 0
        tone = cv2.GaussianBlur(g, (0, 0), 6)
        h = np.maximum(H1 * (tone < 0.50) * 0.55, H2 * (tone < 0.28) * 0.55)
        ink = np.maximum(line, h)
    ink = ink * mask * fade * radial(N, 0.80, 0.99)
    # 얼굴 둘레의 잉크 양을 모두 비슷하게(조각상은 옅고 유화는 진한 차이를 줄임)
    fy, fx = np.mgrid[0:N, 0:N]
    face = (((fx - eye_x) / (1.3 * m)) ** 2 + ((fy - (eye_y + 0.5 * m)) / (1.7 * m)) ** 2) < 1
    cur = ink[face].mean() if face.sum() else 0.15
    tgt = float(os.environ.get('INK', 0.17))
    if cur > 1e-3 and kind != 'rubbing':
        ink = np.clip(ink ** np.clip(np.log(tgt) / np.log(max(1e-3, min(0.95, cur))), 0.5, 2.0), 0, 1)
    pupils = [(x * N / 600, y * N / 600) for (x, y) in T[n].get('pup', [])]
    for (px, py) in pupils:   # 조각상 눈: 진한 홍채 + 작은 빛점 (자리는 600px 그림 기준)
        r1 = int(N / 600 * 8.5); r2 = int(N / 600 * 2.4)
        cv2.circle(ink, (int(px), int(py)), r1, 0.92, -1, lineType=cv2.LINE_AA)
        cv2.circle(ink, (int(px - r1 * 0.35), int(py - r1 * 0.35)), r2, 0.0, -1, lineType=cv2.LINE_AA)
    ink = cv2.GaussianBlur(ink, (0, 0), 0.7)
    out = (CREAM * (1 - ink[..., None]) + NIGHT * ink[..., None]).clip(0, 255).astype(np.uint8)
    return cv2.resize(out, (600, 600), interpolation=cv2.INTER_AREA)

if __name__ == '__main__':
    od = sys.argv[1]; os.makedirs(od, exist_ok=True)
    for n in (sys.argv[2:] or list(T)):
        cv2.imwrite(f'{od}/{n}.png', draw(n)[..., ::-1]); print(n)
