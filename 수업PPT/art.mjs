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
const only = process.argv[2]; // 'icons' | 'faces' | 'maps' | 'charts' | 'draw' (없으면 모두)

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

// ── 손그림(분필 느낌 선): 시대별 교복, 녹는 아이스크림, 온도계 ──
if (!only || only === 'draw') {
  const W_ = hex('text'), Y_ = hex('yellow'), D_ = '#2B2B2B';
  const st = `stroke="${W_}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
  const head = `<circle cx="100" cy="62" r="30" fill="#111" ${st}/><path d="M88 100 L88 108 M112 100 L112 108" ${st}/>`;
  const hair = `<path d="M70 58 Q72 28 100 28 Q130 28 131 58 Q118 44 100 46 Q84 44 70 58 Z" fill="${W_}"/>`;
  const torso = (fill) => `<path d="M38 258 L46 136 Q50 112 82 106 L118 106 Q150 112 154 136 L162 258" fill="${fill}" ${st}/>`;
  const fig = (body, extra = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 262">${body}${extra}</svg>`;
  // ① 검정 교복 + 학생모(1970년대)
  add('draw-uni1', fig(torso(D_) + head
    + `<path d="M84 106 L84 92 L116 92 L116 106" fill="${D_}" ${st}/>`
    + [128, 154, 180, 206, 232].map((y) => `<circle cx="100" cy="${y}" r="5" fill="${Y_}"/>`).join('')
    + `<path d="M100 112 L100 256" stroke="${W_}" stroke-width="3"/>`
    + `<path d="M66 44 Q66 20 100 18 Q134 20 134 44 Z" fill="${D_}" ${st}/><path d="M62 46 Q100 64 142 46" fill="none" ${st}/><circle cx="100" cy="32" r="5" fill="${Y_}"/>`), 400, 524);
  // ② 교복 자율화(사복): 줄무늬 티셔츠
  add('draw-uni2', fig(torso('none') + head + hair
    + `<path d="M84 108 Q100 124 116 108" fill="none" ${st}/>`
    + [150, 180, 210, 240].map((y) => `<path d="M${48 - (y - 136) * 0.06} ${y} L${152 + (y - 136) * 0.06} ${y}" stroke="${Y_}" stroke-width="7"/>`).join('')), 400, 524);
  // ③ 블레이저 + 넥타이(1990년대~)
  add('draw-uni3', fig(torso(D_) + head + hair
    + `<path d="M84 106 L100 170 L116 106 Z" fill="${W_}"/>`
    + `<path d="M96 112 L104 112 L108 160 L100 172 L92 160 Z" fill="${Y_}"/>`
    + `<path d="M82 106 L100 186 L118 106" fill="none" ${st}/><path d="M100 186 L100 256" stroke="${W_}" stroke-width="3"/>`
    + `<rect x="120" y="140" width="22" height="6" fill="${Y_}"/>`), 400, 524);
  // ④ 요즘 생활복(후드 집업)
  add('draw-uni4', fig(`<path d="M58 112 Q48 60 100 24 Q152 60 142 112" fill="${D_}" ${st}/>` + torso(D_) + head + hair
    + `<path d="M100 112 L100 256" stroke="${Y_}" stroke-width="5"/>`
    + `<path d="M88 112 L84 150 M112 112 L116 150" ${st}/><circle cx="84" cy="154" r="4" fill="${W_}"/><circle cx="116" cy="154" r="4" fill="${W_}"/>`
    + `<path d="M58 206 L90 206 L90 236 L56 236 M142 206 L110 206 L110 236 L144 236" fill="none" ${st}/>`), 400, 524);
  // 배산임수(택리지의 좋은 터): 뒷산 · 마을 · 앞 물을 따로(같은 크기) → PPT에서 차례로 나타남
  const BW = 1600, BH = 760, vb = `viewBox="0 0 ${BW} ${BH}"`;
  add('draw-bs-mtn', `<svg xmlns="http://www.w3.org/2000/svg" ${vb}><path d="M0 430 L120 300 L230 360 L380 150 L520 300 L640 230 L800 60 L960 240 L1080 170 L1220 300 L1360 200 L1480 320 L1600 260 L1600 480 L0 480 Z" fill="#232323"/><path d="M0 430 L120 300 L230 360 L380 150 L520 300 L640 230 L800 60 L960 240 L1080 170 L1220 300 L1360 200 L1480 320 L1600 260" fill="none" ${st}/><path d="M800 60 L760 160 M800 60 L850 150 M380 150 L350 230" stroke="${W_}" stroke-width="4" opacity=".5"/>${[[200, 400], [330, 380], [560, 360], [1010, 330], [1150, 360], [1420, 380]].map(([x, y]) => `<path d="M${x} ${y} l-22 46 h44 Z M${x} ${y + 26} l-26 46 h52 Z" fill="${W_}" opacity=".75"/>`).join('')}</svg>`, BW, BH);
  const house = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-70 0 Q0 -46 70 0 L58 8 Q0 -26 -58 8 Z" fill="${W_}"/><rect x="-46" y="8" width="92" height="44" fill="#111" ${st}/><rect x="-12" y="22" width="24" height="30" fill="${Y_}"/></g>`;
  add('draw-bs-village', `<svg xmlns="http://www.w3.org/2000/svg" ${vb}>${[[520, 470, 1], [690, 455, 1.15], [870, 470, 1], [1040, 480, 0.9], [610, 545, 0.95], [800, 550, 1.05], [980, 548, 0.95]].map(([x, y, k]) => house(x, y, k)).join('')}<path d="M330 600 L1270 600" stroke="${W_}" stroke-width="4" stroke-dasharray="18 14" opacity=".6"/>${[380, 460, 1140, 1220].map((x) => `<path d="M${x} 560 q20 -30 40 0 M${x + 10} 585 q20 -30 40 0" fill="none" stroke="${W_}" stroke-width="4" opacity=".7"/>`).join('')}</svg>`, BW, BH);
  add('draw-bs-river', `<svg xmlns="http://www.w3.org/2000/svg" ${vb}><path d="M0 650 Q260 610 520 650 T1040 655 T1600 640 L1600 730 Q1300 700 1040 735 T520 730 T0 735 Z" fill="${Y_}" opacity=".9"/><path d="M120 690 q40 -16 80 0 M560 700 q40 -16 80 0 M1000 695 q40 -16 80 0 M1400 685 q40 -16 80 0" fill="none" stroke="#111" stroke-width="5" stroke-linecap="round"/></svg>`, BW, BH);
  // 물(상선약수): 계단 바위를 따라 낮은 곳으로 흐름
  add('draw-water', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 420"><path d="M20 80 H120 V170 H220 V260 H320 V350 H390" fill="none" ${st}/><path d="M20 70 H118 Q132 72 132 100 V160 H218 Q232 162 232 190 V250 H318 Q332 252 332 280 V340 H390" fill="none" stroke="${Y_}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="360" cy="378" rx="40" ry="10" fill="${Y_}"/></svg>`, 800, 840);
  // 녹는 아이스크림: 콘·아이스크림(본체)과 흘러내리는 방울(따로 → 떨어지게)
  const cone = `<path d="M60 120 L100 250 L140 120 Z" fill="#2B2B2B" ${st}/><clipPath id="cc"><path d="M60 120 L100 250 L140 120 Z"/></clipPath><g clip-path="url(#cc)"><path d="M70 150 L124 120 M80 182 L134 150 M90 214 L128 180 M76 122 L118 230 M96 120 L126 184" stroke="${W_}" stroke-width="3" opacity=".6"/></g>`;
  const scoop = `<path d="M48 124 Q40 70 100 56 Q160 70 152 124 Q146 140 138 128 Q130 150 120 130 Q110 158 100 132 Q88 146 80 130 Q70 150 62 128 Q54 138 48 124 Z" fill="${Y_}" ${st}/><path d="M78 82 Q92 72 104 76" fill="none" stroke="#111" stroke-width="5" stroke-linecap="round"/>`;
  add('draw-ice', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 300">${cone}${scoop}</svg>`, 400, 600);
  add('draw-drip', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 300"><path d="M64 128 Q60 176 66 196 Q72 210 76 194 Q78 170 72 128 Z" fill="${Y_}"/><path d="M128 128 Q126 200 132 224 Q138 240 142 222 Q144 190 138 128 Z" fill="${Y_}"/><ellipse cx="96" cy="292" rx="34" ry="7" fill="${Y_}"/></svg>`, 400, 600);
  // 온도계: 유리관과 수은 기둥(따로 → 아래에서 위로 차오르게)
  add('draw-thermo', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 300"><path d="M28 230 L28 28 Q28 10 40 10 Q52 10 52 28 L52 230" fill="none" ${st}/><circle cx="40" cy="254" r="26" fill="none" ${st}/>${[50, 90, 130, 170, 210].map((y) => `<path d="M56 ${y} L68 ${y}" stroke="${W_}" stroke-width="4"/>`).join('')}</svg>`, 160, 600);
  add('draw-merc', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 300"><rect x="34" y="22" width="12" height="230" rx="6" fill="${Y_}"/><circle cx="40" cy="254" r="19" fill="${Y_}"/></svg>`, 160, 600);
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
