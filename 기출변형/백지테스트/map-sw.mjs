// 서운고 최종 직보 백지도 (강사 2026-12-13: "지도 백지테스트도 같이, 서운고 학습지에 나오는 나라만",
//   이어서 "번호 대신 지도의 해당 나라에 빈칸을 만들어 거기에 적게")
//   node 기출변형/백지테스트/map-sw.mjs [png] → out/전범위/백지도-서운고-학생용.pdf · -정답.pdf
// 브랜치 claude/blank-map의 기출변형/백지도/build.mjs(2026-11-22, 대륙별 백지도)의 지도 그리기를 옮겨 와 고침.
//   - 나라: 그 채팅의 서운고판 58개국 중 서운고 학습지(사진 55장)에 나오는 나라만 + 이라크·아프가니스탄·소말리아 = 51개국
//     (뺀 나라: 스리랑카·예멘·아제르바이잔·투르크메니스탄·카자흐스탄·덴마크·이탈리아·이집트·케냐·칠레)
//   - 형식: 노란색 나라마다 지도 위에 빈칸(네모). 작은 나라는 빈칸을 바다 쪽으로 빼고 선으로 잇는다. 정답판은 빈칸에 빨간 글씨.
//   - 빈칸이 들어갈 자리가 모자라 동남아시아·서남아시아는 따로 한 장씩(지도 6장).
//   - 옆으로 긴 동아시아·남아시아와 아프리카는 한 쪽에 두 지도(강사 2026-12-13) → 모두 5쪽.
// 지도 자료: textbook/data/geo/countries-kor-50m.json (Natural Earth, 우리나라 정부 시각 국경)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const HERE = dirname(fileURLToPath(import.meta.url));
const TB = join(HERE, '..', '..', 'textbook');
const require = createRequire(join(TB, 'package.json'));
const { geoAzimuthalEqualArea, geoEquirectangular, geoPath, geoArea, geoGraticule } = require('d3-geo');
const { feature, mesh } = require('topojson-client');
const { chromium } = (() => { try { return require('playwright'); } catch { return require('/opt/node-tools/node_modules/playwright'); } })();
const wantPng = process.argv.includes('png');

// ── 지도 자료 ──
const topo = JSON.parse(readFileSync(join(TB, 'data/geo/countries-kor-50m.json'), 'utf8'));
const obj = Object.values(topo.objects)[0];
const fc = feature(topo, obj);
// 감김 방향이 뒤집힌 다각형 바로잡기(maps.js와 같은 방법)
for (const f of fc.features) {
  const fix = (polys) => polys.map((p) => (geoArea({ type: 'Polygon', coordinates: p }) > 2 * Math.PI ? p.map((r) => r.slice().reverse()) : p));
  const g = f.geometry; if (!g) continue;
  if (g.type === 'Polygon') g.coordinates = fix([g.coordinates])[0];
  if (g.type === 'MultiPolygon') g.coordinates = fix(g.coordinates);
}
const borders = mesh(topo, obj, (a, b) => a !== b);
const isos = new Set(fc.features.map((f) => f.properties.iso));

// ── 나라: [ISO3, 이름, 나라 점(경도·위도), 빈칸 가운데(없으면 나라 점 위)] ──
const SHEETS = [
  {
    key: 'east', no: '①', title: '동아시아·남아시아', box: [58, 5, 148, 50], center: [103, 29], loc: 'br',
    list: [
      ['CHN', '중국', [103, 34]],
      ['KOR', '한국', [127.9, 36.4], [125.6, 30.6]],
      ['PRK', '북한', [126.9, 40.1], [133.6, 40.2]],
      ['JPN', '일본', [138.6, 36.4], [143.6, 32.0]],
      ['TWN', '대만(타이완)', [121, 23.7], [128.0, 23.6]],
      ['IND', '인도', [78.6, 22.5]],
      ['PAK', '파키스탄', [68.6, 27.2]],
      ['AFG', '아프가니스탄', [66.3, 34.4]],
      ['BGD', '방글라데시', [90.2, 23.9], [88.2, 17.6]],
    ],
  },
  {
    key: 'se', no: '③', title: '동남아시아', box: [91, -11, 131, 25], center: [110, 7], loc: 'bl',
    list: [
      ['MMR', '미얀마', [96.1, 21.3]],
      ['LAO', '라오스', [102.4, 20.4], [101.9, 23.6]],
      ['THA', '태국', [100.9, 15.6]],
      ['KHM', '캄보디아', [105.2, 12.6]],
      ['VNM', '베트남', [108.2, 14.2], [112.3, 14.0]],
      ['PHL', '필리핀', [122.3, 12.3], [128.3, 13.0]],
      ['MYS', '말레이시아', [102.2, 4.2], [96.9, 6.9]],
      ['SGP', '싱가포르', [103.82, 1.35], [106.9, 2.8]],
      ['BRN', '브루나이', [114.7, 4.6], [112.6, 7.6]],
      ['IDN', '인도네시아', [113.6, -0.8]],
    ],
  },
  {
    key: 'sw', no: '④', title: '서남아시아', box: [25, 12, 63, 43], center: [44, 28], loc: 'bl',
    list: [
      ['TUR', '튀르키예', [34.5, 39.1]],
      ['SYR', '시리아', [38.6, 35.1]],
      ['IRQ', '이라크', [43.2, 33.2]],
      ['ISR', '이스라엘', [34.85, 30.9], [30.2, 32.2]],
      ['PSE', '팔레스타인', [35.25, 31.95], [30.2, 34.0]],
      ['JOR', '요르단', [36.0, 30.2], [33.0, 27.9]],
      ['SAU', '사우디아라비아', [44.6, 23.8]],
      ['KWT', '쿠웨이트', [47.6, 29.3], [50.6, 28.4]],
      ['QAT', '카타르', [51.2, 25.3], [53.8, 26.4]],
      ['ARE', '아랍에미리트', [54.2, 23.7], [56.2, 21.0]],
      ['IRN', '이란', [54.5, 32.5]],
    ],
  },
  {
    key: 'eu', no: '⑤', title: '유럽', box: [-12, 35, 50, 71], center: [18, 53], loc: 'tl',
    list: [
      ['GBR', '영국', [-1.6, 52.7]],
      ['NLD', '네덜란드', [5.7, 52.3], [4.6, 56.9]],
      ['NOR', '노르웨이', [9.0, 61.5]],
      ['DEU', '독일', [11.2, 50.9]],
      ['FRA', '프랑스', [2.5, 46.6]],
      ['ESP', '스페인(에스파냐)', [-3.6, 40.0]],
      ['UKR', '우크라이나', [31.4, 49.0]],
      ['RUS', '러시아', [45, 58]],
    ],
  },
  {
    key: 'af', no: '②', title: '아프리카', box: [-18, -3, 56, 28], center: [19, 12], loc: 'bl',
    list: [
      ['NER', '니제르', [9.4, 17.0]],
      ['NGA', '나이지리아', [8.1, 9.6]],
      ['SSD', '남수단', [30.3, 7.2]],
      ['ETH', '에티오피아', [39.6, 8.7]],
      ['SOM', '소말리아', [45.8, 6.5], [51.2, 3.6]],
    ],
  },
  {
    key: 'am', no: '⑥', title: '아메리카·오세아니아', box: [-150, -56, -32, 72], center: [-88, 12], loc: 'tr',
    list: [
      ['CAN', '캐나다', [-104, 57]],
      ['USA', '미국', [-98.5, 39.2]],
      ['MEX', '멕시코', [-102.5, 25.0]],
      ['COL', '콜롬비아', [-73.6, 3.9]],
      ['BRA', '브라질', [-51.5, -9.5]],
      ['ARG', '아르헨티나', [-65.0, -35.5]],
    ],
    extra: { // 왼쪽 아래 작은 지도
      title: '오세아니아', box: [110, -48, 180, -8], center: [145, -28], w: 300,
      list: [['AUS', '오스트레일리아(호주)', [134.2, -25.2]], ['NZL', '뉴질랜드', [172.2, -42.0], [162.5, -34.0]]],
    },
  },
];

// 쪽마다 실을 지도(SHEETS의 key) — 옆으로 긴 두 지도는 한 쪽에
const PAGES = [['east', 'af'], ['se'], ['sw'], ['eu'], ['am']];

// ── 위치 지도(강사 2026-12-13): 지도 한쪽 끝에 작은 평면 세계 지도(남극 뺌), 이 지도가 보여 주는 곳을 빨간 네모로 ──
const LW = 140, LH = 56; // 위치 지도 크기(단위) ≈ 38mm × 15mm
const locProj = geoEquirectangular().fitExtent([[2, 2], [LW - 2, LH - 2]], { type: 'MultiPoint', coordinates: [[-180, -58], [180, 84]] }).clipExtent([[1, 1], [LW - 1, LH - 1]]);
const locPath = geoPath(locProj).digits(1);
const LAND = locPath({ type: 'FeatureCollection', features: fc.features });
function locator(boxes) {
  // 경위도 네모의 테두리(평면 지도라 곧은 네모)
  const ring = ([w, s, e, n]) => {
    const p = [];
    for (let k = 0; k <= 20; k++) p.push([w + ((e - w) * k) / 20, n]);
    for (let k = 0; k <= 20; k++) p.push([e, n - ((n - s) * k) / 20]);
    for (let k = 0; k <= 20; k++) p.push([e - ((e - w) * k) / 20, s]);
    for (let k = 0; k <= 20; k++) p.push([w, s + ((n - s) * k) / 20]);
    return `M${p.map((q) => locProj(q).map(r1).join(',')).join('L')}Z`;
  };
  return `<rect width="${LW}" height="${LH}" fill="#fff" stroke="#6b7785" stroke-width="1"/>`
    + `<rect x="1" y="1" width="${LW - 2}" height="${LH - 2}" fill="#e4f0f8"/>`
    + `<path d="${LAND}" fill="#c4bdb1"/>`
    + boxes.map((b) => `<path d="${ring(b)}" fill="rgba(201,42,42,.18)" stroke="#c92a2a" stroke-width="1.6" stroke-linejoin="round"/>`).join('');
}

// ── 지도 한 장 그리기 ──
const W0 = 680; // 지도 너비(단위) = 쪽에서 186mm
const BW = 74, BH = 24; // 빈칸 크기(단위) ≈ 20mm × 6.6mm
const r1 = (n) => Math.round(n * 10) / 10;
const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
function drawMap(m, list, answer, inset) {
  const [w, s, e, n] = m.box;
  const pts = [];
  for (let k = 0; k <= 40; k++) { const lo = w + ((e - w) * k) / 40, la = s + ((n - s) * k) / 40; pts.push([lo, s], [lo, n], [w, la], [e, la]); }
  const box = { type: 'MultiPoint', coordinates: pts };
  const W = m.w || W0;
  const proj = geoAzimuthalEqualArea().rotate([-m.center[0], -m.center[1]]).fitWidth(W, box);
  const [[, y0], [, y1]] = geoPath(proj).bounds(box);
  const H = Math.round(y1 - y0);
  proj.translate([proj.translate()[0], proj.translate()[1] - y0]);
  const path = geoPath(proj).digits(1);
  const id = `c${m.key}`;
  const targets = new Set(list.map((it) => it[0]));
  let svg = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg"><defs><clipPath id="${id}"><rect width="${W}" height="${H}"/></clipPath></defs><g clip-path="url(#${id})">`;
  svg += `<rect width="${W}" height="${H}" fill="#e4f0f8"/>`;
  svg += `<path d="${path(geoGraticule().step([10, 10])())}" fill="none" stroke="#c9dcea" stroke-width=".5"/>`;
  for (const f of fc.features) {
    const d = path(f); if (!d) continue;
    svg += `<path d="${d}" fill="${targets.has(f.properties.iso) ? '#fff1bd' : '#fbfaf7'}"/>`;
  }
  svg += `<path d="${path(borders)}" fill="none" stroke="#9a9286" stroke-width=".6" stroke-linejoin="round"/>`;
  svg += `<path d="${path({ type: 'FeatureCollection', features: fc.features })}" fill="none" stroke="#6f97b8" stroke-width=".55" stroke-linejoin="round"/>`;
  // 빈칸: 나라 점에서 떨어져 있으면 선으로 잇는다(선 → 점 → 빈칸 순서로 그려 빈칸이 위에 오게)
  const boxes = list.map(([iso, name, at, bx]) => {
    if (!isos.has(iso)) throw new Error('지도에 없는 나라: ' + iso);
    const [ax, ay] = proj(at), [cx, cy] = proj(bx || at);
    return { name, ax, ay, cx, cy, off: !!bx };
  });
  for (const b of boxes) if (b.off) {
    // 선 끝: 빈칸 테두리에서 나라 점 쪽으로 가장 가까운 점
    const ex = Math.max(b.cx - BW / 2, Math.min(b.ax, b.cx + BW / 2)), ey = Math.max(b.cy - BH / 2, Math.min(b.ay, b.cy + BH / 2));
    svg += `<line x1="${r1(b.ax)}" y1="${r1(b.ay)}" x2="${r1(ex)}" y2="${r1(ey)}" stroke="#333" stroke-width=".9"/><circle cx="${r1(b.ax)}" cy="${r1(b.ay)}" r="2.2" fill="#333"/>`;
  }
  for (const b of boxes) {
    svg += `<rect x="${r1(b.cx - BW / 2)}" y="${r1(b.cy - BH / 2)}" width="${BW}" height="${BH}" rx="2" fill="#fff" stroke="#222" stroke-width="1.2"/>`;
    if (answer) {
      const len = [...b.name].reduce((a, c) => a + (/[()]/.test(c) ? 0.4 : 1), 0);
      const fs = Math.min(12.5, (BW - 8) / (len * 0.98));
      svg += `<text x="${r1(b.cx)}" y="${r1(b.cy + fs * 0.36)}" text-anchor="middle" font-size="${r1(fs)}" font-weight="700" fill="#c92a2a">${esc(b.name)}</text>`;
    }
  }
  if (inset) { // 왼쪽 아래(태평양)에 작은 지도
    const iy = H - inset.H - 1;
    svg += `<rect x="1" y="${iy - 16}" width="${inset.W + 1}" height="${inset.H + 16}" fill="#fff" stroke="#6b7785" stroke-width="1"/>`;
    svg += `<text x="6" y="${iy - 4}" font-size="11" font-weight="700" fill="#1d3557">${inset.title}</text>`;
    svg += `<svg x="1" y="${iy}" width="${inset.W}" height="${inset.H}" viewBox="0 0 ${inset.W} ${inset.H}">${inset.svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</svg>`;
  }
  if (m.loc) { // 위치 지도
    const lx = m.loc[1] === 'l' ? 1 : W - LW - 1, ly = m.loc[0] === 't' ? 1 : H - LH - 1;
    const bs = [m.box, ...(m.extra ? [m.extra.box] : [])];
    svg += `<g transform="translate(${lx},${ly})">${locator(bs)}</g>`;
  }
  svg += `</g><rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" fill="none" stroke="#6b7785" stroke-width="1"/></svg>`;
  return { svg, W, H };
}

function mapBlock(sh, answer, maxH) {
  let inset = null;
  if (sh.extra) { const d = drawMap({ ...sh.extra, key: sh.key + 'x' }, sh.extra.list, answer); inset = { svg: d.svg, W: d.W, H: d.H, title: sh.extra.title }; }
  const mm = drawMap(sh, sh.list, answer, inset);
  // 지도는 쪽 너비(186mm)에 맞추되, 너무 길면 주어진 높이에 맞춤
  const wMm = Math.min(186, (maxH * mm.W) / mm.H);
  return { html: `<div class="m" style="width:${wMm.toFixed(1)}mm">${mm.svg}</div>`, n: sh.list.length + (sh.extra ? sh.extra.list.length : 0) };
}

function page(keys, answer) {
  const shs = keys.map((k) => SHEETS.find((sh) => sh.key === k));
  const two = shs.length > 1;
  const blocks = shs.map((sh) => mapBlock(sh, answer, two ? 112 : 246));
  const n = blocks.reduce((a, b) => a + b.n, 0);
  const body = shs.map((sh, i) => (two ? `<div class="sub"><span class="no">${sh.no}</span> ${esc(sh.title)}</div>` : '') + blocks[i].html).join('');
  return `<section class="page">
  <header><div class="t">${shs.map((sh) => `<span class="no">${sh.no}</span> ${esc(sh.title)}`).join(' · ')}${answer ? ' <span class="key">정답</span>' : ''}</div>
    <div class="ver">통합사회2 백지도 · 서운고 최종 직보</div></header>
  <div class="line2"><p class="q">노란색 나라의 이름을 지도의 빈칸에 쓰시오.</p>
    <div class="who">이름<i></i>맞힌 칸<i class="sc"></i>/ ${n}</div></div>
  ${body}
  <footer>지도: Natural Earth(우리나라 정부 시각 국경) · 승민T 통합사회</footer>
</section>`;
}

const FONT = join(TB, 'node_modules/pretendard/dist/public/static');
const CSS = `
@font-face{font-family:P;src:url("file://${FONT}/Pretendard-Regular.otf")}
@font-face{font-family:P;font-weight:700;src:url("file://${FONT}/Pretendard-Bold.otf")}
@page{size:A4;margin:11mm 12mm}
*{box-sizing:border-box}
body{margin:0;font-family:P,sans-serif;color:#1d232a}
.page{page-break-after:always;height:274mm;display:flex;flex-direction:column;gap:3.2mm}
.page:last-child{page-break-after:auto}
header{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid #1d3557;padding-bottom:2mm}
.t{font-size:17pt;font-weight:700;color:#1d3557;white-space:nowrap}.no{color:#c92a2a}.ver{font-size:8.5pt;color:#777;white-space:nowrap}
.key{font-size:11pt;color:#fff;background:#c92a2a;padding:.5mm 2.5mm;border-radius:1mm;vertical-align:middle}
.line2{display:flex;justify-content:space-between;align-items:flex-end}
.who{display:flex;align-items:flex-end;gap:1.5mm;font-size:9.5pt;color:#444;white-space:nowrap}
.who i{display:inline-block;width:22mm;border-bottom:1px solid #555;height:5mm}.who i.sc{width:10mm}
.q{margin:0;font-size:10.5pt}
.m{margin:0 auto}.m svg{display:block;width:100%;height:auto}
.sub{font-size:12pt;font-weight:700;color:#1d3557;margin-top:1mm}
footer{font-size:7.5pt;color:#999;text-align:right;margin-top:auto}
`;

const OUT = join(HERE, 'out', '전범위'); mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
for (const answer of [false, true]) {
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body>${PAGES.map((ks) => page(ks, answer)).join('')}</body></html>`;
  const name = `백지도-서운고-${answer ? '정답' : '학생용'}`;
  writeFileSync(join(OUT, name + '.html'), html);
  const pg = await browser.newPage({ viewport: { width: 900, height: 1200 }, deviceScaleFactor: 2 });
  await pg.goto('file://' + join(OUT, name + '.html'));
  await pg.evaluate(() => document.fonts.ready);
  await pg.pdf({ path: join(OUT, name + '.pdf'), format: 'A4', preferCSSPageSize: true, printBackground: true });
  if (wantPng) {
    const els = await pg.$$('.m');
    for (let i = 0; i < els.length; i++) await els[i].screenshot({ path: join(OUT, `${name}-${i + 1}.png`) });
  }
  await pg.close();
}
await browser.close();
const n = SHEETS.map((sh) => sh.list.length + (sh.extra ? sh.extra.list.length : 0));
console.log(`서운고 백지도: ${n.join('+')} = ${n.reduce((a, b) => a + b)}개국`);
