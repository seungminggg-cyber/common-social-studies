// 서운고 통사2 기말 한 장 요약(시험 전날 A4 한 장) → PDF·PNG (학교모의고사/out/, 저장소에 올리지 않음)
//   node 기출변형/주간지/content/seoun/final/onepage.mjs
// 넘침 검사: 세 단을 넘어 네 번째 단이 생기거나 쪽 아래로 넘치면 경고한다(그러면 내용을 줄인다).
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { mkdirSync } from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = (() => { try { return require('playwright'); } catch { return require('/opt/node-tools/node_modules/playwright'); } })();
const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, '../../../../학교모의고사/out');
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
const pg = await browser.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 2 });
await pg.goto(pathToFileURL(join(HERE, 'onepage.html')).href);
await pg.evaluate(() => document.fonts.ready);
const chk = await pg.evaluate(() => {
  const c = document.querySelector('.cols'); const p = document.querySelector('.page');
  const last = [...document.querySelectorAll('.page > *')].pop();
  return { colsOver: c.scrollWidth - c.clientWidth, pageOver: last.getBoundingClientRect().bottom - p.getBoundingClientRect().bottom,
    colsH: c.clientHeight, minFont: Math.min(...[...document.querySelectorAll('.page *')].map((e) => parseFloat(getComputedStyle(e).fontSize))) };
});
console.log(`단 넘침 ${chk.colsOver}px · 쪽 아래 여유 ${(-chk.pageOver).toFixed(1)}px · 가장 작은 글씨 ${(chk.minFont * 0.75).toFixed(2)}pt`);
if (chk.colsOver > 1) console.warn('경고: 세 단에 다 들어가지 않음 — 내용을 줄이세요');
if (chk.pageOver > 0) console.warn('경고: 쪽 아래로 넘침');
await pg.pdf({ path: join(OUT, '서운고-통사2-기말-한장요약.pdf'), preferCSSPageSize: true, printBackground: true });
await pg.screenshot({ path: join(OUT, '서운고-통사2-기말-한장요약.png'), clip: { x: 0, y: 0, width: 794, height: 1123 } });
console.log('→ 학교모의고사/out/서운고-통사2-기말-한장요약.pdf · .png');
await browser.close();
