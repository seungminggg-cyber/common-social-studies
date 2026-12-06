// 계산여고 통합사회2 기말 직전 보강(직보) '기출유사' 시험지 만들기 (2026-12-06)
//
//   node 기출변형/주간지/content/gyesan/final/build.mjs [png]
//   → final/out/계산여고-직보-기출유사-문제.pdf · -정답과해설.pdf
//
// 학교모의고사/build.mjs를 복사해 고친 것: 문항마다 배점(합 100점), 정답과 해설 앞에 '문항 분석표'(단원·난이도·배점·정답·예상 오답률),
// 해설마다 '근거'(학습지 쪽·기출 유형 — 교사용). 문항: final-a.js(01~13), final-b.js(14~25). 디자인은 주간지 MINT 시안 1.
// 주의: 학교 학습지 사진·원문과 결과 PDF는 저장소에 올리지 않는다(공개 저장소).
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { inl } from '../../../../../textbook/lib/render.js';
import { ensureTerrain } from '../../../../../textbook/lib/terrain.js';
import { UNITS } from '../../../../lib/units.js';
import { questionHtml } from '../../../../lib/wb-render.js';
import { bigMapText, cleanLabels, numberFigures } from '../../../../lib/prep.js';

const require = createRequire(import.meta.url);
const { chromium } = (() => { try { return require('playwright'); } catch { return require('/opt/node-tools/node_modules/playwright'); } })();
const ROOT = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const target = 'gyesan';
const round = '직보';
const wantPng = args.includes('png');
// 회차: 기본 = 기출유사 1회(25문항), '2' = 기출 변형 2회차(20문항, 작년 기말·올해 중간 틀)
const R2 = args.includes('2');
const CFG = R2
  ? { files: ['final2.js'], count: 20, title: '기말 직전 보강 · 기출 변형 2회차', label: '기출 변형 2회차', tag: '2회', file: '직보-기출변형2회' }
  : { files: ['final-a.js', 'final-b.js'], count: 25, title: '기말 직전 보강 · 기출유사 시험지', label: '기출유사', tag: '직보', file: '직보-기출유사' };
const OUT = join(ROOT, 'out');
mkdirSync(OUT, { recursive: true });

// 시험 범위(개념서 중단원) — 주간지/README.md 표와 같다
const SCHOOLS = {
  jakjeon: { name: '작전고', range: '통합사회2 Ⅲ·Ⅳ·Ⅴ', units: ['07', '08', '09', '10', '11', '12', '13', '14', '15', '16'] },
  gyeyang: { name: '계양고', range: '통합사회2 Ⅲ·Ⅳ, Ⅴ-2·3', units: ['07', '08', '09', '10', '11', '12', '13', '15', '16'] },
  gyesan: { name: '계산여고', range: '통합사회2 Ⅰ-3, Ⅱ-3, Ⅲ-3·4, Ⅳ-2·3, Ⅴ-2·3', units: ['03', '06', '09', '10', '12', '13', '15', '16'] },
  seoun: { name: '서운고', range: '통합사회2 Ⅲ-3·4, Ⅳ-2·3, Ⅴ', units: ['09', '10', '12', '13', '14', '15', '16'] },
  inguk: { name: '인천국제고', range: '통합사회2 Ⅲ, Ⅳ-2·3, Ⅴ-2·3', units: ['07', '08', '09', '10', '12', '13', '15', '16'] },
};
const SC = SCHOOLS[target];
if (!SC) throw new Error(`학교 키를 모름: '${target}' (${Object.keys(SCHOOLS).join(', ')})`);

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const two = (n) => String(n).padStart(2, '0');
const CIRCLED = ['①', '②', '③', '④', '⑤'];

// ── 문항 모으기 ──
const load = async (f) => (existsSync(f) ? (await import(pathToFileURL(f).href)).default.questions : []);
const qsAll = (await Promise.all(CFG.files.map((f) => load(join(ROOT, f))))).flat();
// 예상 오답률(%) — 이 학원 고1 중위권 기준(출제자 추정, 검수 뒤 고침)
// 출제자 추정, 다시 풀기(Opus)·모의고사 검수 채팅 추정을 함께 보고 정함(2026-12-06, 검수 뒤 4·6·13·20·25 어렵게 고침)
const WRONG = { 'gs-F-01': 12, 'gs-F-02': 35, 'gs-F-03': 25, 'gs-F-04': 25, 'gs-F-05': 20, 'gs-F-06': 25, 'gs-F-07': 25, 'gs-F-08': 40, 'gs-F-09': 45, 'gs-F-10': 30, 'gs-F-11': 50, 'gs-F-12': 35, 'gs-F-13': 25,
  'gs-F-14': 20, 'gs-F-15': 35, 'gs-F-16': 40, 'gs-F-17': 30, 'gs-F-18': 20, 'gs-F-19': 30, 'gs-F-20': 20, 'gs-F-21': 35, 'gs-F-22': 40, 'gs-F-23': 20, 'gs-F-24': 25, 'gs-F-25': 40 };
// 2회차: 작년 기말(평균 30%)·올해 중간(29%) 기출에 매긴 것과 같은 잣대
// 출제자 추정, 다시 풀기(Opus)·모의고사 검수 채팅 추정을 함께 보고 정함(검수 뒤 1·2·3·12·14·15·17·18·19 어렵게)
Object.assign(WRONG, { 'gs-F2-01': 30, 'gs-F2-02': 35, 'gs-F2-03': 30, 'gs-F2-04': 20, 'gs-F2-05': 30, 'gs-F2-06': 35, 'gs-F2-07': 35, 'gs-F2-08': 45, 'gs-F2-09': 40, 'gs-F2-10': 35,
  'gs-F2-11': 40, 'gs-F2-12': 30, 'gs-F2-13': 15, 'gs-F2-14': 20, 'gs-F2-15': 25, 'gs-F2-16': 30, 'gs-F2-17': 30, 'gs-F2-18': 30, 'gs-F2-19': 30, 'gs-F2-20': 15 });
{
  const msg = [];
  if (qsAll.length !== CFG.count) msg.push(`문항 ${qsAll.length}개(계획 ${CFG.count})`);
  const sum = Math.round(qsAll.reduce((a, q) => a + q.points, 0) * 10) / 10;
  if (sum !== 100) msg.push(`배점 합 ${sum}점(계획 100)`);
  const out = qsAll.filter((q) => !SC.units.includes(q.unit.slice(3))).map((q) => q.id);
  if (out.length) msg.push(`범위 밖 단원: ${out.join(', ')}`);
  for (let i = 2; i < qsAll.length; i++) if (qsAll[i].answer === qsAll[i - 1].answer && qsAll[i].answer === qsAll[i - 2].answer) msg.push(`정답 3번 연속: ${i - 1}~${i + 1}번`);
  for (const q of qsAll) if (!(q.id in WRONG)) msg.push(`예상 오답률 없음: ${q.id}`);
  if (msg.length) console.warn(`계획과 다름: ${msg.join(' / ')}`);
}
const lvName = (q) => q.level;
const parts = [{ no: 1, title: CFG.title, qs: qsAll.map((q) => structuredClone(q)) }];
const live = parts;
let qn = 0;
for (const p of live) for (const q of p.qs) q._n = ++qn;
const all = live.flatMap((p) => p.qs);
cleanLabels(all);
bigMapText(all);
numberFigures(all);
await ensureTerrain(all);

// ── HTML ──
const TAB = '종합'; // 여러 대단원이 섞이므로 색은 먹색(아래 doc의 style)
const headLeft = `<b>MINT</b> | ${CFG.label} · ${esc(SC.name)}`;
// 문제 머리: 개념서 번호 없이 '중단원 번호 + 개념 이름'(주간지와 같은 방식, 긴 이름은 줄임)
function ccName(q) {
  const unit = UNITS[q.unit];
  const first = (Array.isArray(q.concept) ? q.concept : q.concept ? [q.concept] : [])[0];
  const c = unit && first ? unit.concepts.find((x) => x.no === two(+first)) : null;
  let t = c ? c.title.split(' — ')[0] : '';
  if (t.length > 13) t = t.split(/[와과] (?=\S)/).pop();
  return `<span class="q-cc">${esc(unit.no)}${t ? ` <em>${esc(t)}</em>` : ''}</span>`;
}

function partPage(p) {
  const total = Math.round(p.qs.reduce((a, q) => a + q.points, 0));
  const idLine = `<div style="display:flex;justify-content:space-between;align-items:flex-end;font:600 9.5pt var(--disp);border-bottom:.8pt solid var(--ink);padding-bottom:1.6mm;margin-bottom:3mm"><span><b style="font-weight:800">${esc(SC.name)}</b> · 통합사회2 2학기 기말 직보 · ${CFG.label} ${p.qs.length}문항 · 50분</span><span>이름 <i style="display:inline-block;width:40mm;border-bottom:.6pt solid var(--ink)"></i></span></div>`;
  const top = `<div class="top" id="part-1">${idLine}<div class="wk-day">
      <div class="wk-day-no"><span>FINAL</span><em>${CFG.tag}</em></div>
      <div class="wk-day-t"><span>${esc(SC.range)} · 배점은 문항 끝 [ ] 안(${total}점)</span><h2>${esc(p.title)}</h2></div>
      <div class="wk-day-log"><span>시작 <i></i>시 <i></i>분</span><span>끝 <i></i>시 <i></i>분</span><span>점수 <i></i>/ ${total}</span></div>
    </div><div class="wk-sep"><b>객관식</b><i>${p.qs.length}문항 · 5지 선다</i></div></div>`;
  const qrows = p.qs.map((q) => questionHtml(q, q._n, { unit: UNITS[q.unit], mock: true })).join('\n');
  return `<section class="flow" data-kind="day" data-tab="${TAB}" data-head-left="${headLeft}" data-head-right="${esc(p.title)}">${top}${qrows}</section>`;
}

function answersSection() {
  const rows = [];
  rows.push(`<div class="row row-ac"><div class="main"><div class="ans-check wb-quick"><div class="ans-list">${all.map((q) => `<span><b>${two(q._n)}</b> ${CIRCLED[q.answer - 1]}</span>`).join('')}</div></div></div></div>`);
  // 문항 분석표(교사용): 단원·발문·난이도·배점·정답·예상 오답률
  const avg = Math.round(all.reduce((a, q) => a + WRONG[q.id], 0) / all.length);
  const tr = all.map((q) => `<tr><td>${two(q._n)}</td><td>${esc(UNITS[q.unit].no)}</td><td style="text-align:left">${esc(q.type || '')}</td><td>${esc(q.level)}</td><td>${q.points}</td><td>${CIRCLED[q.answer - 1]}</td><td>${WRONG[q.id]}%</td></tr>`).join('');
  rows.push(`<div class="row row-ac"><div class="main"><div class="ans-q"><div class="aq-h"><span class="aq-meta"><b>문항 분석표</b> · 예상 오답률(이 학원 고1 중위권 기준) 평균 약 ${avg}%</span></div><table class="tbl" style="width:100%;font-size:7.6pt;text-align:center;border-collapse:collapse"><thead><tr><th>번호</th><th>단원</th><th>유형</th><th>난이도</th><th>배점</th><th>정답</th><th>예상 오답률</th></tr></thead><tbody>${tr}</tbody></table></div></div></div>`);
  for (const p of live) {
    for (const q of p.qs) {
      rows.push(`<div class="row row-ae"><div class="main"><div class="ans-q"><div class="aq-h"><span class="aq-no">${two(q._n)}</span><span class="aq-a">${CIRCLED[q.answer - 1]}</span><span class="aq-lv lv-${esc(q.level)}">${esc(lvName(q))}</span><span class="aq-meta">${q.points}점 · ${esc(UNITS[q.unit].no)} ${esc(UNITS[q.unit].title)} · 예상 오답률 ${WRONG[q.id]}%</span></div><p>${inl(q.explain)}</p>${q.note ? `<div class="aq-note"><b>보충 설명</b> ${inl(q.note)}</div>` : ''}${q.basis ? `<div class="aq-note"><b>근거</b> ${inl(q.basis)}</div>` : ''}</div></div></div>`);
    }
  }
  return `<section class="flow" data-kind="answers" data-tab="답" data-head-left="${headLeft}" data-head-right="정답과 해설"><div class="top"><div class="band band-answers"><span class="band-title">정답과 해설</span><span class="band-sub">${esc(SC.name)} · 기말 직보 ${CFG.label}</span></div></div>${rows.join('\n')}</section>`;
}

const name = `${SC.name}-${CFG.file}`;
const doc = (title, sections) => `<!doctype html>
<html lang="ko"><head>
<meta charset="utf-8">
<title>${esc(title)}</title>
<link rel="stylesheet" href="../../../../../../../textbook/node_modules/@fontsource/noto-serif-kr/400.css">
<link rel="stylesheet" href="../../../../../../../textbook/node_modules/@fontsource/noto-serif-kr/600.css">
<link rel="stylesheet" href="../../../../../../../textbook/node_modules/font-kopubworld/css.local/all.css">
<style>
@font-face { font-family: 'Pretendard Variable'; font-weight: 45 920; font-style: normal; font-display: block;
  src: url('../../../../../../../textbook/node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2') format('woff2-variations'); }
</style>
<link rel="stylesheet" href="../../../../../../../textbook/themes/base.css">
<link rel="stylesheet" href="../../../../../../../textbook/themes/h.css">
<link rel="stylesheet" href="../../../../../../wb.css">
<link rel="stylesheet" href="../../../../../weekly.css">
<link rel="stylesheet" href="../../../../../styles/s1.css">
<style>.page[data-ch="종합"] { --c1: #1f1d1b; --c1-dark: #1f1d1b; --c1-soft: #eeeae5; --c1-line: #cfcac4; --c1-pale: #f7f5f2; }</style>
</head>
<body class="theme-b theme-d theme-h wb wbc wk wk-s1 mode-student">
<div id="book"></div>
<div id="source">${sections.join('\n')}</div>
<script>window.LAYOUT = ${JSON.stringify({ day: 2, answers: 2, soft: [], memoMin: 0.12, spreadMax: 6, topAdvance: 1, memoTitle: '풀이 메모', prompts: { day: [''] } })};</script>
<script>${readFileSync(join(ROOT, '../../../../../textbook/lib/paginate.js'), 'utf8')}</script>
</body></html>`;

// out/html 아래에 두어야 글꼴·테마 상대 경로(../../../textbook)가 맞는다
const htmlDir = join(OUT, 'html');
mkdirSync(htmlDir, { recursive: true });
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
      p.querySelectorAll('.q-head').forEach((h) => { if (h.getBoundingClientRect().height > 40) out.push(`${i + 1}쪽: 문제 머리 두 줄`); });
    });
    return out;
  });
  if (over.length) console.warn(`${file} 넘침 검사:\n  ` + [...new Set(over)].join('\n  '));
  if (warn?.length) console.warn(`${file} 경고:\n  ` + warn.join('\n  '));
  // 옆 색인: 문제 쪽은 'MOCK n회' 한 칸
  await pg.evaluate((r) => {
    document.querySelectorAll('.page.page-day').forEach((p) => {
      const tab = p.querySelector('.edge-tab');
      if (!tab) return;
      tab.classList.add('wk-dtab');
      tab.style.top = '40mm';
      tab.innerHTML = `<span><small>FINAL</small><b>${r}</b></span>`;
    });
  }, CFG.tag);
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
await render(`${name}-문제`, doc(`${SC.name} 기말 직보 ${CFG.label}`, live.map(partPage)));
await render(`${name}-정답과해설`, doc(`${name} 정답과 해설`, [answersSection()]));
await browser.close();
// 정답 번호 고르게: ①~⑤ 몇 번씩
const dist = [1, 2, 3, 4, 5].map((n) => `${CIRCLED[n - 1]}${all.filter((q) => q.answer === n).length}`).join(' ');
console.log(`객관식 ${qn}문항 (${['중', '중상', '상'].map((l) => `${l} ${all.filter((q) => q.level === l).length}`).join(' · ')}) · 배점 합 ${Math.round(all.reduce((a, q) => a + q.points, 0) * 10) / 10} · 정답 분포 ${dist}`);
if (failed) process.exit(1);
