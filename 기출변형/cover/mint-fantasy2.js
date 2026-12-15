// MINT 문제집 앞표지 — 판타지 견본 3 (2026-12-13)
// 강사: 2차 4안 중 1(유리 온실)·4(민트 크리스털)이 괜찮지만 "이거다 하는 임팩트는 없다" → 주인공을 크게, 명암 대비·빛을 세게.
//   I1 어둠 속 크리스털 잎 — 짙은 에메랄드 바탕, 쪽을 채우는 보석 민트 잎, 무지개 프리즘 빛
//   I2 유리 구슬 속 민트   — 공중에 뜬 큰 유리 구슬 안 작은 섬과 민트(스노우글로브)
//   I3 크리스털 정원       — 땅에서 솟은 민트빛 결정 기둥 사이에서 빛나는 민트
//   I4 해 질 녘 빛나는 온실 — 노을 하늘, 유리 종 안에서 등불처럼 새어 나오는 빛
//   I5 민트 잎과 물방울     — 쪽을 채운 민트 잎 위의 큰 물방울(접사 사진 느낌)
// 실행: node cover/build-cover.mjs mintfantasy2
import { FILTERS, sparkle, rnd, setSeed, svgFull, sheet, R0, RW, RH, f, glowGrad, clouds, rays } from './mmap-fantasy.js';
import { MPAL as PAL, leaf, sprigFilled, motes, titleMint, leafOutline, pathD, rot, add, MGRAIN as grain } from './mint-fantasy.js';
export { MMAP_FANTASY_CSS as MINT_FANTASY2_CSS } from './mmap-fantasy.js';

const bg = (id, stops, { x1 = 0, y1 = 0, x2 = 0, y2 = 1 } = {}) => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, col]) => `<stop offset="${o}" stop-color="${col}"/>`).join('')}</linearGradient>`;
const radial = (id, cx, cy, r, stops) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}" gradientUnits="userSpaceOnUse">${stops.map(([o, col, op = 1]) => `<stop offset="${o}" stop-color="${col}" stop-opacity="${op}"/>`).join('')}</radialGradient>`;
const full = (fill) => `<rect x="${R0}" y="${R0}" width="${RW}" height="${RH}" fill="${fill}"/>`;
export const PRISM = ['#FF8FB8', '#FFC86B', '#FFF27A', '#86F0A8', '#7FD0FF', '#B49CFF'];

// 보석 잎: 가운데 잎맥 점과 가장자리 점을 이은 삼각 면, 면마다 밝기 차이 + 흰 모서리
export function crystalLeaf(id, cx, by, L, Wd, deg, c, { n = 10, dark = false } = {}) {
  const a = (deg * Math.PI) / 180, loc = (p) => add(rot(p, a), [cx, by]);
  const mid = Array.from({ length: n + 1 }, (_, i) => [0, -(i / n) * L]);
  const edge = (s) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [s * Wd * Math.sin(Math.PI * Math.pow(t, 0.72)) * (1 - 0.18 * t), -t * L + (i % 2 ? -L * 0.03 : 0)]; });
  const shades = dark ? ['#BFFBE4', '#5FE0B4', '#1FA982', '#E6FFF6', '#86F2CB', '#0F7A60', '#A6F7DA'] : [c.leafA, '#C9FBE6', c.leafB, '#9BF0CF', c.leafC, '#E8FFF6', '#5FD3AA'];
  let fac = '', k = 0;
  for (const s of [1, -1]) {
    const e = edge(s);
    for (let i = 0; i < n; i++) for (const tri of [[mid[i], e[i], e[i + 1]], [mid[i], e[i + 1], mid[i + 1]]]) {
      const col = shades[(k * 5 + Math.floor(rnd() * 3)) % shades.length]; k++;
      fac += `<path d="${pathD(tri.map(loc))}" fill="${col}" opacity="${f(0.82 + rnd() * 0.18)}" stroke="#FFFFFF" stroke-width=".3" stroke-opacity=".8"/>`;
    }
  }
  const outline = leafOutline(L, Wd, 40).map(loc);
  return { svg: `<path d="${pathD(outline)}" fill="${dark ? '#5FE0B4' : c.leafA}" opacity="${dark ? 0.55 : 0.35}" filter="url(#soft2)"/>${fac}<path d="${pathD(outline)}" fill="none" stroke="#FFFFFF" stroke-width=".5" opacity=".7"/>
    <line x1="${f(loc([0, 0])[0])}" y1="${f(loc([0, 0])[1])}" x2="${f(loc([0, L * 0.16])[0])}" y2="${f(loc([0, L * 0.16])[1])}" stroke="${dark ? '#BFFBE4' : c.leafC}" stroke-width="1.8" stroke-linecap="round"/>`, tip: loc([0, -L]), loc };
}

// ───────── I1 어둠 속 크리스털 잎 ─────────
// 바탕 세 색(가장자리 → 가운데): 뒷표지·책등(mint-cover.js)도 같이 씀
export const I1_DARK = { 수능반: ['#04201C', '#0B4A40', '#178A72'], 내신반: ['#0A1A33', '#123F5E', '#1D7E92'] };
export function i1Inner(cls) {
  const c = PAL[cls]; setSeed(401);
  const dk = I1_DARK[cls];
  const C = crystalLeaf('i1', 104, 206, 172, 66, 16, c, { n: 11, dark: true });
  const beams = PRISM.map((col, i) => `<path d="M${f(C.tip[0] - 14)} ${f(C.tip[1] + 40)} L230 ${f(170 + i * 10)} L230 ${f(178 + i * 10)} Z" fill="${col}" opacity=".26"/>`).join('');
  const beamsL = PRISM.map((col, i) => `<path d="M${f(C.tip[0] - 40)} ${f(C.tip[1] + 92)} L-20 ${f(120 + i * 9)} L-20 ${f(127 + i * 9)} Z" fill="${col}" opacity=".16"/>`).join('');
  const defs = `${FILTERS}${radial('i1bg', 108, 120, 230, [[0, dk[2]], [0.45, dk[1]], [1, dk[0]]])}${glowGrad('i1gl', '#C8FFEA', 0.9)}`;
  const svg = svgFull(`${full('url(#i1bg)')}<circle cx="108" cy="122" r="120" fill="url(#i1gl)" opacity=".75"/>
    <g filter="url(#soft)">${beams}${beamsL}</g>${C.svg}
    ${sparkle(f(C.tip[0]), f(C.tip[1]), 7)}${sparkle(132, 102, 3)}${sparkle(80, 150, 2.4)}${sparkle(150, 176, 1.8)}${sparkle(40, 80, 1.6)}${sparkle(176, 60, 1.4)}
    ${motes(26, { x: 10, y: 40, w: 190, h: 190 }, '#9FFFD8', 0.8)}${grain}`, defs);
  return svg + titleMint(c, { dark: true });
}
function i1(cls) { return sheet(I1_DARK[cls][0], i1Inner(cls)); }

// ───────── I2 유리 구슬 속 민트 ─────────
function i2(cls) {
  const c = PAL[cls]; setSeed(413);
  const cx = 105, cy = 136, R = 68;
  const sp = sprigFilled('i2s', cx + 2, cy + 22, 58, 4, c, { glow: 0.3 });
  const cl = clouds('i2c', { y0: 150, y1: 300, seed: 9, shade: c.shade });
  const isl = `<ellipse cx="${cx}" cy="${cy + 24}" rx="34" ry="7" fill="${c.leafB}"/><path d="M${cx - 34} ${cy + 24} Q${cx - 20} ${cy + 46} ${cx} ${cy + 58} Q${cx + 18} ${cy + 46} ${cx + 34} ${cy + 24} Z" fill="#7A6150"/><path d="M${cx - 30} ${cy + 27} Q${cx - 14} ${cy + 40} ${cx} ${cy + 50} Q${cx + 14} ${cy + 38} ${cx + 30} ${cy + 27} Z" fill="#957A62"/><ellipse cx="${cx}" cy="${cy + 23}" rx="34" ry="6" fill="${c.leafA}" opacity=".7"/>`;
  const fall = `<rect x="${cx + 18}" y="${cy + 30}" width="2" height="22" fill="url(#i2fall)" filter="url(#soft)"/>`;
  const defs = `${FILTERS}${bg('i2bg', [[0, c.skyTop], [0.55, c.skyMid], [1, c.skyLow]])}${glowGrad('i2sun', c.sun)}${sp.defs}${cl.defs}
    ${radial('i2glass', cx - 22, cy - 26, R * 1.3, [[0, '#FFFFFF', 0.18], [0.6, '#E9FFF6', 0.08], [0.95, c.leafB, 0.22], [1, '#FFFFFF', 0.5]])}
    ${radial('i2in', cx, cy, R, [[0, '#FFFFFF', 0.85], [0.7, c.sun, 0.35], [1, c.skyTop, 0.2]])}
    <linearGradient id="i2fall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <clipPath id="i2c0"><circle cx="${cx}" cy="${cy}" r="${R}"/></clipPath>`;
  const svg = svgFull(`${full('url(#i2bg)')}<circle cx="${cx + 40}" cy="${cy - 70}" r="110" fill="url(#i2sun)"/>${rays(cx + 40, cy - 70, 15, 300, '#FFFFFF', 0.1)}
    ${cl.svg}<ellipse cx="${cx}" cy="${cy + R + 12}" rx="${R * 0.8}" ry="5" fill="${c.leafC}" opacity=".18" filter="url(#soft2)"/>
    <g clip-path="url(#i2c0)"><circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#i2in)"/>${isl}${fall}${sp.svg}${motes(14, { x: cx - R, y: cy - R, w: 2 * R, h: 2 * R }, c.leafA, 0.8)}</g>
    <circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#i2glass)"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#FFFFFF" stroke-width="1" opacity=".9"/>
    <path d="M${cx - R * 0.78} ${cy - R * 0.2} A${R * 0.82} ${R * 0.82} 0 0 1 ${cx - R * 0.1} ${cy - R * 0.8}" fill="none" stroke="#fff" stroke-width="3" opacity=".7" stroke-linecap="round" filter="url(#soft)"/>
    <path d="M${cx - R * 0.72} ${cy - R * 0.24} A${R * 0.76} ${R * 0.76} 0 0 1 ${cx - R * 0.16} ${cy - R * 0.72}" fill="none" stroke="#fff" stroke-width="1.2" opacity=".9" stroke-linecap="round"/>
    <ellipse cx="${cx + R * 0.45}" cy="${cy + R * 0.55}" rx="10" ry="4" fill="#fff" opacity=".35" transform="rotate(-35 ${cx + R * 0.45} ${cy + R * 0.55})" filter="url(#soft)"/>
    ${sparkle(cx - R * 0.55, cy - R * 0.62, 4)}${sparkle(40, 90, 1.6)}${sparkle(178, 170, 1.4)}${grain}`, defs);
  return sheet(c.skyMid, svg + titleMint(c));
}

// ───────── I3 크리스털 정원 ─────────
function i3(cls) {
  const c = PAL[cls]; setSeed(431);
  const dk = cls === '수능반' ? ['#03201B', '#0A4639', '#1B8A6E'] : ['#0A1730', '#13385C', '#2380A0'];
  // 결정 기둥: 바닥점(x, y), 길이, 각도, 폭 → 세 면(밝음·중간·어두움)
  const prism = (x, y, len, deg, w, k) => {
    const a = (deg * Math.PI) / 180, dir = [Math.sin(a), -Math.cos(a)], n = [Math.cos(a), Math.sin(a)];
    const P = (u, v) => [x + dir[0] * u + n[0] * v, y + dir[1] * u + n[1] * v];
    const tip = P(len + w * 0.9, 0);
    const L1 = P(0, -w), M = P(0, w * 0.15), R1 = P(0, w), L2 = P(len, -w), M2 = P(len, w * 0.15), R2 = P(len, w);
    const cols = [['#E6FFF6', '#7FE8C4', '#1E9C7C'], ['#C9FFEE', '#4FD3AB', '#11735C'], ['#F0FFFA', '#9DF2D3', '#2AA98A']][k % 3];
    return `<path d="${pathD([L1, M, M2, L2])}" fill="${cols[0]}" opacity=".92"/><path d="${pathD([M, R1, R2, M2])}" fill="${cols[1]}" opacity=".9"/>
      <path d="${pathD([L2, M2, tip])}" fill="${cols[0]}"/><path d="${pathD([M2, R2, tip])}" fill="${cols[2]}"/>
      <path d="${pathD([L1, L2, tip, R2, R1])}" fill="none" stroke="#FFFFFF" stroke-width=".35" opacity=".85"/><line x1="${f(M[0])}" y1="${f(M[1])}" x2="${f(M2[0])}" y2="${f(M2[1])}" stroke="#fff" stroke-width=".3" opacity=".7"/>`;
  };
  const shards = [[72, 202, 80, -22, 9], [134, 202, 82, 20, 9.5], [56, 206, 46, -40, 7], [156, 206, 54, 36, 7.5], [92, 208, 36, -10, 6], [122, 209, 40, 12, 6.5], [36, 212, 28, -52, 5], [176, 212, 30, 50, 5.5]];
  const sp = sprigFilled('i3s', 105, 200, 92, 0, { ...c, leafA: '#B6FFE2', leafB: '#3FD3A4', leafC: '#E6FFF6' }, { glow: 0.6 });
  const defs = `${FILTERS}${radial('i3bg', 105, 130, 240, [[0, dk[2]], [0.45, dk[1]], [1, dk[0]]])}${glowGrad('i3gl', '#C8FFEA', 0.95)}${sp.defs}`;
  const svg = svgFull(`${full('url(#i3bg)')}<circle cx="105" cy="130" r="120" fill="url(#i3gl)" opacity=".7"/>${rays(105, 120, 15, 260, '#E6FFF6', 0.08)}
    ${shards.map((s, i) => prism(...s, i)).join('')}
    <circle cx="105" cy="150" r="56" fill="url(#i3gl)" opacity=".85"/>${sp.svg}
    <path d="M-10 206 Q 105 196 220 206 L220 310 L-10 310 Z" fill="${dk[0]}" opacity=".92"/><ellipse cx="105" cy="206" rx="96" ry="6" fill="#9FFFD8" opacity=".25" filter="url(#soft2)"/>
    ${sparkle(104, 84, 5)}${sparkle(66, 138, 2.2)}${sparkle(146, 126, 2.4)}${sparkle(36, 120, 1.4)}${sparkle(178, 104, 1.6)}
    ${motes(34, { x: 10, y: 40, w: 190, h: 160 }, '#A8FFDD', 0.9)}${grain}`, defs);
  return sheet(dk[0], svg + titleMint(c, { dark: true }));
}

// ───────── I4 해 질 녘 빛나는 온실 ─────────
function i4(cls) {
  const c = PAL[cls]; setSeed(443);
  const dusk = cls === '수능반' ? ['#163B45', '#3E6E6E', '#F3B489'] : ['#1E2A55', '#5A5E8E', '#F4AE8E'];
  const cx = 108, base = 196, r = 58, x0 = cx - r, x1 = cx + r, top = base - 88;
  const bell = `M${x0} ${base} V${top + r} A${r} ${r} 0 0 1 ${x1} ${top + r} V${base} Z`;
  const sp = sprigFilled('i4s', cx, base - 7, 92, 0, c, { glow: 0.5 });
  let stars = '';
  for (let i = 0; i < 160; i++) stars += `<circle cx="${f(R0 + rnd() * RW)}" cy="${f(R0 + rnd() * 120)}" r="${f(0.12 + rnd() ** 3 * 0.5)}" fill="#fff" opacity="${f(0.2 + rnd() * 0.6)}"/>`;
  const escape = Array.from({ length: 16 }, (_, i) => { const a = -Math.PI / 2 + (i - 7.5) * 0.2, l = 150; return `<path d="M${cx} ${top + 40} L${f(cx + l * Math.cos(a - 0.03))} ${f(top + 40 + l * Math.sin(a - 0.03))} L${f(cx + l * Math.cos(a + 0.03))} ${f(top + 40 + l * Math.sin(a + 0.03))} Z" fill="#FFF1C9" opacity="${f(0.06 + rnd() * 0.06)}"/>`; }).join('');
  const defs = `${FILTERS}${bg('i4bg', [[0, dusk[0]], [0.55, dusk[1]], [1, dusk[2]]])}${radial('i4in', cx, base - 44, 70, [[0, '#FFFBE6', 1], [0.45, '#FFE7A8', 0.75], [1, '#FFC978', 0.15]])}${glowGrad('i4out', '#FFE2A0', 0.85)}${sp.defs}
    <linearGradient id="i4glass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".12" stop-color="#FFF6E0" stop-opacity=".1"/><stop offset=".85" stop-color="#FFF6E0" stop-opacity=".08"/><stop offset="1" stop-color="#fff" stop-opacity=".45"/></linearGradient>
    ${bg('i4brass', [[0, '#F7E2A8'], [0.5, '#C99A45'], [1, '#7A5520']])}<clipPath id="i4bc"><path d="${bell}"/></clipPath>`;
  const svg = svgFull(`${full('url(#i4bg)')}${stars}<circle cx="${cx}" cy="${base - 44}" r="130" fill="url(#i4out)"/><g filter="url(#soft)">${escape}</g>
    <ellipse cx="${cx}" cy="${base + 12}" rx="${r + 20}" ry="6" fill="#2a1a10" opacity=".25" filter="url(#soft)"/>
    <g clip-path="url(#i4bc)"><rect x="${x0}" y="${top}" width="${2 * r}" height="${base - top}" fill="url(#i4in)"/>${sp.svg}${motes(18, { x: x0, y: top, w: 2 * r, h: base - top }, '#FFE7A8', 0.8)}</g>
    <ellipse cx="${cx}" cy="${base - 5}" rx="32" ry="5" fill="${c.leafC}"/>
    <path d="${bell}" fill="url(#i4glass)"/><path d="${bell}" fill="none" stroke="#FFF4D6" stroke-width="1.6" opacity=".6" filter="url(#soft)"/><path d="${bell}" fill="none" stroke="#FFFFFF" stroke-width=".9"/>
    <path d="M${x0 + 7} ${base - 8} V${top + r} A${r - 7} ${r - 7} 0 0 1 ${cx - 10} ${top + 8}" fill="none" stroke="#fff" stroke-width="1.8" opacity=".55" stroke-linecap="round"/>
    <circle cx="${cx}" cy="${top - 3}" r="3.8" fill="url(#i4brass)"/><rect x="${x0 - 6}" y="${base}" width="${2 * r + 12}" height="5.4" rx="1.4" fill="url(#i4brass)"/><rect x="${x0 + 4}" y="${base + 5.4}" width="${2 * r - 8}" height="3.6" rx="1" fill="#6B4A1C"/>
    ${motes(30, { x: 10, y: 60, w: 190, h: 190 }, '#FFE7A8', 1)}${sparkle(cx + 34, top + 10, 3.6, '#FFF6DC')}${grain}`, defs);
  return sheet(dusk[1], svg + titleMint(c, { dark: true, y: 216 }));
}

// ───────── I5 민트 잎과 물방울(접사) ─────────
function i5(cls) {
  const c = PAL[cls]; setSeed(457);
  // 쪽을 채우는 큰 잎(잘려 나감) + 굵은 잎맥
  const L = leaf('i5L', 40, 330, 420, 150, 28, { ...c, leafA: '#36B98A', leafB: '#0E6A52', leafHi: '#6FD6AE' }, { veinCol: '#D8FFF0' });
  const drop = (x, y, r) => `<ellipse cx="${f(x + r * 0.25)}" cy="${f(y + r * 0.35)}" rx="${f(r)}" ry="${f(r * 0.9)}" fill="${c.leafC}" opacity=".35" filter="url(#soft)"/>
    <circle cx="${x}" cy="${y}" r="${r}" fill="url(#i5d)"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#FFFFFF" stroke-width="${f(r * 0.03)}" opacity=".7"/>
    <ellipse cx="${f(x - r * 0.38)}" cy="${f(y - r * 0.42)}" rx="${f(r * 0.32)}" ry="${f(r * 0.18)}" fill="#fff" opacity=".9" transform="rotate(-35 ${f(x - r * 0.38)} ${f(y - r * 0.42)})"/>
    <path d="M${f(x + r * 0.2)} ${f(y + r * 0.72)} A${f(r * 0.75)} ${f(r * 0.75)} 0 0 0 ${f(x + r * 0.78)} ${f(y + r * 0.1)}" fill="none" stroke="#fff" stroke-width="${f(r * 0.06)}" opacity=".55" stroke-linecap="round"/>`;
  const defs = `${FILTERS}${L.defs}
    <radialGradient id="i5d" cx=".62" cy=".66" r=".7"><stop offset="0" stop-color="#F4FFFA" stop-opacity=".85"/><stop offset=".55" stop-color="${c.leafA}" stop-opacity=".35"/><stop offset="1" stop-color="${c.leafC}" stop-opacity=".45"/></radialGradient>
    ${bg('i5bg', [[0, c.leafC], [1, '#06372B']])}${glowGrad('i5l', '#FFFFFF', 0.7)}`;
  const svg = svgFull(`${full('url(#i5bg)')}${L.svg}
    <circle cx="150" cy="40" r="120" fill="url(#i5l)" opacity=".5"/>
    ${drop(110, 128, 26)}${drop(150, 176, 9)}${drop(78, 190, 6)}${drop(164, 96, 5)}${drop(62, 108, 4)}
    ${sparkle(101, 118, 4)}${grain}`, defs);
  return sheet(c.leafC, svg + titleMint(c, { dark: true }));
}

export const MINT_FANTASY2 = { I1: { name: '어둠 속 크리스털 잎', face: i1 }, I2: { name: '유리 구슬 속 민트', face: i2 }, I3: { name: '크리스털 정원', face: i3 }, I4: { name: '해 질 녘 빛나는 온실', face: i4 }, I5: { name: '민트 잎과 물방울', face: i5 } };
