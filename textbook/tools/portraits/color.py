# 사상가 얼굴 컬러 시안: A 따뜻한 피부색 일러스트(모두 같은 색표) / B 원래 색 살린 일러스트 / C 책 색 2도(남색·금색)
import sys, os, cv2, numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from ann import T
import seg as SEG
from draw import aligned, radial, N
def hx(h): h = h.lstrip('#'); return np.array([int(h[i:i+2], 16) for i in (0, 2, 4)], np.float32)
def gmap(g, stops):  # 0..1 밝기 → 색 그라데이션
    xs = np.array([s for s, _ in stops], np.float32); cs = np.stack([hx(c) for _, c in stops])
    out = np.zeros(g.shape + (3,), np.float32)
    for k in range(3): out[..., k] = np.interp(g, xs, cs[:, k])
    return out
def poster(g, lv):
    q = np.round(g * (lv - 1)) / (lv - 1)
    return cv2.GaussianBlur(q.astype(np.float32), (0, 0), 1.6)
STY = os.environ.get('STY', 'A')
def make(n):
    im, m, _ = aligned(n); kind = T[n]['kind']
    lab = cv2.cvtColor(im, cv2.COLOR_BGR2LAB); L = lab[..., 0]
    sm = L.copy()
    for _ in range(3): sm = cv2.bilateralFilter(sm, 9, 40, 9)
    if kind == 'rubbing': mask = np.ones((N, N), np.float32)
    else:
        sg = SEG.seg(im); mask = cv2.GaussianBlur(np.clip((sg - 0.25) / 0.45, 0, 1).astype(np.float32), (0, 0), 2.0)
    eye_y = N / 2 - T[n].get('dy', 0.35) * m
    yy = np.arange(N, dtype=np.float32)[:, None]
    fade = np.clip((eye_y + T[n].get('fade', 3.1) * m - yy) / (0.6 * m), 0, 1) * np.ones((1, N), np.float32)
    g = sm.astype(np.float32) / 255
    sel = g[mask > 0.5] if (mask > 0.5).sum() > 1000 else g.ravel()
    lo, hi = np.percentile(sel, 3), np.percentile(sel, 97); g = np.clip((g - lo) / max(1e-3, hi - lo), 0, 1)
    if kind == 'rubbing': g = 1 - np.clip((cv2.GaussianBlur(g, (0, 0), 1.2) - 0.45) / 0.35, 0, 1) * 0.0 + 0 * g + (g * 0)  # 탁본은 아래에서 따로
    # 윤곽선(진한 선만)
    inv = 255 - g * 255; bl = cv2.GaussianBlur(inv, (0, 0), 7)
    sk = np.clip(g * 255 * 255 / np.maximum(1, 255 - bl), 0, 255) / 255
    line = np.clip(((1 - sk) - 0.10) * 3.2, 0, 1)
    if kind == 'rubbing':
        line = np.clip((cv2.GaussianBlur(sm.astype(np.float32) / 255, (0, 0), 1.0) - 0.50) / 0.18, 0, 1); g = np.full_like(g, 0.80)
        fy, fx = np.mgrid[0:N, 0:N]; ex = N / 2 - T[n].get('dx', 0) * m
        e = ((fx - ex) / (1.75 * m)) ** 2 + ((fy - (eye_y + 0.3 * m)) / (2.2 * m)) ** 2
        mask = np.clip((1.0 - e) / 0.25, 0, 1).astype(np.float32)   # 탁본은 얼굴 둘레 타원만 칠함
    if STY == 'A':
        body = gmap(poster(g, 5), [(0, '#4a2c25'), (0.3, '#8e5440'), (0.55, '#c98a68'), (0.78, '#eab995'), (1, '#fbe6cf')])
        lc = hx('#2a1712'); bg = (hx('#e9dcc0'), hx('#d4bf92'))
    elif STY == 'B':
        col = cv2.cvtColor(im, cv2.COLOR_BGR2RGB).astype(np.float32)
        for _ in range(2): col = cv2.bilateralFilter(col, 9, 40, 9)
        Z = col.reshape(-1, 3); crit = (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 10, 1.0)
        _, lb, ct = cv2.kmeans(Z[::7].copy(), 7, None, crit, 2, cv2.KMEANS_PP_CENTERS)
        d = ((Z[:, None, :] - ct[None]) ** 2).sum(-1); q = ct[d.argmin(1)].reshape(col.shape)
        if kind in ('statue', 'rubbing', 'engrave'):   # 색이 없는 원본은 따뜻한 피부색으로
            q = gmap(poster(g, 5), [(0, '#4a2c25'), (0.3, '#8e5440'), (0.55, '#c98a68'), (0.78, '#eab995'), (1, '#fbe6cf')])
        else:
            hsv = cv2.cvtColor(np.clip(q, 0, 255).astype(np.uint8), cv2.COLOR_RGB2HSV).astype(np.float32)
            hsv[..., 1] = np.clip(hsv[..., 1] * 1.25, 0, 255); q = cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2RGB).astype(np.float32)
        body = cv2.GaussianBlur(q, (0, 0), 1.2); lc = hx('#22160f'); bg = (hx('#dfe6ee'), hx('#b9c7d8'))
    else:
        body = gmap(poster(g, 4), [(0, '#0b1b3a'), (0.35, '#2c3f6b'), (0.62, '#c89a45'), (1, '#fbf1d8')])
        lc = hx('#08142c'); bg = (hx('#24365e'), hx('#0b1b3a'))
    a = (mask * fade)[..., None]
    y, x = np.mgrid[0:N, 0:N]; r = np.hypot(x - N / 2, y - N * 0.42) / N
    back = bg[0] * (1 - np.clip(r * 1.6, 0, 1))[..., None] + bg[1] * np.clip(r * 1.6, 0, 1)[..., None]
    out = back * (1 - a) + body * a
    li = (line * mask * fade)[..., None] * 0.9
    out = out * (1 - li) + lc * li
    return cv2.resize(np.clip(out, 0, 255).astype(np.uint8), (600, 600), interpolation=cv2.INTER_AREA)
if __name__ == '__main__':
    od = sys.argv[1]; os.makedirs(od, exist_ok=True)
    for n in sys.argv[2:]:
        cv2.imwrite(f'{od}/{n}.png', make(n)[..., ::-1]); print(n, end=' ')
