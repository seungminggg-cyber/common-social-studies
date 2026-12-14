// MINT 문제집 앞표지 3차 견본 (2026-12-13) — 강사: "2차 시안은 너무 유치하다. 고등부답게, 글자는 잡다하게 넣지 말고,
// 따뜻한 느낌이면서 임팩트 있게." → 깊은 단색 + 크림·호박색, 큰 글자 하나, 글자는 MINT·책 이름·반 이름·승민T 통합사회만.
//   B1 해 뜨는 MINT — 짙은 바탕에 큰 호박색 해, 그 앞을 가로지르는 큰 MINT(페이퍼로지 Black)
//   B2 아치         — 크림 종이 위 큰 아치 창, 그 안에 명조 MINT(마루 부리 Bold)와 작은 해
//   B3 차곡차곡     — 중단원 30개를 뜻하는 30장의 띠가 계단처럼 쌓이고, 아래에 큰 MINT(G마켓 산스 Bold)
// 반마다 색: 수능반 = 짙은 초록, 내신반 = 벽돌색. 종이 질감(옅은 낟알)으로 따뜻함을 더한다.
// 글꼴: 페이퍼로지(OFL)·G마켓 산스(무료, 인쇄 가능)는 textbook/fonts-ext(tools/get-fonts.sh), 마루 부리(OFL)는 npm @kfonts/maruburi
// 실행: node cover/build-cover.mjs mintbold → out/cover/MINT-표지견본3.pdf, png/
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { esc } from './sheet.js';
import { BLEED } from './tokens.js';

const ROOT = dirname(fileURLToPath(import.meta.url));
const TB = join(ROOT, '../../textbook');
const W = 210, H = 297, B = BLEED;
const f = (v) => +(+v).toFixed(2);
const mm = (v) => `${f(v)}mm`;
const url = (p) => pathToFileURL(join(TB, p)).href;

export const BOLD_CSS = [
  ...[[300, '3Light'], [500, '5Medium'], [600, '6SemiBold'], [700, '7Bold'], [900, '9Black']].map(([w, n]) => `@font-face{font-family:'MPaper';font-weight:${w};src:url('${url(`fonts-ext/Paperlogy-${n}.woff2`)}') format('woff2');}`),
  ...[[300, 'Light'], [500, 'Medium'], [700, 'Bold']].map(([w, n]) => `@font-face{font-family:'MGmarket';font-weight:${w};src:url('${url(`fonts-ext/GmarketSans${n}.woff`)}') format('woff');}`),
  ...[[400, 'Regular'], [600, 'SemiBold'], [700, 'Bold']].map(([w, n]) => `@font-face{font-family:'MMaru';font-weight:${w};src:url('${url(`node_modules/@kfonts/maruburi/MaruBuri-${n}.woff2`)}') format('woff2');}`),
].join('\n');

const PAL = {
  수능반: { deep: '#1F4A40', deep2: '#2E6656', cream: '#F4ECDD', sun: '#E3A24C', mint: '#8FD3B6', vein: '#5FAE8E', stem: '#6FBF9F', tag: '수능반' },
  내신반: { deep: '#8A3A28', deep2: '#A9543B', cream: '#F6ECE0', sun: '#E9B65A', mint: '#7CC9A6', vein: '#4F9E7E', stem: '#5DAF8D', tag: '내신반' },
};
const TITLE = '통합사회 실전 문제집';
const BRAND = '승민T 통합사회';

const T = (s, o) => `<div class="abs" style="${o.right != null ? `right:${mm(o.right)};` : `left:${mm(o.x ?? 0)};`}top:${mm(o.y)};${o.w ? `width:${mm(o.w)};` : ''}text-align:${o.align || 'left'};font-family:'${o.font || 'MPaper'}';font-weight:${o.weight || 500};font-size:${o.size}pt;color:${o.color};letter-spacing:${o.ls || 0}em;line-height:${o.lh || 1.15};white-space:nowrap;${o.extra || ''}">${s}</div>`;
const svgFull = (inner, defs = '') => `<svg class="abs" style="left:-${B}mm;top:-${B}mm;width:${W + 2 * B}mm;height:${H + 2 * B}mm" viewBox="${-B} ${-B} ${W + 2 * B} ${H + 2 * B}" xmlns="http://www.w3.org/2000/svg"><defs>${defs}</defs>${inner}</svg>`;
const sheet = (bg, inner) => `<section class="sheet" style="background:${bg}"><div class="t" style="overflow:visible">${inner}</div></section>`;
const bgRect = (fill) => `<rect x="${-B}" y="${-B}" width="${W + 2 * B}" height="${H + 2 * B}" fill="${fill}"/>`;
// 종이 질감: 아주 옅은 낟알(밝은 바탕은 갈색, 어두운 바탕은 흰색)
const grainDef = (id, dark) => `<filter id="${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="2" seed="7"/><feColorMatrix type="matrix" values="0 0 0 0 ${dark ? 1 : 0.35}  0 0 0 0 ${dark ? 1 : 0.25}  0 0 0 0 ${dark ? 1 : 0.15}  0 0 0 ${dark ? 0.09 : 0.11} 0"/></filter>`;
const grain = (id) => `<rect x="${-B}" y="${-B}" width="${W + 2 * B}" height="${H + 2 * B}" filter="url(#${id})"/>`;
// 반 이름: 가는 테두리 이름표(장식 없이)
const tag = (p, x, y, color) => `<div class="abs" style="left:${mm(x)};top:${mm(y)};font-family:'MPaper';font-weight:700;font-size:11pt;letter-spacing:.28em;color:${color};border:.35mm solid ${color};border-radius:99px;padding:1.5mm 2.6mm 1.3mm 3.8mm;line-height:1">${esc(p.tag)}</div>`;

// 민트 가지(평면, 한 가지 색 + 옅은 잎맥): 곧은 줄기에 마주나기 잎 3쌍 + 끝 잎 한 쌍. 잎 가장자리는 잔 톱니.
//   x, y = 줄기 아래 끝, len = 줄기 길이(mm), rot = 기울기(도), c = 잎 색, v = 잎맥 색, st = 줄기 색
function mintLeaf(L, Wd, c, v) {
  const n = 40, R = [], Lf = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, y = -t * L;
    let w = Wd * Math.sin(Math.PI * Math.pow(t, 0.72)) * (1 - 0.18 * t);
    if (i % 3 === 1 && t > 0.12 && t < 0.9) w += Wd * 0.028; // 잔 톱니
    R.push([w, y]); Lf.push([-w, y]);
  }
  const d = `M ${[...R, ...Lf.reverse()].map(([a, b]) => `${f(a)} ${f(b)}`).join(' L ')} Z`;
  let veins = `M0 0 L0 ${f(-L * 0.92)}`;
  for (let k = 1; k <= 4; k++) { const t = k / 5.2, y = -t * L, w = Wd * Math.sin(Math.PI * Math.pow(t, 0.72)) * 0.72; veins += ` M0 ${f(y)} Q${f(w * 0.5)} ${f(y - L * 0.05)} ${f(w)} ${f(y - L * 0.13)} M0 ${f(y)} Q${f(-w * 0.5)} ${f(y - L * 0.05)} ${f(-w)} ${f(y - L * 0.13)}`; }
  return `<path d="${d}" fill="${c}"/><path d="${veins}" fill="none" stroke="${v}" stroke-width="${f(Math.max(0.25, Wd * 0.045))}" stroke-linecap="round" opacity=".75"/>`;
}
function mintSprig(x, y, len, rot, c, v, st) {
  const nodes = [[0.3, 1, 58], [0.58, 0.82, 52], [0.82, 0.62, 44]]; // [줄기 위치, 잎 크기, 벌어진 각]
  const L0 = len * 0.42, W0 = L0 * 0.36;
  let g = `<path d="M0 0 L0 ${f(-len)}" stroke="${st}" stroke-width="${f(len * 0.022)}" stroke-linecap="round"/>`;
  for (const [t, k, a] of nodes) for (const sgn of [1, -1]) g += `<g transform="translate(0 ${f(-len * t)}) rotate(${sgn * a})">${mintLeaf(L0 * k, W0 * k, c, v)}</g>`;
  for (const sgn of [1, -1]) g += `<g transform="translate(0 ${f(-len)}) rotate(${sgn * 18})">${mintLeaf(L0 * 0.42, W0 * 0.42, c, v)}</g>`;
  return `<g transform="translate(${x} ${y}) rotate(${rot})">${g}</g>`;
}

// ───────── B1 해 뜨는 MINT ─────────
function b1(cls, o = {}) {
  const p = PAL[cls];
  const svg = svgFull(`${bgRect(p.deep)}<circle cx="150" cy="134" r="64" fill="${p.sun}"/><circle cx="150" cy="134" r="64" fill="none" stroke="${p.cream}" stroke-width=".35" opacity=".35"/>${o.mint ? mintSprig(160, 150, 112, -14, p.mint, p.vein, p.stem) : ''}${grain('g1')}`, grainDef('g1', true));
  return sheet(p.deep, `${svg}
    ${tag(p, 16, 16, p.cream)}
    ${T(esc(BRAND), { right: 16, y: 17.6, size: 9.5, color: p.cream, weight: 500, ls: 0.06 })}
    ${T('MINT', { x: 9, y: 144, size: 190, color: p.cream, weight: 900, ls: -0.035, lh: 1 })}
    <div class="abs" style="left:16mm;top:228mm;width:40mm;height:.5mm;background:${p.sun}"></div>
    ${T(esc(TITLE), { x: 16, y: 234, size: 23, color: p.cream, weight: 700, ls: -0.01 })}
    ${T('통합사회1 · 통합사회2', { x: 16, y: 247, size: 11, color: p.cream, weight: 300, ls: 0.04, extra: 'opacity:.78' })}`);
}

// ───────── B2 아치 ─────────
function b2(cls, o = {}) {
  const p = PAL[cls];
  const ax = 30, aw = 150, ay = 34, ah = 200, r = aw / 2;
  const arch = `M${ax} ${ay + ah} V${ay + r} A${r} ${r} 0 0 1 ${ax + aw} ${ay + r} V${ay + ah} Z`;
  const svg = svgFull(`${bgRect(p.cream)}<path d="${arch}" fill="${p.deep}"/><circle cx="105" cy="${ay + r + (o.mint ? -4 : 4)}" r="${o.mint ? 21 : 17}" fill="${p.sun}"/>${o.mint ? mintSprig(105, ay + r + 15, 56, 0, p.mint, p.vein, p.stem) : ''}
    <line x1="${ax + 20}" y1="${ay + ah - 30}" x2="${ax + aw - 20}" y2="${ay + ah - 30}" stroke="${p.cream}" stroke-width=".3" opacity=".5"/>${grain('g2')}`, grainDef('g2', false));
  return sheet(p.cream, `${svg}
    ${T('MINT', { x: 0, w: W, align: 'center', y: 128, size: 104, color: p.cream, font: 'MMaru', weight: 700, ls: 0.02, lh: 1 })}
    ${T(esc(TITLE), { x: 0, w: W, align: 'center', y: 176, size: 18, color: p.cream, font: 'MMaru', weight: 600, ls: 0.02 })}
    ${T('통합사회1 · 통합사회2', { x: 0, w: W, align: 'center', y: 211, size: 10.5, color: p.cream, font: 'MMaru', weight: 400, ls: 0.06, extra: 'opacity:.8' })}
    <div class="abs" style="left:0;width:${W}mm;top:248mm;display:flex;justify-content:center">${`<div style="font-family:'MPaper';font-weight:700;font-size:11pt;letter-spacing:.28em;color:${p.deep};border:.35mm solid ${p.deep};border-radius:99px;padding:1.5mm 2.6mm 1.3mm 3.8mm;line-height:1">${esc(p.tag)}</div>`}</div>
    ${T(esc(BRAND), { x: 0, w: W, align: 'center', y: 270, size: 9.5, color: p.deep, weight: 500, ls: 0.08 })}`);
}

// ───────── B3 차곡차곡: 30장의 띠(통합사회1 14 + 통합사회2 16)가 계단처럼 쌓임 ─────────
function b3(cls, o = {}) {
  const p = PAL[cls];
  const mix = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
  let bars = '';
  const top = 26, h = 3.4, gap = 1.25;
  for (let i = 0; i < 30; i++) {
    const y = top + i * (h + gap);
    const x0 = 196 - (i + 1) * 5.2; // 아래로 갈수록 왼쪽으로 길어짐(쌓여 가는 계단)
    const col = i < 14 ? mix(p.sun, p.deep2, i / 26) : mix(p.deep2, p.deep, (i - 14) / 15);
    bars += `<rect x="${f(x0)}" y="${f(y)}" width="${f(W + B - x0)}" height="${h}" rx="${h / 2}" fill="${col}"/>`;
  }
  const svg = svgFull(`${bgRect(p.cream)}${bars}${o.mint ? mintSprig(121, 92, 74, -38, p.mint, p.vein, p.stem) : ''}${grain('g3')}`, grainDef('g3', false));
  return sheet(p.cream, `${svg}
    ${tag(p, 16, 16, p.deep)}
    ${T('MINT', { x: 12, y: 176, size: 150, color: p.deep, font: 'MGmarket', weight: 700, ls: -0.02, lh: 1 })}
    ${T(esc(TITLE), { x: 16, y: 236, size: 22, color: p.deep, font: 'MGmarket', weight: 500, ls: -0.01 })}
    ${T('통합사회1 · 통합사회2', { x: 16, y: 248.5, size: 11, color: p.deep, font: 'MGmarket', weight: 300, ls: 0.03 })}
    ${T(esc(BRAND), { right: 16, y: 279, size: 9.5, color: p.deep, weight: 500, ls: 0.08 })}`);
}

export const MINT_BOLD = { B1: { name: '해 뜨는 MINT', face: b1 }, B2: { name: '아치', face: b2 }, B3: { name: '차곡차곡', face: b3 } };
// 4차(2026-12-13 강사: "MINT가 민트(식물)이니 어느 정도 포인트로") — 3차 세 안에 민트 가지를 더함
export const MINT_LEAF = { L1: { name: '해와 민트', face: (c) => b1(c, { mint: true }) }, L2: { name: '아치와 민트', face: (c) => b2(c, { mint: true }) }, L3: { name: '차곡차곡 자라는 민트', face: (c) => b3(c, { mint: true }) } };
