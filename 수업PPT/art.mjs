// 수업 PPT 그림 만들기 — 아이콘·사상가 동그라미 초상·지도·점 표시
// 실행: node art.mjs  →  out/art/*.png (+ 지도 좌표 out/art/map-*.json)
// 화면은 초록 칠판에 빔으로 쏜다: 검정 = 칠판 색 그대로. 그림은 투명 바탕 + 밝은 선.
// 네온 빛 번짐은 쓰지 않는다(강사가 네온 느낌을 싫어함, 2026-12-14). 분필로 그린 듯 깔끔한 선만.
// 아이콘: Tabler Icons(MIT, textbook/node_modules/@tabler/icons)
// 초상: 개념서와 같은 그림(textbook/assets/photos/ai/pt-*.jpg, 강사가 그림 AI로 그린 것)
// 지도: 개념서와 같은 Natural Earth '한국 관점' 경계(기출변형/cover/mmap-geo.js)
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { COLORS, ICONS, PORTRAITS, MAPS } from './palette.mjs';
import { d3, world, pathOf } from '../기출변형/cover/mmap-geo.js';

const require = createRequire(import.meta.url);
const { chromium } = (() => { try { return require('playwright'); } catch { return require('/opt/node22/lib/node_modules/playwright'); } })();
const ROOT = dirname(fileURLToPath(import.meta.url));
const OUT = join(ROOT, 'out/art');
mkdirSync(OUT, { recursive: true });
const TB = join(ROOT, '../textbook');
const ICON_DIR = join(TB, 'node_modules/@tabler/icons/icons/outline');
const only = process.argv[2]; // 'icons' | 'faces' | 'maps' (없으면 모두)

const jobs = []; // { name, svg, w, h }
const add = (name, svg, w, h) => jobs.push({ name, svg, w, h });
const hex = (k) => '#' + COLORS[{ cyan: 'neon', white: 'text' }[k] || k];

// ── 점 표시(목록 앞·지도 위치): 동그라미 두 겹 ──
if (!only || only === 'icons') {
  for (const k of ['cyan', 'mint', 'yellow', 'pink', 'white']) {
    const c = hex(k);
    add(`dot-${k}`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-12 -12 24 24"><circle r="9.5" fill="none" stroke="${c}" stroke-width="1.4" opacity=".55"/><circle r="4.6" fill="${c}"/></svg>`, 240, 240);
  }
  // ── 아이콘: 선만(빛 번짐 없음) ──
  const inner = (name) => readFileSync(join(ICON_DIR, `${name}.svg`), 'utf8')
    .replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '')
    .replace(/<path stroke="none" d="M0 0h24v24H0z" fill="none"\s*\/>/, '');
  for (const [name, cols] of Object.entries(ICONS)) {
    const body = inner(name);
    for (const k of cols) {
      add(`ic-${name}-${k}`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 -1 26 26"><g fill="none" stroke="${hex(k)}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`, 300, 300);
    }
  }
}

// ── 사상가 초상: 동그라미로 자르고 가는 테두리 ──
if (!only || only === 'faces') {
  for (const [id, col] of Object.entries(PORTRAITS)) {
    const b64 = readFileSync(join(TB, `assets/photos/ai/pt-${id}.jpg`)).toString('base64');
    add(`face-${id}`, `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 100 100"><defs><clipPath id="c"><circle cx="50" cy="50" r="46"/></clipPath></defs>
      <image href="data:image/jpeg;base64,${b64}" x="2" y="2" width="96" height="96" clip-path="url(#c)" preserveAspectRatio="xMidYMid slice"/>
      <circle cx="50" cy="50" r="47.2" fill="none" stroke="${hex(col)}" stroke-width="2.2"/></svg>`, 520, 520);
  }
}

// ── 지도: 바다는 투명(칠판 색), 땅은 옅은 면 + 밝은 해안선, 나라 경계는 점선 ──
//   표시할 곳의 화면 위치(0~1)를 json으로 함께 저장 → build에서 PPT 글자·화살표를 그 위에 올린다.
if (!only || only === 'maps') {
  const W = world('50m');
  for (const [name, m] of Object.entries(MAPS)) {
    const [w, h] = m.size;
    const [lon0, lat0, lon1, lat1] = m.bbox;
    const proj = d3.geoMercator().fitExtent([[0, 0], [w, h]], { type: 'MultiPoint', coordinates: [[lon0, lat0], [lon1, lat0], [lon1, lat1], [lon0, lat1], [(lon0 + lon1) / 2, lat1], [(lon0 + lon1) / 2, lat0]] });
    const land = pathOf(proj, W.land), bord = pathOf(proj, W.borders);
    const hot = (m.hot || []).map((iso) => pathOf(proj, { type: 'FeatureCollection', features: W.countries.features.filter((f) => f.properties.iso === iso) })).join(' ');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">
      <path d="${land}" fill="#${COLORS.land}" stroke="#${COLORS.coast}" stroke-width="${m.coast ?? 1.6}" stroke-linejoin="round"/>
      ${hot ? `<path d="${hot}" fill="#${COLORS.landHot}" stroke="#${COLORS.mint}" stroke-width="2"/>` : ''}
      <path d="${bord}" fill="none" stroke="#${COLORS.coast}" stroke-width="${m.border ?? 1}" stroke-dasharray="4 4" opacity=".7"/></svg>`;
    add(`map-${name}`, svg, w * (m.scale || 2), h * (m.scale || 2));
    const pts = Object.fromEntries(Object.entries(m.points || {}).map(([k, ll]) => { const [x, y] = proj(ll); return [k, [+(x / w).toFixed(4), +(y / h).toFixed(4)]]; }));
    writeFileSync(join(OUT, `map-${name}.json`), JSON.stringify({ aspect: w / h, points: pts }, null, 1));
  }
}

// ── 한 장에 모아 그린 뒤 하나씩 잘라 저장 ──
const html = `<!doctype html><html><head><meta charset="utf-8"><style>body{margin:0;background:transparent}.a{display:block;margin:0 0 4px 0}</style></head><body>
${jobs.map((j, i) => `<div class="a" id="a${i}" style="width:${j.w}px;height:${j.h}px">${j.svg.replace('<svg ', `<svg width="${j.w}" height="${j.h}" `)}</div>`).join('\n')}
</body></html>`;
const tmp = join(OUT, '_art.html');
writeFileSync(tmp, html);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 2400, height: 1400 } });
await page.goto(pathToFileURL(tmp).href);
for (let i = 0; i < jobs.length; i++) {
  await page.locator(`#a${i}`).screenshot({ path: join(OUT, `${jobs[i].name}.png`), omitBackground: true });
}
await browser.close();
console.log(`그림 ${jobs.length}개 → ${OUT}`);
