// MINIMAP 개념서 앞표지 — 밤하늘 2차 견본 (2026-12-13)
// 강사: 밤하늘 4안 중 1번(별자리 지구 + 밤바다)과 4번(별빛 나침반)이 좋다 → 비슷한 느낌으로 더.
//   G1 나침반과 밤바다 — 나침반 테를 두른 별 지구가 잔잔한 밤바다에 거울처럼 비침
//   G2 천구의          — 옛 천문 기구처럼 금빛 고리 세 개가 비스듬히 별 지구를 감쌈(고리 위 작은 별 구슬)
//   G3 유성우          — 별 지구 위로 별똥별이 비스듬히 쏟아지고, 밤바다에 비침
//   G4 24방위 별자리판 — 조선 별자리판(천상열차분야지도)처럼 둥근 판, 바깥 고리에 전통 24방위(자·계·축·간…)
// 실행: node cover/build-cover.mjs mmapnight2
import { d3, world, pathOf } from './mmap-geo.js';
import { FILTERS, sparkle, titleBlock, FPAL as PAL, peninsula, rnd, setSeed, svgFull, sheet, R0, RW, RH, f, glowGrad } from './mmap-fantasy.js';
import { nightSky, starCoast, isKr, visible, krGlow, grainRect, GOLD, GOLD2 } from './mmap-night.js';
export { MMAP_FANTASY_CSS as MMAP_NIGHT2_CSS } from './mmap-fantasy.js';

const CTR = [127.5, 22];
// 별 지구(해안선 별자리 + 우리나라 금빛). 같은 그림을 바다에 비출 때도 쓴다
function starGlobe(id, cx, cy, R, { grat = '#9FB8FF', gratOp = 0.3 } = {}) {
  const proj = d3.geoOrthographic().rotate([-CTR[0], -CTR[1]]).translate([cx, cy]).scale(R).clipAngle(90);
  const defs = `${glowGrad(`${id}gl`, '#9FB8FF', 0.5)}<radialGradient id="${id}F" cx="${cx}" cy="${cy}" r="${R}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#2B3F7A" stop-opacity=".55"/><stop offset="1" stop-color="#0B1430" stop-opacity=".25"/></radialGradient>`;
  const body = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#${id}F)"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#CFE0FF" stroke-width=".3" opacity=".55"/>
    <path d="${pathOf(proj, d3.geoGraticule().step([15, 15])())}" fill="none" stroke="${grat}" stroke-width=".15" opacity="${gratOp}"/>
    ${starCoast(proj, world('50m').land.geometry, { keep: visible(CTR), hot: isKr })}
    ${krGlow(pathOf(proj, peninsula()), 0.45)}${sparkle(...proj([126.98, 37.57]), Math.max(2.2, R * 0.05), GOLD2)}`;
  return { defs, halo: `<circle cx="${cx}" cy="${cy}" r="${R + 34}" fill="url(#${id}gl)"/>`, body, proj };
}
// 나침반 테(방위선 32, 눈금 180, N·E·S·W, 네 끝 별)
function compass(cx, cy, R, { long = 30 } = {}) {
  let rose = '', ticks = '';
  for (let i = 0; i < 32; i++) { const a = (i / 32) * Math.PI * 2 - Math.PI / 2, l = R + (i % 8 === 0 ? long : i % 4 === 0 ? long * 0.62 : i % 2 === 0 ? long * 0.42 : long * 0.3); rose += `<line x1="${f(cx + (R + 4) * Math.cos(a))}" y1="${f(cy + (R + 4) * Math.sin(a))}" x2="${f(cx + l * Math.cos(a))}" y2="${f(cy + l * Math.sin(a))}" stroke="${GOLD}" stroke-width="${i % 8 === 0 ? 0.4 : 0.18}" opacity="${i % 8 === 0 ? 0.9 : 0.45}"/>`; }
  for (let i = 0; i < 180; i++) { const a = (i / 180) * Math.PI * 2, r1 = R + 10, r2 = R + (i % 15 === 0 ? 14 : i % 5 === 0 ? 12.4 : 11.4); ticks += `<line x1="${f(cx + r1 * Math.cos(a))}" y1="${f(cy + r1 * Math.sin(a))}" x2="${f(cx + r2 * Math.cos(a))}" y2="${f(cy + r2 * Math.sin(a))}" stroke="${GOLD}" stroke-width="${i % 15 === 0 ? 0.3 : 0.14}" opacity=".8"/>`; }
  const dirs = [['N', 0], ['E', 90], ['S', 180], ['W', 270]].map(([t, deg]) => { const a = (deg * Math.PI) / 180 - Math.PI / 2, rr = R + 19.5; return `<text x="${f(cx + rr * Math.cos(a))}" y="${f(cy + rr * Math.sin(a) + 1.6)}" text-anchor="middle" font-family="MMaru" font-weight="700" font-size="4.4" fill="${GOLD2}">${t}</text>`; }).join('');
  return `${rose}<circle cx="${cx}" cy="${cy}" r="${R + 10}" fill="none" stroke="${GOLD}" stroke-width=".3" opacity=".8"/><circle cx="${cx}" cy="${cy}" r="${R + 15}" fill="none" stroke="${GOLD}" stroke-width=".18" opacity=".6"/>${ticks}${dirs}`;
}
// 밤바다: 수평선 아래 짙은 물 + 위 그림을 뒤집어 흐리게 비춤 + 반짝이는 물결
function sea(c, y, mirror, cx = 105) {
  let sh = '';
  for (let i = 0; i < 80; i++) { const yy = y + 2 + rnd() ** 1.4 * 46, w = (6 + rnd() * 28) * (1 - (yy - y) / 60); sh += `<rect x="${f(cx - w / 2 + (rnd() - 0.5) * 34)}" y="${f(yy)}" width="${f(Math.max(1, w))}" height=".32" fill="${GOLD2}" opacity="${f(0.12 + rnd() * 0.38)}"/>`; }
  const defs = `<linearGradient id="seaG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.night2}"/><stop offset="1" stop-color="${c.night1}"/></linearGradient>
    <linearGradient id="seaFade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".62"/><stop offset=".6" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <mask id="seaM" maskUnits="userSpaceOnUse" x="${R0}" y="${y}" width="${RW}" height="${RH}"><rect x="${R0}" y="${y}" width="${RW}" height="${RH}" fill="url(#seaFade)"/></mask>
    <filter id="ripple" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".004 .18" numOctaves="2" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation=".7"/></filter>`;
  const svg = `<rect x="${R0}" y="${y}" width="${RW}" height="${RH}" fill="url(#seaG)"/>
    <g mask="url(#seaM)"><g filter="url(#ripple)" transform="translate(0 ${2 * y}) scale(1 -1)">${mirror}</g></g>
    <rect x="${R0}" y="${y - 0.3}" width="${RW}" height=".6" fill="#CFE0FF" opacity=".5" filter="url(#soft)"/>${sh}`;
  return { defs, svg };
}

// ───────── G1 나침반과 밤바다 ─────────
function g1(v, o = {}) {
  const c = PAL[v.n]; setSeed(101);
  const cx = 105, cy = 160, R = 50, Y = 248;
  const sky = nightSky(c, { horizon: c.night2 });
  const G = starGlobe('g1', cx, cy, R);
  const art = `${G.halo}${compass(cx, cy, R, { long: 26 })}${G.body}`;
  const S = sea(c, Y, art);
  const svg = svgFull(`${sky.svg}${art}${sparkle(36, 104, 2, '#fff', 0.9)}${sparkle(178, 96, 2.2, '#fff', 0.9)}${sparkle(170, 214, 1.3, '#fff', 0.8)}${S.svg}${grainRect}`, `${FILTERS}${sky.defs}${G.defs}${S.defs}`);
  return sheet(c.night1, svg + titleBlock(v, c, o, true));
}

// ───────── G2 천구의 ─────────
function g2(v, o = {}) {
  const c = PAL[v.n]; setSeed(113);
  const cx = 105, cy = 168, R = 50;
  const sky = nightSky(c);
  const G = starGlobe('g2', cx, cy, R);
  // 고리: [가로 반지름, 세로 비율, 기울기]. 뒤쪽 반은 지구 뒤, 앞쪽 반은 지구 앞
  const rings = [[R + 17, 0.26, -10], [R + 22, 0.2, 12], [R + 13, 1, -10, 0.3]];
  const half = (rx, ry, rot, front) => `<path d="M${f(cx - rx)} ${cy} A${f(rx)} ${f(ry)} 0 0 ${front ? 0 : 1} ${f(cx + rx)} ${cy}" transform="rotate(${rot} ${cx} ${cy})" fill="none" stroke="url(#ring)" stroke-width="1.1"/><path d="M${f(cx - rx)} ${cy} A${f(rx)} ${f(ry)} 0 0 ${front ? 0 : 1} ${f(cx + rx)} ${cy}" transform="rotate(${rot} ${cx} ${cy})" fill="none" stroke="${GOLD2}" stroke-width=".25" opacity=".9"/>`;
  const meridian = (rx, ry, rot) => `<ellipse cx="${cx}" cy="${cy}" rx="${f(ry)}" ry="${f(rx)}" transform="rotate(${rot} ${cx} ${cy})" fill="none" stroke="url(#ring)" stroke-width=".9" opacity=".8"/>`;
  const beads = rings.slice(0, 2).map(([rx, k, rot], i) => { const a = i ? 0.6 : 2.4, x = cx + rx * Math.cos(a), y = cy + rx * k * Math.sin(a), th = (rot * Math.PI) / 180; return `<circle cx="${f(cx + (x - cx) * Math.cos(th) - (y - cy) * Math.sin(th))}" cy="${f(cy + (x - cx) * Math.sin(th) + (y - cy) * Math.cos(th))}" r="1.6" fill="${GOLD2}"/>`; }).join('');
  let ticks = '';
  for (let i = 0; i < 72; i++) { const a = (i / 72) * Math.PI * 2, r1 = R + 26, r2 = R + (i % 6 === 0 ? 30 : 28); ticks += `<line x1="${f(cx + r1 * Math.cos(a))}" y1="${f(cy + r1 * Math.sin(a))}" x2="${f(cx + r2 * Math.cos(a))}" y2="${f(cy + r2 * Math.sin(a))}" stroke="${GOLD}" stroke-width=".18" opacity=".55"/>`; }
  const defs = `${FILTERS}${sky.defs}${G.defs}<linearGradient id="ring" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF0C2"/><stop offset=".5" stop-color="#D9A845"/><stop offset="1" stop-color="#8C6224"/></linearGradient>`;
  const back = rings.slice(0, 2).map(([rx, k, rot]) => half(rx, rx * k, rot, false)).join('');
  const front = rings.slice(0, 2).map(([rx, k, rot]) => half(rx, rx * k, rot, true)).join('');
  const svg = svgFull(`${sky.svg}${G.halo}<circle cx="${cx}" cy="${cy}" r="${R + 26}" fill="none" stroke="${GOLD}" stroke-width=".25" opacity=".55"/>${ticks}
    ${back}${meridian(R + 9, (R + 9) * 0.22, -10)}${G.body}${front}${beads}
    ${sparkle(34, 102, 2, '#fff', 0.9)}${sparkle(180, 92, 2.4, '#fff', 0.9)}${sparkle(26, 240, 1.4, '#fff', 0.8)}${sparkle(184, 250, 1.6, '#fff', 0.8)}${grainRect}`, defs);
  return sheet(c.night1, svg + titleBlock(v, c, o, true));
}

// ───────── G3 유성우 ─────────
// 앞표지 그림(종이 틀 없이) — 펼침 표지에서도 쓴다(mmap-night-cover.js)
export function g3Inner(v, o = {}) {
  const c = PAL[v.n]; setSeed(127);
  const cx = 105, cy = 166, R = 62, Y = 248;
  const sky = nightSky(c, { horizon: c.night2 });
  const G = starGlobe('g3', cx, cy, R);
  let met = '';
  for (let i = 0; i < 13; i++) {
    const x = 26 + rnd() * 180, y = 96 + rnd() * 104, l = 14 + rnd() * 30, a = (215 * Math.PI) / 180;
    const x2 = x + l * Math.cos(a), y2 = y - l * Math.sin(a);
    met += `<line x1="${f(x2)}" y1="${f(y2)}" x2="${f(x)}" y2="${f(y)}" stroke="url(#met)" stroke-width="${f(0.25 + rnd() * 0.35)}" stroke-linecap="round"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(0.5 + rnd() * 0.5)}" fill="#fff"/><circle cx="${f(x)}" cy="${f(y)}" r="2.2" fill="#fff" opacity=".18" filter="url(#soft)"/>`;
  }
  const art = `${G.halo}${G.body}`;
  const S = sea(c, Y, art);
  const defs = `${FILTERS}${sky.defs}${G.defs}${S.defs}<linearGradient id="met" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#FFF6DC" stop-opacity=".95"/></linearGradient>`;
  const svg = svgFull(`${sky.svg}${met}${art}${S.svg}${grainRect}`, defs);
  return svg + titleBlock(v, c, o, true);
}
function g3(v, o = {}) { return sheet(PAL[v.n].night1, g3Inner(v, o)); }

// ───────── G4 24방위 별자리판 ─────────
const BANG = ['자', '계', '축', '간', '인', '갑', '묘', '을', '진', '손', '사', '병', '오', '정', '미', '곤', '신', '경', '유', '신', '술', '건', '해', '임'];
function g4(v, o = {}) {
  const c = PAL[v.n]; setSeed(139);
  const cx = 105, cy = 168, R = 50;
  const sky = nightSky(c);
  const G = starGlobe('g4', cx, cy, R);
  const r1 = R + 8, r2 = R + 19, r3 = R + 27, r4 = R + 31;
  let seg = '', txt = '', dots = '';
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2 - Math.PI / 2 - Math.PI / 24, am = a + Math.PI / 24;
    seg += `<line x1="${f(cx + r2 * Math.cos(a))}" y1="${f(cy + r2 * Math.sin(a))}" x2="${f(cx + r3 * Math.cos(a))}" y2="${f(cy + r3 * Math.sin(a))}" stroke="${GOLD}" stroke-width=".22" opacity=".8"/>`;
    const rt = (r2 + r3) / 2, deg = (am * 180) / Math.PI + 90;
    txt += `<text x="${f(cx + rt * Math.cos(am))}" y="${f(cy + rt * Math.sin(am))}" text-anchor="middle" dominant-baseline="central" font-family="MMaru" font-weight="700" font-size="4" fill="${GOLD2}" transform="rotate(${f(deg)} ${f(cx + rt * Math.cos(am))} ${f(cy + rt * Math.sin(am))})">${BANG[i]}</text>`;
  }
  // 바깥 띠: 작은 별자리 점들(28수 느낌의 짧은 선)
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2, rr = r4 + 4 + rnd() * 7, n = 2 + Math.floor(rnd() * 3);
    let pts = [];
    for (let j = 0; j < n; j++) { const aa = a + (j - n / 2) * 0.035 + (rnd() - 0.5) * 0.02, r = rr + (rnd() - 0.5) * 5; pts.push([cx + r * Math.cos(aa), cy + r * Math.sin(aa)]); }
    dots += `<path d="M${pts.map((p) => p.map(f).join(' ')).join(' L')}" fill="none" stroke="${GOLD}" stroke-width=".18" opacity=".6"/>${pts.map((p) => `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(0.35 + rnd() * 0.4)}" fill="${GOLD2}"/>`).join('')}`;
  }
  const svg = svgFull(`${sky.svg}${G.halo}
    <circle cx="${cx}" cy="${cy}" r="${r4 + 14}" fill="#0B1226" opacity=".35"/>
    ${[r1, r2, r3, r4].map((r, i) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${GOLD}" stroke-width="${i === 3 ? 0.45 : 0.25}" opacity="${i === 3 ? 0.9 : 0.7}"/>`).join('')}${seg}${txt}${dots}
    ${G.body}
    ${sparkle(34, 100, 2, '#fff', 0.9)}${sparkle(180, 92, 2.2, '#fff', 0.9)}${sparkle(26, 252, 1.4, '#fff', 0.8)}${sparkle(186, 258, 1.6, '#fff', 0.8)}${grainRect}`, `${FILTERS}${sky.defs}${G.defs}`);
  return sheet(c.night1, svg + titleBlock(v, c, o, true));
}

export const MMAP_NIGHT2 = { G1: { name: '나침반과 밤바다', face: g1 }, G2: { name: '천구의', face: g2 }, G3: { name: '유성우', face: g3 }, G4: { name: '24방위 별자리판', face: g4 } };

// MINT 밤하늘 견본(mint-night.js)에서 다시 쓰는 것들
export { sea, starGlobe };
export function meteors(n, { x0 = 26, w = 180, y0 = 96, h = 104, lmin = 14, lmax = 44 } = {}) {
  let met = '';
  for (let i = 0; i < n; i++) {
    const x = x0 + rnd() * w, y = y0 + rnd() * h, l = lmin + rnd() * (lmax - lmin), a = (215 * Math.PI) / 180;
    const x2 = x + l * Math.cos(a), y2 = y - l * Math.sin(a);
    met += `<line x1="${f(x2)}" y1="${f(y2)}" x2="${f(x)}" y2="${f(y)}" stroke="url(#met)" stroke-width="${f(0.25 + rnd() * 0.35)}" stroke-linecap="round"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(0.5 + rnd() * 0.5)}" fill="#fff"/><circle cx="${f(x)}" cy="${f(y)}" r="2.2" fill="#fff" opacity=".18" filter="url(#soft)"/>`;
  }
  return met;
}
export const METEOR_DEF = '<linearGradient id="met" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#FFF6DC" stop-opacity=".95"/></linearGradient>';
