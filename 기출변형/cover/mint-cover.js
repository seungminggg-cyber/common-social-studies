// MINT 문제집 뒷표지·책등·펼침 표지 (2026-12-15 강사: "펼침표지 만들어줘")
// 앞표지 = mint-fantasy2.js의 I1 '어둠 속 크리스털 잎'(강사 확정). 뒷표지·책등은 같은 짙은 바탕·보석 잎·프리즘 빛으로 잇는다.
//   뒷표지: 문구 없이 작은 크리스털 잎 + MINT 글자 + 반 이름표(MINIMAP 뒷표지와 같은 짜임)
//   책등: 위 작은 잎 → 빛 선 → 반 이름표 · MINT · 통합사회1·2 → 빛 선 → 승민T 통합사회
// 실행: node cover/build-cover.mjs mintpaffy → out/cover/MINT-<반>-펼침표지-<책등>mm.pdf, MINT-<반>-뒷표지.pdf
//       → python3 cover/paffy.py mint → out/paffy/MINT <반> 표지·내지
import { BLEED } from './tokens.js';
import { FILTERS, sparkle, setSeed, rnd, f, glowGrad } from './mmap-fantasy.js';
import { MPAL as PAL, motes, MGRAIN as grain } from './mint-fantasy.js';
import { I1_DARK, i1Inner, crystalLeaf, PRISM } from './mint-fantasy2.js';

const W = 210, H = 297, B = BLEED;
const mm = (v) => `${f(v)}mm`;
const svgFull = (inner, defs) => `<svg class="abs" style="left:-${B}mm;top:-${B}mm;width:${W + 2 * B}mm;height:${H + 2 * B}mm" viewBox="${-B} ${-B} ${W + 2 * B} ${H + 2 * B}" xmlns="http://www.w3.org/2000/svg"><defs>${defs}</defs>${inner}</svg>`;
const radial = (id, cx, cy, r, stops) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}" gradientUnits="userSpaceOnUse">${stops.map(([o, col]) => `<stop offset="${o}" stop-color="${col}"/>`).join('')}</radialGradient>`;
const chipBox = (t, bg, fg, size, pad = '1.3mm 2.1mm 1.1mm') => `<span style="display:inline-block;background:${bg};color:${fg};font-family:'MPaper';font-weight:800;font-size:${size}pt;line-height:1;padding:${pad};letter-spacing:-.01em;white-space:nowrap">${t}</span>`;

// 뒷표지: 앞표지와 같은 바탕, 가운데 작은 보석 잎과 프리즘 빛, 아래 MINT + 반 이름표
export function mintBackInner(cls) {
  const c = PAL[cls], dk = I1_DARK[cls]; setSeed(509);
  const C = crystalLeaf('bk', 105, 150, 88, 34, 14, c, { n: 9, dark: true });
  const beams = PRISM.map((col, i) => `<path d="M${f(C.tip[0] - 8)} ${f(C.tip[1] + 22)} L230 ${f(96 + i * 6)} L230 ${f(101 + i * 6)} Z" fill="${col}" opacity=".2"/>`).join('');
  const beamsL = PRISM.map((col, i) => `<path d="M${f(C.tip[0] - 20)} ${f(C.tip[1] + 50)} L-20 ${f(70 + i * 6)} L-20 ${f(75 + i * 6)} Z" fill="${col}" opacity=".12"/>`).join('');
  const defs = `${FILTERS}${radial('bkbg', 105, 112, 230, [[0, dk[2]], [0.45, dk[1]], [1, dk[0]]])}${glowGrad('bkgl', '#C8FFEA', 0.85)}`;
  const svg = svgFull(`<rect x="${-B}" y="${-B}" width="${W + 2 * B}" height="${H + 2 * B}" fill="url(#bkbg)"/><circle cx="105" cy="112" r="70" fill="url(#bkgl)" opacity=".6"/>
    <g filter="url(#soft)">${beams}${beamsL}</g>${C.svg}
    ${sparkle(f(C.tip[0]), f(C.tip[1]), 4.5)}${sparkle(150, 96, 2)}${sparkle(62, 132, 1.6)}${sparkle(168, 214, 1.4)}${sparkle(38, 230, 1.2)}
    ${motes(18, { x: 20, y: 30, w: 170, h: 200 }, '#9FFFD8', 0.7)}${grain}`, defs);
  const word = `<div style="font-family:'MPaper';font-weight:900;font-size:40pt;line-height:.9;letter-spacing:-.02em;color:#FFFFFF;text-shadow:0 .5mm 2mm rgba(0,20,15,.45)">MINT</div>`;
  return `${svg}<div class="abs" style="left:0;width:${W}mm;top:170mm;display:flex;flex-direction:column;align-items:center;gap:2.6mm">
    ${word}<div style="display:flex;gap:1.2mm">${chipBox(c.tag, c.tagBg, '#fff', 8.6)}${chipBox('통합사회1·2', '#FFFFFF', c.ink, 8.6)}</div></div>`;
}

// 책등(S mm): 글자는 위에서 아래로 읽게 90° 돌림(글자 머리가 앞표지 쪽). 접히는 선에서 안쪽만 쓰도록 글자 높이를 책등 폭에 맞춘다.
export function mintSpine(cls, S) {
  const c = PAL[cls], dk = I1_DARK[cls]; setSeed(523);
  let st = '';
  for (let i = 0; i < Math.round(S * 6); i++) st += `<circle cx="${f(rnd() * S)}" cy="${f(-B + rnd() * (H + 2 * B))}" r="${f(0.08 + rnd() ** 3 * 0.35)}" fill="#CFFFEA" opacity="${f(0.2 + rnd() * 0.5)}"/>`;
  const bg = `<svg class="abs" style="left:0;top:-${B}mm;width:${mm(S)};height:${H + 2 * B}mm" viewBox="0 ${-B} ${S} ${H + 2 * B}" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="spM" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${dk[0]}"/><stop offset=".42" stop-color="${dk[1]}"/><stop offset=".72" stop-color="${dk[1]}"/><stop offset="1" stop-color="${dk[0]}"/></linearGradient></defs>
    <rect x="0" y="${-B}" width="${S}" height="${H + 2 * B}" fill="url(#spM)"/>${st}</svg>`;
  const logoPt = f(Math.min(S * 1.3, 15)), titlePt = f(Math.min(S * 0.95, 10.5)), brandPt = f(Math.min(S * 0.8, 8));
  // 작은 보석 잎(마름모 두 면): 책등 폭에 맞게 아주 작게
  const h = Math.min(S * 0.72, 8), w = h * 0.42;
  const leafIcon = `<svg style="width:${f(h)}mm;height:${f(h)}mm;flex:none;overflow:visible;transform:rotate(90deg)" viewBox="0 0 ${f(h)} ${f(h)}" xmlns="http://www.w3.org/2000/svg">
    <path d="M${f(h / 2)} 0 L${f(h / 2 + w / 2)} ${f(h * 0.55)} L${f(h / 2)} ${f(h)} Z" fill="#86F2CB"/><path d="M${f(h / 2)} 0 L${f(h / 2 - w / 2)} ${f(h * 0.55)} L${f(h / 2)} ${f(h)} Z" fill="#E6FFF6"/>
    <path d="M${f(h / 2)} 0 L${f(h / 2 + w / 2)} ${f(h * 0.55)} L${f(h / 2)} ${f(h)} L${f(h / 2 - w / 2)} ${f(h * 0.55)} Z" fill="none" stroke="#fff" stroke-width=".18"/></svg>`;
  const line = `<span style="flex:1;height:.22mm;background:linear-gradient(90deg,rgba(200,255,234,0),#9FF0D0 18%,#9FF0D0 82%,rgba(200,255,234,0))"></span>`;
  const chip = chipBox(c.tag, c.tagBg, '#fff', f(titlePt * 0.9), `.7mm 1.2mm .55mm`);
  const word = (s, pt, wt, col, ls = '-.01em') => `<span style="flex:none;font-family:'MPaper';font-weight:${wt};font-size:${pt}pt;color:${col};letter-spacing:${ls};line-height:1;white-space:nowrap">${s}</span>`;
  const box = `<div class="abs" style="left:${mm(S)};top:0;width:${H}mm;height:${mm(S)};transform-origin:0 0;transform:rotate(90deg);display:flex;align-items:center;gap:4.5mm;padding:0 16mm">
    ${leafIcon}${line}${chip}${word('MINT', logoPt, 900, '#FFFFFF', '-.02em')}${word('통합사회1·2', titlePt, 700, '#E7FFF5')}${line}${word('승민T 통합사회', brandPt, 600, '#BFF5DE', '.04em')}</div>`;
  return bg + box;
}

// 펼침 표지 한 장(뒷표지 + 책등 + 앞표지). 재단선 기준 폭 = 210 + S + 210, 도련 3mm는 doc()이 둘레에 붙인다.
export function mintSpread(cls, S) {
  const dk = I1_DARK[cls];
  return `<section class="sheet" style="background:${dk[0]}"><div class="t" style="overflow:visible">
    <div class="abs" style="left:0;top:0;width:${W}mm;height:${H}mm">${mintBackInner(cls)}</div>
    <div class="abs" style="left:${mm(W + S)};top:0;width:${W}mm;height:${H}mm">${i1Inner(cls)}</div>
    <div class="abs" style="left:${mm(W)};top:-${B}mm;width:${mm(S)};height:${H + 2 * B}mm;overflow:hidden"><div class="abs" style="left:0;top:${B}mm;width:${mm(S)};height:${H}mm">${mintSpine(cls, S)}</div></div>
  </div></section>`;
}
// 뒷표지 한 장(완성본 PDF용)
export const mintBack = (cls) => `<section class="sheet" style="background:${I1_DARK[cls][0]}"><div class="t" style="overflow:visible">${mintBackInner(cls)}</div></section>`;
