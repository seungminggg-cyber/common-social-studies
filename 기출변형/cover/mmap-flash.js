// MINIMAP 개념서 앞표지 — 화려한 견본 (2026-12-13)
// 강사: 따뜻한 3안도 "다 별로. 좀 더 임팩트 있고, 시중 1타 강사 교재처럼 화려한 느낌도".
// 공통: 직접 그린 굵은 로고 글자(mm-letters, 글꼴이 아니라 도형 — 남과 겹치지 않음), 큰 권 번호, 따뜻한 강한 색(주황·진홍·금색).
//   F1 빛나는 지구 — 주황→진홍→자두 빛 번짐 바탕, 후광 속 광택 지구(금빛), 흰 입체 MINIMAP
//   F2 대각선 질주 — 짙은 바탕을 가르는 주황·금·빨강 대각선 띠, 기울인 흰 MINIMAP, 큰 테두리 숫자 01, 망점
//   F3 블랙 골드  — 검정 바탕에 금빛 선 지구본, 금박 MINIMAP, 빨간 띠지(책 이름)
// 권마다 색: 통합사회1 = 주황·진홍, 통합사회2 = 자홍·보라(금색은 같이). 수능판은 '수능' 배지.
// 실행: node cover/build-cover.mjs mmapflash → out/cover/MINIMAP-표지견본-화려한.pdf
import { esc } from './sheet.js';
import { BLEED } from './tokens.js';
import { MMAP } from './mm-data.js';
import { layout, drawFill } from './mm-letters.js';
import { d3, world, pathOf } from './mmap-geo.js';
export { BOLD_CSS as MMAP_FLASH_CSS } from './mint-bold.js';

const W = 210, H = 297, B = BLEED;
const f = (v) => +(+v).toFixed(2);
const mm = (v) => `${f(v)}mm`;
const T = (s, o) => `<div class="abs" style="${o.right != null ? `right:${mm(o.right)};` : `left:${mm(o.x ?? 0)};`}top:${mm(o.y)};${o.w ? `width:${mm(o.w)};` : ''}text-align:${o.align || 'left'};font-family:'${o.font || 'MPaper'}';font-weight:${o.weight || 700};font-size:${o.size}pt;color:${o.color};letter-spacing:${o.ls || 0}em;line-height:${o.lh || 1.1};white-space:nowrap;${o.extra || ''}">${s}</div>`;
const svgFull = (inner, defs = '') => `<svg class="abs" style="left:-${B}mm;top:-${B}mm;width:${W + 2 * B}mm;height:${H + 2 * B}mm" viewBox="${-B} ${-B} ${W + 2 * B} ${H + 2 * B}" xmlns="http://www.w3.org/2000/svg"><defs>${defs}</defs>${inner}</svg>`;
const sheet = (bg, inner) => `<section class="sheet" style="background:${bg}"><div class="t" style="overflow:visible">${inner}</div></section>`;
const R0 = -B, RW = W + 2 * B, RH = H + 2 * B;
const blur = (id, sd) => `<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${sd}"/></filter>`;

// 로고 글자: 굵은 도형 글자. 높이 100 단위 → 폭 w(mm)에 맞춰 (x, y)에 놓는다
const WORD = (word) => layout(word, { s: 23, d: 27, wf: 1, cut: 7 }, 7);
function placeLogo(inner, lay, { x, y, w, skew = 0 }) {
  const s = w / lay.width;
  return { g: `<g transform="translate(${f(x)} ${f(y)}) skewX(${skew}) scale(${+s.toFixed(5)})">${inner}</g>`, s, h: 100 * s };
}
// 입체(뒤로 겹친 면) + 앞면
function solid(lay, { face, side, steps = 10, dx = 0.9, dy = 1.2 }) {
  let o = '';
  for (let k = steps; k >= 1; k--) o += `<g transform="translate(${f(k * dx)} ${f(k * dy)})">${drawFill(lay, { color: side })}</g>`;
  return o + drawFill(lay, { color: face });
}
const PAL = {
  1: { a: '#FF7A2F', b: '#D7193F', c: '#3A0D2C', gold: '#FFC94A', deep: '#1A0E1F', num: '01', name: '통합사회1' },
  2: { a: '#FF4F8B', b: '#8E2BB8', c: '#1E0F3A', gold: '#FFC94A', deep: '#120C22', num: '02', name: '통합사회2' },
};
// 수능판 배지(원형, 금색 테두리)
const snBadge = (x, y, r, fill, ink) => `<g><circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/><circle cx="${x}" cy="${y}" r="${f(r - 1.4)}" fill="none" stroke="${ink}" stroke-width=".4" opacity=".7"/>
  <text x="${x}" y="${f(y + r * 0.22)}" text-anchor="middle" font-family="MPaper" font-weight="900" font-size="${f(r * 0.72)}" fill="${ink}">수능</text></g>`;

// 광택 지구(금빛 공 + 진한 대륙 + 반사광 + 테두리 빛)
function glossyGlobe(id, { cx, cy, R }, land, rim) {
  const proj = d3.geoOrthographic().rotate([-127.5, -22]).translate([cx, cy]).scale(R).clipAngle(90).precision(0.2);
  const w = world('50m');
  const kor = { type: 'FeatureCollection', features: w.kor };
  const [sx, sy] = proj([126.98, 37.57]);
  const defs = `<radialGradient id="${id}s" cx="${f(cx - R * 0.35)}" cy="${f(cy - R * 0.4)}" r="${f(R * 1.45)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FFF1C9"/><stop offset=".35" stop-color="#FFC24A"/><stop offset=".75" stop-color="#E0761E"/><stop offset="1" stop-color="#8F2A12"/></radialGradient>
    <radialGradient id="${id}h" cx="${f(cx - R * 0.38)}" cy="${f(cy - R * 0.45)}" r="${f(R * 0.36)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FFF6DC" stop-opacity=".55"/><stop offset="1" stop-color="#FFF6DC" stop-opacity="0"/></radialGradient>
    <clipPath id="${id}c"><circle cx="${cx}" cy="${cy}" r="${R}"/></clipPath>${blur(`${id}b`, R * 0.06)}`;
  const svg = `<circle cx="${cx}" cy="${cy}" r="${f(R * 1.12)}" fill="${rim}" opacity=".45" filter="url(#${id}b)"/>
    <circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#${id}s)"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#${id}h)"/>
    <g clip-path="url(#${id}c)"><path d="${pathOf(proj, d3.geoGraticule().step([15, 15])())}" fill="none" stroke="${land}" stroke-width="${f(R * 0.004)}" opacity=".35"/>
    <path d="${pathOf(proj, w.land)}" fill="${land}" opacity=".88"/><path d="${pathOf(proj, kor)}" fill="#fff"/></g>
    <circle cx="${f(sx)}" cy="${f(sy)}" r="${f(R * 0.09)}" fill="#fff" opacity=".55" filter="url(#${id}b)"/>
    <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#FFE6A8" stroke-width="${f(R * 0.012)}" opacity=".8"/>`;
  return { defs, svg };
}

// ───────── F1 빛나는 지구 ─────────
function f1(v, o = {}) {
  const c = PAL[v.n];
  const G = glossyGlobe('f1g', { cx: 132, cy: 104, R: 66 }, c.c, c.a);
  let rays = '';
  for (let k = 0; k < 18; k++) { const a = (k / 18) * Math.PI * 2, a2 = a + 0.07; rays += `<path d="M132 104 L${f(132 + 260 * Math.cos(a))} ${f(104 + 260 * Math.sin(a))} L${f(132 + 260 * Math.cos(a2))} ${f(104 + 260 * Math.sin(a2))} Z" fill="#fff" opacity=".05"/>`; }
  const orbit = `<ellipse cx="132" cy="104" rx="96" ry="22" fill="none" stroke="${c.gold}" stroke-width=".6" opacity=".85" transform="rotate(-16 132 104)"/><circle cx="${f(132 + 96 * Math.cos(-0.5) * Math.cos(-0.28) - 22 * Math.sin(-0.5) * Math.sin(-0.28))}" cy="${f(104 + 96 * Math.cos(-0.5) * Math.sin(-0.28) + 22 * Math.sin(-0.5) * Math.cos(-0.28))}" r="2.2" fill="#fff"/>`;
  const lay = WORD('MINIMAP');
  const L = placeLogo(solid(lay, { face: 'url(#f1face)', side: c.c, steps: 12 }), lay, { x: 12, y: 178, w: 186 });
  const defs = `<radialGradient id="f1bg" cx="132" cy="104" r="250" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${c.a}"/><stop offset=".42" stop-color="${c.b}"/><stop offset="1" stop-color="${c.c}"/></radialGradient>
    <linearGradient id="f1face" x1="0" y1="0" x2="0" y2="100" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#FFE0C2"/></linearGradient>${G.defs}`;
  const svg = svgFull(`<rect x="${R0}" y="${R0}" width="${RW}" height="${RH}" fill="url(#f1bg)"/>${rays}${orbit}${G.svg}${L.g}
    ${o.sn ? snBadge(180, 40, 15, c.gold, c.c) : ''}`, defs);
  return sheet(c.c, `${svg}
    ${T(esc(MMAP.brand), { x: 16, y: 16, size: 11, color: '#fff', ls: 0.04 })}
    ${T(c.num, { x: 16, y: 26, size: 30, color: c.gold, weight: 900, ls: -0.02 })}
    ${T(esc(v.kind), { x: 16, y: 236, size: 30, color: '#fff', weight: 900, ls: -0.02 })}
    <div class="abs" style="left:16mm;top:252mm;width:52mm;height:1mm;background:${c.gold}"></div>
    ${T(esc(o.sn ? MMAP.snExam : MMAP.exam), { x: 16, y: 257, size: 11, color: '#fff', weight: 500, ls: 0.02, extra: 'opacity:.9' })}`);
}

// ───────── F2 대각선 질주 ─────────
function f2(v, o = {}) {
  const c = PAL[v.n];
  const slab = (y0, h, col, op = 1) => `<path d="M${R0} ${f(y0 + 120)} L${RW} ${f(y0 - 40)} L${RW} ${f(y0 - 40 + h)} L${R0} ${f(y0 + 120 + h)} Z" fill="${col}" opacity="${op}"/>`;
  let dots = '';
  for (let i = 0; i < 16; i++) for (let j = 0; j < 12; j++) { const r = 0.25 + 0.95 * (i / 16) * (j / 12); dots += `<circle cx="${f(120 + i * 5.6)}" cy="${f(214 + j * 5.6)}" r="${f(r)}" fill="${c.gold}" opacity=".55"/>`; }
  const world50 = world('50m');
  const proj = d3.geoEquirectangular().scale(33).translate([105, 150]).rotate([-140, 0]);
  const mapD = pathOf(proj, world50.land);
  const lay = WORD('MINIMAP');
  const L = placeLogo(drawFill(lay, { color: '#000' }), lay, { x: 16, y: 112, w: 182, skew: -10 });
  const L2 = placeLogo(drawFill(lay, { color: '#fff' }), lay, { x: 13, y: 109, w: 182, skew: -10 });
  const defs = `<linearGradient id="f2a" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="${c.b}"/><stop offset="1" stop-color="${c.a}"/></linearGradient>
    <linearGradient id="f2b" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="${c.a}"/><stop offset="1" stop-color="${c.gold}"/></linearGradient>${blur('f2sh', 1.6)}`;
  const svg = svgFull(`<rect x="${R0}" y="${R0}" width="${RW}" height="${RH}" fill="${c.deep}"/>
    <text x="-4" y="112" font-family="MPaper" font-weight="900" font-size="150" fill="none" stroke="${c.gold}" stroke-width=".7" letter-spacing="-6">${c.num}</text>
    ${slab(26, 46, 'url(#f2a)')}${slab(78, 16, 'url(#f2b)')}${slab(100, 5, c.gold, 0.9)}
    <path d="${mapD}" fill="#fff" opacity=".07"/>${dots}
    <g filter="url(#f2sh)" opacity=".55">${L.g}</g>${L2.g}
    ${o.sn ? snBadge(182, 34, 15, c.gold, c.deep) : ''}`, defs);
  return sheet(c.deep, `${svg}
    ${T(esc(MMAP.brand), { right: 16, y: 16, size: 11, color: '#fff', ls: 0.04, extra: o.sn ? 'display:none' : '' })}
    ${T(esc(c.name), { x: 16, y: 222, size: 40, color: '#fff', weight: 900, ls: -0.03 })}
    ${T('개념서', { x: 16, y: 242, size: 40, color: c.gold, weight: 900, ls: -0.03 })}
    ${T(esc(o.sn ? MMAP.snExam : MMAP.exam), { x: 16, y: 266, size: 11, color: '#fff', weight: 500, ls: 0.02, extra: 'opacity:.85' })}
    ${T(esc(MMAP.brand), { x: 16, y: 282, size: 10, color: c.gold, weight: 700, ls: 0.06, extra: o.sn ? '' : 'display:none' })}`);
}

// ───────── F3 블랙 골드 ─────────
function f3(v, o = {}) {
  const c = PAL[v.n];
  const cx = 105, cy = 92, R = 84;
  const proj = d3.geoOrthographic().rotate([-127.5, -24]).translate([cx, cy]).scale(R).clipAngle(90).precision(0.2);
  const w = world('50m');
  const kor = { type: 'FeatureCollection', features: w.kor };
  const [sx, sy] = proj([126.98, 37.57]);
  const goldLine = (d, sw, op = 1) => `<path d="${d}" fill="none" stroke="url(#f3gl)" stroke-width="${sw}" stroke-linejoin="round" opacity="${op}"/>`;
  const lay = WORD('MINIMAP');
  const L = placeLogo(`<g transform="translate(1.2 1.6)">${drawFill(lay, { color: '#000' })}</g>${drawFill(lay, { color: 'url(#f3foil)' })}`, lay, { x: 14, y: 186, w: 182 });
  const defs = `<radialGradient id="f3bg" cx="105" cy="92" r="220" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#3A2A1C"/><stop offset=".55" stop-color="#17110D"/><stop offset="1" stop-color="#0B0807"/></radialGradient>
    <linearGradient id="f3gl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF0B8"/><stop offset=".5" stop-color="#D9A845"/><stop offset="1" stop-color="#8C6224"/></linearGradient>
    <linearGradient id="f3foil" x1="0" y1="0" x2="0" y2="100" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FFF4C8"/><stop offset=".28" stop-color="#E9C46A"/><stop offset=".5" stop-color="#A97C2F"/><stop offset=".62" stop-color="#F6DE93"/><stop offset="1" stop-color="#B98A3A"/></linearGradient>
    ${blur('f3b', 2.2)}`;
  const svg = svgFull(`<rect x="${R0}" y="${R0}" width="${RW}" height="${RH}" fill="url(#f3bg)"/>
    <circle cx="${cx}" cy="${cy}" r="${R + 6}" fill="#E9B44C" opacity=".08" filter="url(#f3b)"/>
    ${goldLine(pathOf(proj, d3.geoGraticule().step([15, 15])()), 0.25, 0.45)}
    ${goldLine(pathOf(proj, w.land), 0.55)}
    <path d="${pathOf(proj, kor)}" fill="${c.b}"/>
    <circle cx="${f(sx)}" cy="${f(sy)}" r="9" fill="${c.a}" opacity=".5" filter="url(#f3b)"/><circle cx="${f(sx)}" cy="${f(sy)}" r="1.6" fill="#fff"/>
    <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="url(#f3gl)" stroke-width=".8"/>
    ${L.g}
    <rect x="${R0}" y="236" width="${RW}" height="26" fill="${c.b}"/><rect x="${R0}" y="236" width="${RW}" height=".7" fill="#E9C46A"/><rect x="${R0}" y="261.3" width="${RW}" height=".7" fill="#E9C46A"/>
    ${o.sn ? snBadge(180, 34, 15, '#E9C46A', '#17110D') : ''}`, defs);
  return sheet('#0B0807', `${svg}
    ${T(esc(MMAP.brand), { x: 16, y: 16, size: 11, color: '#E9C46A', ls: 0.06 })}
    ${T(esc(v.kind), { x: 16, y: 242.5, size: 27, color: '#fff', weight: 900, ls: -0.02 })}
    ${T(esc(o.sn ? MMAP.snExam : MMAP.exam), { right: 16, y: 248, size: 10.5, color: '#fff', weight: 500, ls: 0.02, extra: 'opacity:.9' })}
    ${T(c.num, { right: 16, y: 272, size: 22, color: '#E9C46A', weight: 900 })}`);
}

export const MMAP_FLASH = { F1: { name: '빛나는 지구', face: f1 }, F2: { name: '대각선 질주', face: f2 }, F3: { name: '블랙 골드', face: f3 } };
