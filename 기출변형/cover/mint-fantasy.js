// MINT 문제집 앞표지 — 판타지 견본 2 (2026-12-13)
// 강사: 밤하늘 MINT 4안은 "MINIMAP과 느낌이 너무 비슷하다. 판타지 느낌은 가져가되 완전히 다른 스타일로."
// → MINIMAP(밤·별자리·지구·밤바다, 명조 제목은 위)과 겹치지 않게: 낮·새벽빛, 빛·유리·물·숲, 민트·에메랄드·물빛, 굵은 고딕 제목은 아래.
//   H1 유리 온실     — 구름 위에 뜬 유리 종 안에서 빛을 받으며 자라는 민트
//   H2 빛의 숲       — 에메랄드 숲 사이로 내리는 빛줄기, 반딧불, 빛나는 민트 잎
//   H3 물 위의 민트  — 위에서 내려다본 맑은 물 위 민트 잎 하나, 동심원 물결과 물빛 무늬
//   H4 민트 크리스털 — 보석처럼 깎인 면으로 이루어진 민트 잎과 프리즘 빛
// 반마다 색: 수능반 = 에메랄드·초록 쪽, 내신반 = 물빛·하늘 쪽(살구빛 햇살). 실행: node cover/build-cover.mjs mintfantasy
import { FILTERS, sparkle, rnd, setSeed, svgFull, sheet, R0, RW, RH, f, glowGrad, clouds, rays } from './mmap-fantasy.js';
export { MMAP_FANTASY_CSS as MINT_FANTASY_CSS } from './mmap-fantasy.js';

const W = 210;
const PAL = {
  수능반: { tag: '수능반', tagBg: '#C8102E', exam: '수능 대비', kind: '수능형 실전 문제집',
    skyTop: '#BCE8D6', skyMid: '#EEFAF3', skyLow: '#FFF3DD', sun: '#FFF0C8', shade: '#A9D8C4',
    leafA: '#7FE0B5', leafB: '#1F9B74', leafC: '#0E6B52', ink: '#0B4A3C',
    forest1: '#0C3A31', forest2: '#185E4E', forest3: '#2E8670', fog: '#BFEBDD',
    water1: '#9BE3D2', water2: '#2FA393', water3: '#0D5F5A' },
  내신반: { tag: '내신반', tagBg: '#2FA88A', exam: '내신 대비', kind: '내신 실전 문제집',
    skyTop: '#C9E3F6', skyMid: '#F1F7FC', skyLow: '#FFE8DA', sun: '#FFE4CC', shade: '#B9CFE6',
    leafA: '#8EEAD0', leafB: '#26A98F', leafC: '#13705F', ink: '#143F63',
    forest1: '#13304D', forest2: '#1F5470', forest3: '#2F7E8E', fog: '#C6E2EE',
    water1: '#A8DCF0', water2: '#3B9CC4', water3: '#155A80' },
};
const rot = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
const add = ([x, y], [u, v]) => [x + u, y + v];
const pathD = (pts) => `M${pts.map((p) => `${f(p[0])} ${f(p[1])}`).join(' L')} Z`;
function leafOutline(L, Wd, n = 56) {
  const R = [], Lf = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, y = -t * L;
    let w = Wd * Math.sin(Math.PI * Math.pow(t, 0.72)) * (1 - 0.18 * t);
    if (i % 3 === 1 && t > 0.12 && t < 0.9) w += Wd * 0.026;
    R.push([w, y]); Lf.push([-w, y]);
  }
  return [...R, ...Lf.reverse()];
}
// 잎 하나(채운 잎 + 잎맥): base (x, y), 길이 L, 폭 Wd, 각도 deg
function leaf(id, x, y, L, Wd, deg, c, { glow = 0, veinCol = '#F4FFF9', op = 1 } = {}) {
  const a = (deg * Math.PI) / 180, loc = (p) => add(rot(p, a), [x, y]);
  const pts = leafOutline(L, Wd).map(loc);
  let veins = `M${f(loc([0, 0])[0])} ${f(loc([0, 0])[1])} L${f(loc([0, -L * 0.94])[0])} ${f(loc([0, -L * 0.94])[1])}`;
  for (let j = 1; j <= 5; j++) { const t = j / 6.2, yy = -t * L, w = Wd * Math.sin(Math.PI * Math.pow(t, 0.72)) * 0.74; for (const s of [1, -1]) { const p0 = loc([0, yy]), p1 = loc([s * w * 0.5, yy - L * 0.05]), p2 = loc([s * w, yy - L * 0.14]); veins += ` M${f(p0[0])} ${f(p0[1])} Q${f(p1[0])} ${f(p1[1])} ${f(p2[0])} ${f(p2[1])}`; } }
  const g0 = loc([-Wd * 0.5, -L * 0.2]), g1 = loc([Wd * 0.6, -L * 0.85]);
  const defs = `<linearGradient id="${id}" x1="${f(g0[0])}" y1="${f(g0[1])}" x2="${f(g1[0])}" y2="${f(g1[1])}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${c.leafB}"/><stop offset=".55" stop-color="${c.leafA}"/><stop offset="1" stop-color="${c.leafHi || '#E9FFF5'}"/></linearGradient>`;
  const svg = `<g opacity="${op}">${glow ? `<path d="${pathD(pts)}" fill="${c.leafA}" opacity="${glow}" filter="url(#soft2)"/>` : ''}<path d="${pathD(pts)}" fill="url(#${id})"/><path d="${veins}" fill="none" stroke="${veinCol}" stroke-width="${f(Math.max(0.22, Wd * 0.012))}" opacity=".75" stroke-linecap="round"/><path d="${pathD(pts)}" fill="none" stroke="#FFFFFF" stroke-width=".25" opacity=".5"/></g>`;
  return { defs, svg, pts, tip: loc([0, -L]) };
}
// 민트 가지(채운 잎): 줄기 + 마주나기 잎
function sprigFilled(id, x, y, len, deg, c, opt = {}) {
  const A = (deg * Math.PI) / 180, P = (p) => add(rot(p, A), [x, y]);
  const L0 = len * 0.42, W0 = L0 * 0.38;
  let defs = '', svg = `<path d="M${f(x)} ${f(y)} L${f(P([0, -len])[0])} ${f(P([0, -len])[1])}" stroke="${c.leafC}" stroke-width="${f(len * 0.025)}" stroke-linecap="round"/>`;
  const pairs = opt.pairs || [[0.3, 1, 56], [0.58, 0.82, 50], [0.82, 0.62, 42]];
  let k = 0;
  for (const [t, s, ang] of pairs) for (const sg of [1, -1]) { const b = P([0, -len * t]); const L = leaf(`${id}${k++}`, b[0], b[1], L0 * s, W0 * s, deg + sg * ang, c, opt); defs += L.defs; svg += L.svg; }
  for (const sg of [1, -1]) { const b = P([0, -len]); const L = leaf(`${id}${k++}`, b[0], b[1], L0 * 0.42, W0 * 0.42, deg + sg * 18, c, opt); defs += L.defs; svg += L.svg; }
  return { defs, svg };
}
// 떠다니는 빛 알갱이
const motes = (n, box, col, rMax = 0.9) => Array.from({ length: n }, () => { const x = box.x + rnd() * box.w, y = box.y + rnd() * box.h, r = 0.25 + rnd() ** 2 * rMax; return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 3)}" fill="${col}" opacity="${f(0.12 + rnd() * 0.15)}" filter="url(#soft)"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="#fff" opacity="${f(0.6 + rnd() * 0.4)}"/>`; }).join('');

// 제목 짜임(아래쪽): 왼쪽 위 강의교재 띠, 아래에 반·과목 상자 → 큰 MINT(굵은 고딕) → 책 이름 → 저자
function titleMint(c, { dark = false, y = 214 } = {}) {
  const ink = dark ? '#FFFFFF' : c.ink, sub = dark ? '#E7FFF5' : c.ink;
  const glow = dark ? '0 .5mm 2mm rgba(0,20,15,.45)' : '0 0 1.6mm rgba(255,255,255,.95), 0 0 4mm rgba(255,255,255,.75)';
  const box = (t, bg, fg, size) => `<span style="display:inline-block;background:${bg};color:${fg};font-family:'MPaper';font-weight:800;font-size:${size}pt;line-height:1;padding:1.5mm 2.4mm 1.3mm;letter-spacing:-.01em">${t}</span>`;
  return `<div class="abs" style="left:16mm;top:15mm">${box('승민T 통합사회 강의교재', dark ? '#FFFFFF' : c.ink, dark ? c.ink : '#fff', 8.6)}</div>
    <div class="abs" style="right:16mm;top:15.4mm;font-family:'MPaper';font-weight:600;font-size:9pt;color:${ink};letter-spacing:.04em;text-shadow:${glow}">${c.exam} · 2022 개정</div>
    <div class="abs" style="left:16mm;top:${y}mm">
      <div style="display:flex;gap:1.4mm">${box(c.tag, c.tagBg, '#fff', 12)}${box('통합사회1·2', dark ? '#FFFFFF' : c.ink, dark ? c.ink : '#fff', 12)}</div>
      <div style="margin-top:1.5mm;font-family:'MPaper';font-weight:900;font-size:96pt;line-height:.9;letter-spacing:-.02em;color:${ink};text-shadow:${glow}">MINT</div>
      <div style="margin-top:2.6mm;font-family:'MPaper';font-weight:700;font-size:17pt;color:${sub};letter-spacing:-.01em;text-shadow:${glow}">${c.kind}<span style="font-weight:400;font-size:12.5pt;margin-left:2.4mm;opacity:.9">한 단원, 열 문제</span></div>
    </div>
    <div class="abs" style="right:16mm;top:281mm;font-family:'MPaper';font-weight:600;font-size:10pt;color:${ink};letter-spacing:.06em;text-shadow:${glow}"><span style="font-weight:400;font-size:8.6pt;margin-right:2mm;opacity:.8">저자</span>승민T</div>`;
}
const sky = (c) => `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.skyTop}"/><stop offset=".5" stop-color="${c.skyMid}"/><stop offset="1" stop-color="${c.skyLow}"/></linearGradient>`;
const grain = `<rect x="${R0}" y="${R0}" width="${RW}" height="${RH}" filter="url(#grain)"/>`;

// ───────── H1 유리 온실 ─────────
function h1(cls) {
  const c = PAL[cls]; setSeed(301);
  const cx = 108, base = 188, r = 56, x0 = cx - r, x1 = cx + r, top = base - 84;
  const bell = `M${x0} ${base} V${top + r} A${r} ${r} 0 0 1 ${x1} ${top + r} V${base} Z`;
  const sp = sprigFilled('h1l', cx, base - 7, 88, 0, c, { glow: 0.3 });
  const cl = clouds('h1c', { y0: 150, y1: 300, seed: 12, shade: c.shade });
  const cl2 = clouds('h1d', { y0: -6, y1: 70, seed: 6, freq: '0.012 0.03', t: 0.6, shade: c.shade, op: 0.6 });
  const defs = `${FILTERS}${sky(c)}${glowGrad('sun', c.sun)}${glowGrad('inner', '#FFFFFF', 0.9)}${sp.defs}${cl.defs}${cl2.defs}
    <linearGradient id="glass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset=".12" stop-color="#E9FFF6" stop-opacity=".22"/><stop offset=".8" stop-color="#E9FFF6" stop-opacity=".14"/><stop offset="1" stop-color="#fff" stop-opacity=".55"/></linearGradient>
    <linearGradient id="brass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F7E2A8"/><stop offset=".5" stop-color="#C99A45"/><stop offset="1" stop-color="#8A6324"/></linearGradient>
    <clipPath id="bellc"><path d="${bell}"/></clipPath>`;
  const svg = svgFull(`<rect x="${R0}" y="${R0}" width="${RW}" height="${RH}" fill="url(#sky)"/>${cl2.svg}
    <circle cx="150" cy="58" r="90" fill="url(#sun)"/>${rays(150, 58, 13, 300, '#FFFFFF', 0.12)}
    <circle cx="${cx}" cy="${base - 40}" r="86" fill="url(#inner)" opacity=".55"/><ellipse cx="${cx}" cy="${base + 10}" rx="${r + 12}" ry="4" fill="#5a4630" opacity=".18" filter="url(#soft)"/>
    <g clip-path="url(#bellc)"><rect x="${x0}" y="${top}" width="${2 * r}" height="${base - top}" fill="#DFFBEF" opacity=".35"/><circle cx="${cx}" cy="${base - 40}" r="50" fill="url(#inner)" opacity=".9"/>${rays(cx + 30, top - 20, 7, 140, '#FFFFFF', 0.16)}${sp.svg}${motes(16, { x: x0, y: top, w: 2 * r, h: base - top }, c.leafA, 0.8)}</g>
    <ellipse cx="${cx}" cy="${base - 4}" rx="30" ry="5" fill="${c.leafC}" opacity=".85"/>
    <path d="${bell}" fill="url(#glass)"/><path d="${bell}" fill="none" stroke="#9FD9C2" stroke-width="1.4" opacity=".55" filter="url(#soft)"/><path d="${bell}" fill="none" stroke="#FFFFFF" stroke-width=".9"/>
    <path d="M${x1 - 7} ${base - 10} V${top + r + 8}" stroke="#fff" stroke-width="1" opacity=".6" stroke-linecap="round"/>
    <path d="M${x0 + 6} ${base - 6} V${top + r} A${r - 6} ${r - 6} 0 0 1 ${cx - 10} ${top + 7}" fill="none" stroke="#fff" stroke-width="1.6" opacity=".55" stroke-linecap="round"/>
    <circle cx="${cx}" cy="${top - 2.5}" r="3.4" fill="url(#brass)"/><rect x="${x0 - 5}" y="${base}" width="${2 * r + 10}" height="5" rx="1.4" fill="url(#brass)"/><rect x="${x0 + 4}" y="${base + 5}" width="${2 * r - 8}" height="3.4" rx="1" fill="#8A6324"/>
    ${cl.svg}${motes(22, { x: 20, y: 60, w: 170, h: 130 }, c.leafA, 0.9)}
    ${leaf('h1f1', 44, 96, 16, 6, -60, c, { op: 0.9 }).svg}${leaf('h1f2', 170, 128, 12, 4.6, 40, c, { op: 0.85 }).svg}
    ${sparkle(cx + 30, top + 6, 3.4)}${sparkle(60, 140, 1.6)}${sparkle(176, 98, 1.4)}${grain}`, defs + leaf('h1f1', 44, 96, 16, 6, -60, c).defs + leaf('h1f2', 170, 128, 12, 4.6, 40, c).defs);
  return sheet(c.skyMid, svg + titleMint(c));
}

// ───────── H2 빛의 숲 ─────────
function h2(cls) {
  const c = PAL[cls]; setSeed(313);
  // 나무줄기 층(뒤 → 앞으로 굵고 짙어짐) — 잎 뭉치 대신 곧은 줄기만, 위는 숲 그늘
  const layer = (n, col, op, wMin, wMax) => {
    let o = '';
    for (let i = 0; i < n; i++) { const x = -8 + (i + rnd() * 0.9) * (226 / n), w = wMin + rnd() * (wMax - wMin), lean = (rnd() - 0.5) * 6; o += `<path d="M${f(x - w / 2)} 310 L${f(x - w * 0.35 + lean)} -10 L${f(x + w * 0.35 + lean)} -10 L${f(x + w / 2)} 310 Z" fill="${col}"/>`; }
    return `<g opacity="${op}">${o}</g>`;
  };
  const canopy = (y0, col, op, seed) => { let d = `M-10 -10 L220 -10 L220 ${y0}`; for (let x = 220; x >= -10; x -= 6) d += ` L${x} ${f(y0 + Math.sin(x * 0.09 + seed) * 7 + (rnd() - 0.5) * 9)}`; return `<path d="${d} Z" fill="${col}" opacity="${op}" filter="url(#wash)"/>`; };
  const beams = Array.from({ length: 7 }, (_, i) => { const x = 60 + i * 15 + (rnd() - 0.5) * 8, w = 6 + rnd() * 10; return `<path d="M${f(x - w * 0.3)} -10 L${f(x + w * 0.3)} -10 L${f(x + 30 + w)} 300 L${f(x + 30 - w)} 300 Z" fill="#FFFBE0" opacity="${f(0.07 + rnd() * 0.08)}"/>`; }).join('');
  const L = leaf('h2l', 104, 214, 92, 34, 14, c, { glow: 0.55 });
  const fog = clouds('h2f', { y0: 170, y1: 300, seed: 17, freq: '0.012 0.04', t: 0.52, shade: c.forest3, op: 0.55 });
  const defs = `${FILTERS}<linearGradient id="fbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.forest3}"/><stop offset=".55" stop-color="${c.forest2}"/><stop offset="1" stop-color="${c.forest1}"/></linearGradient>
    ${glowGrad('fglow', '#E6FFD9', 0.7)}${L.defs}${fog.defs}`;
  const svg = svgFull(`<rect x="${R0}" y="${R0}" width="${RW}" height="${RH}" fill="url(#fbg)"/>
    <circle cx="118" cy="70" r="110" fill="url(#fglow)"/>
    ${layer(16, c.forest3, 0.5, 1.2, 2.6)}${canopy(46, c.forest2, 0.7, 1)}<g filter="url(#soft)">${beams}</g>${layer(11, c.forest2, 0.85, 2.4, 4.6)}${canopy(26, c.forest1, 0.95, 3)}
    <circle cx="104" cy="172" r="52" fill="url(#fglow)" opacity=".8"/>${L.svg}${sparkle(f(L.tip[0]), f(L.tip[1]), 3)}
    ${fog.svg}${layer(5, c.forest1, 1, 6, 10)}
    ${motes(40, { x: 10, y: 80, w: 190, h: 190 }, '#D8FF9A', 1.1)}${grain}`, defs);
  return sheet(c.forest2, svg + titleMint(c, { dark: true }));
}

// ───────── H3 물 위의 민트 ─────────
function h3(cls) {
  const c = PAL[cls]; setSeed(331);
  const cx = 108, cy = 128;
  const L = leaf('h3l', cx - 18, cy + 38, 84, 32, 32, c);
  const shadowPts = L.pts.map(([x, y]) => [x + 3.5, y + 5]);
  const rings = Array.from({ length: 9 }, (_, i) => `<ellipse cx="${cx}" cy="${cy}" rx="${f(54 + i * 13)}" ry="${f((54 + i * 13) * 0.94)}" fill="none" stroke="#FFFFFF" stroke-width="${f(0.9 - i * 0.07)}" opacity="${f(0.55 - i * 0.055)}"/>`).join('');
  const small = [leaf('h3a', 40, 232, 22, 8.5, -40, c, { op: 0.95 }), leaf('h3b', 176, 70, 18, 7, 130, c, { op: 0.9 }), leaf('h3c', 168, 196, 14, 5.4, 70, c, { op: 0.85 })];
  const defs = `${FILTERS}<radialGradient id="wat" cx="${cx}" cy="${cy}" r="210" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${c.water1}"/><stop offset=".45" stop-color="${c.water2}"/><stop offset="1" stop-color="${c.water3}"/></radialGradient>
    <filter id="caustic" x="0" y="0" width="100%" height="100%"><feTurbulence type="turbulence" baseFrequency=".028" numOctaves="1" seed="21"/><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  -14 0 0 0 1.15"/><feGaussianBlur stdDeviation=".35"/></filter>
    ${L.defs}${small.map((s) => s.defs).join('')}`;
  const svg = svgFull(`<rect x="${R0}" y="${R0}" width="${RW}" height="${RH}" fill="url(#wat)"/>
    <rect x="${R0}" y="${R0}" width="${RW}" height="${RH}" filter="url(#caustic)" opacity=".45"/>${rings}
    <path d="${pathD(shadowPts)}" fill="#05332F" opacity=".35" filter="url(#soft)"/>${L.svg}
    ${small.map((s) => s.svg).join('')}
    ${sparkle(cx + 40, cy - 50, 2.6)}${sparkle(60, 86, 1.6)}${sparkle(150, 160, 1.4)}${sparkle(34, 150, 1.2)}${motes(14, { x: 10, y: 30, w: 190, h: 170 }, '#FFFFFF', 0.6)}${grain}`, defs);
  return sheet(c.water2, svg + titleMint(c, { dark: true, y: 212 }));
}

// ───────── H4 민트 크리스털 ─────────
function h4(cls) {
  const c = PAL[cls]; setSeed(347);
  const cx = 106, by = 196, L = 128, Wd = 48, deg = 10;
  const a = (deg * Math.PI) / 180, loc = (p) => add(rot(p, a), [cx, by]);
  // 면 나누기: 가운데 잎맥의 점과 가장자리 점을 이어 삼각형 면
  const n = 9, facets = [];
  const mid = Array.from({ length: n + 1 }, (_, i) => [0, -(i / n) * L]);
  const edge = (s) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [s * Wd * Math.sin(Math.PI * Math.pow(t, 0.72)) * (1 - 0.18 * t), -t * L + (i % 2 ? -L * 0.03 : 0)]; });
  for (const s of [1, -1]) {
    const e = edge(s);
    for (let i = 0; i < n; i++) {
      facets.push([mid[i], e[i], e[i + 1]], [mid[i], e[i + 1], mid[i + 1]]);
    }
  }
  const shades = [c.leafA, '#C9FBE6', c.leafB, '#9BF0CF', c.leafC, '#E8FFF6', '#5FD3AA'];
  const fac = facets.map((tri, i) => `<path d="${pathD(tri.map(loc))}" fill="${shades[(i * 5 + Math.floor(rnd() * 3)) % shades.length]}" opacity="${f(0.78 + rnd() * 0.22)}" stroke="#FFFFFF" stroke-width=".28" stroke-opacity=".75"/>`).join('');
  const prism = ['#FF9EC4', '#FFD27A', '#9EF0B8', '#8FD3FF', '#C7A8FF'].map((col, i) => `<path d="M${f(cx + 40)} ${f(by - 96)} L${f(214)} ${f(150 + i * 9)} L${f(214)} ${f(156 + i * 9)} Z" fill="${col}" opacity=".22"/>`).join('');
  const defs = `${FILTERS}<linearGradient id="pbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.skyTop}"/><stop offset=".55" stop-color="#FBFFFD"/><stop offset="1" stop-color="${c.skyLow}"/></linearGradient>${glowGrad('cglow', '#FFFFFF', 0.95)}`;
  const tip = loc([0, -L]);
  const svg = svgFull(`<rect x="${R0}" y="${R0}" width="${RW}" height="${RH}" fill="url(#pbg)"/>
    <g filter="url(#wash)">${Array.from({ length: 10 }, () => `<ellipse cx="${f(rnd() * 210)}" cy="${f(40 + rnd() * 180)}" rx="${f(20 + rnd() * 30)}" ry="${f(12 + rnd() * 20)}" fill="${['#D6F7EA', '#FFE3EF', '#E3EEFF', '#FFF3D6'][Math.floor(rnd() * 4)]}" opacity=".55"/>`).join('')}</g>
    <circle cx="${cx}" cy="${by - 64}" r="86" fill="url(#cglow)"/><g filter="url(#soft)">${prism}</g>
    <path d="${pathD(facets.flat().map(loc))}" fill="none"/><g>${fac}</g>
    <path d="M${f(loc([0, 0])[0])} ${f(loc([0, 0])[1])} L${f(loc([0, L * 0.16])[0])} ${f(loc([0, L * 0.16])[1])}" stroke="${c.leafC}" stroke-width="1.6" stroke-linecap="round"/>
    ${sparkle(f(tip[0]), f(tip[1]), 5)}${sparkle(f(cx + 24), f(by - 70), 2.4)}${sparkle(f(cx - 30), f(by - 40), 1.8)}${sparkle(40, 110, 1.6)}${sparkle(178, 92, 1.4)}${grain}`, defs);
  return sheet('#F6FFFB', svg + titleMint(c));
}

export const MINT_FANTASY = { H1: { name: '유리 온실', face: h1 }, H2: { name: '빛의 숲', face: h2 }, H3: { name: '물 위의 민트', face: h3 }, H4: { name: '민트 크리스털', face: h4 } };

// 3차 견본(mint-fantasy2.js)에서 다시 쓰는 것들
export { PAL as MPAL, leaf, sprigFilled, motes, titleMint, leafOutline, pathD, rot, add, grain as MGRAIN };
