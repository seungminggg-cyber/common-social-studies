// 시안 O(밤하늘 내지, 2026-12-14) 꾸밈 그림 만들기
//  - star-globe.png : 표지(유성우 G3)와 같은 별 지구(해안선 별자리 + 우리나라 금빛), 배경 투명
//  - night-stars.svg: 단원 첫머리·띠 제목 위에 흩뿌리는 작은 별(배경 투명)
// 실행: textbook 폴더에서 node tools/deco-night.mjs  → assets/deco/
import { writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { starGlobe } from '../../기출변형/cover/mmap-night2.js';
import { FILTERS, setSeed, rnd, f } from '../../기출변형/cover/mmap-fantasy.js';

const require = createRequire(import.meta.url);
const { chromium } = (() => { try { return require('playwright'); } catch { return require('/opt/node-tools/node_modules/playwright'); } })();
const OUT = join(dirname(fileURLToPath(import.meta.url)), '../assets/deco');

// 1) 별 지구: 표지와 같은 크기 비율(반지름 62)로 200×200 그림 가운데, 빛무리 반지름 96
setSeed(127);
const G = starGlobe('og', 100, 100, 62);
const globe = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="600" height="600"><defs>${FILTERS}${G.defs}</defs>${G.halo}${G.body}</svg>`;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 600, height: 600 } });
await page.setContent(`<html><body style="margin:0;background:transparent">${globe}</body></html>`);
await page.screenshot({ path: join(OUT, 'star-globe.png'), omitBackground: true, clip: { x: 0, y: 0, width: 600, height: 600 } });
await browser.close();

// 2) 작은 별: 200×60 칸에 점 별 + 반짝 별 몇 개(크기·밝기 제각각)
setSeed(2026);
let s = '';
for (let i = 0; i < 150; i++) {
  const x = rnd() * 200, y = rnd() * 60, r = 0.12 + rnd() ** 3 * 0.5, o = 0.35 + rnd() * 0.6;
  s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="#FFF6DC" opacity="${f(o)}"/>`;
}
for (let i = 0; i < 7; i++) {
  const x = rnd() * 200, y = rnd() * 60, r = 0.9 + rnd() * 0.8;
  s += `<path d="M${f(x)} ${f(y - r)} Q${f(x + r * 0.14)} ${f(y - r * 0.14)} ${f(x + r)} ${f(y)} Q${f(x + r * 0.14)} ${f(y + r * 0.14)} ${f(x)} ${f(y + r)} Q${f(x - r * 0.14)} ${f(y + r * 0.14)} ${f(x - r)} ${f(y)} Q${f(x - r * 0.14)} ${f(y - r * 0.14)} ${f(x)} ${f(y - r)}Z" fill="#FFE7B0" opacity=".9"/>`;
}
writeFileSync(join(OUT, 'night-stars.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 60" preserveAspectRatio="xMidYMid slice">${s}</svg>`);
console.log('assets/deco/star-globe.png, night-stars.svg');
