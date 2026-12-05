// 계산여고 직보 백지(zgs)용 지도 그림 만들기 — 개념서 지도 도구(textbook/lib/maps.js, Natural Earth)로 새로 그린다.
//   node 기출변형/백지테스트/zgs-maps.mjs   →  out/img/<이름>-a.png(답지) · -b.png(테스트, 지도 위 이름 칸이 빈 판)
// 학습지 지도를 옮기지 않고, 학습지 지도에 나온 내용(화석 에너지 이동 방향, 분쟁 지역)만 살려 다시 그린 것.
// 화살표 굵기는 이동량의 많고 적음을 대략 나타낸 개념도(정확한 통계 아님).
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = (() => { try { return require('playwright'); } catch { return require('/opt/node-tools/node_modules/playwright'); } })();
const ROOT = dirname(fileURLToPath(import.meta.url));
const TB = join(ROOT, '../../textbook');
const { figure } = await import(pathToFileURL(join(TB, 'lib/figures.js')).href);
const { makeProjection } = await import(pathToFileURL(join(TB, 'lib/maps.js')).href);
const OUT = join(ROOT, 'out/img');
mkdirSync(OUT, { recursive: true });

const W = 600, H = 300, CENTER = 20; // 대서양 중심 세계 지도(아메리카 왼쪽, 아시아 오른쪽)
const base = { t: 'map', view: 'world', center: CENTER, w: W, h: H, style: 'thematic', seas: false, rivers: false, lakes: false };

// ── 화석 에너지 이동 지도: [출발 경도, 위도, 도착 경도, 위도, 굵기 1~3, 휘기] ──
const FUEL = {
  coal: {
    sites: [[112, 37], [150, -26], [116, 0], [85, 23], [-82, 38], [87, 54], [29, -26], [-73, 10], [-106, 43]],
    flows: [[150, -26, 121, 31, 1], [150, -26, 138, 35, 1, -0.15], [150, -26, 127, 36, 2, -0.05], [148, -24, 77, 19, 2], [116, 0, 120, 30, 1, -0.2], [114, 0, 77, 17, 1],
      [87, 54, 116, 40, 2], [40, 60, 6, 51, 2, -0.2], [-73, 10, -2, 48, 3], [29, -26, 72, 19, 3], [-77, 37, -4, 49, 3]],
  },
  oil: {
    sites: [[48, 28], [52, 24], [72, 61], [-101, 31], [-66, 9], [6, 5], [2, 58], [19, 29], [53, 45], [-112, 56]],
    flows: [[52, 26, 120, 31, 1], [52, 25, 73, 19, 1, 0.15], [54, 25, 132, 34, 1, -0.1], [46, 29, 9, 45, 2, -0.15], [50, 25, -75, 38, 3, -0.15],
      [66, 60, 11, 52, 1, 0.15], [78, 58, 118, 41, 2], [-112, 56, -90, 41, 1], [6, 4, -2, 44, 2, -0.2], [6, 4, 74, 18, 3], [-66, 10, -88, 30, 2], [-95, 29, -4, 46, 3]],
  },
  gas: {
    sites: [[75, 66], [51.3, 25.3], [53, 28], [-95, 32], [61, 38], [3, 61], [5, 31], [117, -20], [113, 4], [-115, 55]],
    flows: [[70, 63, 12, 51, 1, 0.15], [3, 61, 6, 53, 2, 0.4], [5, 31, 4, 43, 3, 0.3], [51, 25, 133, 34, 2, -0.1], [51, 25, 121, 30, 2, 0.05], [50, 26, 8, 44, 3, -0.15],
      [117, -20, 138, 34, 2, -0.15], [117, -20, 121, 30, 2], [-92, 29, -3, 47, 2, -0.15], [61, 38, 110, 37, 2, -0.1], [-115, 55, -92, 41, 2], [125, 52, 120, 42, 3, 0.2]],
  },
};
const WIDTH = { 1: 4.6, 2: 2.6, 3: 1.4 };

// ── 분쟁 지도(학습지 Ⅳ-2 14쪽: 한국 국방 연구원 2022 지도의 분쟁 지역): [이름, 경도, 위도, 칸 가운데 경도, 위도] ──
const CONFLICT = [
  ['러시아-우크라이나 전쟁', 31, 49, 50, 62],
  ['북아일랜드 분쟁', -6.5, 54.6, -45, 62],
  ['에스파냐 분리주의 분쟁(카탈루냐)', 2, 41.8, -48, 43],
  ['이스라엘-팔레스타인 분쟁', 35, 31.5, -6, 25],
  ['시리아 내전', 38.5, 35, 60, 45],
  ['예멘 내전', 47, 15.5, 66, -4],
  ['말리 분쟁', -2, 17, -30, 9],
  ['에티오피아 내전', 39.5, 9, 12, -8],
  ['카슈미르 분리 분쟁', 75.5, 34, 128, 44],
  ['미얀마 내전', 96, 21, 94, 4],
  ['남중국해 분쟁', 114, 12, 148, 16],
  ['멕시코 분쟁', -102, 23, -132, 14],
  ['콜롬비아 분쟁', -74, 4, -110, -2],
  ['포클랜드 분쟁', -59, -51.7, -100, -46],
];

const CSS = readFileSync(join(TB, 'themes/base.css'), 'utf8').match(/^:root[^\n]*$/m)?.[0] + '\n' +
  readFileSync(join(TB, 'themes/base.css'), 'utf8').split('\n').filter((l) => l.startsWith('.fig-svg')).join('\n');
const FONT = `@font-face { font-family: 'Pretendard Variable'; font-weight: 45 920; src: url('${pathToFileURL(join(TB, 'node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2')).href}') format('woff2-variations'); }`;

const r1 = (n) => Math.round(n * 10) / 10;
// 세계 지도에서 남극·북극 끝을 잘라 높이를 줄인다
function crop(svg, proj, top = 80, bottom = -58) {
  const y0 = proj([CENTER, top])[1], y1 = proj([CENTER, bottom])[1];
  return svg.replace(/viewBox="0 0 (\d+) (\d+)"/, `viewBox="0 ${r1(y0)} ${W} ${r1(y1 - y0)}"`);
}

function fuelMap(key) {
  const f = FUEL[key];
  const b = { t: 'map', view: [-130, -42, 160, 70], w: 600, h: 330, style: 'thematic', borders: false, seas: false, rivers: false, lakes: false, deg: false, north: false, scale: false, markers: f.sites.map(([lon, lat]) => ({ lon, lat, r: 3.4, cls: 'site' })) };
  const { proj } = makeProjection(b);
  let svg = figure(b).match(/<svg[\s\S]*<\/svg>/)[0];
  let add = '<defs><marker id="fa" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="3.2" markerHeight="3.2" orient="auto"><path d="M0,0L10,5L0,10z" fill="#9b2c2c"/></marker></defs>';
  for (const [a, b2, c, d, w, bend = 0.12] of f.flows) {
    const [x1, y1] = proj([a, b2]), [x2, y2] = proj([c, d]);
    const mx = (x1 + x2) / 2 - (y2 - y1) * bend, my = (y1 + y2) / 2 + (x2 - x1) * bend;
    add += `<path d="M${r1(x1)},${r1(y1)}Q${r1(mx)},${r1(my)} ${r1(x2)},${r1(y2)}" fill="none" stroke="#9b2c2c" stroke-opacity=".82" stroke-width="${WIDTH[w]}" stroke-linecap="round" marker-end="url(#fa)"/>`;
  }
  svg = svg.replace('</svg>', `${add}</svg>`);
  return svg;
}

function conflictMap(blank) {
  const b = { ...base, markers: CONFLICT.map(([, lon, lat]) => ({ lon, lat, r: 4.2, cls: 'war' })) };
  const { proj } = makeProjection(b);
  let svg = figure(b).match(/<svg[\s\S]*<\/svg>/)[0];
  let add = '';
  const fs = 10.5;
  for (const [name, lon, lat, bx, by] of CONFLICT) {
    const [x, y] = proj([lon, lat]), [cx, cy] = proj([bx, by]);
    const w = Math.max(64, [...name].length * fs * 0.86 + 10), h = 17;
    // 이름 칸에서 분쟁 지역 점까지 잇는 선(칸 가장자리에서 시작)
    const ex = Math.max(cx - w / 2, Math.min(x, cx + w / 2)), ey = Math.max(cy - h / 2, Math.min(y, cy + h / 2));
    add += `<path d="M${r1(ex)},${r1(ey)}L${r1(x)},${r1(y)}" stroke="#555" stroke-width=".8" fill="none"/>`;
    add += `<rect x="${r1(cx - w / 2)}" y="${r1(cy - h / 2)}" width="${r1(w)}" height="${h}" rx="2" fill="#fff" stroke="#333" stroke-width=".9"/>`;
    if (!blank) add += `<text x="${r1(cx)}" y="${r1(cy + 3.8)}" font-size="${fs}" text-anchor="middle" font-weight="700" fill="#8a4a12">${name}</text>`;
  }
  svg = svg.replace('</svg>', `${add}</svg>`);
  return crop(svg, proj, 78, -58);
}

const browser = await chromium.launch();
async function shot(name, svg) {
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>${FONT}${CSS}
    body{margin:0} .fig-svg{width:1800px;display:block} .fig-svg .pin.site{fill:#3b3b3b;stroke:#fff;stroke-width:1} .fig-svg .pin.war{fill:#c2410c;stroke:#fff;stroke-width:1.2}</style></head><body>${svg}</body></html>`;
  const hp = join(OUT, `${name}.html`);
  writeFileSync(hp, html);
  const pg = await browser.newPage({ viewport: { width: 1800, height: 1200 }, deviceScaleFactor: 1 });
  await pg.goto(pathToFileURL(hp).href);
  await pg.evaluate(() => document.fonts.ready);
  await (await pg.$('svg')).screenshot({ path: join(OUT, `${name}.png`) });
  await pg.close();
  console.log('그림:', name);
}
for (const k of Object.keys(FUEL)) await shot(`zgs-${k}`, fuelMap(k).replace('<svg', '<svg class="fig-svg"'));
await shot('zgs-conflict-a', conflictMap(false).replace('<svg', '<svg class="fig-svg"'));
await shot('zgs-conflict-b', conflictMap(true).replace('<svg', '<svg class="fig-svg"'));
await browser.close();
