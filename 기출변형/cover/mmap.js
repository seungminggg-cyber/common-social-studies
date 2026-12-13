// MINIMAP 개념서 앞표지 후보 5개 (강사 요청 2026-11-07)
// "MINIMAX에 미로가 들어간 것처럼 MINIMAP에는 지도. 작은 지도에서 온 세상을 다 보듯, 이 개념서에서 시작해 만점의 초석을 다진다."
// 통합사회1·2는 디자인이 같고 색만 다르다 → 후보마다 색 묶음 { 1: {...}, 2: {...} }.
//   M1 네온 지구   — MINIMAX와 같은 남색·네온. 우리나라를 가운데 둔 지구본, 서울에서 세계로 뻗는 선
//   M2 게임 미니맵 — 게임 화면 구석의 '미니맵'. 픽셀 세계 지도, YOU ARE HERE, 대단원 Ⅰ~Ⅴ 퀘스트, LV·EXP
//   M3 돋보기      — 팝아트 망점 세계 지도 + 우리나라를 크게 보여 주는 돋보기
//   M4 등고선      — 산의 등고선, 대단원 Ⅰ~Ⅴ 쉼터를 지나 정상(100점)에 오르는 길
//   M5 접힌 지도   — 아코디언처럼 접힌 종이 세계 지도 + 우리나라에 꽂은 핀
// 지도 자료: 개념서와 같은 Natural Earth '한국 관점' 경계(독도 포함). 실행: node cover/build-cover.mjs mmap
import { esc } from './sheet.js';
import { BLEED } from './tokens.js';
import { layout, drawFill, drawExtrude, drawNeon, neonFilter, neonExtent, polyEl } from './mm-letters.js';
import { MMAP } from './mm-data.js';
import { d3, world, pathOf, isLand, contourPaths } from './mmap-geo.js';

const W = 210, H = 297, B = BLEED, M = 16;
const mm = (v) => `${+(+v).toFixed(2)}mm`;
const f = (v) => +(+v).toFixed(2);
const P = (pts) => pts.map((p) => p.map(f).join(',')).join(' ');
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (a) => '#' + a.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => hex(rgb(a).map((v, i) => v + (rgb(b)[i] - v) * t));
const cutPoly = (x, y, w, h, k = 0.18) => { const c = Math.min(w, h) * k; return P([[x, y], [x + w - c, y], [x + w, y + c], [x + w, y + h], [x, y + h]]); };
const T = (s, o) => `<div class="abs" style="${o.right != null ? `right:${mm(o.right)};` : `left:${mm(o.x ?? M)};`}top:${mm(o.y)};${o.w ? `width:${mm(o.w)};` : ''}text-align:${o.align || 'left'};font-family:'${o.font || 'KoPub Dotum'}';font-size:${o.size}pt;font-weight:${o.weight || 400};color:${o.color};letter-spacing:${o.ls || 0}em;line-height:${o.lh || 1.25};white-space:nowrap;${o.extra || ''}">${s}</div>`;
const full = (inner, defs = '') => `<svg class="abs" style="left:-${B}mm;top:-${B}mm;width:${W + 2 * B}mm;height:${H + 2 * B}mm" viewBox="${-B} ${-B} ${W + 2 * B} ${H + 2 * B}" xmlns="http://www.w3.org/2000/svg"><defs>${defs}</defs>${inner}</svg>`;
const bgRect = (fill) => `<rect x="${-B}" y="${-B}" width="${W + 2 * B}" height="${H + 2 * B}" fill="${fill}"/>`;
const blur = (id, sd) => `<filter id="${id}" filterUnits="userSpaceOnUse" x="-20" y="-20" width="250" height="340"><feGaussianBlur stdDeviation="${sd}"/></filter>`;
const sheet = (bg, inner) => `<section class="sheet" style="background:${bg}"><div class="t" style="overflow:visible">${inner}</div></section>`;
// 글자 묶음을 쪽 가운데에: 보이는 왼쪽·오른쪽 끝(lo·hi, 글자 단위)을 폭 w(mm)에 맞추고, 보이는 위 끝(yTop, 글자 단위)을 top(mm)에
function placeWord(inner, { lo, hi, w, top, yTop = 0, cx = W / 2 }) {
  const s = w / (hi - lo);
  return { g: `<g transform="translate(${f(cx - w / 2 - lo * s)} ${f(top - yTop * s)}) scale(${+s.toFixed(5)})">${inner}</g>`, s, bottom: top + (100 - yTop) * s };
}
const brand = (color) => T(esc(MMAP.brand), { y: 13, size: 10, weight: 700, color, ls: 0.02 });
const exam = (color, o = {}) => T(esc(o.sn ? MMAP.snExam : MMAP.exam), { right: M, y: 279, size: 8.6, color });
const kindLine = (v, color, y, o = {}) => T(esc(v.kind), { x: 0, w: W, align: 'center', y, size: 22, weight: 700, color, ls: -0.01, ...o });
const SEOUL = [126.98, 37.57];
const KOR = () => ({ type: 'FeatureCollection', features: world('50m').kor });
const KOR10 = () => ({ type: 'FeatureCollection', features: world('10m').kor });

// ───────────── M1 네온 지구 ─────────────
export const C1 = {
  1: { bg: '#061A2C', sea: '#0C2A47', neon: '#2BE4FF', hot: '#7CFFB2', fg: '#FFFFFF', sub: '#8FB3CF' },
  2: { bg: '#170A2B', sea: '#2A1247', neon: '#FF4FD8', hot: '#FFB443', fg: '#FFFFFF', sub: '#C2A6DC' },
};
// 네온 지구본(앞·뒷표지 같은 그림, 크기만 다름). R: 반지름(mm). 선 굵기·빛 번짐은 크기에 맞춰 줄이되 너무 가늘어지지 않게
// id: 한 문서에 지구본이 여러 개일 때(본문 속 간지) 그림 이름이 겹치지 않게 붙이는 앞글자
export function neonGlobe(c, { cx, cy, R, id = '' }) {
  const ctr = [127.5, 20];
  const k = Math.max(R / 80, 0.55), q = (x) => f(x * k);
  const proj = d3.geoOrthographic().rotate([-ctr[0], -ctr[1]]).translate([cx, cy]).scale(R).clipAngle(90).precision(0.1);
  const w = world('50m');
  const landD = pathOf(proj, w.land), korD = pathOf(proj, KOR());
  const cities = [[151.21, -33.87], [77.21, 28.61], [37.62, 55.75], [103.82, 1.35], [-149.9, 61.22], [-157.86, 21.31], [55.27, 25.2], [174.78, -41.29], [100.5, 13.76], [144.96, -37.81], [121.47, 31.23], [139.69, 35.69]];
  let grads = '', arcs = '', dots = '';
  cities.forEach(([lon, lat], i) => {
    if (d3.geoDistance([lon, lat], ctr) > Math.PI / 2 - 0.08) return;
    const a = proj(SEOUL), b = proj([lon, lat]);
    grads += `<linearGradient id="${id}a${i}" gradientUnits="userSpaceOnUse" x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}"><stop offset="0" stop-color="${c.hot}"/><stop offset="1" stop-color="${c.neon}"/></linearGradient>`;
    const d = pathOf(proj, { type: 'LineString', coordinates: [SEOUL, [lon, lat]] });
    arcs += `<path d="${d}" fill="none" stroke="url(#${id}a${i})" stroke-width="${q(1.8)}" opacity=".45" filter="url(#${id}gl)"/><path d="${d}" fill="none" stroke="url(#${id}a${i})" stroke-width="${q(0.55)}"/>`;
    dots += `<circle cx="${f(b[0])}" cy="${f(b[1])}" r="${q(2.2)}" fill="${c.neon}" opacity=".45" filter="url(#${id}gl)"/><circle cx="${f(b[0])}" cy="${f(b[1])}" r="${q(0.8)}" fill="#fff"/>`;
  });
  const [sx, sy] = proj(SEOUL);
  const ping = [[2.6, 0.95], [5.4, 0.6], [8.6, 0.3]].map(([r, o]) => `<circle cx="${f(sx)}" cy="${f(sy)}" r="${q(r)}" fill="none" stroke="${c.hot}" stroke-width="${q(0.45)}" opacity="${o}"/>`).join('') + `<circle cx="${f(sx)}" cy="${f(sy)}" r="${q(1.1)}" fill="#fff"/>`;
  const A = R + 16 * k; // 대기 빛
  const defs = `${blur(`${id}gl`, f(1.1 * k))}
    <radialGradient id="${id}atm" cx="${cx}" cy="${cy}" r="${f(A)}" gradientUnits="userSpaceOnUse"><stop offset="${f(R / A)}" stop-color="${c.neon}" stop-opacity=".32"/><stop offset="1" stop-color="${c.neon}" stop-opacity="0"/></radialGradient>
    <radialGradient id="${id}body" cx="${f(cx - R * 0.35)}" cy="${f(cy - R * 0.45)}" r="${f(R * 1.6)}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${c.sea}"/><stop offset="1" stop-color="${c.bg}"/></radialGradient>${grads}`;
  const svg = `<circle cx="${cx}" cy="${cy}" r="${f(A)}" fill="url(#${id}atm)"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#${id}body)"/>
    <path d="${pathOf(proj, d3.geoGraticule().step(R < 50 ? [30, 30] : [15, 15])())}" fill="none" stroke="${c.neon}" stroke-width="${q(0.2)}" opacity=".22"/>
    <path d="${landD}" fill="${c.neon}" opacity=".09"/>
    <path d="${landD}" fill="none" stroke="${c.neon}" stroke-width="${q(1.5)}" opacity=".5" filter="url(#${id}gl)"/>
    <path d="${landD}" fill="none" stroke="${c.neon}" stroke-width="${q(0.42)}" stroke-linejoin="round"/>
    <path d="${pathOf(proj, w.borders)}" fill="none" stroke="${c.neon}" stroke-width="${q(0.16)}" opacity=".45"/>
    <path d="${korD}" fill="${c.hot}" opacity=".6" filter="url(#${id}gl)"/><path d="${korD}" fill="${c.hot}"/>
    ${arcs}${dots}${ping}
    <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${c.neon}" stroke-width="${q(0.5)}" opacity=".7"/>`;
  return { defs, svg, A };
}
const neonWord = () => { const lay = layout('MINIMAP', { s: 8, d: 9, wf: 1 }, 18); const [lo, hi] = neonExtent(lay, 9); return { lay, lo, hi }; };
// o.sn: 수능 MINIMAP(수능판) — 같은 그림의 왼쪽 위(예전 '승민T 통합사회' 자리)에 작은 네온 '수능' 이름표 하나만 더하고(2026-12 기본안),
//   아래 작은 글씨는 '수능 대비 · 2022 개정 교육과정'
const SANS = "var(--mm-sans, 'KoPub Dotum')"; // 본문 속표지에서는 책 글꼴(--mm-sans), 표지에서는 KoPub 돋움
export const snTag = (v) => {
  const c = C1[v.n];
  return `<div class="abs" style="left:16mm;top:12.4mm;font-family:${SANS};font-size:10.5pt;font-weight:700;letter-spacing:.2em;line-height:1;color:#fff;padding:1.3mm 1.9mm 1.1mm 2.6mm;border:.35mm solid ${c.neon};box-shadow:0 0 1.4mm ${c.neon}, inset 0 0 1mm ${c.neon};text-shadow:0 0 1.1mm ${c.neon}">수능</div>`;
};
// 앞표지 안쪽(재단선 상자 안). 본문 첫 쪽 속표지도 이 그림을 그대로 쓴다(id로 그림 이름 구분)
export function m1Inner(v, id = '', o = {}) {
  const c = C1[v.n];
  const G = neonGlobe(c, { cx: 105, cy: 104, R: 80, id });
  const { lay, lo, hi } = neonWord();
  const L = placeWord(drawNeon(lay, { w: 9, glow: c.neon, blurId: `${id}nb` }), { lo, hi, w: 160, top: 200, yTop: -4.5 });
  // 왼쪽 위 '승민T 통합사회'는 뺀다(2026-11-07 강사). 출판사 이름은 책등 아래에 있다. 책 이름 줄은 로고와 13mm 띄움(강사)
  return `${full(bgRect(c.bg) + G.svg + L.g, G.defs + neonFilter(`${id}nb`, 4))}
    ${kindLine(v, c.fg, L.bottom + 13)}
    ${exam(c.sub, o)}${o.sn ? snTag(v) : ''}`;
}
const m1 = (v, o = {}) => sheet(C1[v.n].bg, m1Inner(v, '', o));
export const m1Front = m1; // 앞표지 한 장(수능판: m1Front(v, { sn: true }))
// 뒷표지(강사 2026-11-07 1번 '네온 지구' 고름): MINIMAX 뒷표지와 같은 짜임 — 문구 없이 작은 지구본 + 작은 네온 MINIMAP을 한 덩어리로 쪽 가운데
// id: 한 문서에 앞·뒷표지를 함께 그릴 때(펼침 표지) 그림 이름이 겹치지 않게 붙이는 앞글자
export function m1BackInner(v, { R = 31, logoW = 64, gap = 16, cy = H / 2 } = {}, id = '') {
  const c = C1[v.n];
  const { lay, lo, hi } = neonWord();
  const s = logoW / (hi - lo), logoH = (100 + 9) * s;
  const top = cy - (2 * R + gap + logoH) / 2;
  const G = neonGlobe(c, { cx: W / 2, cy: top + R, R, id });
  const L = placeWord(drawNeon(lay, { w: 9, glow: c.neon, blurId: `${id}nb` }), { lo, hi, w: logoW, top: top + 2 * R + gap, yTop: -4.5 });
  return full(bgRect(c.bg) + G.svg + L.g, G.defs + neonFilter(`${id}nb`, 4));
}
export const m1Back = (v, o = {}) => sheet(C1[v.n].bg, m1BackInner(v, o));

// 책등(S mm, 2026-11-07 Paffy 견본용): 글자는 위에서 아래로 읽게 90° 돌림(글자 머리가 앞표지 쪽).
// style — 'linemid': 'line'과 같고 로고·책 이름 크기는 'line'과 'big'의 중간(강사 고름) / 'top': 로고·책 이름은 위, 출판사 이름은 아래(첫 견본) / 'center': 맨 위 작은 지구본, 가운데 로고·책 이름, 맨 아래 출판사
//         'big': 'center'에서 로고를 크게 / 'line': 'center' 사이를 표지의 비행선처럼 가는 네온 선으로 이음
// 접히는 선에서 2mm 안쪽만 쓰도록 글자 높이를 책등 폭에 맞춘다.
// o.sn: 수능 MINIMAP — 로고 앞에 앞표지와 같은 작은 네온 '수능' 이름표(2026-12-13 강사)
export function m1Spine(v, S, id = 's', style = 'top', o = {}) {
  const c = C1[v.n];
  const { lay, lo, hi } = neonWord();
  const big = style === 'big', mid = style === 'linemid'; // linemid: 'line'에 글자·로고를 'line'과 'big'의 중간 크기로(2026-11-07 강사)
  const sizeOf = (a, b) => (big ? b : mid ? (a + b) / 2 : a);
  const logoH = sizeOf(Math.min(S * 0.42, 7.2), Math.min(S * 0.6, 9.5)), logoW = (logoH / 109) * (hi - lo);
  const svgH = logoH + 1.2;
  const L = placeWord(drawNeon(lay, { w: 9, glow: c.neon, blurId: `${id}nb` }), { lo, hi, w: logoW, top: 0.6, yTop: -4.5, cx: logoW / 2 + 1.5 });
  const logo = `<svg style="width:${f(logoW + 3)}mm;height:${f(svgH)}mm;overflow:visible;flex:none" viewBox="0 0 ${f(logoW + 3)} ${f(svgH)}" xmlns="http://www.w3.org/2000/svg"><defs>${neonFilter(`${id}nb`, 4)}</defs>${L.g}</svg>`;
  const titlePt = f(sizeOf(Math.min(S * 0.78, 12.5), Math.min(S * 0.85, 13.5))), brandPt = f(Math.min(S * 0.55, 8.6));
  const title = `<span style="font-family:'KoPub Dotum';font-weight:700;font-size:${titlePt}pt;color:${c.fg};letter-spacing:-.01em;white-space:nowrap;line-height:1;flex:none">${esc(v.kind)}</span>`;
  const brand = `<span style="font-family:'KoPub Dotum';font-weight:700;font-size:${brandPt}pt;color:${c.sub};letter-spacing:.02em;white-space:nowrap;line-height:1;flex:none">${esc(MMAP.brand)}</span>`;
  const box = (inner, gap = 7) => `<div class="abs" style="left:${S}mm;top:${B}mm;width:${H}mm;height:${S}mm;transform-origin:0 0;transform:rotate(90deg);display:flex;align-items:center;gap:${gap}mm;padding:0 16mm">${inner}</div>`;
  if (style === 'top') return box(`${logo}${title}<span style="margin-left:auto"></span>${brand}`);
  // 맨 위 작은 지구본(앞표지 지구본과 같은 그림, 돌려도 모양이 같도록 지구본만)
  const R = Math.min(S * 0.3, 4.4), A = R + 16 * Math.max(R / 80, 0.55);
  const G = neonGlobe(c, { cx: A, cy: A, R, id: `${id}g` });
  // 넓은 대기 빛(atm)은 책등 폭보다 커서 네모나게 잘려 보이므로 빼고, 지구본 둘레의 작은 빛만 남긴다
  const gsvg = G.svg.replace(/<circle[^>]*url\(#[^)]*atm\)[^>]*\/>/, `<circle cx="${f(A)}" cy="${f(A)}" r="${f(R + 0.9)}" fill="${c.neon}" opacity=".35" filter="url(#${id}ggl)"/>`);
  const globe = `<svg style="width:${f(2 * A)}mm;height:${f(2 * A)}mm;margin:0 ${f(-(A - R) + 1)}mm;flex:none;overflow:visible" viewBox="0 0 ${f(2 * A)} ${f(2 * A)}" xmlns="http://www.w3.org/2000/svg"><defs>${G.defs}</defs>${gsvg}</svg>`;
  const fill = '<span style="flex:1"></span>';
  // 네온 선: 번짐 없이 가는 한 줄(강사 2026-11-07)
  const line = () => `<span style="flex:1;height:.3mm;background:${c.neon}"></span>`;
  const snChip = o.sn ? `<span style="flex:none;font-family:'KoPub Dotum';font-weight:700;font-size:${f(titlePt * 0.8)}pt;letter-spacing:.18em;line-height:1;color:#fff;padding:.9mm 1.1mm .75mm 1.6mm;border:.3mm solid ${c.neon};box-shadow:0 0 1mm ${c.neon}, inset 0 0 .7mm ${c.neon};text-shadow:0 0 .8mm ${c.neon}">수능</span>` : '';
  if (style === 'line' || mid) return box(`${globe}${line('90deg')}${snChip}${logo}${title}${line('270deg')}${brand}`, mid ? 6.5 : 6);
  return box(`${globe}${fill}${logo}${title}${fill}${brand}`, big ? 7 : 6);
}
// 펼침 표지 한 장(뒷표지 + 책등 + 앞표지). 재단선 기준 폭 = 210 + S + 210, 도련 3mm는 doc()이 둘레에 붙인다.
// 뒷·앞표지 그림의 안쪽 도련(3mm)은 책등 밑에 깔리고, 책등 칸이 그 위를 덮는다.
export function m1Spread(v, S, style = 'top', o = {}) {
  const c = C1[v.n];
  return `<section class="sheet" style="background:${c.bg}"><div class="t" style="overflow:visible">
    <div class="abs" style="left:0;top:0;width:${W}mm;height:${H}mm">${m1BackInner(v, {}, 'b')}</div>
    <div class="abs" style="left:${mm(W + S)};top:0;width:${W}mm;height:${H}mm">${m1Inner(v, 'f', o)}</div>
    <div class="abs" style="left:${mm(W)};top:-${B}mm;width:${mm(S)};height:${H + 2 * B}mm;background:${c.bg};overflow:hidden">${m1Spine(v, S, 's', style, o)}</div>
  </div></section>`;
}

// ───────────── M2 게임 미니맵 ─────────────
const C2 = {
  1: { bg: '#5B2EFF', panel: '#130B3B', frame: '#9C8BFF', land: '#B9FF3F', grid: '#2A1F6E', accent: '#FFE03A', fg: '#FFFFFF', shadow: '#1B0F5C', sub: '#D4CCFF' },
  2: { bg: '#FF5A2E', panel: '#2A0C10', frame: '#FFB8A3', land: '#3FF2FF', grid: '#5C1D1D', accent: '#FFE03A', fg: '#FFFFFF', shadow: '#82200C', sub: '#FFE3DA' },
};
// 굵은 픽셀 글자(가로 칸, 세로 7칸)
const PX = {
  M: ['XX....XX', 'XXX..XXX', 'XXXXXXXX', 'XX.XX.XX', 'XX....XX', 'XX....XX', 'XX....XX'],
  I: ['XX', 'XX', 'XX', 'XX', 'XX', 'XX', 'XX'],
  N: ['XX...XX', 'XXX..XX', 'XXXX.XX', 'XX.XXXX', 'XX..XXX', 'XX...XX', 'XX...XX'],
  A: ['..XXX..', '.XX.XX.', 'XX...XX', 'XX...XX', 'XXXXXXX', 'XX...XX', 'XX...XX'],
  P: ['XXXXXX.', 'XX...XX', 'XX...XX', 'XXXXXX.', 'XX.....', 'XX.....', 'XX.....'],
};
function pixelWord(word, { x, y, cell, color, shadow, off = 0.45 }) {
  let cx = 0, rects = '', sh = '';
  for (const ch of word) {
    const rows = PX[ch];
    // 한 줄에서 이어진 칸은 한 네모로(칸 사이 이음매가 보이지 않게)
    rows.forEach((r, j) => r.replace(/X+/g, (run, i) => {
      const X = x + (cx + i) * cell, Y = y + j * cell, w = run.length * cell;
      const box = (a, b) => `M${f(a)} ${f(b)}h${f(w)}v${f(cell + 0.05)}h${f(-w)}Z`;
      sh += box(X + off * cell, Y + off * cell);
      rects += box(X, Y);
      return run;
    }));
    cx += rows[0].length + 1;
  }
  return `<path fill="${shadow}" d="${sh}"/><path fill="${color}" d="${rects}"/>`;
}
const pixelWidth = (word) => [...word].reduce((a, ch) => a + PX[ch][0].length + 1, -1);
function m2(v) {
  const c = C2[v.n];
  // 픽셀 로고
  const LW = 178, cols = pixelWidth('MINIMAP'), cell = LW / cols;
  const LY = 38;
  const logo = pixelWord('MINIMAP', { x: (W - LW) / 2, y: LY, cell, color: c.fg, shadow: c.shadow });
  const logoB = LY + 7 * cell;
  // 미니맵 판
  // 온 세계: 경도 20°W에서 시작해 한 바퀴(5°씩 72칸), 위도 82°N ~ 53°S
  const NC = 72, NR = 28, px0 = 14, py0 = 106, pw = 182, cs = (pw - 12) / NC, mx0 = px0 + 6, my0 = py0 + 14;
  const ph = 14 + NR * cs + 26;
  const lonOf = (i) => -17.5 + 5 * i, latOf = (j) => 82 - 5 * j;
  let cells = '', gridL = '';
  for (let j = 0; j < NR; j++) for (let i = 0; i < NC; i++) {
    const lon = lonOf(i), lat = latOf(j);
    if (!isLand(lon, lat)) continue;
    const dl = Math.abs(lon - 127.5) % 360, dist = Math.hypot(Math.min(dl, 360 - dl), lat - 37);
    const op = 1 - 0.62 * Math.min(1, Math.max(0, (dist - 25) / 110)); // 멀수록 흐림(안 가 본 곳)
    cells += `<rect x="${f(mx0 + i * cs + cs * 0.07)}" y="${f(my0 + j * cs + cs * 0.07)}" width="${f(cs * 0.86)}" height="${f(cs * 0.86)}" opacity="${f(op)}"/>`;
  }
  for (let i = 0; i <= NC; i += 6) gridL += `<line x1="${f(mx0 + i * cs)}" y1="${my0}" x2="${f(mx0 + i * cs)}" y2="${f(my0 + NR * cs)}"/>`;
  for (let j = 0; j <= NR; j += 6) gridL += `<line x1="${mx0}" y1="${f(my0 + j * cs)}" x2="${f(mx0 + NC * cs)}" y2="${f(my0 + j * cs)}"/>`;
  const at = (lon, lat) => { const L = lon < -20 ? lon + 360 : lon; return [mx0 + ((L + 17.5) / 5 + 0.5) * cs, my0 + ((82 - lat) / 5 + 0.5) * cs]; };
  // 대단원 퀘스트 Ⅰ~Ⅴ
  const quests = [['Ⅰ', 95, 62], ['Ⅱ', 22, 8], ['Ⅲ', -102, 47], ['Ⅳ', -60, -12], ['Ⅴ', 134, -24]].map(([t, lon, lat]) => {
    const [x, y] = at(lon, lat), s = 5.4;
    return `<polygon points="${cutPoly(x - s / 2, y - s / 2, s, s, 0.22)}" fill="${c.accent}" stroke="${c.panel}" stroke-width=".5"/><text x="${f(x)}" y="${f(y + 1.25)}" text-anchor="middle" font-family="KoPub Dotum" font-weight="700" font-size="3.6" fill="${c.panel}">${t}</text>`;
  }).join('');
  // 플레이어(우리나라)
  const [kx, ky] = at(127.5, 37);
  const player = [[3.2, 0.9], [5.8, 0.5], [8.6, 0.25]].map(([r, o]) => `<circle cx="${f(kx)}" cy="${f(ky)}" r="${r}" fill="none" stroke="${c.accent}" stroke-width=".5" opacity="${o}"/>`).join('')
    + `<polygon points="${P([[kx, ky - 3.4], [kx + 2.6, ky + 2.4], [kx, ky + 1.1], [kx - 2.6, ky + 2.4]])}" fill="${c.accent}" stroke="#fff" stroke-width=".5" stroke-linejoin="round"/>`
    + `<polyline points="${P([[kx + 3, ky - 3], [kx + 9, ky - 9], [kx + 12, ky - 9]])}" fill="none" stroke="${c.fg}" stroke-width=".35"/>`;
  const tagX = kx + 12, tagY = ky - 12.2;
  // EXP 막대
  const segN = 14, segW = 6.6, bx = 46, by = py0 + ph - 13;
  let segs = '';
  for (let k = 0; k < segN; k++) segs += `<rect x="${f(bx + k * (segW + 1))}" y="${f(by)}" width="${segW}" height="5" fill="${k < 2 ? c.accent : 'none'}" stroke="${k < 2 ? c.accent : c.frame}" stroke-width=".35" opacity="${k < 2 ? 1 : 0.6}"/>`;
  const brk = (x, y, dx, dy) => `<polyline points="${P([[x, y + dy * 7], [x, y], [x + dx * 7, y]])}" fill="none" stroke="${c.accent}" stroke-width="1.3"/>`;
  const panel = `<rect x="${px0}" y="${py0}" width="${pw}" height="${ph}" fill="${c.panel}"/>
    <rect x="${px0 + 1.2}" y="${py0 + 1.2}" width="${pw - 2.4}" height="${ph - 2.4}" fill="none" stroke="${c.frame}" stroke-width=".35" opacity=".6"/>
    ${brk(px0 - 2.5, py0 - 2.5, 1, 1)}${brk(px0 + pw + 2.5, py0 - 2.5, -1, 1)}${brk(px0 - 2.5, py0 + ph + 2.5, 1, -1)}${brk(px0 + pw + 2.5, py0 + ph + 2.5, -1, -1)}
    <g stroke="${c.grid}" stroke-width=".3">${gridL}</g>
    <g fill="${c.land}">${cells}</g>
    ${quests}${player}
    ${segs}`;
  const html = `
    ${T('WORLD MAP', { x: px0 + 6, y: py0 + 4.4, size: 8, weight: 700, color: c.land, ls: 0.22 })}
    ${T('N 37°33′ · E 126°58′', { right: W - (px0 + pw) + 6, y: py0 + 4.4, size: 8, weight: 500, color: c.sub, ls: 0.06 })}
    ${T('YOU ARE HERE', { x: tagX, y: tagY, size: 6.4, weight: 700, color: c.panel, ls: 0.12, extra: `background:${c.fg};padding:0.5mm 1.4mm;` })}
    ${T(`LV.${v.n}`, { x: px0 + 6, y: by - 1.6, size: 12, weight: 700, color: c.accent, ls: 0.04 })}
    ${T('EXP', { right: W - (px0 + pw) + 6, y: by - 0.2, size: 8, weight: 700, color: c.sub, ls: 0.18 })}`;
  return sheet(c.bg, `${full(bgRect(c.bg) + logo + panel)}
    ${brand(c.fg)}
    ${kindLine(v, c.fg, logoB + 7)}
    ${html}
    ${T('▶ PRESS START', { x: 0, w: W, align: 'center', y: py0 + ph + 22, size: 13, weight: 700, color: c.accent, ls: 0.3, extra: 'padding-left:0.3em;' })}
    ${exam(c.sub)}`);
}

// ───────────── M3 돋보기 ─────────────
const C3 = {
  1: { bg: '#FFD60A', ocean: '#EDB800', dot: '#16132B', hot: '#FF2E7E', paper: '#FFF8DA', ink: '#16132B', sub: '#4A3F10' },
  2: { bg: '#3CC8FF', ocean: '#22AEEA', dot: '#101436', hot: '#FF5A1F', paper: '#ECFAFF', ink: '#101436', sub: '#0E3550' },
};
function m3(v) {
  const c = C3[v.n];
  // 지도를 쪽보다 넓게(300mm) 그려 양옆을 잘라 크게 보이게, 가운데 경도 110°E
  const Y0 = 110, Hm = 300 / 2.05;
  const proj = d3.geoEqualEarth().rotate([-110, 0]).fitExtent([[-45, Y0], [255, Y0 + Hm]], { type: 'Sphere' });
  const korF = KOR();
  const inKor = (ll) => ll[0] > 124 && ll[0] < 132.2 && ll[1] > 33 && ll[1] < 38.8 && korF.features.some((k) => d3.geoContains(k, ll));
  // 망점: 육각 격자. 바다·바탕은 작은 점, 땅은 큰 점
  const sp = 2.05, rh = sp * 0.866, RL = 0.82, RS = 0.28;
  let small = '', big = '', hot = '';
  for (let r = 0, y = -3 + rh / 2; y < H + B; r++, y += rh) {
    for (let x = -3 + (r % 2 ? sp / 2 : 0); x < W + B; x += sp) {
      let land = false, kor = false;
      if (y > Y0 - 2 && y < Y0 + Hm + 2) {
        const ll = proj.invert([x, y]);
        if (ll) {
          const back = proj(ll);
          if (ll[1] > -57 && Math.hypot(back[0] - x, back[1] - y) < 0.05 && isLand(ll[0], ll[1])) { land = true; kor = inKor(ll); }
        }
      }
      if (kor) hot += `<circle cx="${f(x)}" cy="${f(y)}" r="${RL + 0.04}"/>`;
      else if (land) big += `<circle cx="${f(x)}" cy="${f(y)}" r="${RL}"/>`;
      else small += `<circle cx="${f(x)}" cy="${f(y)}" r="${RS}"/>`;
    }
  }
  // 돋보기: 우리나라 위에
  const [lx, ly] = proj([127.8, 36.4]);
  const LR = 40;
  const zp = d3.geoMercator().center([127.9, 36.2]).scale(215).translate([lx, ly]);
  let zdots = '';
  for (let r = 0, y = ly - LR + 0.6; y < ly + LR; r++, y += rh) {
    for (let x = lx - LR + (r % 2 ? sp / 2 : 0); x < lx + LR; x += sp) {
      if (Math.hypot(x - lx, y - ly) > LR) continue;
      const ll = zp.invert([x, y]);
      if (isLand(ll[0], ll[1]) && !inKor(ll)) zdots += `<circle cx="${f(x)}" cy="${f(y)}" r="${RL}"/>`;
    }
  }
  const korZ = pathOf(zp, KOR10());
  const [skx, sky] = zp(SEOUL);
  const ang = (135 * Math.PI) / 180, hx = lx + Math.cos(ang) * (LR + 1.5), hy = ly + Math.sin(ang) * (LR + 1.5);
  const lens = `<circle cx="${f(lx + 2.6)}" cy="${f(ly + 2.6)}" r="${LR + 2.2}" fill="${c.ink}" opacity=".9"/>
    <g transform="translate(${f(hx)} ${f(hy)}) rotate(135)">
      <rect x="-1" y="-5" width="9" height="10" fill="${c.hot}" stroke="${c.ink}" stroke-width=".8"/>
      <rect x="7" y="-4.3" width="32" height="8.6" rx="4.3" fill="${c.ink}"/>
      <rect x="11" y="-2.6" width="22" height="1.3" rx=".6" fill="#fff" opacity=".35"/>
    </g>
    <clipPath id="lensc"><circle cx="${f(lx)}" cy="${f(ly)}" r="${LR}"/></clipPath>
    <g clip-path="url(#lensc)">
      <rect x="${f(lx - LR)}" y="${f(ly - LR)}" width="${2 * LR}" height="${2 * LR}" fill="${c.paper}"/>
      <g fill="${c.dot}">${zdots}</g>
      <path d="${korZ}" fill="${c.hot}" stroke="${c.ink}" stroke-width=".7" stroke-linejoin="round"/>
      <circle cx="${f(skx)}" cy="${f(sky)}" r="1.7" fill="${c.ink}"/><circle cx="${f(skx)}" cy="${f(sky)}" r=".7" fill="#fff"/>
      <path d="M ${f(lx - LR + 7)} ${f(ly - 6)} A ${LR - 7} ${LR - 7} 0 0 1 ${f(lx - 6)} ${f(ly - LR + 7)}" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".85"/>
    </g>
    <circle cx="${f(lx)}" cy="${f(ly)}" r="${LR + 1.6}" fill="none" stroke="${c.ink}" stroke-width="3.6"/>
    <circle cx="${f(lx)}" cy="${f(ly)}" r="${LR - 0.6}" fill="none" stroke="#fff" stroke-width=".7" opacity=".9"/>`;
  const lay = layout('MINIMAP', { s: 24, d: 26, wf: 1.12 }, 10);
  const L = placeWord(drawExtrude(lay, { color: c.ink, side: c.hot, steps: 10, dx: 0.7, dy: 0.7 }), { lo: 0, hi: lay.width + 7, w: 182, top: 26 });
  const sticker = `<div class="abs" style="left:0;width:${W}mm;top:${mm(L.bottom + 8)};text-align:center"><span style="display:inline-block;background:${c.ink};color:${c.bg};font-family:'KoPub Dotum';font-weight:700;font-size:19pt;letter-spacing:0.02em;line-height:1;padding:2.6mm 6mm;clip-path:polygon(0 0,calc(100% - 3mm) 0,100% 3mm,100% 100%,0 100%)">${esc(v.kind)}</span></div>`;
  return sheet(c.bg, `${full(`${bgRect(c.bg)}<g fill="${c.ocean}">${small}</g><g fill="${c.dot}">${big}</g><g fill="${c.hot}">${hot}</g>${lens}${L.g}`)}
    ${brand(c.ink)}
    ${sticker}
    ${exam(c.sub)}`);
}

// ───────────── M4 등고선 ─────────────
const C4 = {
  1: { bg: '#05221F', lo: '#14705F', hi: '#C8FF3D', accent: '#FFE14D', fg: '#FFFFFF', sub: '#8DB8AE' },
  2: { bg: '#24081E', lo: '#86204F', hi: '#FFB347', accent: '#7FF3FF', fg: '#FFFFFF', sub: '#C79AB6' },
};
const gauss = (u, v, cu, cv, su, sv, a) => a * Math.exp(-(((u - cu) / su) ** 2 + ((v - cv) / sv) ** 2));
const height = (u, v) => gauss(u, v, 0.6, 0.3, 0.2, 0.17, 1) + gauss(u, v, 0.27, 0.53, 0.16, 0.14, 0.55) + gauss(u, v, 0.87, 0.6, 0.12, 0.13, 0.4) + gauss(u, v, 0.47, 0.8, 0.3, 0.12, 0.26)
  + 0.045 * Math.sin(11 * u + 4 * v) + 0.035 * Math.sin(17 * v - 7 * u + 1.1) + 0.02 * Math.sin(29 * u + 23 * v);
// 글자 둘레에 등고선 고리: 바깥부터 [굵기, 색] 차례로 채우고 마지막에 글자
function ringWord(lay, rings, fill) {
  const layer = (sw, col) => `<g fill="${col}" stroke="${col}" stroke-width="${sw}" stroke-linejoin="round">${lay.glyphs.map((g) => `<g transform="translate(${f(g.x)} 0)">${g.polys.map((p) => polyEl(p)).join('')}</g>`).join('')}</g>`;
  return rings.map(([sw, col]) => layer(sw, col)).join('') + drawFill(lay, { color: fill });
}
function m4(v) {
  const c = C4[v.n];
  const nx = 170, ny = 160, X0 = -3, Y0 = -3, WW = 216, HH = 205;
  let best = [0, 0, -1];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const z = height(i / (nx - 1), j / (ny - 1)); if (z > best[2]) best = [i / (nx - 1), j / (ny - 1), z]; }
  const levels = [];
  for (let z = 0.06; z < best[2]; z += 0.042) levels.push(+z.toFixed(3));
  const cps = contourPaths(height, { nx, ny, levels, sx: WW / (nx - 1), sy: HH / (ny - 1), ox: X0, oy: Y0 });
  const lines = cps.map((cp, k) => {
    const t = (cp.value - levels[0]) / (best[2] - levels[0]);
    return `<path d="${cp.d}" fill="none" stroke="${mix(c.lo, c.hi, t ** 0.9)}" stroke-width="${k % 5 === 4 ? 0.8 : 0.32}" stroke-linejoin="round"/>`;
  }).join('');
  const toMm = ([u, vv]) => [X0 + u * WW, Y0 + vv * HH];
  const [tx, ty] = toMm(best);
  const way = [[0.1, 0.9], [0.2, 0.79], [0.36, 0.73], [0.29, 0.57], [0.45, 0.48], [0.52, 0.38], [best[0], best[1]]].map(toMm);
  // 부드러운 길(Catmull-Rom → 베지어)
  let d = `M ${f(way[0][0])} ${f(way[0][1])}`;
  for (let i = 0; i < way.length - 1; i++) {
    const p0 = way[Math.max(0, i - 1)], p1 = way[i], p2 = way[i + 1], p3 = way[Math.min(way.length - 1, i + 2)];
    d += ` C ${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)}, ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)}, ${f(p2[0])} ${f(p2[1])}`;
  }
  const camps = ['Ⅰ', 'Ⅱ', 'Ⅲ', 'Ⅳ', 'Ⅴ'].map((t, i) => {
    const [x, y] = way[i + 1], s = 5.6;
    return `<polygon points="${cutPoly(x - s / 2, y - s / 2, s, s, 0.22)}" fill="${c.accent}" stroke="${c.bg}" stroke-width=".6"/><text x="${f(x)}" y="${f(y + 1.3)}" text-anchor="middle" font-family="KoPub Dotum" font-weight="700" font-size="3.7" fill="${c.bg}">${t}</text>`;
  }).join('');
  const [sx0, sy0] = way[0];
  const summit = `<polygon points="${P([[tx, ty - 2.2], [tx + 2.4, ty + 1.8], [tx - 2.4, ty + 1.8]])}" fill="${c.bg}" stroke="${c.accent}" stroke-width=".6"/>
    <line x1="${f(tx)}" y1="${f(ty - 1)}" x2="${f(tx)}" y2="${f(ty - 19)}" stroke="${c.fg}" stroke-width=".7"/>
    <polygon points="${cutPoly(tx, ty - 19, 17, 9.5, 0.3)}" fill="${c.accent}"/>
    <text x="${f(tx + 7.6)}" y="${f(ty - 12.3)}" text-anchor="middle" font-family="KoPub Dotum" font-weight="700" font-size="6" fill="${c.bg}">100</text>`;
  const start = `<circle cx="${f(sx0)}" cy="${f(sy0)}" r="1.6" fill="${c.accent}"/><circle cx="${f(sx0)}" cy="${f(sy0)}" r="3.4" fill="none" stroke="${c.accent}" stroke-width=".45" opacity=".6"/>
    <text x="${f(sx0 + 5)}" y="${f(sy0 + 1.4)}" font-family="KoPub Dotum" font-weight="700" font-size="3.9" letter-spacing=".8" fill="${c.accent}">START</text>`;
  const defs = `<linearGradient id="fadeY" gradientUnits="userSpaceOnUse" x1="0" y1="150" x2="0" y2="200"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>
    <mask id="mk" maskUnits="userSpaceOnUse" x="-3" y="-3" width="216" height="303"><rect x="-3" y="-3" width="216" height="303" fill="url(#fadeY)"/></mask>`;
  const lay = layout('MINIMAP', { s: 15, d: 18, wf: 1.05 }, 14);
  const ringR = 11;
  const L = placeWord(ringWord(lay, [[22, c.lo], [17, c.bg], [12, c.hi], [7.5, c.bg]], c.fg), { lo: -ringR, hi: lay.width + ringR, w: 180, top: 206, yTop: -ringR });
  return sheet(c.bg, `${full(`${bgRect(c.bg)}<g mask="url(#mk)">${lines}</g>
    <path d="${d}" fill="none" stroke="${c.bg}" stroke-width="2.2" stroke-linecap="round"/>
    <path d="${d}" fill="none" stroke="${c.accent}" stroke-width=".8" stroke-dasharray="1.8 1.3" stroke-linecap="round"/>
    ${start}${camps}${summit}${L.g}`, defs)}
    ${brand(c.fg)}
    ${kindLine(v, c.fg, L.bottom + 6)}
    ${exam(c.sub)}`);
}

// ───────────── M5 접힌 지도 ─────────────
const C5 = {
  1: { bg: '#2140FF', paper: '#FFF6E2', land: '#FF6A3D', ink: '#1A2668', pin: '#FFD23F', fg: '#FFFFFF', side: '#0F2399', sub: '#C9D2FF' },
  2: { bg: '#FF6A3D', paper: '#FFF6E2', land: '#2140FF', ink: '#4A1606', pin: '#FFD23F', fg: '#FFFFFF', side: '#B83A14', sub: '#FFE1D6' },
};
function m5(v) {
  const c = C5[v.n];
  const PW = 184, PH = 100, N = 4, pw0 = PW / N;
  const proj = d3.geoEqualEarth().rotate([-150, 0]).fitExtent([[6, 6], [PW - 6, PH - 6]], { type: 'Sphere' });
  const w = world('50m');
  const korD = pathOf(proj, KOR());
  const map = `<rect x="0" y="0" width="${PW}" height="${PH}" fill="${c.paper}"/>
    <path d="${pathOf(proj, { type: 'Sphere' })}" fill="${mix(c.paper, c.bg, 0.13)}"/>
    <path d="${pathOf(proj, d3.geoGraticule().step([30, 30])())}" fill="none" stroke="${c.bg}" stroke-width=".22" opacity=".35"/>
    <path d="${pathOf(proj, w.land)}" fill="${c.land}"/>
    <path d="${pathOf(proj, w.borders)}" fill="none" stroke="${c.paper}" stroke-width=".18" opacity=".8"/>
    <path d="${korD}" fill="${c.ink}"/>
    <path d="${pathOf(proj, { type: 'Sphere' })}" fill="none" stroke="${c.ink}" stroke-width=".35"/>
    <rect x="2.4" y="2.4" width="${PW - 4.8}" height="${PH - 4.8}" fill="none" stroke="${c.ink}" stroke-width=".45"/>
    <rect x="3.3" y="3.3" width="${PW - 6.6}" height="${PH - 6.6}" fill="none" stroke="${c.ink}" stroke-width=".15"/>
    <g transform="translate(15 85)"><polygon points="0,-7 1.6,0 0,7 -1.6,0" fill="${c.ink}"/><polygon points="-7,0 0,-1.6 7,0 0,1.6" fill="${c.ink}" opacity=".5"/><text x="0" y="-8.6" text-anchor="middle" font-family="KoPub Dotum" font-weight="700" font-size="3.4" fill="${c.ink}">N</text></g>`;
  // 접기: 패널 i를 평행사변형으로(아코디언). 접힌 선의 높낮이 off
  const pw = 44, X0 = (W - pw * N) / 2, Y0 = 122, off = [0, 9, 0, 9, 0];
  const mat = (i) => { const a = pw / pw0, b = (off[i + 1] - off[i]) / pw0; return [a, b, 0, 1, X0 + i * pw - pw0 * i * a, Y0 + off[i] - pw0 * i * b]; };
  const apply = (m, [x, y]) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
  let panels = '', clips = '';
  for (let i = 0; i < N; i++) {
    const m = mat(i), down = off[i + 1] > off[i];
    clips += `<clipPath id="pc${i}"><rect x="${f(pw0 * i)}" y="0" width="${f(pw0)}" height="${PH}"/></clipPath>`;
    panels += `<g transform="matrix(${m.map((x) => +x.toFixed(5)).join(' ')})"><g clip-path="url(#pc${i})">${map}
      <rect x="${f(pw0 * i)}" y="0" width="${f(pw0)}" height="${PH}" fill="url(#${down ? 'shD' : 'shL'})"/></g></g>`;
  }
  // 그늘 그라데이션(패널 안 왼→오)
  const defs = `${clips}${blur('sh', 2.6)}
    <linearGradient id="shD" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".05"/><stop offset="1" stop-color="#000" stop-opacity=".26"/></linearGradient>
    <linearGradient id="shL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".02"/><stop offset="1" stop-color="#fff" stop-opacity=".16"/></linearGradient>`;
  const outline = [];
  for (let i = 0; i <= N; i++) outline.push([X0 + i * pw, Y0 + off[i] + PH]);
  const shadowPts = [[X0, Y0 + PH - 6], ...outline, [X0 + N * pw, Y0 + PH - 6]].map(([x, y]) => [x + 3.5, y + 6]);
  const shadow = `<polygon points="${P(shadowPts)}" fill="#000" opacity=".35" filter="url(#sh)"/>`;
  // 핀: 우리나라
  const kl = proj([127.8, 36.3]), pi = Math.min(N - 1, Math.floor(kl[0] / pw0));
  const [px, py] = apply(mat(pi), kl);
  const pin = `<ellipse cx="${f(px + 1.2)}" cy="${f(py + 0.6)}" rx="4.2" ry="1.3" fill="#000" opacity=".3"/>
    <path d="M ${f(px)} ${f(py)} C ${f(px - 2)} ${f(py - 6)}, ${f(px - 7)} ${f(py - 10)}, ${f(px - 7)} ${f(py - 17)} A 7 7 0 1 1 ${f(px + 7)} ${f(py - 17)} C ${f(px + 7)} ${f(py - 10)}, ${f(px + 2)} ${f(py - 6)}, ${f(px)} ${f(py)} Z" fill="${c.pin}" stroke="${c.ink}" stroke-width=".7" stroke-linejoin="round"/>
    <circle cx="${f(px)}" cy="${f(py - 17)}" r="2.8" fill="${c.ink}"/>`;
  const lay = layout('MINIMAP', { s: 22, d: 25, wf: 1.12 }, 10);
  const L = placeWord(drawExtrude(lay, { color: c.fg, side: c.side, steps: 10, dx: 0.8, dy: 0.8 }), { lo: 0, hi: lay.width + 8, w: 182, top: 28 });
  return sheet(c.bg, `${full(`${bgRect(c.bg)}${shadow}${panels}${pin}${L.g}`, defs)}
    ${brand(c.fg)}
    ${kindLine(v, c.fg, L.bottom + 13)}
    ${exam(c.sub)}`);
}

export const MMAPS = { M1: ['네온 지구', m1], M2: ['게임 미니맵', m2], M3: ['돋보기', m3], M4: ['등고선', m4], M5: ['접힌 지도', m5] };
export const mmapFace = (k, v) => MMAPS[k][1](v);
