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
import { COLORS, ICONS, PORTRAITS, MAPS, CHARTS } from './palette.mjs';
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
  for (const k of ['white', 'yellow', 'dim']) {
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
      add(`ic-${name}-${k}`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 -1 26 26"><g fill="none" stroke="${hex(k)}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`, 300, 300);
    }
  }
}

// ── 표지용 빛 번짐(둥근 그러데이션) ──
if (!only || only === 'icons') {
  for (const [k, c] of Object.entries({ gold: COLORS.yellow, blue: '4A6BFF' })) {
    add(`glow-${k}`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><radialGradient id="g"><stop offset="0" stop-color="#${c}" stop-opacity=".55"/><stop offset=".45" stop-color="#${c}" stop-opacity=".18"/><stop offset="1" stop-color="#${c}" stop-opacity="0"/></radialGradient></defs><circle cx="50" cy="50" r="50" fill="url(#g)"/></svg>`, 600, 600);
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
      ${hot ? `<path d="${hot}" fill="#${COLORS.landHot}" stroke="#${COLORS.yellow}" stroke-width="2.4"/>` : ''}
      <path d="${bord}" fill="none" stroke="#${COLORS.coast}" stroke-width="${m.border ?? 1}" stroke-dasharray="4 4" opacity=".7"/></svg>`;
    add(`map-${name}`, svg, w * (m.scale || 2), h * (m.scale || 2));
    const pts = Object.fromEntries(Object.entries(m.points || {}).map(([k, ll]) => { const [x, y] = proj(ll); return [k, [+(x / w).toFixed(4), +(y / h).toFixed(4)]]; }));
    writeFileSync(join(OUT, `map-${name}.json`), JSON.stringify({ aspect: w / h, points: pts }, null, 1));
  }
}

// ── 꺾은선 그래프: 축(글자 포함)과 선을 따로 PNG로(같은 크기) → PPT에서 선을 하나씩 닦아내기로 그린다 ──
//   chart-<이름>.json: 그림 비율과 그림 안 그래프 칸 위치(0~1) → PPT에서 끝 이름표를 올림
if (!only || only === 'charts') {
  const smooth = (pts) => { // 지나가는 점을 부드럽게(Catmull-Rom → 베지어)
    let d = `M ${pts[0][0]} ${pts[0][1]}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += ` C ${c1.map((v) => v.toFixed(1)).join(' ')} ${c2.map((v) => v.toFixed(1)).join(' ')} ${p2.map((v) => v.toFixed(1)).join(' ')}`;
    }
    return d;
  };
  for (const [name, c] of Object.entries(CHARTS)) {
    const [w, h] = c.size, L = 90, R = 30, T = 30, B = 80;
    const X = (v) => L + (v / c.xmax) * (w - L - R), Y = (v) => h - B - (v / c.ymax) * (h - T - B);
    const font = `font-family="Pretendard" font-weight="700" fill="#${COLORS.sub}"`;
    const vl = (c.vlines || []).map(([v, t]) => `<line x1="${X(v)}" y1="${T}" x2="${X(v)}" y2="${h - B}" stroke="#${COLORS.sub}" stroke-width="2" stroke-dasharray="7 7"/><text x="${X(v)}" y="${h - B + 32}" font-size="24" text-anchor="middle" ${font}>${t}</text>`).join('');
    const axes = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><g stroke="#${COLORS.text}" stroke-width="3" fill="none"><path d="M ${L} ${T - 10} L ${L} ${h - B} L ${w - R + 10} ${h - B}"/></g>
      <path d="M ${L - 9} ${T + 4} L ${L} ${T - 12} L ${L + 9} ${T + 4} Z M ${w - R - 4} ${h - B - 9} L ${w - R + 12} ${h - B} L ${w - R - 4} ${h - B + 9} Z" fill="#${COLORS.text}"/>
      ${vl}<text x="${w - R}" y="${h - B + 64}" font-size="26" text-anchor="end" ${font}>${c.xlabel}</text>
      <text x="${L - 14}" y="${T + 18}" font-size="26" text-anchor="end" ${font}>${c.ylabel}</text></svg>`;
    add(`chart-${name}-axes`, axes, w, h);
    c.series.forEach((sr, i) => add(`chart-${name}-s${i}`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><path d="${smooth(sr.pts.map(([x, y]) => [X(x), Y(y)]))}" fill="none" stroke="#${COLORS[sr.color]}" stroke-width="7" stroke-linecap="round"/></svg>`, w, h));
    writeFileSync(join(OUT, `chart-${name}.json`), JSON.stringify({ aspect: w / h, ends: c.series.map((sr) => { const [x, y] = sr.pts.at(-1); return [+(X(x) / w).toFixed(4), +(Y(y) / h).toFixed(4)]; }) }));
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
