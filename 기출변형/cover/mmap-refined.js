// MINIMAP 개념서 앞표지 — 세련되고 점잖은 견본 (2026-12-13)
// 강사: 화려한 견본은 "싼티가 난다. 세련되면서 점잖으면서도 임팩트가 있었으면".
// → 쨍한 그라데이션·빛줄기·입체 글자 대신: 실제 고도로 그린 지형 음영(지도책 질감), 짙은 단색, 가는 금선, 넓게 띄운 명조 제목.
//   R1 지형 전면  — 쪽 전체가 밤빛 지형 음영(우리나라 가운데, 금빛 국경선·서울 점), 아래에 명조 MINIMAP
//   R2 경위선     — 짙은 바탕에 옅은 지형 음영 + 금빛 경위선 눈금, 쪽 너비 가득한 명조 MINIMAP, 서울 좌표
//   R3 둥근 창    — 상아색 종이 위 둥근 창(눈금 테두리) 안에 지형 음영, 아래 명조 MINIMAP
// 권마다 색: 통합사회1 = 남색 바다, 통합사회2 = 자두색 바다. 수능판은 금선 테두리 '수능' 이름표.
// 지형 음영: cover/relief.mjs(AWS Terrain Tiles — 개념서 지형도와 같은 자료). 실행: node cover/build-cover.mjs mmaprefined
import { pathToFileURL } from 'node:url';
import { esc } from './sheet.js';
import { BLEED } from './tokens.js';
import { MMAP } from './mm-data.js';
import { d3, world, pathOf } from './mmap-geo.js';
import { makeRelief } from './relief.mjs';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const TBP = join(dirname(fileURLToPath(import.meta.url)), '../../textbook');
const { merge } = createRequire(join(TBP, 'package.json'))('topojson-client');
// 한반도 전체(대한민국 + 북한 지역)를 하나로 합친 해안선 — 표지에서 군사 분계선을 따로 긋지 않는다
let PEN = null;
const peninsula = () => (PEN ||= (() => { const t = JSON.parse(readFileSync(join(TBP, 'data/geo/countries-kor-10m.json'), 'utf8')); return { type: 'Feature', properties: {}, geometry: merge(t, t.objects.countries.geometries.filter((g) => ['KOR', 'PRK'].includes(g.properties.iso))) }; })());
export { BOLD_CSS as MMAP_REFINED_CSS } from './mint-bold.js';

const W = 210, H = 297, B = BLEED;
const f = (v) => +(+v).toFixed(2);
const mm = (v) => `${f(v)}mm`;
const T = (s, o) => `<div class="abs" style="${o.right != null ? `right:${mm(o.right)};` : `left:${mm(o.x ?? 0)};`}top:${mm(o.y)};${o.w ? `width:${mm(o.w)};` : ''}text-align:${o.align || 'left'};font-family:'${o.font || 'MMaru'}';font-weight:${o.weight || 600};font-size:${o.size}pt;color:${o.color};letter-spacing:${o.ls || 0}em;line-height:${o.lh || 1.1};white-space:nowrap;${o.extra || ''}">${s}</div>`;
const svgFull = (inner, defs = '') => `<svg class="abs" style="left:-${B}mm;top:-${B}mm;width:${W + 2 * B}mm;height:${H + 2 * B}mm" viewBox="${-B} ${-B} ${W + 2 * B} ${H + 2 * B}" xmlns="http://www.w3.org/2000/svg"><defs>${defs}</defs>${inner}</svg>`;
const sheet = (bg, inner) => `<section class="sheet" style="background:${bg}"><div class="t" style="overflow:visible">${inner}</div></section>`;
const R0 = -B, RW = W + 2 * B, RH = H + 2 * B;
const GOLD = '#CFAE6B';

const PAL = {
  1: { bg: '#0B1624', ink: '#13233A', cream: '#F1E9DA', num: '01',
    relief: { landDark: '#1A2535', landLight: '#EBD3A2', seaDeep: '#07111D', seaShallow: '#122238', ve: 5, seaVe: 1.2, lift: 0.12, gain: 2.3, elevW: 0.14, top: 2800 } },
  2: { bg: '#1A0B14', ink: '#3A1626', cream: '#F3E8DC', num: '02',
    relief: { landDark: '#2A1A22', landLight: '#EDCFA4', seaDeep: '#14070F', seaShallow: '#2E1424', ve: 5, seaVe: 1.2, lift: 0.12, gain: 2.3, elevW: 0.14, top: 2800 } },
};
const BOX = { w: 110, s: 14, e: 144, n: 47, z: 7 };
const relief = (n) => makeRelief(`minimap-${n}`, { ...BOX, pal: PAL[n].relief });
// 지형 그림을 쪽에 놓기: 서울이 (cx, cy)mm에 오도록, 1px = k mm
function placeRelief(n, { cx, cy, k }) {
  const r = relief(n);
  const [px, py] = r.proj([126.98, 37.57]);
  const x = cx - px * k, y = cy - py * k;
  const toMm = ([a, b]) => [x + a * k, y + b * k];
  return { img: `<image href="${pathToFileURL(r.png).href}" x="${f(x)}" y="${f(y)}" width="${f(r.meta.C * k)}" height="${f(r.meta.R * k)}" preserveAspectRatio="none"/>`, toMm, proj: r.proj, k, x, y };
}
// 우리나라 국경선(금빛 가는 선)과 서울 점
function koreaLine(pl, sw = 0.3) {
  const d = d3.geoPath(pl.proj)(peninsula()) || '';
  const [sx, sy] = pl.toMm(pl.proj([126.98, 37.57]));
  return `<g transform="translate(${f(pl.x)} ${f(pl.y)}) scale(${pl.k})"><path d="${d}" fill="none" stroke="${GOLD}" stroke-width="${f(sw / pl.k)}" stroke-linejoin="round" opacity=".9"/></g>
    <circle cx="${f(sx)}" cy="${f(sy)}" r=".9" fill="${GOLD}"/><circle cx="${f(sx)}" cy="${f(sy)}" r="2.6" fill="none" stroke="${GOLD}" stroke-width=".25"/>`;
}
const snTag = (color) => `<span style="display:inline-block;font-family:'MMaru';font-weight:600;font-size:10.5pt;letter-spacing:.32em;color:${color};border:.3mm solid ${color};padding:1.4mm 2.2mm 1.2mm 3.4mm;line-height:1">수능</span>`;

// ───────── R1 지형 전면 ─────────
function r1(v, o = {}) {
  const c = PAL[v.n];
  const pl = placeRelief(v.n, { cx: 112, cy: 92, k: 0.118 });
  const defs = `<radialGradient id="r1v" cx="114" cy="98" r="190" gradientUnits="userSpaceOnUse"><stop offset=".25" stop-color="${c.bg}" stop-opacity="0"/><stop offset="1" stop-color="${c.bg}" stop-opacity=".75"/></radialGradient>
    <radialGradient id="r1s" cx="114" cy="98" r="58" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#F6DFAE" stop-opacity=".16"/><stop offset="1" stop-color="#F6DFAE" stop-opacity="0"/></radialGradient>
    <linearGradient id="r1f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.bg}" stop-opacity="0"/><stop offset=".5" stop-color="${c.bg}" stop-opacity="0"/><stop offset=".8" stop-color="${c.bg}" stop-opacity=".82"/><stop offset="1" stop-color="${c.bg}" stop-opacity=".95"/></linearGradient>`;
  const svg = svgFull(`<rect x="${R0}" y="${R0}" width="${RW}" height="${RH}" fill="${c.bg}"/>${pl.img}
    <rect x="${R0}" y="${R0}" width="${RW}" height="${RH}" fill="url(#r1v)"/><circle cx="114" cy="98" r="58" fill="url(#r1s)"/>${koreaLine(pl)}<rect x="${R0}" y="${R0}" width="${RW}" height="${RH}" fill="url(#r1f)"/>
    <line x1="91" y1="231" x2="119" y2="231" stroke="${GOLD}" stroke-width=".35"/>`, defs);
  return sheet(c.bg, `${svg}
    ${T(c.num, { x: 16, y: 15, size: 13, color: GOLD, weight: 400, ls: 0.1 })}
    <div class="abs" style="right:16mm;top:14mm">${o.sn ? snTag(GOLD) : ''}</div>
    ${T('MINIMAP', { x: 0, w: W, align: 'center', y: 197, size: 72, color: c.cream, weight: 700, ls: 0.1, extra: 'padding-left:.1em' })}
    ${T(esc(v.kind), { x: 0, w: W, align: 'center', y: 236, size: 17, color: c.cream, weight: 600, ls: 0.1 })}
    ${T(esc(o.sn ? MMAP.snExam : MMAP.exam), { x: 0, w: W, align: 'center', y: 247.5, size: 9, color: c.cream, weight: 400, ls: 0.06, extra: 'opacity:.72' })}
    ${T(esc(MMAP.brand), { x: 0, w: W, align: 'center', y: 279, size: 9.5, color: GOLD, weight: 600, ls: 0.22 })}`);
}

// ───────── R2 경위선 ─────────
function r2(v, o = {}) {
  const c = PAL[v.n];
  const pl = placeRelief(v.n, { cx: 128, cy: 104, k: 0.16 });
  // 경위선(5°마다) — 지형 그림과 같은 메르카토르
  let grid = '', labels = '';
  for (let lon = 115; lon <= 145; lon += 5) {
    const [x1] = pl.toMm(pl.proj([lon, 10]));
    if (x1 < -2 || x1 > 212) continue;
    grid += `<line x1="${f(x1)}" y1="${R0}" x2="${f(x1)}" y2="${H + B}" stroke="${GOLD}" stroke-width=".18" opacity=".45"/>`;
    labels += `<text x="${f(x1 + 1)}" y="8" font-family="MMaru" font-size="2.6" fill="${GOLD}" opacity=".85">${lon}°E</text>`;
  }
  for (let lat = 20; lat <= 50; lat += 5) {
    const [, y1] = pl.toMm(pl.proj([120, lat]));
    if (y1 < -2 || y1 > 299) continue;
    grid += `<line x1="${R0}" y1="${f(y1)}" x2="${W + B}" y2="${f(y1)}" stroke="${GOLD}" stroke-width=".18" opacity=".45"/>`;
    labels += `<text x="202" y="${f(y1 - 1)}" text-anchor="end" font-family="MMaru" font-size="2.6" fill="${GOLD}" opacity=".85">${lat}°N</text>`;
  }
  const [sx, sy] = pl.toMm(pl.proj([126.98, 37.57]));
  const defs = `<linearGradient id="r2f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.bg}" stop-opacity=".15"/><stop offset=".55" stop-color="${c.bg}" stop-opacity=".35"/><stop offset=".75" stop-color="${c.bg}" stop-opacity=".9"/><stop offset="1" stop-color="${c.bg}" stop-opacity="1"/></linearGradient>`;
  const svg = svgFull(`<rect x="${R0}" y="${R0}" width="${RW}" height="${RH}" fill="${c.bg}"/><g opacity=".55">${pl.img}</g>${koreaLine(pl, 0.35)}<rect x="${R0}" y="${R0}" width="${RW}" height="${RH}" fill="url(#r2f)"/>${grid}${labels}
    <line x1="${f(sx + 3)}" y1="${f(sy)}" x2="${f(sx + 22)}" y2="${f(sy)}" stroke="${GOLD}" stroke-width=".25"/>
    <text x="${f(sx + 24)}" y="${f(sy + 1)}" font-family="MMaru" font-size="3.2" fill="${c.cream}" letter-spacing=".3">37°34′N 126°58′E</text>`, defs);
  return sheet(c.bg, `${svg}
    <div class="abs" style="left:16mm;top:14mm">${o.sn ? snTag(GOLD) : ''}</div>
    ${T('MINIMAP', { x: 13, y: 196, size: 76, color: c.cream, weight: 700, ls: 0.02 })}
    <div class="abs" style="left:16mm;top:229mm;width:178mm;height:.3mm;background:${GOLD}"></div>
    ${T(esc(v.kind), { x: 16, y: 235, size: 18, color: c.cream, weight: 600, ls: 0.06 })}
    ${T(c.num, { right: 16, y: 234, size: 18, color: GOLD, weight: 400, ls: 0.1 })}
    ${T(esc(o.sn ? MMAP.snExam : MMAP.exam), { x: 16, y: 247, size: 9, color: c.cream, weight: 400, ls: 0.05, extra: 'opacity:.72' })}
    ${T(esc(MMAP.brand), { x: 16, y: 279, size: 9.5, color: GOLD, weight: 600, ls: 0.22 })}`);
}

// ───────── R3 둥근 창 ─────────
function r3(v, o = {}) {
  const c = PAL[v.n];
  const cx = 105, cy = 112, Rr = 74;
  const pl = placeRelief(v.n, { cx: cx + 4, cy: cy - 4, k: 0.095 });
  let ticks = '';
  for (let i = 0; i < 120; i++) {
    const a = (i / 120) * Math.PI * 2, r1 = Rr + 3.2, r2 = Rr + (i % 10 === 0 ? 6.4 : i % 5 === 0 ? 5 : 4.2);
    ticks += `<line x1="${f(cx + r1 * Math.cos(a))}" y1="${f(cy + r1 * Math.sin(a))}" x2="${f(cx + r2 * Math.cos(a))}" y2="${f(cy + r2 * Math.sin(a))}" stroke="${c.ink}" stroke-width="${i % 10 === 0 ? 0.35 : 0.18}"/>`;
  }
  const defs = `<clipPath id="r3c"><circle cx="${cx}" cy="${cy}" r="${Rr}"/></clipPath>`;
  const svg = svgFull(`<rect x="${R0}" y="${R0}" width="${RW}" height="${RH}" fill="${c.cream}"/>
    <g clip-path="url(#r3c)"><rect x="${cx - Rr}" y="${cy - Rr}" width="${2 * Rr}" height="${2 * Rr}" fill="${c.bg}"/>${pl.img}${koreaLine(pl, 0.3)}</g>
    <circle cx="${cx}" cy="${cy}" r="${Rr}" fill="none" stroke="${GOLD}" stroke-width=".6"/><circle cx="${cx}" cy="${cy}" r="${Rr + 3.2}" fill="none" stroke="${c.ink}" stroke-width=".25"/>${ticks}`, defs);
  return sheet(c.cream, `${svg}
    ${T(c.num, { x: 16, y: 15, size: 13, color: c.ink, weight: 400, ls: 0.1 })}
    <div class="abs" style="right:16mm;top:14mm">${o.sn ? snTag(c.ink) : ''}</div>
    ${T('MINIMAP', { x: 0, w: W, align: 'center', y: 206, size: 62, color: c.ink, weight: 700, ls: 0.1, extra: 'padding-left:.1em' })}
    <div class="abs" style="left:91mm;top:236mm;width:28mm;height:.35mm;background:${GOLD}"></div>
    ${T(esc(v.kind), { x: 0, w: W, align: 'center', y: 241, size: 17, color: c.ink, weight: 600, ls: 0.1 })}
    ${T(esc(o.sn ? MMAP.snExam : MMAP.exam), { x: 0, w: W, align: 'center', y: 252.5, size: 9, color: c.ink, weight: 400, ls: 0.06, extra: 'opacity:.75' })}
    ${T(esc(MMAP.brand), { x: 0, w: W, align: 'center', y: 279, size: 9.5, color: c.ink, weight: 600, ls: 0.22 })}`);
}

export const MMAP_REFINED = { R1: { name: '지형 전면', face: r1 }, R2: { name: '경위선', face: r2 }, R3: { name: '둥근 창', face: r3 } };
