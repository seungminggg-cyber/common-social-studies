// 작전고 통사2 기말 한 장 요약(A4) → out/작전고-통사2-기말-한장요약.pdf · .png (강사 요청 2026-12-07: 제목 한 줄만, 본문 그대로)
// 기출변형 폴더에서: node 주간지/content/jakjeon/final/onepage.mjs
// 내용은 onepage.html(같은 폴더). 3단이 넘치면(4단째가 생기면) 경고한다.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
const require = createRequire(import.meta.url);
const { chromium } = (() => { try { return require('playwright'); } catch { return require('/opt/node-tools/node_modules/playwright'); } })();
const ROOT = dirname(fileURLToPath(import.meta.url));
const OUT = join(ROOT, 'out');
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
const pg = await browser.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 2 });
await pg.goto(pathToFileURL(join(ROOT, 'onepage.html')).href);
await pg.evaluate(() => document.fonts.ready);
const m = await pg.evaluate(() => {
  const c = document.querySelector('.cols');
  const last = c.lastElementChild.getBoundingClientRect();
  const box = c.getBoundingClientRect();
  return { over: c.scrollWidth > c.clientWidth + 2, lastRight: last.right, boxRight: box.right, lastBottom: last.bottom, boxBottom: box.bottom };
});
console.log(m.over ? '넘침: 3단을 넘었다(줄일 것)' : `3단 안에 들어감 (마지막 블록 아래 끝 ${Math.round(m.boxBottom - m.lastBottom)}px 남음)`);
await pg.pdf({ path: join(OUT, '작전고-통사2-기말-한장요약.pdf'), preferCSSPageSize: true, printBackground: true });
await pg.screenshot({ path: join(OUT, '작전고-통사2-기말-한장요약.png'), fullPage: false });
await browser.close();
