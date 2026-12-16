// 리브 수능 특강 OT — 그림 만들기 (아이콘·MINT 로고·교재 표지)
// 실행: node art.mjs  →  out/art/*.png, *.jpg
//   교재 표지는 먼저 기출변형 폴더에서: node cover/build-cover.mjs mmapfinal  (MINIMAP 통합사회1·2 앞표지)
// 아이콘: Tabler Icons(MIT, textbook/node_modules/@tabler/icons) — 밝은 바탕용이라 빛 번짐 없이 굵은 선으로
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { layout, drawNeon, neonExtent, neonFilter } from '../기출변형/cover/mm-letters.js';
import { COLORS, ICONS } from './palette.mjs';
const require = createRequire(import.meta.url);
const { chromium } = (() => { try { return require('playwright'); } catch { return require('/opt/node22/lib/node_modules/playwright'); } })();
const ROOT = dirname(fileURLToPath(import.meta.url));
const OUT = join(ROOT, 'out/art');
mkdirSync(OUT, { recursive: true });
const ICON_DIR = join(ROOT, '../textbook/node_modules/@tabler/icons/icons/outline');
const jobs = []; // { name, svg, w, h, type }
const add = (name, svg, w, h, type = 'png') => jobs.push({ name, svg, w, h, type });

// ── 아이콘: 굵은 선(빔에서 가는 선은 흐려진다) ──
const inner = (name) => readFileSync(join(ICON_DIR, `${name}.svg`), 'utf8')
  .replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '')
  .replace(/<path stroke="none" d="M0 0h24v24H0z" fill="none"\s*\/>/, '');
for (const [name, cols] of Object.entries(ICONS)) {
  const body = inner(name);
  for (const k of cols) {
    add(`ic-${name}-${k}`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 -1 26 26"><g fill="none" stroke="#${COLORS[k]}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`, 256, 256);
  }
}

// ── 주간지 MINT 표지 대신 쓰는 카드: 남색 바탕 + 네온 MINT 글자(미니맵 글자 모양) ──
{
  const lay = layout('MIN', { s: 8, d: 9, wf: 1 }, 18);
  const tw = 70, tx = lay.width + 18;
  lay.glyphs.push({ ch: 'T', x: tx, w: tw, polys: [], lines: [[[0, 0], [tw, 0]], [[tw / 2, 0], [tw / 2, 100]]] });
  lay.width = tx + tw;
  const [lo, hi] = neonExtent(lay, 9);
  const lw = hi - lo, W = 400, H = 566; // A4 비율 카드
  const sc = (W * 0.72) / lw, gx = (W - lw * sc) / 2 - lo * sc, gy = H * 0.36;
  add('mint-card', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}"><defs>${neonFilter('nb', 4)}</defs>
    <rect width="${W}" height="${H}" fill="#06182B"/>
    <g transform="translate(${gx} ${gy}) scale(${sc})">${drawNeon(lay, { w: 9, glow: '#7CFFB2', blurId: 'nb' })}</g>
    <text x="${W / 2}" y="${H * 0.24}" text-anchor="middle" font-family="Pretendard" font-weight="700" font-size="30" fill="#BFFFE0" letter-spacing="6">주간지</text>
    <text x="${W / 2}" y="${H * 0.66}" text-anchor="middle" font-family="Pretendard" font-weight="600" font-size="24" fill="#D8E6F0">하루 30분 · 매일</text>
    <text x="${W / 2}" y="${H * 0.73}" text-anchor="middle" font-family="Pretendard" font-weight="600" font-size="24" fill="#D8E6F0">빈칸 → O/X → 사료 → 실전</text>
    <rect x="${W * 0.08}" y="${H * 0.86}" width="${W * 0.84}" height="3" fill="#7CFFB2" opacity=".7"/>
    <text x="${W / 2}" y="${H * 0.93}" text-anchor="middle" font-family="Pretendard" font-weight="700" font-size="22" fill="#7CFFB2">통합사회 이승민</text></svg>`, 800, 1132, 'jpeg');
}

// ── 한 장에 모아 그린 뒤 하나씩 잘라 저장 ──
const fontDir = join(ROOT, '../node_modules/pretendard/dist/web/static/woff2');
const fontCss = existsSync(fontDir) ? [['Regular', 400], ['SemiBold', 600], ['Bold', 700]].map(([n, w]) => `@font-face{font-family:Pretendard;font-weight:${w};src:url(${pathToFileURL(join(fontDir, `Pretendard-${n}.woff2`)).href})}`).join('') : '';
const html = `<!doctype html><html><head><meta charset="utf-8"><style>${fontCss}body{margin:0;background:transparent}.a{display:block;margin:0 0 4px 0}</style></head><body>
${jobs.map((j, i) => `<div class="a" id="a${i}" style="width:${j.w}px;height:${j.h}px">${j.svg.replace('<svg ', `<svg width="${j.w}" height="${j.h}" `)}</div>`).join('\n')}
</body></html>`;
const tmp = join(OUT, '_art.html');
writeFileSync(tmp, html);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 2000, height: 1200 } });
await page.goto(pathToFileURL(tmp).href);
await page.evaluate(() => document.fonts.ready);
for (let i = 0; i < jobs.length; i++) {
  const j = jobs[i];
  await page.locator(`#a${i}`).screenshot(j.type === 'jpeg' ? { path: join(OUT, `${j.name}.jpg`), type: 'jpeg', quality: 90 } : { path: join(OUT, `${j.name}.png`), omitBackground: true });
}
await browser.close();
console.log(`그림 ${jobs.length}개 → ${OUT}`);
