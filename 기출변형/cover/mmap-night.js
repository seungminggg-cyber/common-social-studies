// MINIMAP 개념서 앞표지 — 밤하늘·별빛 견본 (2026-12-13)
// 강사: 판타지 3안 중 '별자리 지도'가 가장 눈에 띄고 예쁘다, 인물은 없어도 된다(오히려 어색) → 그 느낌으로 더.
//   E1 별자리 지구   — 별로 이어진 지구(우리나라 금빛)가 잔잔한 밤바다에 비친다
//   E2 은하수 한반도 — 비스듬한 은하수·오로라 아래 한반도 해안선이 큰 별자리(안쪽에 실제 지형이 희미하게), 울릉도·독도도 별
//   E3 지구의 새벽   — 우주에서 본 지구 가장자리(대기 빛), 동아시아 해안선이 별빛으로 이어지고 위로 오로라
//   E4 별빛 나침반   — 별 지구 둘레에 금선 나침반 테(눈금·방위 글자)
// 제목 짜임·필터·별 그리기는 mmap-fantasy.js와 같다. 실행: node cover/build-cover.mjs mmapnight
import { pathToFileURL } from 'node:url';
import { d3, world, pathOf } from './mmap-geo.js';
import { makeRelief } from './relief.mjs';
import { FILTERS, washes, sparkle, titleBlock, FPAL as PAL, peninsula, rnd, setSeed, svgFull, sheet, R0, RW, RH, f, glowGrad } from './mmap-fantasy.js';
export { MMAP_FANTASY_CSS as MMAP_NIGHT_CSS } from './mmap-fantasy.js';

const W = 210;
const GOLD = '#FFD98A', GOLD2 = '#FFE7B0', STAR = '#FFF3D2';
// 밤하늘 바탕: 그라데이션 + 물감 번짐 성운 + 별
function nightSky(c, { horizon = '#5A4A7A', n = 480, nebY = 50, nebH = 200 } = {}) {
  let st = '';
  for (let i = 0; i < n; i++) st += `<circle cx="${f(R0 + rnd() * RW)}" cy="${f(R0 + rnd() * 260)}" r="${f(0.1 + rnd() ** 3 * 0.65)}" fill="#fff" opacity="${f(0.2 + rnd() * 0.75)}"/>`;
  return {
    defs: `<linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.night1}"/><stop offset=".68" stop-color="${c.night2}"/><stop offset="1" stop-color="${horizon}"/></linearGradient>`,
    svg: `<rect x="${R0}" y="${R0}" width="${RW}" height="${RH}" fill="url(#night)"/><g filter="url(#wash)" opacity=".9">${washes(c.neb, 12, { x: -20, y: nebY, w: 250, h: nebH })}</g>${st}`,
  };
}
// 땅 해안선을 별(점)과 가는 선으로. keep(lon, lat, x, y) 가 false인 점은 건너뜀
function starCoast(proj, geom, { step = 2, every = 2, hot = null, lineOp = 0.45, rMax = 0.5, keep = () => true } = {}) {
  let lines = '', stars = '';
  const rings = geom.type === 'MultiPolygon' ? geom.coordinates.flatMap((p) => p) : geom.type === 'Polygon' ? geom.coordinates : [];
  for (const ring of rings) {
    let prev = null, cnt = 0;
    for (let i = 0; i < ring.length; i += step) {
      const p = ring[i], q = proj(p);
      if (!q || !keep(p[0], p[1], q[0], q[1])) { prev = null; continue; }
      const [x, y] = q;
      if (prev && Math.hypot(x - prev[0], y - prev[1]) < 12) lines += `M${f(prev[0])} ${f(prev[1])}L${f(x)} ${f(y)}`;
      prev = [x, y];
      if (cnt++ % every === 0) {
        const h = hot && hot(p[0], p[1]);
        stars += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(0.22 + rnd() * rMax * (h ? 1.4 : 1))}" fill="${h ? GOLD2 : STAR}" opacity="${f(0.55 + rnd() * 0.45)}"/>`;
      }
    }
  }
  return `<path d="${lines}" fill="none" stroke="${STAR}" stroke-width=".18" opacity="${lineOp}"/>${stars}`;
}
const isKr = (lon, lat) => lon > 124 && lon < 132 && lat > 33 && lat < 43.2;
const visible = (center) => (lon, lat) => d3.geoDistance([lon, lat], center) < Math.PI / 2 - 0.04;
// 한반도 금빛 윤곽(번진 빛 + 가는 선)
const krGlow = (d, w = 0.5) => `<path d="${d}" fill="${GOLD}" opacity=".16"/><path d="${d}" fill="none" stroke="${GOLD}" stroke-width="${w}" filter="url(#soft)"/><path d="${d}" fill="none" stroke="${GOLD2}" stroke-width="${f(w * 0.6)}"/>`;
const grainRect = `<rect x="${R0}" y="${R0}" width="${RW}" height="${RH}" filter="url(#grain)"/>`;

// ───────── E1 별자리 지구 + 밤바다 ─────────
function e1(v, o = {}) {
  const c = PAL[v.n]; setSeed(41);
  const cx = 105, cy = 162, R = 70, ctr = [127.5, 22];
  const proj = d3.geoOrthographic().rotate([-ctr[0], -ctr[1]]).translate([cx, cy]).scale(R).clipAngle(90);
  const sky = nightSky(c, { horizon: c.night2 });
  const sea = 250;
  let shimmer = '';
  for (let i = 0; i < 70; i++) { const y = sea + 2 + rnd() ** 1.4 * 50, w = (6 + rnd() * 26) * (1 - (y - sea) / 70); shimmer += `<rect x="${f(cx - w / 2 + (rnd() - 0.5) * 30)}" y="${f(y)}" width="${f(w)}" height=".35" fill="${GOLD2}" opacity="${f(0.15 + rnd() * 0.4)}"/>`; }
  const defs = `${FILTERS}${sky.defs}${glowGrad('gl', '#9FB8FF', 0.5)}<radialGradient id="globeF" cx="${cx}" cy="${cy}" r="${R}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#2B3F7A" stop-opacity=".5"/><stop offset="1" stop-color="#0B1430" stop-opacity=".2"/></radialGradient>
    <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.night2}"/><stop offset="1" stop-color="${c.night1}"/></linearGradient>
    <radialGradient id="refl" cx="${cx}" cy="${sea}" r="60" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#BFD0FF" stop-opacity=".35"/><stop offset="1" stop-color="#BFD0FF" stop-opacity="0"/></radialGradient>`;
  const svg = svgFull(`${sky.svg}
    <circle cx="${cx}" cy="${cy}" r="${R + 34}" fill="url(#gl)"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#globeF)"/>
    <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#CFE0FF" stroke-width=".3" opacity=".5"/>
    <path d="${pathOf(proj, d3.geoGraticule().step([15, 15])())}" fill="none" stroke="#9FB8FF" stroke-width=".15" opacity=".3"/>
    ${starCoast(proj, world('50m').land.geometry, { keep: visible(ctr), hot: isKr })}
    ${krGlow(pathOf(proj, peninsula()))}${sparkle(...proj([126.98, 37.57]), 3.4, GOLD2)}
    ${sparkle(40, 96, 2, '#fff', 0.9)}${sparkle(176, 84, 2.4, '#fff', 0.9)}${sparkle(162, 118, 1.2, '#fff', 0.8)}${sparkle(30, 206, 1.4, '#fff', 0.7)}
    <rect x="${R0}" y="${sea}" width="${RW}" height="${RH}" fill="url(#sea)"/><rect x="${R0}" y="${sea - 0.3}" width="${RW}" height=".6" fill="#CFE0FF" opacity=".45" filter="url(#soft)"/>
    <ellipse cx="${cx}" cy="${sea + 4}" rx="70" ry="22" fill="url(#refl)"/>${shimmer}${grainRect}`, defs);
  return sheet(c.night1, svg + titleBlock(v, c, o, true));
}

// ───────── E2 은하수 한반도 ─────────
function e2(v, o = {}) {
  const c = PAL[v.n]; setSeed(57);
  const r = makeRelief('minimap-1', { w: 110, s: 14, e: 144, n: 47, z: 7, pal: { landDark: '#1A2535', landLight: '#EBD3A2', seaDeep: '#07111D', seaShallow: '#122238', ve: 5, seaVe: 1.2, lift: 0.12, gain: 2.3, elevW: 0.14, top: 2800 } });
  const k = 0.104; // px → mm (한반도 높이 약 135mm)
  const [px, py] = r.proj([127.6, 38.0]);
  const ox = 106 - px * k, oy = 168 - py * k;
  const T = `translate(${f(ox)} ${f(oy)}) scale(${k})`;
  const proj = (p) => { const q = r.proj(p); return [ox + q[0] * k, oy + q[1] * k]; };
  const penPx = d3.geoPath(r.proj)(peninsula());
  const sky = nightSky(c, { n: 360 });
  // 은하수: 비스듬한 띠에 별을 몰아 뿌림 + 물감 번짐
  let mw = '';
  for (let i = 0; i < 900; i++) { const t = rnd(), d = (rnd() + rnd() + rnd() - 1.5) * 26; const x = -20 + t * 260, y = 250 - t * 230 + d; mw += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(0.1 + rnd() ** 4 * 0.6)}" fill="#fff" opacity="${f(0.3 + rnd() * 0.6)}"/>`; }
  const band = `<g filter="url(#soft2)" opacity=".55"><path d="M-30 268 Q 100 150 240 0 L 240 40 Q 110 190 -30 300 Z" fill="${c.neb[0]}"/><path d="M-30 256 Q 100 150 240 -10 L 240 14 Q 100 176 -30 276 Z" fill="#E6D8FF" opacity=".35"/></g>`;
  // 오로라(위쪽, 물감 번짐 띠)
  const aur = `<g filter="url(#wash)" opacity=".55"><path d="M-10 70 Q 50 40 105 62 Q 160 84 220 48 L 220 78 Q 160 108 105 88 Q 50 66 -10 98 Z" fill="url(#aur)"/></g>`;
  // 별자리: 한반도 해안선(실제 좌표) — 메르카토르 → mm
  const coast = starCoast(proj, peninsula().geometry, { step: 3, every: 1, hot: () => true, lineOp: 0.55, rMax: 0.6 });
  const cities = [[126.98, 37.57, 3.2], [129.08, 35.18, 1.8], [125.75, 39.03, 1.8], [127.38, 36.35, 1.4], [126.85, 35.16, 1.4], [130.9, 37.5, 1.3], [131.87, 37.24, 1.6]];
  const defs = `${FILTERS}${sky.defs}<clipPath id="penc"><path d="${penPx}"/></clipPath>
    <linearGradient id="aur" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3FE0C0" stop-opacity="0"/><stop offset=".3" stop-color="#3FE0C0"/><stop offset=".7" stop-color="${c.neb[2]}"/><stop offset="1" stop-color="${c.neb[2]}" stop-opacity="0"/></linearGradient>`;
  const svg = svgFull(`${sky.svg}${band}${mw}${aur}
    <g transform="${T}" opacity=".42"><g clip-path="url(#penc)"><image href="${pathToFileURL(r.png.replace(/\.png$/, '.jpg')).href}" x="0" y="0" width="${r.meta.C}" height="${r.meta.R}" preserveAspectRatio="none"/></g></g>
    <g transform="${T}"><path d="${penPx}" fill="${GOLD}" opacity=".07"/><path d="${penPx}" fill="none" stroke="${GOLD}" stroke-width="${f(1.2 / k)}" opacity=".35" filter="url(#soft)"/></g>
    ${coast}${cities.map(([lo, la, s]) => sparkle(...proj([lo, la]), s, GOLD2)).join('')}
    ${sparkle(36, 120, 2, '#fff', 0.9)}${sparkle(178, 150, 2.2, '#fff', 0.9)}${sparkle(160, 228, 1.4, '#fff', 0.8)}${grainRect}`, defs);
  return sheet(c.night1, svg + titleBlock(v, c, o, true));
}

// ───────── E3 지구의 새벽 ─────────
function e3(v, o = {}) {
  const c = PAL[v.n]; setSeed(73);
  const cx = 105, cy = 470, R = 300, ctr = [127.5, -24];
  const proj = d3.geoOrthographic().rotate([-ctr[0], -ctr[1]]).translate([cx, cy]).scale(R).clipAngle(90);
  const sky = nightSky(c, { horizon: c.night2, n: 520, nebY: 40, nebH: 140 });
  const limb = cy - R;
  const coast = starCoast(proj, world('50m').land.geometry, { step: 1, every: 2, keep: (lo, la, x, y) => visible(ctr)(lo, la) && y > limb - 2 && y < 320 && x > -10 && x < 220, hot: isKr, lineOp: 0.5, rMax: 0.55 });
  const aur = `<g filter="url(#wash)" opacity=".6"><path d="M-10 ${limb - 20} C 40 ${limb - 70} 90 ${limb - 40} 120 ${limb - 64} C 150 ${limb - 88} 190 ${limb - 60} 220 ${limb - 84} L 220 ${limb - 34} C 180 ${limb - 14} 150 ${limb - 40} 118 ${limb - 18} C 86 ${limb + 4} 40 ${limb - 24} -10 ${limb + 10} Z" fill="url(#aur)"/></g>`;
  const defs = `${FILTERS}${sky.defs}<radialGradient id="atm" cx="${cx}" cy="${cy}" r="${R + 26}" gradientUnits="userSpaceOnUse"><stop offset="${f(R / (R + 26) - 0.01)}" stop-color="#7FB4FF" stop-opacity=".0"/><stop offset="${f(R / (R + 26))}" stop-color="#9FD4FF" stop-opacity=".75"/><stop offset="1" stop-color="#5A7BFF" stop-opacity="0"/></radialGradient>
    <radialGradient id="earthF" cx="${cx}" cy="${limb + 20}" r="${R}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#1D3566"/><stop offset="1" stop-color="#060B1C"/></radialGradient>
    <linearGradient id="aur" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#3FE0C0" stop-opacity=".9"/><stop offset=".55" stop-color="${c.neb[2]}" stop-opacity=".6"/><stop offset="1" stop-color="${c.neb[2]}" stop-opacity="0"/></linearGradient>`;
  const svg = svgFull(`${sky.svg}${aur}
    <circle cx="${cx}" cy="${cy}" r="${R + 26}" fill="url(#atm)"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#earthF)"/>
    <path d="${pathOf(proj, d3.geoGraticule().step([10, 10])())}" fill="none" stroke="#9FB8FF" stroke-width=".15" opacity=".22"/>
    ${coast}${krGlow(pathOf(proj, peninsula()), 0.6)}${sparkle(...proj([126.98, 37.57]), 3.6, GOLD2)}
    <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#DDF0FF" stroke-width=".6" opacity=".85" filter="url(#soft)"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#fff" stroke-width=".25" opacity=".9"/>
    ${sparkle(168, limb - 2, 4, '#fff', 0.95)}${sparkle(30, 108, 1.8, '#fff', 0.8)}${sparkle(184, 120, 1.4, '#fff', 0.8)}${grainRect}`, defs);
  return sheet(c.night1, svg + titleBlock(v, c, o, true));
}

// ───────── E4 별빛 나침반 ─────────
function e4(v, o = {}) {
  const c = PAL[v.n]; setSeed(91);
  const cx = 105, cy = 170, R = 54, ctr = [127.5, 22];
  const proj = d3.geoOrthographic().rotate([-ctr[0], -ctr[1]]).translate([cx, cy]).scale(R).clipAngle(90);
  const sky = nightSky(c);
  let rose = '';
  for (let i = 0; i < 32; i++) { const a = (i / 32) * Math.PI * 2 - Math.PI / 2, l = i % 8 === 0 ? 86 : i % 4 === 0 ? 78 : i % 2 === 0 ? 73 : 69; rose += `<line x1="${f(cx + (R + 4) * Math.cos(a))}" y1="${f(cy + (R + 4) * Math.sin(a))}" x2="${f(cx + l * Math.cos(a))}" y2="${f(cy + l * Math.sin(a))}" stroke="${GOLD}" stroke-width="${i % 8 === 0 ? 0.4 : 0.18}" opacity="${i % 8 === 0 ? 0.9 : 0.45}"/>`; }
  let ticks = '';
  for (let i = 0; i < 180; i++) { const a = (i / 180) * Math.PI * 2, r1 = R + 10, r2 = R + (i % 15 === 0 ? 14 : i % 5 === 0 ? 12.4 : 11.4); ticks += `<line x1="${f(cx + r1 * Math.cos(a))}" y1="${f(cy + r1 * Math.sin(a))}" x2="${f(cx + r2 * Math.cos(a))}" y2="${f(cy + r2 * Math.sin(a))}" stroke="${GOLD}" stroke-width="${i % 15 === 0 ? 0.3 : 0.14}" opacity=".8"/>`; }
  const dirs = [['N', 0], ['E', 90], ['S', 180], ['W', 270]].map(([t, deg]) => { const a = (deg * Math.PI) / 180 - Math.PI / 2, rr = R + 20; return `<text x="${f(cx + rr * Math.cos(a))}" y="${f(cy + rr * Math.sin(a) + 1.6)}" text-anchor="middle" font-family="MMaru" font-weight="700" font-size="4.6" fill="${GOLD2}">${t}</text>`; }).join('');
  const star4 = (x, y, r) => `<path d="M${x} ${f(y - r)} L${f(x + r * 0.16)} ${f(y - r * 0.16)} L${f(x + r)} ${y} L${f(x + r * 0.16)} ${f(y + r * 0.16)} L${x} ${f(y + r)} L${f(x - r * 0.16)} ${f(y + r * 0.16)} L${f(x - r)} ${y} L${f(x - r * 0.16)} ${f(y - r * 0.16)} Z" fill="none" stroke="${GOLD}" stroke-width=".25" opacity=".7"/>`;
  const defs = `${FILTERS}${sky.defs}${glowGrad('gl', '#9FB8FF', 0.5)}<radialGradient id="globeF" cx="${cx}" cy="${cy}" r="${R}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#2B3F7A" stop-opacity=".55"/><stop offset="1" stop-color="#0B1430" stop-opacity=".25"/></radialGradient>`;
  const svg = svgFull(`${sky.svg}
    <circle cx="${cx}" cy="${cy}" r="${R + 40}" fill="url(#gl)"/>${rose}${star4(cx, cy, 92)}
    <circle cx="${cx}" cy="${cy}" r="${R + 10}" fill="none" stroke="${GOLD}" stroke-width=".3" opacity=".8"/><circle cx="${cx}" cy="${cy}" r="${R + 15}" fill="none" stroke="${GOLD}" stroke-width=".18" opacity=".6"/>${ticks}${dirs}
    <circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#globeF)"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#CFE0FF" stroke-width=".3" opacity=".55"/>
    <path d="${pathOf(proj, d3.geoGraticule().step([15, 15])())}" fill="none" stroke="#9FB8FF" stroke-width=".15" opacity=".3"/>
    ${starCoast(proj, world('50m').land.geometry, { keep: visible(ctr), hot: isKr })}
    ${krGlow(pathOf(proj, peninsula()), 0.45)}${sparkle(...proj([126.98, 37.57]), 3, GOLD2)}
    ${sparkle(34, 100, 2, '#fff', 0.9)}${sparkle(180, 92, 2.2, '#fff', 0.9)}${sparkle(26, 238, 1.4, '#fff', 0.8)}${sparkle(184, 246, 1.6, '#fff', 0.8)}${grainRect}`, defs);
  return sheet(c.night1, svg + titleBlock(v, c, o, true));
}

export const MMAP_NIGHT = { E1: { name: '별자리 지구', face: e1 }, E2: { name: '은하수 한반도', face: e2 }, E3: { name: '지구의 새벽', face: e3 }, E4: { name: '별빛 나침반', face: e4 } };

// 2차 견본(mmap-night2.js)에서 다시 쓰는 것들
export { nightSky, starCoast, isKr, visible, krGlow, grainRect, GOLD, GOLD2, STAR };
