// MINIMAP 개념서 앞표지 새 견본 (2026-12-13) — 강사: "MINIMAP 표지도 네온사인이 별로, 따뜻하면서 임팩트 있게"
// MINT 3·4차 견본(mint-bold.js)과 같은 결: 깊은 단색 + 크림·호박색, 종이 질감, 글자는 MINIMAP·책 이름·승민T 통합사회(+ 수능판 이름표)만.
// '작은 지도에서 온 세상을 보듯' — 지도·지구를 평면으로 단정하게.
//   P1 해 지구      — 짙은 바탕에 호박색 지구(우리나라 가운데, 대륙은 크림색), 그 앞을 가로지르는 큰 MINIMAP (MINT '해와 민트'와 짝)
//   P2 아치 속 지구 — 크림 종이 위 아치 창 안에 작은 지구와 명조 MINIMAP (MINT '아치와 민트'와 짝)
//   P3 등고선      — 크림 종이 위 가는 등고선이 쪽 위를 채우고, 정상에 호박색 점. 아래에 큰 MINIMAP (MINT '차곡차곡'과 짝)
// 권마다 색: 통합사회1 = 짙은 남색, 통합사회2 = 자두색(예전 MINIMAP의 남색·보라 짝을 따뜻하게). 수능판은 '수능' 이름표.
// 실행: node cover/build-cover.mjs mmapwarm → out/cover/MINIMAP-표지견본-따뜻한.pdf
import { esc } from './sheet.js';
import { BLEED } from './tokens.js';
import { MMAP } from './mm-data.js';
import { d3, world, pathOf, contourPaths } from './mmap-geo.js';
export { BOLD_CSS as MMAP_WARM_CSS } from './mint-bold.js';

const W = 210, H = 297, B = BLEED;
const f = (v) => +(+v).toFixed(2);
const mm = (v) => `${f(v)}mm`;
const PAL = {
  1: { deep: '#23344D', deep2: '#3A5170', cream: '#F4ECDD', sun: '#E3A24C', land: '#F4ECDD', kor: '#B4472E' },
  2: { deep: '#4C2A3E', deep2: '#6B3E58', cream: '#F5ECE2', sun: '#EBA866', land: '#F5ECE2', kor: '#2F5C59' },
};
const BRAND = '승민T 통합사회';
const T = (s, o) => `<div class="abs" style="${o.right != null ? `right:${mm(o.right)};` : `left:${mm(o.x ?? 0)};`}top:${mm(o.y)};${o.w ? `width:${mm(o.w)};` : ''}text-align:${o.align || 'left'};font-family:'${o.font || 'MPaper'}';font-weight:${o.weight || 500};font-size:${o.size}pt;color:${o.color};letter-spacing:${o.ls || 0}em;line-height:${o.lh || 1.15};white-space:nowrap;${o.extra || ''}">${s}</div>`;
const svgFull = (inner, defs = '') => `<svg class="abs" style="left:-${B}mm;top:-${B}mm;width:${W + 2 * B}mm;height:${H + 2 * B}mm" viewBox="${-B} ${-B} ${W + 2 * B} ${H + 2 * B}" xmlns="http://www.w3.org/2000/svg"><defs>${defs}</defs>${inner}</svg>`;
const sheet = (bg, inner) => `<section class="sheet" style="background:${bg}"><div class="t" style="overflow:visible">${inner}</div></section>`;
const bgRect = (fill) => `<rect x="${-B}" y="${-B}" width="${W + 2 * B}" height="${H + 2 * B}" fill="${fill}"/>`;
const grainDef = (id, dark) => `<filter id="${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="2" seed="11"/><feColorMatrix type="matrix" values="0 0 0 0 ${dark ? 1 : 0.35}  0 0 0 0 ${dark ? 1 : 0.25}  0 0 0 0 ${dark ? 1 : 0.15}  0 0 0 ${dark ? 0.09 : 0.11} 0"/></filter>`;
const grain = (id) => `<rect x="${-B}" y="${-B}" width="${W + 2 * B}" height="${H + 2 * B}" filter="url(#${id})"/>`;
const tagPill = (txt, color) => `<span style="display:inline-block;font-family:'MPaper';font-weight:700;font-size:11pt;letter-spacing:.28em;color:${color};border:.35mm solid ${color};border-radius:99px;padding:1.5mm 2.6mm 1.3mm 3.8mm;line-height:1">${esc(txt)}</span>`;

// 평면 지구: 호박색 원 + 크림색 대륙 + 옅은 경위선 + 우리나라(진한 색)와 서울 고리
function globe(c, { cx, cy, R }) {
  const proj = d3.geoOrthographic().rotate([-127.5, -24]).translate([cx, cy]).scale(R).clipAngle(90).precision(0.2);
  const w = world('50m');
  const kor = { type: 'FeatureCollection', features: w.kor };
  const [sx, sy] = proj([126.98, 37.57]);
  const k = R / 70;
  return `<circle cx="${cx}" cy="${cy}" r="${R}" fill="${c.sun}"/>
    <path d="${pathOf(proj, d3.geoGraticule().step([20, 20])())}" fill="none" stroke="${c.deep}" stroke-width="${f(0.22 * k)}" opacity=".18"/>
    <path d="${pathOf(proj, w.land)}" fill="${c.land}"/>
    <path d="${pathOf(proj, kor)}" fill="${c.kor}"/>
    <circle cx="${f(sx)}" cy="${f(sy)}" r="${f(4.2 * k)}" fill="none" stroke="${c.kor}" stroke-width="${f(0.45 * k)}"/>
    <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${c.cream}" stroke-width=".3" opacity=".35"/>`;
}

// ───────── P1 해 지구 ─────────
function p1(v, o = {}) {
  const c = PAL[v.n];
  const svg = svgFull(`${bgRect(c.deep)}${globe(c, { cx: 138, cy: 118, R: 72 })}${grain('pg1')}`, grainDef('pg1', true));
  return sheet(c.deep, `${svg}
    <div class="abs" style="left:16mm;top:16mm">${o.sn ? tagPill('수능', c.cream) : ''}</div>
    ${T(esc(BRAND), { right: 16, y: 17.6, size: 9.5, color: c.cream, ls: 0.06 })}
    ${T('MINIMAP', { x: 8, y: 160, size: 112, color: c.cream, weight: 900, ls: -0.035, lh: 1 })}
    <div class="abs" style="left:16mm;top:216mm;width:40mm;height:.5mm;background:${c.sun}"></div>
    ${T(esc(v.kind), { x: 16, y: 222, size: 23, color: c.cream, weight: 700, ls: -0.01 })}
    ${T(esc(o.sn ? MMAP.snExam : MMAP.exam), { x: 16, y: 235, size: 10.5, color: c.cream, weight: 300, ls: 0.03, extra: 'opacity:.78' })}`);
}

// ───────── P2 아치 속 지구 ─────────
function p2(v, o = {}) {
  const c = PAL[v.n];
  const ax = 30, aw = 150, ay = 34, ah = 200, r = aw / 2;
  const arch = `M${ax} ${ay + ah} V${ay + r} A${r} ${r} 0 0 1 ${ax + aw} ${ay + r} V${ay + ah} Z`;
  const svg = svgFull(`${bgRect(c.cream)}<path d="${arch}" fill="${c.deep}"/>${globe({ ...c, land: c.cream }, { cx: 105, cy: ay + r - 7, R: 32 })}
    <line x1="${ax + 20}" y1="${ay + ah - 30}" x2="${ax + aw - 20}" y2="${ay + ah - 30}" stroke="${c.cream}" stroke-width=".3" opacity=".5"/>${grain('pg2')}`, grainDef('pg2', false));
  return sheet(c.cream, `${svg}
    ${T('MINIMAP', { x: 0, w: W, align: 'center', y: 143, size: 62, color: c.cream, font: 'MMaru', weight: 700, ls: 0.02, lh: 1 })}
    ${T(esc(v.kind), { x: 0, w: W, align: 'center', y: 176, size: 18, color: c.cream, font: 'MMaru', weight: 600, ls: 0.02 })}
    ${T(esc(o.sn ? MMAP.snExam : MMAP.exam), { x: 0, w: W, align: 'center', y: 211, size: 10, color: c.cream, font: 'MMaru', weight: 400, ls: 0.04, extra: 'opacity:.8' })}
    <div class="abs" style="left:0;width:${W}mm;top:247mm;display:flex;justify-content:center">${o.sn ? tagPill('수능', c.deep) : ''}</div>
    ${T(esc(BRAND), { x: 0, w: W, align: 'center', y: 270, size: 9.5, color: c.deep, ls: 0.08 })}`);
}

// ───────── P3 등고선 ─────────
const gauss = (u, v, cu, cv, su, sv, a) => a * Math.exp(-(((u - cu) / su) ** 2 + ((v - cv) / sv) ** 2));
const height = (u, v) => gauss(u, v, 0.62, 0.34, 0.2, 0.18, 1) + gauss(u, v, 0.28, 0.55, 0.16, 0.14, 0.5) + gauss(u, v, 0.9, 0.66, 0.12, 0.13, 0.38)
  + 0.04 * Math.sin(11 * u + 4 * v) + 0.03 * Math.sin(17 * v - 7 * u + 1.1) + 0.018 * Math.sin(29 * u + 23 * v);
function p3(v, o = {}) {
  const c = PAL[v.n];
  const nx = 170, ny = 140, X0 = -3, Y0 = -3, WW = 216, HH = 170;
  let best = [0, 0, -1];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const z = height(i / (nx - 1), j / (ny - 1)); if (z > best[2]) best = [i / (nx - 1), j / (ny - 1), z]; }
  const levels = [];
  for (let z = 0.06; z < best[2]; z += 0.045) levels.push(+z.toFixed(3));
  const lines = contourPaths(height, { nx, ny, levels, sx: WW / (nx - 1), sy: HH / (ny - 1), ox: X0, oy: Y0 })
    .map((cp, k) => `<path d="${cp.d}" fill="none" stroke="${k % 5 === 4 ? c.sun : c.deep}" stroke-width="${k % 5 === 4 ? 0.7 : 0.28}" stroke-linejoin="round" opacity="${k % 5 === 4 ? 1 : 0.75}"/>`).join('');
  const [tx, ty] = [X0 + best[0] * WW, Y0 + best[1] * HH];
  // 아래로 갈수록 옅어지게(글자 자리와 겹치지 않게)
  const fade = `<linearGradient id="pf3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.cream}" stop-opacity="0"/><stop offset="1" stop-color="${c.cream}" stop-opacity="1"/></linearGradient>`;
  const svg = svgFull(`${bgRect(c.cream)}${lines}<rect x="${-B}" y="128" width="${W + 2 * B}" height="42" fill="url(#pf3)"/>
    <circle cx="${f(tx)}" cy="${f(ty)}" r="4.2" fill="${c.sun}"/><circle cx="${f(tx)}" cy="${f(ty)}" r="7.5" fill="none" stroke="${c.sun}" stroke-width=".45"/>${grain('pg3')}`, fade + grainDef('pg3', false));
  return sheet(c.cream, `${svg}
    <div class="abs" style="left:16mm;top:16mm">${o.sn ? tagPill('수능', c.deep) : ''}</div>
    ${T('MINIMAP', { x: 12, y: 178, size: 96, color: c.deep, font: 'MGmarket', weight: 700, ls: -0.02, lh: 1 })}
    ${T(esc(v.kind), { x: 16, y: 222, size: 22, color: c.deep, font: 'MGmarket', weight: 500, ls: -0.01 })}
    ${T(esc(o.sn ? MMAP.snExam : MMAP.exam), { x: 16, y: 234.5, size: 10.5, color: c.deep, font: 'MGmarket', weight: 300, ls: 0.02 })}
    ${T(esc(BRAND), { right: 16, y: 279, size: 9.5, color: c.deep, ls: 0.08 })}`);
}

export const MMAP_WARM = { P1: { name: '해 지구', face: p1 }, P2: { name: '아치 속 지구', face: p2 }, P3: { name: '등고선', face: p3 } };
