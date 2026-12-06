// 계양고 2학기 기말 직전 보강(직보) — '기출유사' 시험지 만들기 (2026-12-06)
//
//   node 기출변형/주간지/content/gyeyang/final/build.mjs [2] [png]   (2 = 2회: final2-a.js·final2-b.js, 28문항)
//   → final/out/계양고-직보-기출유사-문제.pdf · -정답과해설.pdf(교사용: 출제 근거·기출 유형·예상 오답률)
//
// 학교모의고사/build.mjs를 복사해 고친 것: 배점이 문항마다 다름(계양고 기출처럼 소수 한 자리, 합 100),
// 정답과 해설에 출제 근거(학습지 쪽)·계양고 기출 유형·예상 오답률을 싣는다. 공통 파일은 고치지 않는다.
// 문항: final-a.js(01~13, Ⅲ) + final-b.js(14~25, Ⅳ·Ⅴ-2·3). 결과 PDF는 저장소에 올리지 않는다(out/는 .gitignore).
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join, relative } from 'node:path';

const ROOT = dirname(fileURLToPath(import.meta.url));
const REPO = join(ROOT, '../../../../..');
const WB = join(REPO, '기출변형');
const { inl } = await import(pathToFileURL(join(REPO, 'textbook/lib/render.js')).href);
const { ensureTerrain } = await import(pathToFileURL(join(REPO, 'textbook/lib/terrain.js')).href);
const { UNITS } = await import(pathToFileURL(join(WB, 'lib/units.js')).href);
const { questionHtml } = await import(pathToFileURL(join(WB, 'lib/wb-render.js')).href);
const { bigMapText, cleanLabels, numberFigures } = await import(pathToFileURL(join(WB, 'lib/prep.js')).href);

const require = createRequire(import.meta.url);
const { chromium } = (() => { try { return require('playwright'); } catch { return require('/opt/node-tools/node_modules/playwright'); } })();
const wantPng = process.argv.includes('png');
const R2 = process.argv.includes('2');
const NQ = R2 ? 28 : 25;
const OUT = join(ROOT, 'out');
mkdirSync(OUT, { recursive: true });

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const two = (n) => String(n).padStart(2, '0');
const CIRCLED = ['①', '②', '③', '④', '⑤'];
const SC = { name: '계양고', range: '통합사회2 Ⅲ·Ⅳ, Ⅴ-2·3', units: ['07', '08', '09', '10', '11', '12', '13', '15', '16'] };
const TITLE = R2 ? '기말 직보 · 기출유사 2회' : '기말 직보 · 기출유사';

// ── 문항 모으기 ──
const load = async (f) => (await import(pathToFileURL(join(ROOT, f)).href)).default.questions;
const qsAll = R2 ? [...(await load('final2-a.js')), ...(await load('final2-b.js'))] : [...(await load('final-a.js')), ...(await load('final-b.js'))];
{
  const msg = [];
  if (qsAll.length !== NQ) msg.push(`문항 ${qsAll.length}개(계획 ${NQ})`);
  const sum = Math.round(qsAll.reduce((s, q) => s + q.points, 0) * 10) / 10;
  if (sum !== 100) msg.push(`배점 합 ${sum}(계획 100)`);
  const out = qsAll.filter((q) => !SC.units.includes(q.unit.slice(3))).map((q) => q.id);
  if (out.length) msg.push(`범위 밖 단원: ${out.join(', ')}`);
  for (let i = 2; i < qsAll.length; i++) if (qsAll[i].answer === qsAll[i - 1].answer && qsAll[i].answer === qsAll[i - 2].answer) msg.push(`정답 3번 연속: ${i - 1}~${i + 1}번`);
  if (msg.length) console.warn(`계획과 다름: ${msg.join(' / ')}`);
}
const all = qsAll.map((q) => structuredClone(q));
all.forEach((q, i) => { q._n = i + 1; });
cleanLabels(all);
bigMapText(all);
numberFigures(all);
await ensureTerrain(all);

// ── HTML ──
const TAB = '종합';
const headLeft = `<b>MINT</b> | ${TITLE} · ${esc(SC.name)}`;
const total = Math.round(all.reduce((s, q) => s + q.points, 0));

function examPage() {
  const idLine = `<div style="display:flex;justify-content:space-between;align-items:flex-end;font:600 9.5pt var(--disp);border-bottom:.8pt solid var(--ink);padding-bottom:1.6mm;margin-bottom:3mm"><span><b style="font-weight:800">${esc(SC.name)}</b> · 통합사회2 2학기 기말 대비 · ${all.length}문항 · 50분</span><span>이름 <i style="display:inline-block;width:40mm;border-bottom:.6pt solid var(--ink)"></i></span></div>`;
  const top = `<div class="top" id="part-1">${idLine}<div class="wk-day">
      <div class="wk-day-no"><span>FINAL</span><em>직보</em></div>
      <div class="wk-day-t"><span>${esc(SC.range)} · 문항 배점은 문제 끝에 표시(${total}점)</span><h2>기출유사 실전 시험지${R2 ? ' 2회' : ''}</h2></div>
      <div class="wk-day-log"><span>시작 <i></i>시 <i></i>분</span><span>끝 <i></i>시 <i></i>분</span><span>점수 <i></i>/ ${total}</span></div>
    </div><div class="wk-sep"><b>선택형</b><i>${all.length}문항 · 5지 선다</i></div></div>`;
  const qrows = all.map((q) => questionHtml({ ...q, points: q.points.toFixed(1) }, q._n, { unit: UNITS[q.unit], mock: true })).join('\n');
  return `<section class="flow" data-kind="day" data-tab="${TAB}" data-head-left="${headLeft}" data-head-right="${TITLE}">${top}${qrows}</section>`;
}

function answersSection() {
  const rows = [];
  rows.push(`<div class="row row-ac"><div class="main"><div class="ans-check wb-quick"><div class="ans-list">${all.map((q) => `<span><b>${two(q._n)}</b> ${CIRCLED[q.answer - 1]}</span>`).join('')}</div></div></div></div>`);
  // 예상 오답률 표(학원 고1 중위권 기준) — 교사용
  const avg = Math.round(all.reduce((s, q) => s + q.wrong, 0) / all.length);
  const cell = (q) => `<td style="text-align:center;padding:.6mm 0;border:.4pt solid #999">${two(q._n)}<br><b>${q.wrong}%</b></td>`;
  const tbl = (qs) => `<tr>${qs.map(cell).join('')}</tr>`;
  rows.push(`<div class="row"><div class="main"><div style="font:600 8.5pt var(--disp);margin:1mm 0 1mm">예상 오답률(학원 고1 중위권 기준) · 평균 약 ${avg}%</div><table style="width:100%;border-collapse:collapse;font-size:7.6pt">${tbl(all.slice(0, Math.ceil(all.length / 2)))}${tbl(all.slice(Math.ceil(all.length / 2)))}</table></div></div>`);
  for (const q of all) {
    const meta = `${q.points.toFixed(1)}점 · ${esc(UNITS[q.unit].no)} ${esc(UNITS[q.unit].title)} · 예상 오답률 ${q.wrong}%`;
    const basis = `<div class="aq-note"><b>출제 근거</b> ${inl(q.basis)}<br><b>계양고 기출 유형</b> ${inl(q.form)}</div>`;
    rows.push(`<div class="row row-ae"><div class="main"><div class="ans-q"><div class="aq-h"><span class="aq-no">${two(q._n)}</span><span class="aq-a">${CIRCLED[q.answer - 1]}</span><span class="aq-lv lv-상">${esc(q.level)}</span><span class="aq-meta">${meta}</span></div><p>${inl(q.explain)}</p>${q.note ? `<div class="aq-note"><b>보충 설명</b> ${inl(q.note)}</div>` : ''}${basis}</div></div></div>`);
  }
  return `<section class="flow" data-kind="answers" data-tab="답" data-head-left="${headLeft}" data-head-right="정답과 해설"><div class="top"><div class="band band-answers"><span class="band-title">정답과 해설</span><span class="band-sub">${esc(SC.name)} · ${TITLE} · 교사용</span></div></div>${rows.join('\n')}</section>`;
}

// out/html 아래에서 저장소 뿌리까지의 상대 경로
const htmlDir = join(OUT, 'html');
mkdirSync(htmlDir, { recursive: true });
const up = relative(htmlDir, REPO).split('\\').join('/') + '/';
const doc = (title, sections) => `<!doctype html>
<html lang="ko"><head>
<meta charset="utf-8">
<title>${esc(title)}</title>
<link rel="stylesheet" href="${up}textbook/node_modules/@fontsource/noto-serif-kr/400.css">
<link rel="stylesheet" href="${up}textbook/node_modules/@fontsource/noto-serif-kr/600.css">
<link rel="stylesheet" href="${up}textbook/node_modules/font-kopubworld/css.local/all.css">
<style>
@font-face { font-family: 'Pretendard Variable'; font-weight: 45 920; font-style: normal; font-display: block;
  src: url('${up}textbook/node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2') format('woff2-variations'); }
</style>
<link rel="stylesheet" href="${up}textbook/themes/base.css">
<link rel="stylesheet" href="${up}textbook/themes/h.css">
<link rel="stylesheet" href="${up}기출변형/wb.css">
<link rel="stylesheet" href="${up}기출변형/주간지/weekly.css">
<link rel="stylesheet" href="${up}기출변형/주간지/styles/s1.css">
<style>.page[data-ch="종합"] { --c1: #1f1d1b; --c1-dark: #1f1d1b; --c1-soft: #eeeae5; --c1-line: #cfcac4; --c1-pale: #f7f5f2; }</style>
</head>
<body class="theme-b theme-d theme-h wb wbc wk wk-s1 mode-student">
<div id="book"></div>
<div id="source">${sections.join('\n')}</div>
<script>window.LAYOUT = ${JSON.stringify({ day: 2, answers: 2, soft: [], memoMin: 0.12, spreadMax: 6, topAdvance: 1, memoTitle: '풀이 메모', prompts: { day: [''] } })};</script>
<script>${readFileSync(join(REPO, 'textbook/lib/paginate.js'), 'utf8')}</script>
</body></html>`;

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 900, height: 1200 }, deviceScaleFactor: 2 });
let failed = false;
async function render(file, html) {
  const htmlPath = join(htmlDir, `${file}.html`);
  writeFileSync(htmlPath, html);
  const pg = await ctx.newPage();
  pg.on('pageerror', (e) => { console.error('페이지 오류:', e.message); failed = true; });
  await pg.goto(pathToFileURL(htmlPath).href);
  await pg.waitForFunction(() => window.PAGINATED === true, null, { timeout: 300000 });
  const { pages, warn } = await pg.evaluate(() => ({ pages: window.PAGES, warn: window.WARN }));
  const over = await pg.evaluate(() => {
    const out = [];
    document.querySelectorAll('.page').forEach((p, i) => {
      p.querySelectorAll('.slot').forEach((s) => { if (s.scrollHeight > s.clientHeight + 2) out.push(`${i + 1}쪽: 단 아래로 넘침`); });
    });
    return out;
  });
  if (over.length) console.warn(`${file} 넘침 검사:\n  ` + [...new Set(over)].join('\n  '));
  if (warn?.length) console.warn(`${file} 경고:\n  ` + warn.join('\n  '));
  await pg.evaluate(() => {
    document.querySelectorAll('.page.page-day').forEach((p) => {
      const tab = p.querySelector('.edge-tab');
      if (!tab) return;
      tab.classList.add('wk-dtab');
      tab.style.top = '40mm';
      tab.innerHTML = '<span><small>FINAL</small><b>직보</b></span>';
    });
  });
  await pg.pdf({ path: join(OUT, `${file}.pdf`), preferCSSPageSize: true, printBackground: true });
  if (wantPng) {
    const dir = join(OUT, 'png', file);
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(dir, { recursive: true });
    const els = await pg.$$('.page');
    for (let i = 0; i < els.length; i++) await els[i].screenshot({ path: join(dir, `${two(i + 1)}.png`) });
  }
  console.log(`${file}: ${pages}쪽 → final/out/${file}.pdf`);
  await pg.close();
}
const name = `${SC.name}-직보-기출유사${R2 ? '2' : ''}`;
await render(`${name}-문제`, doc(`${SC.name} ${TITLE}`, [examPage()]));
await render(`${name}-정답과해설`, doc(`${name} 정답과 해설`, [answersSection()]));
await browser.close();
const dist = [1, 2, 3, 4, 5].map((n) => `${CIRCLED[n - 1]}${all.filter((q) => q.answer === n).length}`).join(' ');
console.log(`선택형 ${all.length}문항 · 배점 합 ${total} · 정답 분포 ${dist} · 예상 오답률 평균 ${Math.round(all.reduce((s, q) => s + q.wrong, 0) / all.length)}%`);
if (failed) process.exit(1);
