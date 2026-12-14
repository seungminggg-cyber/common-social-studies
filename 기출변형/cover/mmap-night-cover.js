// MINIMAP 새 표지(G3 '유성우', 2026-12-14 강사 고름)의 뒷표지·책등·펼침 표지
// 옛 네온 지구(m1Back·m1Spine·m1Spread, mmap.js)와 같은 짜임: 뒷표지는 문구 없이 작은 별 지구 + MINIMAP 글자,
// 책등은 위 작은 별 지구 → 금빛 선 → (수능판 '수능') MINIMAP·책 이름 → 금빛 선 → 승민T 통합사회.
// 실행: node cover/build-cover.mjs mmapnightpaffy [sn] → out/cover/(수능)MINIMAP-<과목>-펼침표지-<책등>mm.pdf → python3 cover/paffy.py [sn]
import { BLEED } from './tokens.js';
import { MMAP } from './mm-data.js';
import { FPAL as PAL, FILTERS, rnd, setSeed, sparkle, f } from './mmap-fantasy.js';
import { nightSky, grainRect, GOLD, GOLD2 } from './mmap-night.js';
import { starGlobe, sea, meteors, METEOR_DEF, g3Inner } from './mmap-night2.js';

const W = 210, H = 297, B = BLEED;
const mm = (v) => `${f(v)}mm`;
const CREAM = '#FFF6E2';
const svgFull = (inner, defs) => `<svg class="abs" style="left:-${B}mm;top:-${B}mm;width:${W + 2 * B}mm;height:${H + 2 * B}mm" viewBox="${-B} ${-B} ${W + 2 * B} ${H + 2 * B}" xmlns="http://www.w3.org/2000/svg"><defs>${defs}</defs>${inner}</svg>`;
const goldWord = (s, size, extra = '') => `<span style="font-family:'MMaru';font-weight:700;font-size:${size}pt;line-height:1;letter-spacing:.02em;background:linear-gradient(180deg,#FFFFFF 0%,#FFE9B8 100%);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 .5mm 1.2mm rgba(5,8,25,.6));white-space:nowrap;${extra}">${s}</span>`;

// 뒷표지: 앞표지와 같은 밤하늘·밤바다(바다 높이 같음), 별똥별 몇 개, 가운데 작은 별 지구 + 금빛 MINIMAP
export function nightBackInner(v) {
  const c = PAL[v.n]; setSeed(211);
  const cx = 105, cy = 124, R = 46, Y = 248;
  const sky = nightSky(c, { horizon: c.night2, n: 360 });
  const G = starGlobe('bk', cx, cy, R);
  const met = meteors(6, { x0: 30, w: 160, y0: 50, h: 120, lmin: 12, lmax: 34 });
  const S = sea(c, Y, '');
  const svg = svgFull(`${sky.svg}${met}${G.halo}${G.body}${S.svg}${sparkle(170, 70, 1.6, '#fff', 0.85)}${sparkle(40, 196, 1.2, '#fff', 0.75)}${grainRect}`,
    `${FILTERS}${sky.defs}${G.defs}${S.defs}${METEOR_DEF}`);
  return `${svg}<div class="abs" style="left:0;width:${W}mm;top:${f(cy + R + 14)}mm;text-align:center">${goldWord('MINIMAP', 30)}</div>`;
}

// 책등(S mm): 글자는 위에서 아래로 읽게 90° 돌림(글자 머리가 앞표지 쪽). 접히는 선에서 2mm 안쪽만 쓰도록 글자 높이를 책등 폭에 맞춘다.
export function nightSpine(v, S, o = {}) {
  const c = PAL[v.n]; setSeed(307);
  // 바탕: 앞·뒷표지와 이어지는 밤하늘 띠(성긴 별) + 바다
  let st = '';
  for (let i = 0; i < Math.round(S * 7); i++) st += `<circle cx="${f(rnd() * S)}" cy="${f(-B + rnd() * 250)}" r="${f(0.1 + rnd() ** 3 * 0.45)}" fill="#fff" opacity="${f(0.25 + rnd() * 0.6)}"/>`;
  const bg = `<svg class="abs" style="left:0;top:-${B}mm;width:${mm(S)};height:${H + 2 * B}mm" viewBox="0 ${-B} ${S} ${H + 2 * B}" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="spN" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.night1}"/><stop offset=".68" stop-color="${c.night2}"/><stop offset="1" stop-color="${c.night2}"/></linearGradient>
    <linearGradient id="spS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.night2}"/><stop offset="1" stop-color="${c.night1}"/></linearGradient></defs>
    <rect x="0" y="${-B}" width="${S}" height="${H + 2 * B}" fill="url(#spN)"/>${st}<rect x="0" y="248" width="${S}" height="${H + B - 248}" fill="url(#spS)"/>
    <rect x="0" y="247.85" width="${S}" height=".3" fill="#CFE0FF" opacity=".45"/></svg>`;
  const logoPt = f(Math.min(S * 0.95, 14.5)), titlePt = f(Math.min(S * 0.66, 10.5)), brandPt = f(Math.min(S * 0.5, 8));
  // 작은 지구본: 책등 폭에서는 별 해안선이 뭉쳐 보여서 가는 선 지구본(경선·위선) + 금빛 별 하나로 그린다
  const R = Math.min(S * 0.28, 4), A = R + 1.2;
  const merid = [0.35, 0.75].map((k) => `<ellipse cx="${f(A)}" cy="${f(A)}" rx="${f(R * k)}" ry="${f(R)}" fill="none" stroke="${CREAM}" stroke-width=".14" opacity=".75"/>`).join('');
  const par = [-0.5, 0, 0.5].map((k) => { const y = A + R * k, hw = R * Math.sqrt(1 - k * k); return `<line x1="${f(A - hw)}" y1="${f(y)}" x2="${f(A + hw)}" y2="${f(y)}" stroke="${CREAM}" stroke-width=".14" opacity=".75"/>`; }).join('');
  const globe = `<svg style="width:${f(2 * A)}mm;height:${f(2 * A)}mm;flex:none;overflow:visible;transform:rotate(-90deg)" viewBox="0 0 ${f(2 * A)} ${f(2 * A)}" xmlns="http://www.w3.org/2000/svg"><defs>${FILTERS}</defs>
    <circle cx="${f(A)}" cy="${f(A)}" r="${f(R + 0.6)}" fill="#9FB8FF" opacity=".25" filter="url(#soft)"/><circle cx="${f(A)}" cy="${f(A)}" r="${f(R)}" fill="${c.night1}" stroke="${GOLD2}" stroke-width=".3"/>${merid}${par}
    ${sparkle(A + R * 0.28, A - R * 0.3, R * 0.42, GOLD2)}</svg>`;
  const line = `<span style="flex:1;height:.25mm;background:linear-gradient(90deg,rgba(255,217,138,0),${GOLD} 18%,${GOLD} 82%,rgba(255,217,138,0))"></span>`;
  const chip = o.sn ? `<span style="flex:none;background:#C8102E;color:#fff;font-family:'MPaper';font-weight:800;font-size:${f(titlePt * 0.92)}pt;line-height:1;padding:.9mm 1.4mm .75mm">수능</span>` : '';
  const title = `<span style="flex:none;font-family:'MPaper';font-weight:700;font-size:${titlePt}pt;color:${CREAM};letter-spacing:.01em;line-height:1;white-space:nowrap">${v.subject}</span>`;
  const brand = `<span style="flex:none;font-family:'MPaper';font-weight:600;font-size:${brandPt}pt;color:#F3D9A0;letter-spacing:.04em;line-height:1;white-space:nowrap">${MMAP.brand}</span>`;
  const box = `<div class="abs" style="left:${mm(S)};top:0;width:${H}mm;height:${mm(S)};transform-origin:0 0;transform:rotate(90deg);display:flex;align-items:center;gap:5.5mm;padding:0 16mm">
    ${globe}${line}${chip}${goldWord('MINIMAP', logoPt, 'flex:none;margin-top:.4mm')}${title}${line}${brand}</div>`;
  return bg + box;
}

// 펼침 표지 한 장(뒷표지 + 책등 + 앞표지). 재단선 기준 폭 = 210 + S + 210, 도련 3mm는 doc()이 둘레에 붙인다.
export function nightSpread(v, S, o = {}) {
  const c = PAL[v.n];
  return `<section class="sheet" style="background:${c.night1}"><div class="t" style="overflow:visible">
    <div class="abs" style="left:0;top:0;width:${W}mm;height:${H}mm">${nightBackInner(v)}</div>
    <div class="abs" style="left:${mm(W + S)};top:0;width:${W}mm;height:${H}mm">${g3Inner(v, o)}</div>
    <div class="abs" style="left:${mm(W)};top:-${B}mm;width:${mm(S)};height:${H + 2 * B}mm;overflow:hidden"><div class="abs" style="left:0;top:${B}mm;width:${mm(S)};height:${H}mm">${nightSpine(v, S, o)}</div></div>
  </div></section>`;
}
// 뒷표지 한 장(완성본 PDF용)
export const nightBack = (v) => `<section class="sheet" style="background:${PAL[v.n].night1}"><div class="t" style="overflow:visible">${nightBackInner(v)}</div></section>`;
