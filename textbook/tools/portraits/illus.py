# 사상가 얼굴을 같은 그림체(면 색칠 + 윤곽선)로 다시 그림: 얼굴 부위 나누기 → 부위마다 정한 색 3단 명암 → 눈동자 → 윤곽선 → 남색 배경
import sys, os, cv2, numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from ann import T
from draw import aligned, N
from fparse import parse
import seg as SEG
def hx(h): h = h.lstrip('#'); return np.array([int(h[i:i+2], 16) for i in (0, 2, 4)], np.float32)
SKIN = ('#b06f55', '#e2a586', '#f7d6bd')
# 사람마다 머리카락·수염·옷 색(그림체는 같고 색만 다름)
P = {
 'socrates': dict(hair='#8f8a84', beard='#a29c95', cloth='#e9dfc9', bw=1.25, bh=1.25),
 'aristotle':dict(hair='#6b5240', beard='#7d6450', cloth='#e9dfc9', bw=1.15, bh=1.2),
 'epicurus': dict(hair='#5e4a3b', beard='#6d5745', cloth='#e9dfc9', bw=1.05, bh=1.35),
 'zeno':     dict(hair='#8a857d', beard='#99948c', cloth='#e9dfc9', bw=1.0, bh=1.7),
 'aquinas2': dict(hair='#3b2a22', beard=None, cloth='#2a2730', hat='#2a2730'),
 'kant':     dict(hair='#d9d4cb', beard=None, cloth='#6a4a33'),
 'bentham':  dict(hair='#e4e0d8', beard=None, cloth='#3a3f4f'),
 'mill2':    dict(hair='#cfc8bd', beard=None, cloth='#262a36'),
 'smith2':   dict(hair='#ece8e0', beard=None, cloth='#2f3d5c'),
 'rawls':    dict(hair='#cfc7bb', beard=None, cloth='#3b4a63', glasses=True),
 'confucius2':dict(hair='#3a3330', beard='#e7e3dc', cloth='#7a3b2e', hat='#2f2b2b', bw=1.1, bh=2.2, soft=2.2),
 'laozi2':   dict(hair='#d8d3cb', beard='#e8e4dd', cloth='#4f6b8a', bw=1.2, bh=1.9, soft=2.2),
 'buddha':   dict(hair='#2f3550', beard=None, cloth='#d98a2b'),
}
def grad(t, cs):  # t 0..1 → 세 색 사이
    a, b, c = [hx(x) for x in cs]; t = t[..., None]
    return np.where(t < 0.5, a + (b - a) * (t / 0.5), b + (c - b) * ((t - 0.5) / 0.5))
def tri(base, dk=0.62, lt=0.62):
    b = hx(base); return ('#%02x%02x%02x' % tuple((b * dk).astype(int)), base, '#%02x%02x%02x' % tuple((b + (255 - b) * lt).astype(int)))
def levels(g, m):  # 부위 안에서 밝기를 3단으로
    v = g[m]
    if v.size < 50: return np.full_like(g, 0.5)
    lo, hi = np.percentile(v, 5), np.percentile(v, 95); t = np.clip((g - lo) / max(1e-3, hi - lo), 0, 1)
    q = np.select([t < 0.28, t < 0.70], [0.0, 0.5], 1.0).astype(np.float32)
    q = cv2.medianBlur((q * 255).astype(np.uint8), 11).astype(np.float32) / 255
    return cv2.GaussianBlur(q, (0, 0), 1.6)
def draw(n):
    cfg = P[n]; kind = T[n]['kind']
    im, m, _ = aligned(n)
    L = cv2.cvtColor(im, cv2.COLOR_BGR2LAB)[..., 0]; sm = L.copy()
    for _ in range(2): sm = cv2.bilateralFilter(sm, 9, 30, 7)
    g = sm.astype(np.float32) / 255
    # 부위 나누기: 전체 그림 + 얼굴 둘레 확대본
    pr = parse(im)
    ey = N / 2 - T[n].get('dy', 0.35) * m; ex = N / 2 - T[n].get('dx', 0) * m
    half = int(min(N / 2, 2.2 * m)); y0 = int(max(0, min(N - 2 * half, ey + 0.6 * m - half))); x0 = int(max(0, min(N - 2 * half, ex - half)))
    pc = parse(im[y0:y0 + 2 * half, x0:x0 + 2 * half]); pr[:, y0:y0 + 2 * half, x0:x0 + 2 * half] = pc
    pr = np.stack([cv2.GaussianBlur(p, (0, 0), 3.5) for p in pr]); lab = pr.argmax(0)
    lab = cv2.medianBlur(lab.astype(np.uint8), 9).astype(np.int64)
    sg = SEG.seg(im) if kind != 'rubbing' else np.ones((N, N), np.float32)
    fg = np.clip((sg - 0.3) / 0.4, 0, 1)
    fg = np.maximum(fg, ((lab != 0) & (lab != 16)).astype(np.float32) * (sg > 0.15))
    # 받침대·몸 아래쪽은 잘라 냄(가슴 위까지)
    yy = np.arange(N, dtype=np.float32)[:, None]
    fg = fg * np.clip((ey + T[n].get('cut', 3.3) * m - yy) / (0.15 * m), 0, 1)
    isin = lambda *ks: np.isin(lab, ks)
    skin = isin(1, 7, 8, 10, 14, 9, 6)
    glasses = isin(6)
    hair = isin(17) | (isin(18) & (cfg.get('hat') is None))
    hat = isin(18) & (cfg.get('hat') is not None)
    cloth = isin(16, 15)
    lips = isin(12, 13); mouth = isin(11); brows = isin(2, 3); eyes = isin(4, 5)
    # 수염: 턱 둘레 타원 안의 피부·옷·머리카락 중 결이 거친 곳
    if cfg.get('beard'):
        ys, xs = np.nonzero(lips | mouth)
        mx, my = (xs.mean(), ys.mean()) if len(xs) else (ex, ey + m)
        nys = np.nonzero(isin(10))[0]; ny = nys.max() if len(nys) else ey + 0.6 * m
        fy, fx = np.mgrid[0:N, 0:N]
        ell = ((fx - mx) / (cfg['bw'] * m)) ** 2 + ((fy - (my + 0.35 * m)) / (cfg['bh'] * m)) ** 2 < 1
        tex = cv2.GaussianBlur(np.abs(cv2.Laplacian(g, cv2.CV_32F, ksize=3)), (0, 0), 6)
        rough = tex > np.percentile(tex[skin], 55) if skin.sum() > 100 else tex > 0.02
        if cfg.get('side'): rough = rough | (fy > ny)
        rough = cv2.GaussianBlur(rough.astype(np.float32), (0, 0), 0.10 * m) > 0.45
        chin = fy > (ys.max() if len(ys) else my) + 0.05 * m
        # 위쪽 경계: 콧방울 아래부터(콧수염), 볼은 결이 거친 곳만 → 둥근 경계
        top = (fy > ny - 0.05 * m) | ((fy > ny - 0.45 * m) & (np.abs(fx - mx) > 0.45 * m))
        beard = ell & top & (skin | cloth | hair) & ~lips & ~mouth & (rough | cloth | hair | chin)
        kk = int(0.18 * m) | 1
        beard = cv2.morphologyEx(beard.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((kk, kk), np.uint8)).astype(bool)
        beard = cv2.morphologyEx(beard.astype(np.uint8), cv2.MORPH_OPEN, np.ones((kk // 2 | 1, kk // 2 | 1), np.uint8)).astype(bool)
        beard = (cv2.GaussianBlur(beard.astype(np.float32), (0, 0), 0.06 * m) > 0.5) & ~lips & ~mouth & ell & ~isin(10)
        skin = skin & ~beard; cloth = cloth & ~beard; hair = hair & ~beard
    else:
        beard = np.zeros_like(skin)
    BG = np.zeros((N, N, 3), np.float32)
    out = BG.copy()
    def paint(mask, cs, gi=None):
        nonlocal out
        if mask.sum() == 0: return
        t = levels(cv2.GaussianBlur(g if gi is None else gi, (0, 0), 0.035 * m * cfg.get('soft', 1)), mask)
        out = np.where(mask[..., None], grad(t, cs), out)
    paint(cloth | (fg > 0.5) & (lab == 0), tri(cfg['cloth'], 0.62, 0.38))
    paint(skin, SKIN)
    paint(hair, tri(cfg['hair'], 0.62, 0.5))
    if hat.any(): paint(hat, tri(cfg['hat'], 0.6, 0.45))
    if beard.any(): paint(beard, tri(cfg['beard'], 0.62, 0.5))
    paint(brows, tri(cfg['hair'], 0.45, 0.15))
    paint(lips, ('#9c4a44', '#c56a5f', '#df8f80'))
    paint(mouth, ('#4a1f1f', '#6b2e2b', '#8a3f38'))
    # 눈: 흰자 + 눈동자(사진·그림은 가장 어두운 곳, 조각상은 가운데)
    k, cl, st, ce = cv2.connectedComponentsWithStats(eyes.astype(np.uint8))
    for i in range(1, k):
        if st[i, cv2.CC_STAT_AREA] < 30: continue
        em = cl == i
        out[em] = hx('#e9dfd3')
        x, y, w, h = st[i, :4]
        if kind in ('statue', 'rubbing'): cx, cy = ce[i]
        else:
            gg = np.where(em, cv2.GaussianBlur(g, (0, 0), 2), 9); dy_, dx_ = np.unravel_index(gg.argmin(), gg.shape)
            cx = ce[i][0] + np.clip(dx_ - ce[i][0], -0.22 * w, 0.22 * w); cy = ce[i][1]
        r = max(4, min(int(0.55 * max(h, w * 0.5)), int(0.09 * m)))
        disc = np.zeros((N, N), np.uint8); cv2.circle(disc, (int(cx), int(cy)), r, 1, -1, cv2.LINE_AA)
        ir = disc.astype(bool) & cv2.dilate(em.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool)
        out[ir] = hx('#3b2a20')
        pd = np.zeros((N, N), np.uint8); cv2.circle(pd, (int(cx), int(cy)), max(2, int(r * 0.5)), 1, -1, cv2.LINE_AA); out[pd.astype(bool) & ir] = hx('#120c0a')
        cv2.circle(out, (int(cx - r * 0.35), int(cy - r * 0.35)), max(1, int(r * 0.22)), tuple(float(v) for v in hx('#ffffff')), -1, cv2.LINE_AA)
        # 윗눈꺼풀 선
        cv2.ellipse(out, (int(x + w / 2), int(y + h * 0.55)), (int(w / 2), int(h * 0.6)), 0, 200, 340, tuple(float(v) for v in hx('#2a1a14')), max(2, int(m * 0.018)), cv2.LINE_AA)
    # 윤곽선: 부위 경계 + 진한 결
    regions = np.zeros((N, N), np.int32)
    for idx, mk in enumerate([cloth, skin, hair, hat, beard, brows, lips, mouth], 1): regions[mk] = idx
    regions[fg < 0.5] = 0
    edge = np.zeros((N, N), np.float32)
    for dy, dx in ((0, 1), (1, 0)):
        d = (regions != np.roll(np.roll(regions, dy, 0), dx, 1)).astype(np.float32); edge = np.maximum(edge, d)
    edge = cv2.dilate(edge, np.ones((3, 3), np.uint8)); edge = cv2.GaussianBlur(edge, (0, 0), 0.8)
    inv = 255 - g * 255; bl = cv2.GaussianBlur(inv, (0, 0), 6)
    sk = np.clip(g * 255 * 255 / np.maximum(1, 255 - bl), 0, 255) / 255
    det = np.clip(((1 - sk) - 0.16) * 3.0, 0, 1) * (skin | beard | hair | cloth) * (0.35 if cfg.get('soft') else 0.55)
    if cfg.get('glasses'):
        gl = cv2.morphologyEx(glasses.astype(np.uint8), cv2.MORPH_GRADIENT, np.ones((5, 5), np.uint8)).astype(np.float32)
        edge = np.maximum(edge, cv2.GaussianBlur(gl, (0, 0), 0.8))
    ink = np.clip(np.maximum(edge * 0.9, det), 0, 1)[..., None]
    out = out * (1 - ink) + hx('#1b1a2e') * ink
    # 배경: 남색 원 + 바깥 은은한 빛
    fy, fx = np.mgrid[0:N, 0:N]; r = np.hypot(fx - N / 2, fy - N * 0.45) / (N / 2)
    bg = hx('#24386a') * (1 - np.clip(r, 0, 1))[..., None] + hx('#0b1b3a') * np.clip(r, 0, 1)[..., None]
    a = cv2.GaussianBlur(fg.astype(np.float32), (0, 0), 1.2)[..., None]
    res = bg * (1 - a) + out * a
    # 얼굴 방향 맞추기: 코가 오른쪽으로 치우치면 좌우를 뒤집어 모두 왼쪽을 보게
    nx = np.nonzero(isin(10))[1]
    if len(nx) and (nx.mean() - ex) > 0.06 * m and not cfg.get('noflip'): res = res[:, ::-1]
    return cv2.resize(np.clip(res, 0, 255).astype(np.uint8), (600, 600), interpolation=cv2.INTER_AREA)
if __name__ == '__main__':
    od = sys.argv[1]; os.makedirs(od, exist_ok=True)
    for n in sys.argv[2:]:
        cv2.imwrite(f'{od}/{n}.png', draw(n)[..., ::-1]); print(n, end=' ', flush=True)
