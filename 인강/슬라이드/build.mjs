// 집강 빔 슬라이드를 PNG로 만든다 (Playwright, 1280×800을 2배 해상도로).
// 쓰는 법: node 인강/슬라이드/build.mjs
//   글꼴: PRETENDARD_DIR(woff2 폴더)를 주거나, 저장소에서 npm install 해 두면 node_modules/pretendard를 쓴다.
import { createRequire } from 'node:module';
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// playwright는 저장소 밖(전역)에 설치된 것도 찾도록 require로 불러온다
const { chromium } = createRequire(import.meta.url)('playwright');
const here = dirname(fileURLToPath(import.meta.url));
const fontDir = process.env.PRETENDARD_DIR || join(here, '../../node_modules/pretendard/dist/web/static/woff2');
if (!existsSync(join(fontDir, 'Pretendard-Regular.woff2'))) {
  console.error('Pretendard 글꼴을 찾지 못했다: ' + fontDir + '\n  → npm install 하거나 PRETENDARD_DIR을 지정한다.');
  process.exit(1);
}
const faces = [['Regular', 400], ['Medium', 500], ['SemiBold', 600], ['Bold', 700], ['ExtraBold', 800]]
  .filter(([n]) => existsSync(join(fontDir, `Pretendard-${n}.woff2`)))
  .map(([n, w]) => `@font-face{font-family:'Pretendard';font-weight:${w};src:url('${pathToFileURL(join(fontDir, `Pretendard-${n}.woff2`))}') format('woff2');}`)
  .join('\n');

const html = readFileSync(join(here, 'src/slides.html'), 'utf8').replace('</style>', faces + '\n</style>');
const SLIDES = [
  ['s1-units', '분석_1_단원별출제.png'],
  ['s2-climate', '분석_2_기후그래프읽는순서.png'],
  ['s3-map', 'OT_30강지도_빈판.png'],
  ['s3-map-marked', 'OT_30강지도_표시본.png'],
];

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 });
await page.setContent(html, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
for (const [id, file] of SLIDES) {
  await page.locator('#' + id).screenshot({ path: join(here, file) });
  console.log('만듦:', file);
}
await browser.close();
