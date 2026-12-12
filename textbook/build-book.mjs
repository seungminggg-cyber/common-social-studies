// 통합본 만들기: Ⅰ~Ⅴ 대단원을 한 권의 개념서로 + 별책 정답과 해설
//
//   node build-book.mjs            학생용 개념서, 교사용 개념서, 정답과 해설 (PDF 3개)
//   node build-book.mjs png        쪽 그림(PNG)도 저장 (out/png/book-*.png)
//   node build-book.mjs student    학생용만 (teacher, answers 도 따로 고를 수 있음)
//   node build-book.mjs t2         통합사회2 (기본은 통합사회1)
//   node build-book.mjs mm [t2]    MINIMAP 완성본 본문(학생용): 속표지·대단원 간지를 MINIMAP 표지 디자인으로, 인쇄용 TrueType 글꼴
//                                  → out/MINIMAP-통합사회1-본문.pdf + MINIMAP-통합사회1-쪽.json(간지 표의 쪽 번호, 도련 낱장 간지용)
//   node build-book.mjs sn t1|t2 [student|teacher|answers] [png]
//                                  수능 MINIMAP(수능판, content/_book/sn-t1.js·sn-t2.js) → out/수능MINIMAP-통합사회2-학생용.pdf …
//                                  앞쪽 '2028 수능 예시문항 한눈에', 뒤쪽 '사상가 한눈에'·'자료 읽기 기술 모음'(lib/sn-book.js),
//                                  문항 배치는 각 대단원 책의 order.json 그대로(lib/sn-order.js)
//   node build-book.mjs mm sn t2   수능 MINIMAP 완성본 본문 → out/수능MINIMAP-통합사회2-본문.pdf + -쪽.json
//                                  + 표지 견본(앞표지와 같은 그림에 '수능' 이름표) out/수능MINIMAP-통합사회2-표지견본.pdf·png
//                                  title 을 더 주면 그 속표지를 본문 첫 쪽에도 넣는다(내신판 완성본은 속표지를 뺐다)
//
// 결과: out/통합사회1-개념서-학생용.pdf, out/통합사회1-개념서-교사용.pdf, out/통합사회1-정답과해설.pdf (t2 면 통합사회2-…)
// 양면 인쇄용: 간지는 늘 오른쪽(홀수) 쪽에 오고, 필요하면 앞에 메모 쪽이 들어간다.
// 교사용은 빈칸과 정답이 채워져 있고, 쪽 번호가 학생용과 같다(해설은 별책에만 있음).
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync, readdirSync, unlinkSync, existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { renderFull } from './lib/render.js';
import { ensureTerrain } from './lib/terrain.js';
import { applySnOrder } from './lib/sn-order.js';
import { snPrepare, snExtras } from './lib/sn-book.js';

const require = createRequire(import.meta.url);
const { chromium } = (() => {
  try { return require('playwright'); } catch { return require('/opt/node-tools/node_modules/playwright'); }
})();

const ROOT = dirname(fileURLToPath(import.meta.url));
const OUT = join(ROOT, 'out');
const args = process.argv.slice(2);
// 어느 책을 만들지: 기본은 통합사회1, t2 를 주면 통합사회2. sn 을 주면 수능 MINIMAP(수능판)
const snMode = args.includes('sn');
const { default: full } = await import(`./content/_book/${snMode ? 'sn-' : ''}${args.includes('t2') ? 't2' : 't1'}.js`);
let extra = null;
if (snMode) { // 문항 순서(order.json) → 쌍둥이·사상가 카드에 쪽 찾기 id → 앞뒤 쪽
  full.chapters.forEach((ch, i) => applySnOrder(ch, full.chapterIds[i], ROOT));
  extra = snExtras(full, snPrepare(full));
}
const PRE_NAME = snMode ? '수능MINIMAP' : 'MINIMAP'; // 완성본·결과 파일 이름 앞머리
// 디자인 견본용(2026-12-12): only=04 → 그 중단원 하나만, 앞뒤 쪽(표지·차례·간지·출처) 없이
const only = (args.find((a) => a.startsWith('only=')) || '').slice(5);
if (only) {
  full.chapters = full.chapters.filter((ch) => ch.units.some((u) => u.no === only)).map((ch) => ({ ...ch, units: ch.units.filter((u) => u.no === only) }));
  if (!full.chapters.length) { console.error(`중단원 ${only}이 없습니다`); process.exit(1); }
  full.sampleOnly = true;
  extra = null;
}
const wantPng = args.includes('png');
// 문제 글꼴 후보(2026-12-12): qf=maru|hcr|line → 시안 L 문제 쪽 글꼴만 바꿔 본다
const qf = (args.find((a) => a.startsWith('qf=')) || '').slice(3) || null;
ensureTerrain(full); // 지형도 바탕 그림이 없으면 만든다
const theme = ['b', 'd', 'i', 'j', 'k', 'l', 'm', 'n'].find((t) => args.includes(t)) || 'h'; // 디자인: 기본은 시안 H(편집 디자인형, 2026-11 강사 확정), d·b를 주면 예전 시안, i는 시중 교재형 견본(2026-11-30)
const picked = ['student', 'teacher', 'answers'].filter((k) => args.includes(k));
const mmMode = args.includes('mm');
const jobs = mmMode ? ['student'] : picked.length ? picked : ['student', 'teacher', 'answers'];

// MINIMAP 완성본(2026-11-07): 표지·간지 디자인은 기출변형/cover/(시리즈 표지 폴더)에 있다
let mmOpt = null, mmHead = '';
if (mmMode) {
  const COVER = join(ROOT, '../기출변형/cover');
  const { mmapTitlePage, mmapChapterLeft, mmapChapterRight, chapterInfo, MMAP_DIV_CSS } = await import(pathToFileURL(join(COVER, 'mmap-div.js')).href);
  const { MMAP } = await import(pathToFileURL(join(COVER, 'mm-data.js')).href);
  const v = MMAP.vols.find((x) => x.subject === full.subject);
  // 인쇄용 글꼴: KoPub OTF·Pretendard 가변 글꼴은 PDF에 Type 3으로 들어가므로 TrueType으로 바꿔 쓴다(기출변형 cover/otf2ttf.py가 만든 것)
  const TTF = join(ROOT, '../기출변형/out/cover/fonts'), PRE = join(ROOT, 'node_modules/pretendard/dist/public/static/alternative');
  if (!existsSync(join(TTF, 'KoPubWorld-Dotum-Bold.ttf'))) { console.error('TrueType 글꼴이 없습니다 → 기출변형 폴더에서 python3 cover/otf2ttf.py'); process.exit(1); }
  const faces = [['Dotum', 300, 'Light'], ['Dotum', 400, 'Medium'], ['Dotum', 700, 'Bold'], ['Batang', 300, 'Light'], ['Batang', 400, 'Medium'], ['Batang', 700, 'Bold']]
    .map(([fam, w, n]) => `@font-face{font-family:'KoPubWorld ${fam}';font-weight:${w};src:url('file://${TTF}/KoPubWorld-${fam}-${n}.ttf');}`)
    .concat([[300, 'Light'], [400, 'Regular'], [500, 'Medium'], [600, 'SemiBold'], [700, 'Bold'], [800, 'ExtraBold']].map(([w, n]) => `@font-face{font-family:'Pretendard Variable';font-weight:${w};src:url('file://${PRE}/Pretendard-${n}.ttf');}`))
    // 표지와 같은 그림을 쓰는 속표지는 글꼴 이름 'KoPub Dotum'을 쓴다
    .concat([['Dotum', 300, 'Light'], ['Dotum', 500, 'Medium'], ['Dotum', 700, 'Bold'], ['Batang', 300, 'Light'], ['Batang', 500, 'Medium'], ['Batang', 700, 'Bold']].map(([fam, w, n]) => `@font-face{font-family:'KoPub ${fam}';font-weight:${w};src:url('file://${TTF}/KoPubWorld-${fam}-${n}.ttf');}`))
    .join('\n');
  mmHead = `<style>${faces}\n${MMAP_DIV_CSS}</style>`;
  // 대단원 간지는 두 쪽 펼침(2026-11-07 강사): 왼쪽 쪽 = 네온 번호 + 지구본, 오른쪽 쪽 = 대단원 이름·중단원 표·핵심 개념
  mmOpt = {
    title: () => mmapTitlePage(v, { sn: snMode }),
    withTitle: snMode && args.includes('title'), // 수능판 표지 견본을 본문 첫 쪽에도 넣어 볼 때만
    chapterLeft: (ch, ci) => mmapChapterLeft(v, chapterInfo(ch, ci), { uid: `c${ci}` }),
    chapterRight: (ch, ci, d) => mmapChapterRight(v, chapterInfo(ch, ci), { keys: d.keys || [], uid: `c${ci}` }),
  };
}

// 시안 B 배치 (개념 1단, 개념 확인 1단, 수능형 문제·정답 2단)
// 개념 확인은 늘 새 쪽에서 시작(개념 부분과 나눔), 정리 노트·오답 노트 옆 안내 문구는 뺀다(2026-11 강사 피드백)
// MINIMAP 완성본(mm)은 쪽수를 줄이려고 개념 확인을 두 단으로(새 쪽에서 시작하는 것은 같음, 2026-11-07 강사)
const layout = { concept: 1, summary: 1, check: mmMode ? 2 : 1, exam: 2, answers: 2, credits: 2, soft: ['exam'], ...(mmMode ? { softRegion: ['exam'] } : {}), memoPrompt: false, keepTerms: true, ...(['h', 'i', 'j', 'k', 'l', 'm', 'n'].includes(theme) ? { memoMin: 0.4, spreadMax: 9 } : {}), ...(['m', 'n'].includes(theme) ? { wrongTable: true, noClip: true, memoMin: 0.3 } : {}) };
const NAMES = { student: '개념서-학생용', teacher: '개념서-교사용', answers: '정답과해설' };
const paginateJs = readFileSync(join(ROOT, 'lib/paginate.js'), 'utf8');

mkdirSync(join(OUT, 'png'), { recursive: true });
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 900, height: 1200 }, deviceScaleFactor: 2 });
let failed = false;
const pageCounts = {};

for (const job of jobs) {
  const part = job === 'answers' ? 'answers' : 'book';
  const mode = job === 'teacher' ? 'teacher' : job === 'answers' ? 'teacher' : 'student';
  // 별책은 대단원을 새 쪽에서 시작하지 않고 이어 붙인다 (자리가 넉넉할 때)
  let html = renderFull(full, { mode, layout: part === 'answers' ? { ...layout, soft: ['answers'] } : layout, paginateJs, part, theme, mm: mmOpt, extra: part === 'book' ? extra : null, qf });
  if (mmMode) html = html.replace(/@font-face \{ font-family: 'Pretendard Variable';[^}]*\}/, '').replace('</head>', `${mmHead}</head>`);
  const base = only ? `sample-${theme}${qf ? `-${qf}` : ''}-${job}` : `${snMode ? 'snbook' : 'book'}-${job}`;
  const htmlPath = join(OUT, `${base}.html`);
  writeFileSync(htmlPath, html);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => { console.error(`[${job}] 페이지 오류:`, e.message); failed = true; });
  await page.goto(pathToFileURL(htmlPath).href);
  await page.waitForFunction(() => window.PAGINATED === true, null, { timeout: 300000 });
  const { pages, warn } = await page.evaluate(() => ({ pages: window.PAGES, warn: window.WARN }));
  if (warn.length) console.warn(`[${job}] 경고:\n  ` + warn.join('\n  '));
  const pdf = join(OUT, only ? `${PRE_NAME}-${full.subject}-${only}-시안${theme.toUpperCase()}${qf ? `-글꼴${qf}` : ''}-${NAMES[job].replace('개념서-', '')}.pdf` : mmMode ? `${PRE_NAME}-${full.subject}-본문.pdf` : snMode ? `${PRE_NAME}-${full.subject}-${NAMES[job].replace('개념서-', '')}.pdf` : `${full.subject}-${NAMES[job]}.pdf`);
  if (mmMode && !only) { // 간지 표의 쪽 번호(중단원 u01…, 대단원 ch0…) → 도련 낱장 간지에 같은 번호를 쓴다
    const pg = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll('[id]')].filter((el) => /^(u\d+|ch\d)$/.test(el.id)).map((el) => [el.id, +el.closest('.page')?.querySelector('.folio span')?.textContent || null])));
    writeFileSync(join(OUT, `${PRE_NAME}-${full.subject}-쪽.json`), JSON.stringify(pg, null, 1));
  }
  await page.pdf({ path: pdf, preferCSSPageSize: true, printBackground: true, timeout: 0 });
  if (wantPng) {
    for (const f of readdirSync(join(OUT, 'png'))) if (f.startsWith(`${base}-`)) unlinkSync(join(OUT, 'png', f));
    const els = await page.$$('.page');
    for (let i = 0; i < els.length; i++) await els[i].screenshot({ path: join(OUT, 'png', `${base}-${String(i + 1).padStart(3, '0')}.png`) });
  }
  pageCounts[job] = pages;
  console.log(`${job}: ${pages}쪽 → ${pdf}`);
  await page.close();
}
// 수능판 완성본: 표지 견본(앞표지와 같은 그림 + '수능' 이름표) — 최종 표지는 강사가 고른 뒤 기출변형/cover에서 만든다
if (mmMode && snMode && !only) {
  const html = `<!doctype html><html lang="ko"><head><meta charset="utf-8">${mmHead}<style>@page { size: 210mm 297mm; margin: 0; } body { margin: 0; }
    .sheet { position: relative; width: 210mm; height: 297mm; overflow: hidden; }</style></head><body><div class="sheet">${mmOpt.title()}</div></body></html>`;
  const htmlPath = join(OUT, 'snbook-cover.html');
  writeFileSync(htmlPath, html);
  const page = await ctx.newPage();
  await page.goto(pathToFileURL(htmlPath).href);
  await page.evaluate(() => document.fonts.ready);
  const pdf = join(OUT, `${PRE_NAME}-${full.subject}-표지견본.pdf`);
  await page.pdf({ path: pdf, preferCSSPageSize: true, printBackground: true });
  await (await page.$('.sheet')).screenshot({ path: join(OUT, `${PRE_NAME}-${full.subject}-표지견본.png`) });
  console.log(`표지 견본 → ${pdf}`);
  await page.close();
}
await browser.close();
if (pageCounts.student && pageCounts.teacher && pageCounts.student !== pageCounts.teacher) {
  console.warn(`주의: 학생용(${pageCounts.student}쪽)과 교사용(${pageCounts.teacher}쪽)의 쪽 수가 다릅니다.`);
}
if (failed) process.exit(1);
