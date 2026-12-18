// 내신 정규반 돌아보기 카드 → PDF(A4 한 쪽) + 미리보기 PNG
// 만들기: NODE_PATH=/opt/node-tools/node_modules node 수업운영/후기카드/build.mjs   → 수업운영/후기카드/out/ (playwright가 전역에 있을 때)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { mkdirSync } from 'node:fs';

const dir = dirname(fileURLToPath(import.meta.url));
const out = join(dir, 'out');
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 2 });
await page.goto(pathToFileURL(join(dir, 'card.html')).href, { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);

// 넘침 검사: 쪽 안 내용이 쪽 높이를 넘으면 알림
const over = await page.evaluate(() => [...document.querySelectorAll('.page')].map((p, i) => {
  const r = p.getBoundingClientRect();
  const bottom = Math.max(...[...p.querySelectorAll('*')].map(e => e.getBoundingClientRect().bottom));
  return { page: i + 1, spare: Math.round(r.bottom - bottom) };
}));
console.log('쪽별 아래 여백(px):', over);

await page.pdf({ path: join(out, '내신정규반-돌아보기-카드.pdf'), format: 'A4', printBackground: true, preferCSSPageSize: true });
const pages = await page.$$('.page');
for (let i = 0; i < pages.length; i++) await pages[i].screenshot({ path: join(out, `미리보기-${i + 1}.png`) });
await browser.close();
console.log('완료:', out);
