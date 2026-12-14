// MINIMAP 개념서 대단원 간지 — 밤하늘판 (시안 R, 2026-12-14)
// 강사: 네온이 싫다, 새 표지(G3 '유성우')에 맞춰 내지도 → 간지도 표지와 같은 밤하늘·별 지구·별똥별·금빛으로.
//   왼쪽 쪽(짝수) = 밤하늘 + 별똥별 + '대단원' + 큰 로마 숫자(표지 로고와 같은 금빛 명조) + 별 지구 + 밤바다
//   오른쪽 쪽(홀수) = 같은 밤하늘(별만 성기게) + '대단원 Ⅰ' + 대단원 이름 + 중단원 표(쪽) + 대단원 핵심 개념
// mmap-div.js(네온판)와 같은 자리·같은 인자를 받는다(textbook/build-book.mjs mm … r 에서 고름).
import { CH, BLEED } from './tokens.js';
import { esc } from './sheet.js';
import { FPAL as PAL, FILTERS, rnd, setSeed, sparkle } from './mmap-fantasy.js';
import { nightSky, grainRect, GOLD, GOLD2 } from './mmap-night.js';
import { starGlobe, sea, meteors, METEOR_DEF } from './mmap-night2.js';

const W = 210, H = 297, B = BLEED;
const f = (v) => +(+v).toFixed(2);
const mm = (v) => `${f(v)}mm`;
const CREAM = '#FFF6E2';
const svgFull = (inner, defs) => `<svg class="abs" style="left:-${B}mm;top:-${B}mm;width:${W + 2 * B}mm;height:${H + 2 * B}mm" viewBox="${-B} ${-B} ${W + 2 * B} ${H + 2 * B}" xmlns="http://www.w3.org/2000/svg"><defs>${defs}</defs>${inner}</svg>`;
const wrap = (inner) => `<div class="mm-page" style="position:absolute;left:0;top:0;width:${W}mm;height:${H}mm;z-index:1">${inner}</div>`;
// 표지 로고와 같은 금빛 글자(흰색 → 연한 금색)
const goldText = (s, size, extra = '') => `<span style="font-family:'MMaru';font-weight:700;font-size:${size}pt;line-height:1;background:linear-gradient(180deg,#FFFFFF 0%,#FFE9B8 100%);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 .6mm 1.6mm rgba(5,8,25,.6));${extra}">${s}</span>`;
const inl = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, `<b style="color:${GOLD2};font-weight:700">$1</b>`);

// 엄지 색인(도련 낱장용; 본문에서는 쪽 나누기가 같은 자리에 그린다)
const edgeTab = (info, side) => {
  const ty = 38 + 30 * (info.k % 5);
  const x = side === 'right' ? W - 6.5 : -B, tx = side === 'right' ? W - 6.5 : 0;
  return `<div class="abs" style="left:${mm(x)};top:${mm(ty)};width:${mm(6.5 + B)};height:26mm;background:${CH[info.no]}"></div><div class="abs edge" style="left:${mm(tx)};top:${mm(ty)};width:6.5mm;height:26mm;display:flex;align-items:center;justify-content:center;font-family:'KoPub Batang','KoPubWorld Batang';font-weight:700;font-size:10pt;color:#fff">${info.no}</div>`;
};

export function mmapChapterLeftNight(v, info, { uid = 'c', tab = false } = {}) {
  const c = PAL[v.n];
  setSeed(211 + info.k * 17);
  const sky = nightSky(c, { horizon: c.night2, n: 420 });
  const cx = 105, cy = 186, R = 56, Y = 252;
  const G = starGlobe(`g${uid}L`, cx, cy, R);
  const met = meteors(9, { x0: 30, w: 170, y0: 86, h: 110, lmin: 12, lmax: 38 });
  const art = `${G.halo}${G.body}`;
  const S = sea(c, Y, art);
  const svg = svgFull(`${sky.svg}${met}${art}${S.svg}${sparkle(178, 34, 1.8, '#fff', 0.9)}${sparkle(30, 128, 1.3, '#fff', 0.8)}${grainRect}`,
    `${FILTERS}${sky.defs}${G.defs}${S.defs}${METEOR_DEF}`);
  return wrap(`${svg}
    <div class="abs" style="left:22mm;top:20mm;font-family:'MPaper';font-weight:600;font-size:12pt;letter-spacing:.32em;color:${GOLD2}">대단원</div>
    <div class="abs" style="left:20mm;top:30mm">${goldText(esc(info.no), 118)}</div>
    <div class="abs" style="left:16mm;top:281mm;font-family:'MPaper';font-weight:500;font-size:8.6pt;letter-spacing:.04em;color:${CREAM};opacity:.75">MINIMAP 개념서 · ${esc(v.subject)}</div>
    ${tab ? edgeTab(info, 'left') : ''}`);
}

// align — 'center': 쪽 위아래 가운데 / 'top': 왼쪽 쪽의 '대단원'과 같은 높이에서 시작
export function mmapChapterRightNight(v, info, { keys = [], uid = 'c', pages = null, align = 'center', tab = false } = {}) {
  const c = PAL[v.n];
  setSeed(337 + info.k * 23);
  const sky = nightSky(c, { horizon: c.night2, n: 170, nebY: 150, nebH: 150 });
  const svg = svgFull(`${sky.svg}${sparkle(184, 26, 1.6, '#fff', 0.85)}${sparkle(24, 270, 1.2, '#fff', 0.7)}${grainRect}`, `${FILTERS}${sky.defs}`);
  const n = info.units.length, rowH = Math.min(15, 52 / n);
  const line = 'rgba(255,233,184,.28)';
  const td = `height:${mm(rowH)};padding:0;border-bottom:.25pt solid ${line};vertical-align:middle;`;
  const pg = (u) => (pages ? (pages[`u${u.no}`] ?? '') : `<i data-pg="u${esc(u.no)}" style="font-style:normal"></i>`);
  const rows = info.units.map((u) => `<tr><td style="${td}width:15mm;font-family:'MMaru';font-weight:700;font-size:15pt;color:${GOLD}">${esc(u.no)}</td><td style="${td}">${esc(u.title)}</td><td style="${td}text-align:right;width:20mm;font-family:'MMaru';font-weight:700;color:${GOLD2}">${pg(u)}</td></tr>`).join('');
  const keyHtml = keys.length
    ? `<div style="margin-top:${align === 'top' ? 16 : 18}mm"><div style="font-family:'MPaper';font-size:10.5pt;font-weight:600;color:${GOLD};letter-spacing:.12em;margin-bottom:3mm">대단원 핵심 개념</div>
      ${keys.map((k) => `<div style="display:flex;gap:3mm;font-size:11.8pt;line-height:1.55;color:${CREAM};opacity:.92;margin-top:1.4mm"><span style="color:${GOLD};font-size:7pt;line-height:2.6">◆</span><span>${inl(k)}</span></div>`).join('')}</div>`
    : '';
  return wrap(`${svg}
    <div class="abs" style="left:22mm;top:${align === 'top' ? '17mm' : '24mm'};width:166mm;height:${align === 'top' ? '256mm' : '249mm'};display:flex;flex-direction:column;justify-content:${align === 'top' ? 'flex-start' : 'center'};font-family:'MPaper';font-weight:500;color:${CREAM}">
      <div style="padding-bottom:7mm;border-bottom:.3mm solid ${GOLD}">
        <div style="font-size:15pt;font-weight:600;color:${GOLD2};letter-spacing:.3em;margin-bottom:5mm">대단원 ${esc(info.no)}</div>
        <div>${goldText(esc(info.title), 40, 'letter-spacing:-.01em;line-height:1.2')}</div>
      </div>
      <table style="width:100%;border-collapse:collapse;font-size:13.5pt;margin-top:${align === 'top' ? 16 : 10}mm">
        <tr style="font-size:9.6pt;color:${GOLD2};opacity:.85"><td colspan="2" style="padding-bottom:2.4mm;border-bottom:.6pt solid ${GOLD}">중단원</td><td style="text-align:right;padding-bottom:2.4mm;border-bottom:.6pt solid ${GOLD}">쪽</td></tr>
        ${rows}
      </table>
      ${keyHtml}
    </div>${tab ? edgeTab(info, 'right') : ''}`);
}
