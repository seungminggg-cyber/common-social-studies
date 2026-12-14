// MINT 문제집 앞표지 견본 (2026-12-13) — MINT = MIN + T(승민T). 방학 특강 문제집, 수능반·내신반 두 권을 따로.
// MINIMAP(네온 지구)·MINIMAX(네온 길)·MAXIMIN(계기판)과 같은 네온 계열. 반마다 바탕색·이름표·책 이름 줄이 다르다.
//   T1 네온 진도판 — 중단원 30칸(통합사회1 14 + 통합사회2 16) 격자. 과제를 낸 단원을 하나씩 켜 가는 책
//   T2 네온 민트 잎 — 이름(MINT)에서 온 민트 잎을 네온관으로. 잎맥이 30갈래(중단원 30개)
// 실행: node cover/build-cover.mjs mint → out/cover/MINT-표지견본.pdf, png/
import { esc } from './sheet.js';
import { BLEED } from './tokens.js';
import { layout, drawNeon, neonFilter, neonExtent } from './mm-letters.js';

const W = 210, H = 297, B = BLEED, M = 16;
const mm = (v) => `${+(+v).toFixed(2)}mm`;
const f = (v) => +(+v).toFixed(2);
const T = (s, o) => `<div class="abs" style="${o.right != null ? `right:${mm(o.right)};` : `left:${mm(o.x ?? M)};`}top:${mm(o.y)};${o.w ? `width:${mm(o.w)};` : ''}text-align:${o.align || 'left'};font-family:'${o.font || 'KoPub Dotum'}';font-size:${o.size}pt;font-weight:${o.weight || 400};color:${o.color};letter-spacing:${o.ls || 0}em;line-height:${o.lh || 1.25};white-space:nowrap;${o.extra || ''}">${s}</div>`;
const full = (inner, defs = '') => `<svg class="abs" style="left:-${B}mm;top:-${B}mm;width:${W + 2 * B}mm;height:${H + 2 * B}mm" viewBox="${-B} ${-B} ${W + 2 * B} ${H + 2 * B}" xmlns="http://www.w3.org/2000/svg"><defs>${defs}</defs>${inner}</svg>`;
const bgRect = (fill) => `<rect x="${-B}" y="${-B}" width="${W + 2 * B}" height="${H + 2 * B}" fill="${fill}"/>`;
const blur = (id, sd) => `<filter id="${id}" filterUnits="userSpaceOnUse" x="-20" y="-20" width="250" height="340"><feGaussianBlur stdDeviation="${sd}"/></filter>`;
const sheet = (bg, inner) => `<section class="sheet" style="background:${bg}"><div class="t" style="overflow:visible">${inner}</div></section>`;
function placeWord(inner, { lo, hi, w, top, yTop = 0, cx = W / 2 }) {
  const s = w / (hi - lo);
  return { g: `<g transform="translate(${f(cx - w / 2 - lo * s)} ${f(top - yTop * s)}) scale(${+s.toFixed(5)})">${inner}</g>`, s, bottom: top + (100 - yTop) * s };
}

// 반마다: 바탕·네온 색, 왼쪽 위 이름표, 책 이름 줄, 아래 작은 글씨
export const MINT = {
  meaning: 'MINT = MIN + T · 승민T 통합사회',
  classes: {
    수능반: { key: 'sn', tag: '수능', kind: '통합사회 수능형 실전 문제집', exam: '수능 대비 · 2022 개정 교육과정',
      c: { bg: '#071A2B', glow: '#2EF2CF', hot: '#7CC9FF', fg: '#FFFFFF', sub: '#8DB7C9', dim: '#123247' } },
    내신반: { key: 'ns', tag: '내신', kind: '통합사회 내신 실전 문제집', exam: '내신 대비 · 2022 개정 교육과정',
      c: { bg: '#0A2219', glow: '#53F5A0', hot: '#FFD84A', fg: '#FFFFFF', sub: '#97C4AC', dim: '#143A2A' } },
  },
  subject: '통합사회1 · 통합사회2',
  line: '중단원 30개 · 핵심 개념 한 쪽 + 10문제',
};

const tagBox = (txt, c) => `<div class="abs" style="left:16mm;top:12.4mm;font-family:'KoPub Dotum';font-size:13pt;font-weight:700;letter-spacing:.2em;line-height:1;color:#fff;padding:1.6mm 2.2mm 1.3mm 3mm;border:.35mm solid ${c.glow};box-shadow:0 0 1.4mm ${c.glow}, inset 0 0 1mm ${c.glow};text-shadow:0 0 1.1mm ${c.glow}">${esc(txt)}</div>`;
const neonLogo = (c, id, { w = 150, top }) => {
  const lay = layout('MINT', { s: 8, d: 9, wf: 1 }, 22);
  const [lo, hi] = neonExtent(lay, 9);
  return placeWord(drawNeon(lay, { w: 9, glow: c.glow, blurId: `${id}nb` }), { lo, hi, w, top, yTop: -4.5 });
};
// 책 이름 줄·과목·작은 글씨(두 안 공통)
const texts = (k, c, y) => `${T(esc(k.kind), { x: 0, w: W, align: 'center', y, size: 21, weight: 700, color: c.fg, ls: -0.01 })}
  ${T(esc(MINT.subject), { x: 0, w: W, align: 'center', y: y + 11.5, size: 11.5, weight: 400, color: c.sub, ls: 0.04 })}
  ${T(esc(MINT.line), { x: M, y: 279, size: 8.6, color: c.sub })}
  ${T(esc(k.exam), { right: M, y: 279, size: 8.6, color: c.sub })}`;

// ───────── T1 네온 진도판: 6칸 × 5줄 = 30칸. 통합사회1(01~14)은 네온 색, 통합사회2(01~16)는 다른 색. 몇 칸은 켜짐(체크) ─────────
function t1(cls) {
  const k = MINT.classes[cls], c = k.c, id = `t1${k.key}`;
  const cols = 6, rows = 5, cw = 22, gap = 4.4, gx = (W - (cols * cw + (cols - 1) * gap)) / 2, gy = 40;
  const lit = new Set([0, 1, 2, 3, 4, 6, 7, 8, 14]); // 켜진 칸(과제를 끝낸 단원 느낌)
  let g = '';
  for (let i = 0; i < 30; i++) {
    const r = Math.floor(i / cols), col = i % cols;
    const x = gx + col * (cw + gap), y = gy + r * (cw + gap);
    const t2 = i >= 14, no = String(t2 ? i - 13 : i + 1).padStart(2, '0');
    const col0 = t2 ? c.hot : c.glow;
    const on = lit.has(i);
    const ck = (cw * 0.18);
    const poly = `${f(x)},${f(y)} ${f(x + cw - ck)},${f(y)} ${f(x + cw)},${f(y + ck)} ${f(x + cw)},${f(y + cw)} ${f(x)},${f(y + cw)}`;
    g += on
      ? `<polygon points="${poly}" fill="${col0}" opacity=".16"/><polygon points="${poly}" fill="none" stroke="${col0}" stroke-width="1.6" opacity=".55" filter="url(#${id}gl)"/><polygon points="${poly}" fill="none" stroke="${col0}" stroke-width=".7"/><polygon points="${poly}" fill="none" stroke="#fff" stroke-width=".22" opacity=".9"/>
         <path d="M ${f(x + cw * 0.3)} ${f(y + cw * 0.55)} L ${f(x + cw * 0.45)} ${f(y + cw * 0.7)} L ${f(x + cw * 0.72)} ${f(y + cw * 0.36)}" fill="none" stroke="${col0}" stroke-width="1.6" opacity=".6" filter="url(#${id}gl)"/><path d="M ${f(x + cw * 0.3)} ${f(y + cw * 0.55)} L ${f(x + cw * 0.45)} ${f(y + cw * 0.7)} L ${f(x + cw * 0.72)} ${f(y + cw * 0.36)}" fill="none" stroke="#fff" stroke-width=".7" stroke-linecap="round" stroke-linejoin="round"/>`
      : `<polygon points="${poly}" fill="${c.dim}" opacity=".55"/><polygon points="${poly}" fill="none" stroke="${col0}" stroke-width=".35" opacity=".55"/>`;
    g += `<text x="${f(x + 2.2)}" y="${f(y + 5.4)}" font-family="KoPub Dotum" font-weight="700" font-size="4.4" fill="${on ? '#fff' : col0}" opacity="${on ? 1 : 0.8}">${no}</text>`;
  }
  // 범례(격자 위): ■ 통합사회1 14칸  ■ 통합사회2 16칸
  const key = (x, col, t) => `<rect x="${f(x)}" y="${f(gy - 6.4)}" width="3.4" height="3.4" fill="${col}" opacity=".9"/><text x="${f(x + 5)}" y="${f(gy - 3.4)}" font-family="KoPub Dotum" font-weight="700" font-size="4.2" fill="${col}">${t}</text>`;
  g += key(gx, c.glow, '통합사회1 · 중단원 14') + key(gx + 52, c.hot, '통합사회2 · 중단원 16');
  const L = neonLogo(c, id, { w: 150, top: 196 });
  return sheet(c.bg, `${full(bgRect(c.bg) + g + L.g, blur(`${id}gl`, 1.1) + neonFilter(`${id}nb`, 4))}
    ${tagBox(k.tag, c)}${texts(k, c, L.bottom + 12)}`);
}

// ───────── T2 네온 민트 잎: 큰 잎 하나(가운데 잎맥 + 곁잎맥 15쌍 = 30갈래) + 작은 잎 ─────────
function leaf(c, id, { cx, cy, len, wid, rot, veins = 15, lw = 1 }) {
  // 잎 끝이 위(-y)인 좌표에서 그리고 돌린다. 테두리는 두 곡선, 가장자리에 톱니
  const half = (sgn) => {
    const pts = [];
    const n = 48;
    for (let i = 0; i <= n; i++) {
      const t = i / n; // 0 = 잎자루 쪽, 1 = 잎 끝
      const y = len / 2 - t * len;
      let x = wid * Math.sin(Math.PI * Math.pow(t, 0.85)) * (1 - 0.15 * t);
      if (i % 4 === 2 && t > 0.08 && t < 0.92) x += wid * 0.06; // 톱니
      pts.push([sgn * x, y]);
    }
    return pts;
  };
  const R = half(1), Lf = half(-1).reverse();
  const outline = `M ${[...R, ...Lf].map(([x, y]) => `${f(x)} ${f(y)}`).join(' L ')} Z`;
  const mid = `M 0 ${f(len / 2 + len * 0.12)} L 0 ${f(-len / 2 + 2)}`;
  let vs = '';
  for (let i = 1; i <= veins; i++) {
    const t = i / (veins + 1), y = len / 2 - t * len;
    const ww = wid * Math.sin(Math.PI * Math.pow(t, 0.85)) * 0.78;
    for (const s of [1, -1]) vs += `M 0 ${f(y)} Q ${f(s * ww * 0.45)} ${f(y - len * 0.02)} ${f(s * ww)} ${f(y - len * 0.07)} `;
  }
  const g = (d, sw, col, extra = '') => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${f(sw)}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
  const tube = (d, sw, col) => g(d, sw * 2.6, col, `opacity=".5" filter="url(#${id}gl)"`) + g(d, sw, col) + g(d, sw * 0.36, '#fff');
  return `<g transform="translate(${cx} ${cy}) rotate(${rot})"><path d="${outline}" fill="${c.glow}" opacity=".07"/>${tube(outline, 1.1 * lw, c.glow)}${tube(mid, 0.8 * lw, c.glow)}${g(vs, 0.38 * lw, c.glow, 'opacity=".85"')}</g>`;
}
function t2(cls) {
  const k = MINT.classes[cls], c = k.c, id = `t2${k.key}`;
  const big = leaf(c, id, { cx: 112, cy: 104, len: 150, wid: 50, rot: 28 });
  const small = leaf({ ...c, glow: c.hot }, `${id}`, { cx: 58, cy: 150, len: 62, wid: 21, rot: -38, veins: 7, lw: 0.75 });
  // 반짝이(작은 십자 빛)
  const spark = (x, y, r, col) => `<path d="M ${x - r} ${y} L ${x + r} ${y} M ${x} ${y - r} L ${x} ${y + r}" stroke="${col}" stroke-width=".9" opacity=".6" filter="url(#${id}gl)"/><path d="M ${x - r} ${y} L ${x + r} ${y} M ${x} ${y - r} L ${x} ${y + r}" stroke="#fff" stroke-width=".35"/>`;
  const sp = spark(168, 52, 4, c.hot) + spark(44, 76, 2.6, c.glow) + spark(176, 150, 2.2, c.glow);
  const L = neonLogo(c, id, { w: 150, top: 196 });
  return sheet(c.bg, `${full(bgRect(c.bg) + small + big + sp + L.g, blur(`${id}gl`, 1.2) + neonFilter(`${id}nb`, 4))}
    ${tagBox(k.tag, c)}${texts(k, c, L.bottom + 12)}`);
}

export const MINT_COVERS = { T1: { name: '네온 진도판', face: t1 }, T2: { name: '네온 민트 잎', face: t2 } };
