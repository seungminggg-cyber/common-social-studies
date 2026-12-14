// MINT 문제집 앞표지 — 밤하늘 견본 (2026-12-13)
// 강사: MINIMAP 표지는 밤하늘 2차의 '유성우'(별 지구 + 별똥별 + 밤바다)가 가장 좋다 → MINT도 비슷한 느낌으로 4안.
// MINT의 포인트 = 민트 잎(MIN + T = 승민T, 민트처럼 머리를 맑게). 반마다 밤하늘 색: 수능반 = 청록, 내신반 = 보라.
//   K1 민트 별자리     — 민트 가지 전체가 별자리(잎 가장자리는 별, 잎맥은 가는 선), 별똥별, 밤바다 반영
//   K2 빛나는 민트 잎  — 유리처럼 은은히 빛나는 큰 민트 잎 하나와 금빛 잎맥, 별똥별, 밤바다 반영
//   K3 별 지구와 민트  — MINIMAP의 별 지구를 작게 두고 민트 별자리가 둘레를 감쌈(한 시리즈)
//   K4 30개의 별       — 중단원 30개 = 별 30개만으로 이은 민트 가지(가장 단정)
// 실행: node cover/build-cover.mjs mintnight
import { FILTERS, sparkle, rnd, setSeed, svgFull, sheet, R0, RW, RH, f, glowGrad } from './mmap-fantasy.js';
import { nightSky, grainRect, GOLD, GOLD2 } from './mmap-night.js';
import { sea, starGlobe, meteors, METEOR_DEF } from './mmap-night2.js';
export { MMAP_FANTASY_CSS as MINT_NIGHT_CSS } from './mmap-fantasy.js';

const W = 210;
const MINTC = '#8FF0CF', MINTD = '#3FC9A0';
const PAL = {
  수능반: { night1: '#061A24', night2: '#0E3540', neb: ['#1F6F7A', '#2A5A9E', '#3B8F86'], tag: '수능반', tagBg: '#C8102E', exam: '수능 대비', kind: '수능형 실전 문제집' },
  내신반: { night1: '#150E30', night2: '#2E1D58', neb: ['#5B3FA6', '#2F6F8E', '#8A4F9E'], tag: '내신반', tagBg: '#2FA88A', exam: '내신 대비', kind: '내신 실전 문제집' },
};

// ── 민트 가지 좌표(절대 mm): 줄기 + 마주나기 잎 3쌍 + 끝 잎 한 쌍 ──
function leafOutline(L, Wd, n = 44) {
  const R = [], Lf = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, y = -t * L;
    let w = Wd * Math.sin(Math.PI * Math.pow(t, 0.72)) * (1 - 0.18 * t);
    if (i % 3 === 1 && t > 0.12 && t < 0.9) w += Wd * 0.028;
    R.push([w, y]); Lf.push([-w, y]);
  }
  return [...R, ...Lf.reverse()];
}
const rot = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
const add = ([x, y], [u, v]) => [x + u, y + v];
// 반환: { stem: [[x,y]…], leaves: [{ pts, tip, base, veins: [[a,b]…] }…] }
function sprig(x, y, len, deg, { pairs = [[0.3, 1, 58], [0.58, 0.82, 52], [0.82, 0.62, 44]], top = 0.42 } = {}) {
  const A = (deg * Math.PI) / 180, P = (p) => add(rot(p, A), [x, y]);
  const L0 = len * 0.42, W0 = L0 * 0.36;
  const leaves = [];
  const leaf = (ny, k, ang) => {
    const a = (ang * Math.PI) / 180, base = [0, -len * ny];
    const loc = (p) => P(add(rot(p, a), base));
    const L = L0 * k, Wd = W0 * k;
    const veins = [[loc([0, 0]), loc([0, -L * 0.92])]];
    for (let j = 1; j <= 4; j++) { const t = j / 5.2, yy = -t * L, w = Wd * Math.sin(Math.PI * Math.pow(t, 0.72)) * 0.72; veins.push([loc([0, yy]), loc([w, yy - L * 0.13])], [loc([0, yy]), loc([-w, yy - L * 0.13])]); }
    leaves.push({ pts: leafOutline(L, Wd).map(loc), tip: loc([0, -L]), base: loc([0, 0]), veins });
  };
  for (const [t, k, a] of pairs) { leaf(t, k, a); leaf(t, k, -a); }
  leaf(1, top, 18); leaf(1, top, -18);
  const stem = Array.from({ length: 7 }, (_, i) => P([0, -len * (i / 6)]));
  return { stem, leaves };
}
const pathD = (pts, close = true) => `M${pts.map((p) => `${f(p[0])} ${f(p[1])}`).join(' L')}${close ? ' Z' : ''}`;

// 별자리 민트(잎 가장자리 별 + 가는 선 + 옅은 잎맥)
function sprigStars(sp, { every = 3, glowFill = 0.06, line = 0.22 } = {}) {
  let o = '', st = '';
  o += `<path d="${pathD(sp.stem, false)}" fill="none" stroke="${MINTC}" stroke-width="${line}" opacity=".55"/>`;
  for (const lf of sp.leaves) {
    o += `<path d="${pathD(lf.pts)}" fill="${MINTC}" opacity="${glowFill}"/><path d="${pathD(lf.pts)}" fill="none" stroke="${MINTC}" stroke-width="${f(line * 2.4)}" opacity=".18" filter="url(#soft)"/><path d="${pathD(lf.pts)}" fill="none" stroke="${MINTC}" stroke-width="${line}" opacity=".7"/>`;
    o += lf.veins.map(([a, b]) => `<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="${GOLD2}" stroke-width=".14" opacity=".45"/>`).join('');
    lf.pts.forEach((p, i) => { if (i % every === 0) st += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(0.25 + rnd() * 0.45)}" fill="#F2FFF8" opacity="${f(0.6 + rnd() * 0.4)}"/>`; });
    st += sparkle(f(lf.tip[0]), f(lf.tip[1]), 1.6, '#F2FFF8', 0.95);
  }
  sp.stem.forEach((p) => { st += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r=".55" fill="#F2FFF8"/>`; });
  return o + st;
}
// 빛나는 민트 잎 하나
function glowLeaf(cx, cy, L, Wd, deg) {
  const a = (deg * Math.PI) / 180, loc = (p) => add(rot(p, a), [cx, cy]);
  const pts = leafOutline(L, Wd, 60).map(loc);
  let veins = `M${f(loc([0, 0])[0])} ${f(loc([0, 0])[1])} L${f(loc([0, -L * 0.94])[0])} ${f(loc([0, -L * 0.94])[1])}`;
  for (let j = 1; j <= 6; j++) { const t = j / 7.2, yy = -t * L, w = Wd * Math.sin(Math.PI * Math.pow(t, 0.72)) * 0.74; for (const s of [1, -1]) { const p0 = loc([0, yy]), p1 = loc([s * w * 0.5, yy - L * 0.05]), p2 = loc([s * w, yy - L * 0.14]); veins += ` M${f(p0[0])} ${f(p0[1])} Q${f(p1[0])} ${f(p1[1])} ${f(p2[0])} ${f(p2[1])}`; } }
  const stem0 = loc([0, 0]), stem1 = loc([0, L * 0.18]);
  const c = loc([0, -L * 0.45]);
  const defs = `<radialGradient id="leafG" cx="${f(c[0])}" cy="${f(c[1])}" r="${f(L * 0.62)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#DFFFF2" stop-opacity=".75"/><stop offset=".55" stop-color="${MINTC}" stop-opacity=".42"/><stop offset="1" stop-color="${MINTD}" stop-opacity=".18"/></radialGradient>`;
  const svg = `<path d="${pathD(pts)}" fill="${MINTC}" opacity=".22" filter="url(#soft2)"/><path d="${pathD(pts)}" fill="url(#leafG)"/>
    <path d="${pathD(pts)}" fill="none" stroke="#E6FFF4" stroke-width=".45" opacity=".85"/><path d="${veins}" fill="none" stroke="${GOLD2}" stroke-width=".32" opacity=".85" stroke-linecap="round"/>
    <line x1="${f(stem0[0])}" y1="${f(stem0[1])}" x2="${f(stem1[0])}" y2="${f(stem1[1])}" stroke="${GOLD2}" stroke-width=".5" stroke-linecap="round"/>`;
  return { defs, svg, tip: loc([0, -L]) };
}
// 30개의 별: 줄기 6 + 잎 셋(왼쪽·오른쪽·끝) 가장자리 8개씩
function thirtyStars(x, y, len) {
  const sp = sprig(x, y, len, 0, { pairs: [[0.6, 1.05, 40]], top: 0.95 });
  const pick = (pts, n) => Array.from({ length: n }, (_, i) => pts[Math.round((i * (pts.length - 1)) / n)]);
  const groups = [sp.leaves[0], sp.leaves[1], sp.leaves[2]].map((lf) => pick(lf.pts, 8)); // 왼쪽 잎, 오른쪽 잎, 끝 잎(한 장)
  const stem = sp.stem.slice(0, 6);
  let o = '', st = '';
  o += `<path d="${pathD(stem, false)} L${f(sp.stem[6][0])} ${f(sp.stem[6][1])}" fill="none" stroke="${GOLD2}" stroke-width=".22" opacity=".7"/>`;
  for (const g of groups) o += `<path d="${pathD(g)}" fill="none" stroke="${GOLD2}" stroke-width=".22" opacity=".7"/>`;
  const all = [...stem, ...groups.flat()];
  all.forEach((p, i) => { const big = i % 5 === 0; st += big ? sparkle(f(p[0]), f(p[1]), 1.9, '#FFF6DC') : `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(0.7 + rnd() * 0.4)}" fill="#FFF6DC"/><circle cx="${f(p[0])}" cy="${f(p[1])}" r="2" fill="#FFF6DC" opacity=".16" filter="url(#soft)"/>`; });
  return { svg: o + st, n: all.length };
}

// 제목 짜임(밤 그림 위)
function titleMint(c) {
  const box = (t, bg, fg, size) => `<span style="display:inline-block;background:${bg};color:${fg};font-family:'MPaper';font-weight:800;font-size:${size}pt;line-height:1;padding:1.5mm 2.4mm 1.3mm;letter-spacing:-.01em">${t}</span>`;
  const glow = '0 0 2.5mm rgba(5,10,25,.6)';
  return `<div class="abs" style="left:16mm;top:15mm">${box('승민T 통합사회 강의교재', '#F3D9A0', '#0B1226', 8.6)}</div>
    <div class="abs" style="right:16mm;top:15.4mm;font-family:'MPaper';font-weight:600;font-size:9pt;color:#FFF6E2;letter-spacing:.04em;text-shadow:${glow}">${c.exam} · 2022 개정</div>
    <div class="abs" style="left:0;width:${W}mm;top:31mm;text-align:center">
      <div style="display:inline-block;position:relative;padding-top:9mm">
        <div style="position:absolute;right:-1mm;top:0;display:flex;gap:1.4mm">${box(c.tag, c.tagBg, '#fff', 13)}${box('통합사회1·2', '#F3D9A0', '#0B1226', 13)}</div>
        <div style="font-family:'MMaru';font-weight:700;font-size:84pt;line-height:1;letter-spacing:.06em;padding-left:.06em;background:linear-gradient(180deg,#FFFFFF 0%,#D9FFF0 55%,#FFE9B8 100%);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 .6mm 1.6mm rgba(5,8,25,.6))">MINT</div>
      </div>
      <div style="margin-top:2.4mm;font-family:'MPaper';font-weight:700;font-size:17pt;color:#F3D9A0;letter-spacing:.02em;text-shadow:${glow}">${c.kind} <span style="font-family:'MMaru';font-weight:400;font-size:13pt">— 한 단원, 열 문제</span></div>
    </div>
    <div class="abs" style="left:0;width:${W}mm;top:276mm;text-align:center;font-family:'MPaper';font-weight:600;font-size:10pt;color:#FFF6E2;letter-spacing:.06em;text-shadow:${glow}"><span style="font-weight:400;font-size:8.6pt;margin-right:2mm;opacity:.8">저자</span>승민T</div>`;
}
const page = (c, art, { seaY = 250, met = 12, metBox = {}, extraDefs = '', mirror = true } = {}) => {
  const sky = nightSky(c, { horizon: c.night2 });
  const S = sea(c, seaY, mirror ? art : '');
  const svg = svgFull(`${sky.svg}${meteors(met, metBox)}${art}${S.svg}${grainRect}`, `${FILTERS}${sky.defs}${S.defs}${METEOR_DEF}${extraDefs}`);
  return sheet(c.night1, svg + titleMint(c));
};

// ───────── K1 민트 별자리 ─────────
function k1(cls) {
  const c = PAL[cls]; setSeed(201);
  const sp = sprig(108, 246, 128, -8);
  const art = `<circle cx="105" cy="178" r="66" fill="url(#mglow)"/>${sprigStars(sp)}`;
  return page(c, art, { extraDefs: glowGrad('mglow', MINTD, 0.28), metBox: { x0: 20, w: 190, y0: 96, h: 110 } });
}
// ───────── K2 빛나는 민트 잎 ─────────
function k2(cls) {
  const c = PAL[cls]; setSeed(211);
  const L = glowLeaf(96, 236, 140, 50, 22);
  const art = `<circle cx="112" cy="168" r="72" fill="url(#mglow)"/>${L.svg}${sparkle(f(L.tip[0]), f(L.tip[1]), 3.2, '#F2FFF8')}`;
  return page(c, art, { extraDefs: glowGrad('mglow', MINTD, 0.32) + L.defs, metBox: { x0: 20, w: 190, y0: 96, h: 100 } });
}
// ───────── K3 별 지구와 민트 ─────────
function k3(cls) {
  const c = PAL[cls]; setSeed(223);
  const G = starGlobe('k3', 78, 172, 40);
  const sp = sprig(160, 246, 116, -10, { pairs: [[0.32, 0.86, 58], [0.6, 0.72, 50], [0.84, 0.54, 42]] });
  const art = `${G.halo}${G.body}${sprigStars(sp, { every: 3, glowFill: 0.05 })}`;
  return page(c, art, { extraDefs: G.defs, metBox: { x0: 20, w: 190, y0: 96, h: 100 } });
}
// ───────── K4 30개의 별 ─────────
function k4(cls) {
  const c = PAL[cls]; setSeed(239);
  const T = thirtyStars(105, 244, 118);
  const art = `<circle cx="105" cy="172" r="66" fill="url(#mglow)"/>${T.svg}`;
  return page(c, art, { extraDefs: glowGrad('mglow', MINTD, 0.22), metBox: { x0: 20, w: 190, y0: 96, h: 100 }, met: 9 });
}

export const MINT_NIGHT = { K1: { name: '민트 별자리', face: k1 }, K2: { name: '빛나는 민트 잎', face: k2 }, K3: { name: '별 지구와 민트', face: k3 }, K4: { name: '30개의 별', face: k4 } };
