// MINIMAP 개념서 앞표지 — 판타지·감성 일러스트 견본 (2026-12-13)
// 강사가 참고로 보낸 시중 1타 강의교재 표지(빛·구름·물감 번짐의 판타지 장면 + 세련된 제목 짜임)의 '느낌'을 따르되,
// 그 그림을 옮기지 않고 MINIMAP만의 장면을 새로 그린다: "작은 지도 한 장에서 온 세상으로".
//   D1 하늘섬 한반도 — 구름 바다 위에 떠 있는 한반도 섬(실제 고도로 그린 지형), 폭포, 아침 햇빛과 빛줄기, 울릉도·독도 작은 섬
//   D2 지도의 문    — 구름 위에 선 접힌 종이 지도가 문처럼 열리고, 그 너머 빛나는 지구를 향해 지도를 든 학생이 걸어감
//   D3 별자리 지도   — 밤하늘의 별들이 세계 해안선을 따라 이어져 지구가 되고, 언덕 위 학생이 빛나는 지도를 들어 올림
// 제목 짜임(시중 강의교재처럼): 왼쪽 위 '승민T 통합사회 강의교재' 띠, '통합사회1' 상자, 큰 MINIMAP, 부제, 저자.
// 그림은 모두 SVG(구름·물감 번짐은 노이즈 필터, 지형은 cover/relief.mjs). 실행: node cover/build-cover.mjs mmapfantasy
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { BLEED } from './tokens.js';
import { MMAP } from './mm-data.js';
import { d3, world, pathOf } from './mmap-geo.js';
import { makeRelief } from './relief.mjs';
export { BOLD_CSS as MMAP_FANTASY_CSS } from './mint-bold.js';

const TBP = join(dirname(fileURLToPath(import.meta.url)), '../../textbook');
const { merge } = createRequire(join(TBP, 'package.json'))('topojson-client');
const W = 210, H = 297, B = BLEED;
const R0 = -B, RW = W + 2 * B, RH = H + 2 * B;
const f = (v) => +(+v).toFixed(2);
const mm = (v) => `${f(v)}mm`;
const svgFull = (inner, defs = '') => `<svg class="abs" style="left:-${B}mm;top:-${B}mm;width:${W + 2 * B}mm;height:${H + 2 * B}mm" viewBox="${-B} ${-B} ${W + 2 * B} ${H + 2 * B}" xmlns="http://www.w3.org/2000/svg"><defs>${defs}</defs>${inner}</svg>`;
const sheet = (bg, inner) => `<section class="sheet" style="background:${bg}"><div class="t" style="overflow:visible">${inner}</div></section>`;
// 되풀이해도 같은 결과가 나오는 난수
let SEED = 7;
const rnd = () => { SEED = (SEED * 16807) % 2147483647; return (SEED - 1) / 2147483646; };

let PEN = null;
const peninsula = () => (PEN ||= (() => { const t = JSON.parse(readFileSync(join(TBP, 'data/geo/countries-kor-10m.json'), 'utf8')); return { type: 'Feature', properties: {}, geometry: merge(t, t.objects.countries.geometries.filter((g) => ['KOR', 'PRK'].includes(g.properties.iso))) }; })());

const PAL = {
  1: { top: '#AFD3EE', mid: '#E4F1FA', low: '#FFF4E4', glow: '#FFF1CF', ink: '#163A6A', ink2: '#2C6CB0', shade: '#9FC0DD', cloud: '#FFFFFF', night1: '#0B1B3A', night2: '#1D2F63', neb: ['#3B5BA8', '#2C8C9E', '#6A4FA0'], num: '1' },
  2: { top: '#C3B9EC', mid: '#EFE4F5', low: '#FFE8DA', glow: '#FFE6C6', ink: '#33246A', ink2: '#6D49B0', shade: '#BBA8DC', cloud: '#FFFFFF', night1: '#160F33', night2: '#33205E', neb: ['#6A3FA6', '#B0507F', '#3E5BB0'], num: '2' },
};

// ── 공통 필터 ──
const FILTERS = `
  <filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="2" seed="5"/><feColorMatrix type="matrix" values="0 0 0 0 .4  0 0 0 0 .35  0 0 0 0 .3  0 0 0 .07 0"/></filter>
  <filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.2"/></filter>
  <filter id="soft2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>
  <filter id="wash" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="3" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="9" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation="1.6"/></filter>`;
// 구름: 노이즈를 투명도로 바꿔 흰 구름(아래쪽은 그림자 색)을 만든다. y0~y1 띠 안에서 아래로 갈수록 짙게
function clouds(id, { y0, y1, seed = 9, freq = '0.011 0.028', k = 3.4, t = 0.47, shade, op = 1, band = false }) {
  const defs = `<filter id="${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="5" seed="${seed}"/>
      <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  ${k} 0 0 0 ${f(-k * t)}"/><feComposite operator="in" in2="SourceGraphic"/></filter>
    <filter id="${id}s" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="5" seed="${seed}"/>
      <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  ${k} 0 0 0 ${f(-k * t)}"/><feComposite operator="in" in2="SourceGraphic"/></filter>
    <linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".35" stop-color="#fff" stop-opacity=".85"/>${band ? '<stop offset=".65" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>' : '<stop offset="1" stop-color="#fff" stop-opacity="1"/>'}</linearGradient>
    <mask id="${id}m" maskUnits="userSpaceOnUse" x="${R0}" y="${y0}" width="${RW}" height="${y1 - y0}"><rect x="${R0}" y="${y0}" width="${RW}" height="${y1 - y0}" fill="url(#${id}g)"/></mask>`;
  const svg = `<g mask="url(#${id}m)" opacity="${op}"><rect x="${R0}" y="${y0 + 3.5}" width="${RW}" height="${y1 - y0}" fill="${shade}" filter="url(#${id}s)"/><rect x="${R0}" y="${y0}" width="${RW}" height="${y1 - y0}" fill="#fff" filter="url(#${id})"/></g>`;
  return { defs, svg };
}
// 빛줄기(태양·지구에서 뻗음)
function rays(cx, cy, n, len, col, op = 0.08, w = 0.05) {
  let o = '';
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (i - (n - 1) / 2) * (Math.PI / (n + 1)) * 1.9 + (rnd() - 0.5) * 0.08, ww = w * (0.6 + rnd());
    o += `<path d="M${cx} ${cy} L${f(cx + len * Math.cos(a - ww))} ${f(cy + len * Math.sin(a - ww))} L${f(cx + len * Math.cos(a + ww))} ${f(cy + len * Math.sin(a + ww))} Z" fill="${col}" opacity="${f(op * (0.5 + rnd()))}"/>`;
  }
  return `<g filter="url(#soft)">${o}</g>`;
}
// 반짝이(십자 빛)
const sparkle = (x, y, r, col = '#fff', op = 1) => `<g opacity="${op}"><path d="M${x} ${f(y - r)} Q${f(x + r * 0.12)} ${f(y - r * 0.12)} ${f(x + r)} ${y} Q${f(x + r * 0.12)} ${f(y + r * 0.12)} ${x} ${f(y + r)} Q${f(x - r * 0.12)} ${f(y + r * 0.12)} ${f(x - r)} ${y} Q${f(x - r * 0.12)} ${f(y - r * 0.12)} ${x} ${f(y - r)} Z" fill="${col}"/><circle cx="${x}" cy="${y}" r="${f(r * 0.9)}" fill="${col}" opacity=".18" filter="url(#soft)"/></g>`;
// 학생 뒷모습(가방, 한 손에 작은 지도). 높이 h(mm), 발끝이 (x, y). pose: 'walk' | 'raise'
function student(x, y, h, { col = '#1E2A44', rim = '#FFE6B0', map = '#FFF4D6', pose = 'walk' } = {}) {
  const s = h / 100;
  const body = `<circle cx="50" cy="9" r="7.4"/><path d="M44 5 Q50 -1 57 4 Q58 9 56 12 L44 12 Q42 8 44 5 Z"/><rect x="47" y="15" width="6" height="5" rx="2"/>
    <path d="M37 24 Q38 19 44 18.5 L56 18.5 Q62 19 63 24 L65 57 L35 57 Z"/>
    ${pose === 'walk' ? '<path d="M37.5 23 L41 25 L36 52 L31.5 51 Z"/><path d="M62.5 23 L59 25 L65 46 L69 44 Z"/>' : '<path d="M37.5 23 L41 25 L36 52 L31.5 51 Z"/><path d="M60 21 L63.5 20 L72 2 L68 0 Z"/>'}
    ${pose === 'walk' ? '<path d="M38 56 L47 56 L42 97 L35 97 Z"/><path d="M52 56 L61 56 L64 95 L57 96 Z"/><ellipse cx="38.5" cy="98" rx="5" ry="2.4"/><ellipse cx="60.5" cy="96.6" rx="5" ry="2.4"/>'
      : '<path d="M38 56 L48 56 L46 97 L39 97 Z"/><path d="M52 56 L62 56 L61 97 L54 97 Z"/><ellipse cx="42.5" cy="98" rx="5" ry="2.4"/><ellipse cx="57.5" cy="98" rx="5" ry="2.4"/>'}`;
  const pack = `<rect x="40" y="22" width="20" height="27" rx="5" fill="${col}" stroke="${rim}" stroke-width=".7" opacity=".95"/><path d="M42 36 h16" stroke="${rim}" stroke-width=".5" opacity=".6"/>`;
  const mp = pose === 'walk'
    ? `<g transform="translate(66 41) rotate(-12)"><rect x="-1" y="-1" width="12" height="9" fill="${map}" opacity=".35" filter="url(#soft)"/><rect x="0" y="0" width="10" height="7" fill="${map}"/><path d="M3.3 0 V7 M6.6 0 V7" stroke="#C9A35A" stroke-width=".4"/></g>`
    : `<g transform="translate(66 -9) rotate(14)"><circle cx="6" cy="4" r="12" fill="${map}" opacity=".45" filter="url(#soft)"/><rect x="0" y="0" width="12" height="8.4" fill="${map}"/><path d="M4 0 V8.4 M8 0 V8.4" stroke="#C9A35A" stroke-width=".45"/></g>`;
  return `<g transform="translate(${f(x - 50 * s)} ${f(y - 100 * s)}) scale(${f(s)})"><g fill="none" stroke="${rim}" stroke-width="1.6" opacity=".55" filter="url(#soft)">${body}</g><g fill="${col}">${body}</g>${pack}${mp}</g>`;
}

// 제목 짜임(밝은 그림 위: 남색, 밤 그림 위: 크림·금색)
function titleBlock(v, c, o = {}, dark = false) {
  const ink = dark ? '#FFF6E2' : c.ink, sub = dark ? '#F3D9A0' : c.ink2;
  const glow = dark ? '0 0 2.5mm rgba(10,15,40,.55)' : '0 0 1.6mm rgba(255,255,255,.95), 0 0 4mm rgba(255,255,255,.8)';
  const grad = dark ? 'linear-gradient(180deg,#FFFFFF 0%,#FFE9B8 100%)' : `linear-gradient(180deg,${c.ink2} 0%,${c.ink} 70%)`;
  const box = (t, bg, fg, size) => `<span style="display:inline-block;background:${bg};color:${fg};font-family:'MPaper';font-weight:800;font-size:${size}pt;line-height:1;padding:1.5mm 2.4mm 1.3mm;letter-spacing:-.01em">${t}</span>`;
  return `<div class="abs" style="left:16mm;top:15mm">${box('승민T 통합사회 강의교재', dark ? '#F3D9A0' : c.ink, dark ? c.night1 : '#fff', 8.6)}</div>
    <div class="abs" style="right:16mm;top:15.4mm;font-family:'MPaper';font-weight:600;font-size:9pt;color:${ink};letter-spacing:.04em;text-shadow:${glow}">${o.sn ? '수능 대비' : '내신·수능 대비'} · 2022 개정</div>
    <div class="abs" style="left:0;width:${W}mm;top:33mm;text-align:center">
      <div style="display:inline-block;position:relative;padding-top:8.5mm">
        <div style="position:absolute;right:-1mm;top:0;display:flex;gap:1.4mm">${o.sn ? box('수능', '#C8102E', '#fff', 13) : ''}${box(`통합사회${c.num}`, dark ? '#F3D9A0' : c.ink, dark ? c.night1 : '#fff', 13)}</div>
        <div style="font-family:'MMaru';font-weight:700;font-size:82.5pt;line-height:1;letter-spacing:.02em;background:${grad};-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(${dark ? '0 .6mm 1.6mm rgba(5,8,25,.6)' : '0 0 1.4mm rgba(255,255,255,.95)'})">MINIMAP</div>
      </div>
      <div style="margin-top:2.6mm;font-family:'MPaper';font-weight:700;font-size:20.4pt;color:${sub};letter-spacing:.02em;text-shadow:${glow}">${o.sn ? '수능 개념 완성' : '개념 완성'} <span style="font-family:'MMaru';font-weight:400;font-size:15.6pt">— 작은 지도에서 온 세상으로</span></div>
    </div>
    <div class="abs" style="left:0;width:${W}mm;top:${o.authorY || 276}mm;text-align:center;font-family:'MPaper';font-weight:600;font-size:10pt;color:${ink};letter-spacing:.06em;text-shadow:${glow}"><span style="font-weight:400;font-size:8.6pt;margin-right:2mm;opacity:.8">저자</span>이승민</div>`; // 2026-12-15 강사: MINIMAP 1.25배·부제 1.2배, 저자 승민T → 이승민(띠·책등의 '승민T 통합사회'는 브랜드라 그대로)
}
const sky = (c) => `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.top}"/><stop offset=".45" stop-color="${c.mid}"/><stop offset="1" stop-color="${c.low}"/></linearGradient>`;
const glowGrad = (id, col, op = 1) => `<radialGradient id="${id}"><stop offset="0" stop-color="#fff" stop-opacity="${op}"/><stop offset=".25" stop-color="${col}" stop-opacity="${f(op * 0.8)}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>`;
// 물감 번짐(하늘에 옅게)
const washes = (cols, n, area) => Array.from({ length: n }, () => `<ellipse cx="${f(area.x + rnd() * area.w)}" cy="${f(area.y + rnd() * area.h)}" rx="${f(18 + rnd() * 40)}" ry="${f(10 + rnd() * 24)}" fill="${cols[Math.floor(rnd() * cols.length)]}" opacity="${f(0.1 + rnd() * 0.16)}"/>`).join('');

// ───────── D1 하늘섬 한반도 ─────────
function d1(v, o = {}) {
  const c = PAL[v.n]; SEED = 11;
  const r = makeRelief('day-kr', { w: 123.5, s: 32.8, e: 131.2, n: 43.2, z: 9, pal: { landDark: '#56693F', landLight: '#F6EDCD', seaDeep: '#6FA9C9', seaShallow: '#A9D3E6', ve: 3, seaVe: 0.4, lift: 0.5, gain: 1.6, elevW: 0.2, top: 2200 } });
  const k = 0.031; // 1px = mm
  const [px, py] = r.proj([127.6, 38.0]);
  const ox = 108 - px * k, oy = 160 - py * k;
  const toMm = (ll) => { const [x, y] = r.proj(ll); return [ox + x * k, oy + y * k]; };
  const T = `translate(${f(ox)} ${f(oy)}) scale(${k})`;
  const pen = d3.geoPath(r.proj)(peninsula());
  const img = `<image href="${pathToFileURL(r.png.replace(/\.png$/, '.jpg')).href}" x="0" y="0" width="${r.meta.C}" height="${r.meta.R}" preserveAspectRatio="none"/>`;
  // 섬 두께(아래로 겹쳐 내린 바위) + 아래 매달린 바위
  let rock = '';
  for (let i = 10; i >= 1; i--) rock += `<path d="${pen}" transform="translate(0 ${f(i * 0.48 / k)})" fill="${i > 7 ? '#5B4A3E' : i > 3 ? '#7A6150' : '#957A62'}"/>`;
  const hang = '';
  const wrap = clouds('c5', { y0: 196, y1: 270, seed: 14, freq: '0.016 0.04', t: 0.5, shade: c.shade, op: 0.95, band: true });
  const falls = [[[127.62, 34.72], 52], [[126.5, 34.38], 44], [[128.6, 34.85], 40], [[126.55, 33.22], 30]].map(([ll, l]) => { const [x, y0] = toMm(ll); return [x, y0 + 4.6, l]; }).map(([x, y, l]) => `<rect x="${f(x - 2)}" y="${f(y)}" width="4.4" height="${l}" fill="url(#fall)" filter="url(#soft)"/><rect x="${f(x - 0.6)}" y="${f(y)}" width="1.5" height="${f(l * 0.85)}" fill="url(#fall)"/>`).join('');
  const cl = clouds('c1', { y0: 196, y1: 300, seed: 21, shade: c.shade });
  const cl2 = clouds('c2', { y0: 120, y1: 300, seed: 4, freq: '0.02 0.05', t: 0.55, shade: c.shade, op: 0.75 });
  const birds = [[54, 118, 2.4], [60, 114, 1.8], [64, 121, 1.6], [150, 102, 2], [156, 106, 1.5]].map(([x, y, s]) => `<path d="M${f(x - s)} ${f(y - s * 0.4)} Q${f(x - s * 0.4)} ${f(y - s * 0.6)} ${x} ${y} Q${f(x + s * 0.4)} ${f(y - s * 0.6)} ${f(x + s)} ${f(y - s * 0.4)}" fill="none" stroke="${c.ink}" stroke-width=".35" opacity=".55"/>`).join('');
  const defs = `${FILTERS}${sky(c)}${glowGrad('sun', c.glow)}<clipPath id="penc"><path d="${pen}"/></clipPath>
    <linearGradient id="fall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>${cl.defs}${cl2.defs}${wrap.defs}`;
  const svg = svgFull(`<rect x="${R0}" y="${R0}" width="${RW}" height="${RH}" fill="url(#sky)"/>
    <g filter="url(#wash)">${washes([c.top, '#ffffff', c.low, c.shade], 14, { x: -10, y: 70, w: 230, h: 150 })}</g>
    <circle cx="118" cy="100" r="96" fill="url(#sun)"/>${rays(118, 100, 15, 260, '#FFFFFF', 0.1)}
    ${cl2.svg}${hang}<g transform="${T}">${rock}<g clip-path="url(#penc)">${img}</g><path d="${pen}" fill="none" stroke="#FFF8E6" stroke-width="${f(0.35 / k)}" opacity=".75"/></g>
    ${falls}${wrap.svg}${birds}${cl.svg}
    ${student(156, 266, 21, { col: '#26365A', rim: '#FFF1CF', pose: 'raise' })}
    ${sparkle(119, 99, 5)}${sparkle(150, 132, 1.6, '#fff', 0.9)}${sparkle(70, 148, 1.3, '#fff', 0.8)}${sparkle(160, 176, 1.1, '#fff', 0.8)}
    <rect x="${R0}" y="${R0}" width="${RW}" height="${RH}" filter="url(#grain)"/>`, defs);
  return sheet(c.mid, svg + titleBlock(v, c, o));
}

// ───────── D2 지도의 문 ─────────
function d2(v, o = {}) {
  const c = PAL[v.n]; SEED = 23;
  const px0 = 62, py0 = 92, pw = 86, ph = 124; // 접힌 지도
  const ax = 81, aw = 48, ay = 112, ah = 96; // 열린 문(아치)
  const arch = `M${ax} ${ay + ah} V${ay + aw / 2} A${aw / 2} ${aw / 2} 0 0 1 ${ax + aw} ${ay + aw / 2} V${ay + ah} Z`;
  const w = world('50m');
  const mapProj = d3.geoEquirectangular().scale(pw / (2 * Math.PI) * 1.05).translate([px0 + pw / 2, py0 + ph * 0.42]).rotate([-130, 0]);
  const gproj = d3.geoOrthographic().rotate([-127.5, -24]).translate([105, ay + 42]).scale(20).clipAngle(90);
  const panels = [0, 1, 2, 3].map((i) => `<rect x="${f(px0 + (i * pw) / 4)}" y="${py0}" width="${f(pw / 4)}" height="${ph}" fill="${i % 2 ? '#EFE5D0' : '#F8F1E2'}"/>`).join('');
  const cl = clouds('c3', { y0: 200, y1: 300, seed: 31, shade: c.shade });
  const clTop = clouds('c4', { y0: -5, y1: 60, seed: 8, freq: '0.012 0.03', t: 0.6, shade: c.shade, op: 0.7 });
  // 구름 위 길(원근): 지도 격자 무늬
  const road = `<path d="M${ax + 6} ${ay + ah} L${ax + aw - 6} ${ay + ah} L${f(150)} 300 L${f(60)} 300 Z" fill="#FFF6E6" opacity=".85"/>
    ${[0.2, 0.4, 0.6, 0.8].map((t) => { const y = ay + ah + (300 - ay - ah) * t ** 1.6, xl = ax + 6 + (60 - ax - 6) * t ** 1.6, xr = ax + aw - 6 + (150 - ax - aw + 6) * t ** 1.6; return `<line x1="${f(xl)}" y1="${f(y)}" x2="${f(xr)}" y2="${f(y)}" stroke="#D9B878" stroke-width=".3" opacity=".7"/>`; }).join('')}
    ${[-2, -1, 0, 1, 2].map((t) => `<line x1="${f(105 + t * 4)}" y1="${ay + ah}" x2="${f(105 + t * 22)}" y2="300" stroke="#D9B878" stroke-width=".3" opacity=".7"/>`).join('')}`;
  const defs = `${FILTERS}${sky(c)}${glowGrad('door', c.glow)}${glowGrad('halo', '#FFFFFF', 0.9)}<clipPath id="mapc"><rect x="${px0}" y="${py0}" width="${pw}" height="${ph}"/></clipPath><clipPath id="archc"><path d="${arch}"/></clipPath>
    <radialGradient id="beyond" cx="105" cy="${ay + 40}" r="70" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".35" stop-color="${c.glow}"/><stop offset="1" stop-color="${c.top}"/></radialGradient>${cl.defs}${clTop.defs}`;
  const svg = svgFull(`<rect x="${R0}" y="${R0}" width="${RW}" height="${RH}" fill="url(#sky)"/>
    <g filter="url(#wash)">${washes([c.top, '#ffffff', c.shade, c.low], 16, { x: -10, y: 60, w: 230, h: 160 })}</g>${clTop.svg}
    <circle cx="105" cy="${ay + 40}" r="110" fill="url(#door)" opacity=".85"/>${rays(105, ay + 40, 17, 260, '#FFFFFF', 0.11)}
    <g transform="rotate(-2 105 ${py0 + ph / 2})">
      <rect x="${px0 + 1.5}" y="${py0 + 2}" width="${pw}" height="${ph}" fill="#3B4A6B" opacity=".18" filter="url(#soft)"/>
      <g clip-path="url(#mapc)">${panels}<path d="${pathOf(mapProj, d3.geoGraticule().step([20, 20])())}" fill="none" stroke="#C7B48C" stroke-width=".2" opacity=".7"/><path d="${pathOf(mapProj, w.land)}" fill="#B7CDBD" opacity=".55"/></g>
      <rect x="${px0}" y="${py0}" width="${pw}" height="${ph}" fill="none" stroke="#D8C49A" stroke-width=".35"/>
      <path d="${arch}" fill="url(#beyond)"/>
      <g clip-path="url(#archc)"><circle cx="105" cy="${ay + 42}" r="30" fill="url(#halo)"/>
        <circle cx="105" cy="${ay + 42}" r="20" fill="#9FD0EA"/><path d="${pathOf(gproj, w.land)}" fill="#E9F2D8"/><path d="${pathOf(gproj, d3.geoGraticule().step([30, 30])())}" fill="none" stroke="#fff" stroke-width=".2" opacity=".6"/>
        <circle cx="105" cy="${ay + 42}" r="20" fill="none" stroke="#fff" stroke-width=".5" opacity=".9"/></g>
      <path d="${arch}" fill="none" stroke="#FFF2CC" stroke-width="1.6" opacity=".8" filter="url(#soft)"/><path d="${arch}" fill="none" stroke="#E6C27A" stroke-width=".4"/>
    </g>
    ${road}${cl.svg}
    ${student(105, 262, 36, { col: '#24304D' })}
    ${sparkle(105, ay + 18, 3.2)}${sparkle(136, 104, 1.6)}${sparkle(72, 120, 1.3)}${sparkle(142, 186, 1.2)}${sparkle(66, 196, 1.1)}
    <rect x="${R0}" y="${R0}" width="${RW}" height="${RH}" filter="url(#grain)"/>`, defs);
  return sheet(c.mid, svg + titleBlock(v, c, o));
}

// ───────── D3 별자리 지도 ─────────
function d3n(v, o = {}) {
  const c = PAL[v.n]; SEED = 41;
  const cx = 105, cy = 168, R = 70;
  const proj = d3.geoOrthographic().rotate([-127.5, -22]).translate([cx, cy]).scale(R).clipAngle(90);
  const land = world('50m').land;
  // 해안선 위 점들(별) + 이은 선
  let lines = '', stars = '';
  const pen = peninsula();
  const kr = (lon, lat) => lon > 124 && lon < 131.5 && lat > 33 && lat < 43;
  const rings = land.geometry.type === 'MultiPolygon' ? land.geometry.coordinates.flatMap((p) => p) : land.geometry.coordinates;
  for (const ring of rings) {
    let prev = null, cnt = 0;
    for (let i = 0; i < ring.length; i += 2) {
      const p = ring[i];
      if (d3.geoDistance(p, [127.5, 22]) > Math.PI / 2 - 0.05) { prev = null; continue; }
      const [x, y] = proj(p);
      if (prev) lines += `M${f(prev[0])} ${f(prev[1])}L${f(x)} ${f(y)}`;
      prev = [x, y];
      if (cnt++ % 2 === 0) stars += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(0.25 + rnd() * 0.5)}" fill="#FFF3D2" opacity="${f(0.55 + rnd() * 0.45)}"/>`;
    }
  }
  const penD = pathOf(proj, pen);
  let bg = '';
  for (let i = 0; i < 420; i++) bg += `<circle cx="${f(R0 + rnd() * RW)}" cy="${f(R0 + rnd() * 230)}" r="${f(0.12 + rnd() ** 3 * 0.7)}" fill="#fff" opacity="${f(0.25 + rnd() * 0.7)}"/>`;
  const hill = `<path d="M${R0} 262 Q40 236 92 240 Q140 244 170 232 Q196 224 ${W + B} 230 L${W + B} ${H + B} L${R0} ${H + B} Z" fill="#0A1024"/><path d="M${R0} 272 Q60 256 120 262 Q170 266 ${W + B} 252 L${W + B} ${H + B} L${R0} ${H + B} Z" fill="#070B1A"/>`;
  const defs = `${FILTERS}<linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.night1}"/><stop offset=".7" stop-color="${c.night2}"/><stop offset="1" stop-color="#5A4A7A"/></linearGradient>
    ${glowGrad('gl', '#9FB8FF', 0.5)}${glowGrad('lamp', '#FFD98A', 0.9)}<radialGradient id="globeF" cx="${cx}" cy="${cy}" r="${R}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#2B3F7A" stop-opacity=".5"/><stop offset="1" stop-color="#0B1430" stop-opacity=".2"/></radialGradient>`;
  const svg = svgFull(`<rect x="${R0}" y="${R0}" width="${RW}" height="${RH}" fill="url(#night)"/>
    <g filter="url(#wash)" opacity=".9">${washes(c.neb, 12, { x: -20, y: 60, w: 250, h: 190 })}</g>${bg}
    <circle cx="${cx}" cy="${cy}" r="${R + 30}" fill="url(#gl)"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#globeF)"/>
    <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#CFE0FF" stroke-width=".3" opacity=".5"/>
    <path d="${pathOf(proj, d3.geoGraticule().step([15, 15])())}" fill="none" stroke="#9FB8FF" stroke-width=".15" opacity=".3"/>
    <path d="${lines}" fill="none" stroke="#FFF3D2" stroke-width=".18" opacity=".45"/>${stars}
    <path d="${penD}" fill="#FFD98A" opacity=".18"/><path d="${penD}" fill="none" stroke="#FFD98A" stroke-width=".5" filter="url(#soft)"/><path d="${penD}" fill="none" stroke="#FFE7B0" stroke-width=".3"/>
    ${sparkle(...proj([126.98, 37.57]), 3.2, '#FFE7B0')}${sparkle(42, 92, 2, '#fff', 0.9)}${sparkle(176, 80, 2.4, '#fff', 0.9)}${sparkle(158, 116, 1.2, '#fff', 0.8)}
    ${hill}<circle cx="${f(70 + 18)}" cy="${f(240 - 34)}" r="14" fill="url(#lamp)"/>
    ${student(70, 242, 30, { col: '#0A1024', rim: '#FFD98A', map: '#FFE9B0', pose: 'raise' })}
    <rect x="${R0}" y="${R0}" width="${RW}" height="${RH}" filter="url(#grain)"/>`, defs);
  return sheet(c.night1, svg + titleBlock(v, c, o, true));
}

export const MMAP_FANTASY = { D1: { name: '하늘섬 한반도', face: d1 }, D2: { name: '지도의 문', face: d2 }, D3: { name: '별자리 지도', face: d3n } };

// 밤하늘 견본(mmap-night.js)에서 다시 쓰는 것들
export const setSeed = (s) => { SEED = s; };
export { FILTERS, washes, sparkle, titleBlock, PAL as FPAL, peninsula, rnd, svgFull, sheet, R0, RW, RH, f, glowGrad };
export { clouds, rays };
