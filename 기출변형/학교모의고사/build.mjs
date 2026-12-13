// 학교별 실전 모의고사 만들기 (인천 계양 고1 통합사회2 기말 대비, 2026-11-21 시작)
//
//   node 학교모의고사/build.mjs inguk 1 [png]   인천국제고 1회 → 학교모의고사/out/인천국제고-모의고사1-문제.pdf · -정답과해설.pdf
//   학교 키: gyeyang 계양고 · jakjeon 작전고 · inguk 인천국제고 · seoun 서운고 · gyesan 계산여고
//   node 학교모의고사/build.mjs seoun final [png]  서운고 직보 기출유사(문항: 주간지/content/seoun/final/seoun-final.js, 배점·근거·예상 오답률) → 서운고-직보기출유사-문제.pdf · -정답과해설.pdf(교사용)
//   node 학교모의고사/build.mjs seoun final2 [png] 서운고 직보 기출유사 2회(문항: seoun-final2.js, 24문항 — 올해 기출 2학기 중간과 같은 배점 틀) → 서운고-직보기출유사2-…
//   node 학교모의고사/build.mjs seoun final4 [png] 서운고 4회(학습지 문제를 거의 그대로 쓴 문항이 있어 주간지/content/seoun/private/seoun-final4.js — 저장소에 올리지 않음, PDF만 전달)
//   node 학교모의고사/build.mjs seoun nje [png]    서운고 FINAL 단원별 N제(중단원마다 5문항, 문항: 주간지/content/seoun/private/seoun-nje.js — 저장소에 올리지 않음)
//                                                → 서운고-FINAL-단원별45제-문제.pdf · -정답과해설.pdf(교사용: 정답·해설·근거·예상 오답률). 배점 없음, 중단원마다 단원 띠, 번호는 1번부터 이어서
//
// 구성(강사 결정 2026-11-21): 객관식 25문항(5지), 상 12 · 특상 13, 문항마다 4점(100점), 50분.
// 설계표 순서 그대로(난이도별 묶음 아님), 표지 없음, 첫 쪽 위에 학교·회차·이름 한 줄. 정답과 해설은 별책.
// 문항: content/<학교>-<회>.js (없으면 -a.js, -b.js를 이어 붙임). 특상은 level '상' + hard: true.
// 상중하/build.mjs를 복사해 고친 것. 디자인은 주간지 MINT 시안 1(styles/s1.css). 공통 파일은 고치지 않는다.
// 주의: 학교 학습지 사진·원문과 결과 PDF는 저장소에 올리지 않는다(공개 저장소).
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { inl } from '../../textbook/lib/render.js';
import { ensureTerrain } from '../../textbook/lib/terrain.js';
import { UNITS } from '../lib/units.js';
import { questionHtml } from '../lib/wb-render.js';
import { bigMapText, cleanLabels, numberFigures } from '../lib/prep.js';

const require = createRequire(import.meta.url);
const { chromium } = (() => { try { return require('playwright'); } catch { return require('/opt/node-tools/node_modules/playwright'); } })();
const ROOT = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const target = args[0] || '';
const round = /^\d+$/.test(args[1] || '') ? args[1] : /^(final\d*|nje)$/.test(args[1] || '') ? args[1] : '1';
// final = 직보(직전 보강) 기출유사 시험지: 학교 시험처럼 문항마다 배점(points), 교사용 해설에 근거(basis)·예상 오답률(wrong)
// nje = 'FINAL 단원별 N제'(2026-12-13 강사 요청): 중단원마다 5문항, 배점 없음, 교사용 해설에 근거·예상 오답률 — 문항 파일 읽기·해설은 기출유사(final)와 같게
const NJE = round === 'nje';
const FINAL = round.startsWith('final') || NJE;
const FNO = FINAL && !NJE ? round.slice(5) : ''; // 기출유사 회차('' = 1회, '2' = 2회)
// 3·4회는 강사 요청(2026-12-12)으로 제목을 '최종점검 기출유사 N회', 큰 글자는 'FINAL'만
const LATE = FINAL && Number(FNO) >= 3;
let FTXT = LATE ? `최종점검 기출유사 ${FNO}회` : `직보 기출유사${FNO ? ` ${FNO}회` : ''}`; // nje는 문항 수를 센 뒤 'FINAL 단원별 N제'
const wantPng = args.includes('png');
const OUT = join(ROOT, 'out');
mkdirSync(OUT, { recursive: true });

// 시험 범위(개념서 중단원) — 주간지/README.md 표와 같다
const SCHOOLS = {
  jakjeon: { name: '작전고', range: '통합사회2 Ⅲ·Ⅳ·Ⅴ', units: ['07', '08', '09', '10', '11', '12', '13', '14', '15', '16'] },
  gyeyang: { name: '계양고', range: '통합사회2 Ⅲ·Ⅳ, Ⅴ-2·3', units: ['07', '08', '09', '10', '11', '12', '13', '15', '16'] },
  gyesan: { name: '계산여고', range: '통합사회2 Ⅰ-3, Ⅱ-3, Ⅲ-3·4, Ⅳ-2·3, Ⅴ-2·3', units: ['03', '06', '09', '10', '12', '13', '15', '16'] },
  seoun: { name: '서운고', range: '통합사회2 Ⅱ-2·3, Ⅲ-3·4, Ⅳ-2·3, Ⅴ', units: ['05', '06', '09', '10', '12', '13', '14', '15', '16'],
    // 표의 widths(칸 너비)를 그대로 지키게 함 — 학생 V·O/X 칸이 많은 표에서 진술 칸이 좁아지는 것을 막음(서운고만 적용)
    css: '.q-data .tbl:has(colgroup) { table-layout: fixed; width: 100%; } .q-data .tbl:has(colgroup) th, .q-data .tbl:has(colgroup) td { padding-left: .7mm !important; padding-right: .7mm !important; word-break: keep-all; } .q-data .tbl td.hatch { background: #9b9b9b !important; }' }, // td.hatch = 십자말풀이에서 쓰지 않는 칸(회색) // Ⅱ-3(06)은 2026-11-27, Ⅱ-2 한 장 학습지(05)는 2026-12-06 범위 추가
  inguk: { name: '인천국제고', range: '통합사회2 Ⅲ, Ⅳ-2·3, Ⅴ-2·3', units: ['07', '08', '09', '10', '12', '13', '15', '16'] },
};
const SC = SCHOOLS[target];
if (!SC) throw new Error(`학교 키를 모름: '${target}' (${Object.keys(SCHOOLS).join(', ')})`);

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const two = (n) => String(n).padStart(2, '0');
const CIRCLED = ['①', '②', '③', '④', '⑤'];

// ── 문항 모으기 ──
const load = async (f) => (existsSync(f) ? (await import(pathToFileURL(f).href)).default.questions : []);
let qsAll = FINAL ? await load(join(ROOT, '..', '주간지', 'content', target, 'final', `${target}-${round}.js`)) : await load(join(ROOT, 'content', `${target}-${round}.js`));
// 학습지 문제를 거의 그대로 쓴 회차(서운고 4회 등)는 저장소에 올리지 않는 private/ 폴더에 둔다(.gitignore)
if (FINAL && !qsAll.length) qsAll = await load(join(ROOT, '..', '주간지', 'content', target, 'private', `${target}-${round}.js`));
if (!qsAll.length) qsAll = [...(await load(join(ROOT, 'content', `${target}-${round}-a.js`))), ...(await load(join(ROOT, 'content', `${target}-${round}-b.js`)))];
if (!qsAll.length) throw new Error(`문항 파일이 없음: content/${target}-${round}.js`);
{
  const msg = [];
  const plan = NJE ? SC.units.length * 5 : FNO ? 24 : 25; // 기출유사 2회는 올해 기출처럼 24문항, 단원별 N제는 중단원마다 5문항
  if (qsAll.length !== plan) msg.push(`문항 ${qsAll.length}개(계획 ${plan})`);
  const hard = qsAll.filter((q) => q.hard).length;
  if (!FINAL && hard !== 13) msg.push(`특상 ${hard}개(계획 13)`);
  if (FINAL && !NJE) { const sum = qsAll.reduce((s, q) => s + (q.points || 0), 0); if (Math.abs(sum - 100) > 0.01) msg.push(`배점 합 ${sum.toFixed(1)}(계획 100)`); }
  if (NJE) for (const u of SC.units) { const qs = qsAll.filter((q) => q.unit === `t2-${u}`); const a = qs.map((q) => q.answer).sort().join(''); if (qs.length !== 5) msg.push(`t2-${u} ${qs.length}문항(계획 5)`); else if (a !== '12345') msg.push(`t2-${u} 정답 번호가 ①~⑤ 한 번씩이 아님(${a})`); }
  const out = qsAll.filter((q) => !SC.units.includes(q.unit.slice(3))).map((q) => q.id);
  if (out.length) msg.push(`범위 밖 단원: ${out.join(', ')}`);
  for (let i = 2; i < qsAll.length; i++) if (qsAll[i].answer === qsAll[i - 1].answer && qsAll[i].answer === qsAll[i - 2].answer) msg.push(`정답 3번 연속: ${i - 1}~${i + 1}번`);
  if (msg.length) console.warn(`계획과 다름: ${msg.join(' / ')}`);
}
const lvName = (q) => (q.hard ? '특상' : q.level);
if (NJE) FTXT = `FINAL 단원별 ${qsAll.length}제`;
const TITLE = NJE ? FTXT : FINAL ? `${LATE ? '최종점검' : '직전 보강'} · 기출유사${FNO ? ` ${FNO}회` : ''}` : `실전 모의고사 ${round}회`;
const ptsOf = (q) => (NJE ? 0 : FINAL ? q.points : 4);
const ptsTxt = (q) => (NJE ? undefined : FINAL ? ptsOf(q).toFixed(1) : 4); // 학교 시험처럼 4.0점(단원별 N제는 배점 없음)
const parts = [{ no: 1, title: TITLE, qs: qsAll.map((q) => structuredClone(q)) }];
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
const headLeft = `<b>MINT</b> | ${FINAL ? FTXT : '실전 모의고사'} · ${esc(SC.name)}`;
// 문제 머리: 개념서 번호 없이 '중단원 번호 + 개념 이름'(주간지와 같은 방식, 긴 이름은 줄임)
function ccName(q) {
  const unit = UNITS[q.unit];
  const first = (Array.isArray(q.concept) ? q.concept : q.concept ? [q.concept] : [])[0];
  const c = unit && first ? unit.concepts.find((x) => x.no === two(+first)) : null;
  let t = c ? c.title.split(' — ')[0] : '';
  if (t.length > 13) t = t.split(/[와과] (?=\S)/).pop();
  return `<span class="q-cc">${esc(unit.no)}${t ? ` <em>${esc(t)}</em>` : ''}</span>`;
}

// 단원별 N제: 중단원 첫 문항 앞에 단원 띠(다음 문항과 같은 단에 붙임)
function unitBandRow(key, qs) {
  const u = UNITS[key], list = qs.filter((q) => q.unit === key);
  return `<div class="row row-band" data-keep="next"><div class="main"><div class="band band-exam wb-band nje-band"><span class="band-title">${esc(u.no)} ${esc(u.title)}</span><span class="band-sub">${list[0]._n}~${list[list.length - 1]._n}번 · ${list.length}문항</span></div></div></div>`;
}

function partPage(p) {
  const total = Math.round(p.qs.reduce((s, q) => s + ptsOf(q), 0) * 10) / 10;
  const idLine = `<div style="display:flex;justify-content:space-between;align-items:flex-end;font:600 9.5pt var(--disp);border-bottom:.8pt solid var(--ink);padding-bottom:1.6mm;margin-bottom:3mm"><span><b style="font-weight:800">${esc(SC.name)}</b> · 통합사회2 ${FINAL ? FTXT : `실전 모의고사 ${esc(round)}회`} · ${p.qs.length}문항${NJE ? '' : ' · 50분'}</span><span>이름 <i style="display:inline-block;width:40mm;border-bottom:.6pt solid var(--ink)"></i></span></div>`;
  const top = `<div class="top" id="part-1">${idLine}<div class="wk-day">
      <div class="wk-day-no">${LATE || NJE ? '<em>FINAL</em>' : `<span>${FINAL ? 'FINAL' : 'MOCK'}</span><em>${FINAL ? (FNO ? `직보 ${FNO}` : '직보') : `${esc(round)}회`}</em>`}</div>
      <div class="wk-day-t"><span>${esc(SC.range)} · ${NJE ? `중단원 ${SC.units.length}개 × 5문항` : FINAL ? `배점은 문항마다 표시(${total}점)` : `문항마다 4점(${total}점)`}</span><h2>${esc(p.title)}</h2></div>
      <div class="wk-day-log"><span>시작 <i></i>시 <i></i>분</span><span>끝 <i></i>시 <i></i>분</span><span>${NJE ? `맞힌 수 <i></i>/ ${p.qs.length}` : `점수 <i></i>/ ${total}`}</span></div>
    </div><div class="wk-sep"><b>객관식</b><i>${p.qs.length}문항 · 5지 선다</i></div></div>`;
  const qrows = p.qs.map((q, i) => (NJE && (i === 0 || p.qs[i - 1].unit !== q.unit) ? unitBandRow(q.unit, p.qs) : '') + questionHtml({ ...q, points: ptsTxt(q) }, q._n, { unit: UNITS[q.unit], mock: true })).join('\n');
  return `<section class="flow" data-kind="day" data-tab="${TAB}" data-head-left="${headLeft}" data-head-right="${esc(p.title)}">${top}${qrows}</section>`;
}

function answersSection() {
  const rows = [];
  rows.push(`<div class="row row-ac"><div class="main"><div class="ans-check wb-quick"><div class="ans-list">${all.map((q) => `<span><b>${two(q._n)}</b> ${CIRCLED[q.answer - 1]}</span>`).join('')}</div></div></div></div>`);
  if (NJE) {
    // 단원별 N제: 예상 오답률만(배점 없음), 중단원별 평균을 함께 적는다
    const avg = (qs) => (qs.reduce((s, q) => s + q.wrong, 0) / qs.length).toFixed(1);
    const units = [...new Set(all.map((q) => q.unit))];
    const uavg = units.map((u) => `${esc(UNITS[u].no)} ${avg(all.filter((q) => q.unit === u))}%`).join(' · ');
    const items = all.map((q) => `<span><b>${two(q._n)}</b> ${q.wrong}%</span>`).join('');
    rows.push(`<div class="row row-ac"><div class="main"><div class="aq-h"><span class="aq-meta">예상 오답률(이 학원 고1 중위권 기준, 문항 구조로 어림한 값 — 실측 아님) · 전체 평균 약 ${avg(all)}% · 중단원별 평균 ${uavg}</span></div><div class="ans-check wb-quick"><div class="ans-list">${items}</div></div></div></div>`);
  } else if (FINAL) {
    // slot = 같은 형식·배점의 올해 기출(2학기 중간) 문항 번호 → 그 문항의 추정 오답률과 나란히 보여 준다(기출유사 2회부터)
    const GC = [30, 35, 30, 20, 15, 50, 10, 20, 10, 30, 40, 15, 15, 40, 40, 20, 45, 30, 35, 30, 25, 35, 40, 5]; // 2학기 중간 기출 1~24번 예상 오답률 — 2회 다시 풀기 검토자가 시험지 사진을 보고 2회와 같은 잣대로 어림(실측 아님)
    const hasSlot = all.every((q) => q.slot);
    const gAvg = hasSlot ? (all.reduce((s, q) => s + GC[q.slot - 1], 0) / all.length).toFixed(1) : '';
    const items = all.map((q) => `<span><b>${two(q._n)}</b> ${q.wrong}% <small>(${ptsTxt(q)}점${hasSlot ? ` · 기출 ${q.slot}번 ${GC[q.slot - 1]}%` : ''})</small></span>`).join('');
    rows.push(`<div class="row row-ac"><div class="main"><div class="aq-h"><span class="aq-meta">예상 오답률(이 학원 고1 중위권 기준${hasSlot ? ', 다시 풀기 검토자가 기출과 같은 잣대로 어림 — 실측 아님' : ', 문항 구조로 어림한 값'}) · 평균 약 ${(all.reduce((s, q) => s + q.wrong, 0) / all.length).toFixed(1)}%${hasSlot ? ` — 올해 기출(2학기 중간) 24문항 평균 ${(GC.reduce((s, v) => s + v, 0) / GC.length).toFixed(1)}%${gAvg !== (GC.reduce((s, v) => s + v, 0) / GC.length).toFixed(1) ? `, 같은 형식 문항 평균 ${gAvg}%` : ''}` : ''}</span></div><div class="ans-check wb-quick"><div class="ans-list${hasSlot ? ' gc' : ''}">${items}</div></div></div></div>`);
  }
  for (const p of live) {
    for (const [i, q] of p.qs.entries()) {
      if (NJE && (i === 0 || p.qs[i - 1].unit !== q.unit)) rows.push(`<div class="row row-ah" data-keep="next"><div class="main"><div class="ans-unit"><b>${esc(UNITS[q.unit].no)}</b> ${esc(UNITS[q.unit].title)}</div></div></div>`);
      const meta = NJE ? `예상 오답률 ${q.wrong}% · 개념서 ${esc(UNITS[q.unit].no)} 단원${q.type ? ` · ${esc(q.type)}` : ''}` : FINAL ? `${ptsTxt(q)}점 · 예상 오답률 ${q.wrong}% · 개념서 ${esc(UNITS[q.unit].no)} 단원` : `4점 · ${esc(UNITS[q.unit].no)} ${esc(UNITS[q.unit].title)}`;
      const basis = FINAL && q.basis ? `<div class="aq-note"><b>근거</b> ${inl(q.basis)}</div>` : '';
      rows.push(`<div class="row row-ae"><div class="main"><div class="ans-q"><div class="aq-h"><span class="aq-no">${two(q._n)}</span><span class="aq-a">${CIRCLED[q.answer - 1]}</span><span class="aq-lv lv-상">${esc(lvName(q))}</span><span class="aq-meta">${meta}</span></div><p>${inl(q.explain)}</p>${q.note ? `<div class="aq-note"><b>보충 설명</b> ${inl(q.note)}</div>` : ''}${basis}</div></div></div>`);
    }
  }
  return `<section class="flow" data-kind="answers" data-tab="답" data-head-left="${headLeft}" data-head-right="정답과 해설"><div class="top"><div class="band band-answers"><span class="band-title">정답과 해설</span><span class="band-sub">${esc(SC.name)} · ${FINAL ? `${FTXT}(교사용)` : `실전 모의고사 ${esc(round)}회`}</span></div></div>${rows.join('\n')}</section>`;
}

const name = NJE ? `${SC.name}-FINAL-단원별${all.length}제` : LATE ? `${SC.name}-최종점검기출유사${FNO}` : FINAL ? `${SC.name}-직보기출유사${FNO}` : `${SC.name}-모의고사${round}`;
const doc = (title, sections) => `<!doctype html>
<html lang="ko"><head>
<meta charset="utf-8">
<title>${esc(title)}</title>
<link rel="stylesheet" href="../../../../textbook/node_modules/@fontsource/noto-serif-kr/400.css">
<link rel="stylesheet" href="../../../../textbook/node_modules/@fontsource/noto-serif-kr/600.css">
<link rel="stylesheet" href="../../../../textbook/node_modules/font-kopubworld/css.local/all.css">
<style>
@font-face { font-family: 'Pretendard Variable'; font-weight: 45 920; font-style: normal; font-display: block;
  src: url('../../../../textbook/node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2') format('woff2-variations'); }
</style>
<link rel="stylesheet" href="../../../../textbook/themes/base.css">
<link rel="stylesheet" href="../../../../textbook/themes/h.css">
<link rel="stylesheet" href="../../../wb.css">
<link rel="stylesheet" href="../../../주간지/weekly.css">
<link rel="stylesheet" href="../../../주간지/styles/s1.css">
<style>.page[data-ch="종합"] { --c1: #1f1d1b; --c1-dark: #1f1d1b; --c1-soft: #eeeae5; --c1-line: #cfcac4; --c1-pale: #f7f5f2; }</style>
${SC.css ? `<style>${SC.css}</style>` : ''}
</head>
<body class="theme-b theme-d theme-h wb wbc wk wk-s1 mode-student">
<div id="book"></div>
<div id="source">${sections.join('\n')}</div>
<script>window.LAYOUT = ${JSON.stringify({ day: 2, answers: 2, soft: [], memoMin: 0.12, spreadMax: 6, topAdvance: 1, memoTitle: '풀이 메모', prompts: { day: [''] } })};</script>
<script>${readFileSync(join(ROOT, '../../textbook/lib/paginate.js'), 'utf8')}</script>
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
      tab.innerHTML = r === 'nje' ? `<span><small>FINAL</small><b>${document.querySelectorAll('.page.page-day .row-q').length}</b></span>` : r.startsWith('final') ? (Number(r.slice(5)) >= 3 ? `<span><small>FINAL</small><b>${r.slice(5)}</b></span>` : `<span><small>직보</small><b>F${r.slice(5)}</b></span>`) : `<span><small>MOCK</small><b>${r}</b></span>`;
    });
  }, round);
  await pg.pdf({ path: join(OUT, `${file}.pdf`), preferCSSPageSize: true, printBackground: true });
  if (wantPng) {
    const dir = join(OUT, 'png', file);
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(dir, { recursive: true });
    const els = await pg.$$('.page');
    for (let i = 0; i < els.length; i++) await els[i].screenshot({ path: join(dir, `${two(i + 1)}.png`) });
  }
  console.log(`${file}: ${pages}쪽 → 학교모의고사/out/${file}.pdf`);
  await pg.close();
}
await render(`${name}-문제`, doc(`${SC.name} ${TITLE}`, live.map(partPage)));
await render(`${name}-정답과해설`, doc(`${name} 정답과 해설`, [answersSection()]));
await browser.close();
// 정답 번호 고르게: ①~⑤ 몇 번씩
const dist = [1, 2, 3, 4, 5].map((n) => `${CIRCLED[n - 1]}${all.filter((q) => q.answer === n).length}`).join(' ');
console.log(NJE ? `객관식 ${qn}문항(중단원 ${new Set(all.map((q) => q.unit)).size}개) · 예상 오답률 평균 ${(all.reduce((s, q) => s + q.wrong, 0) / all.length).toFixed(1)}% · 정답 분포 ${dist}` : FINAL ? `객관식 ${qn}문항 · 배점 합 ${all.reduce((s, q) => s + ptsOf(q), 0).toFixed(1)} · 예상 오답률 평균 ${(all.reduce((s, q) => s + q.wrong, 0) / all.length).toFixed(1)}% · 정답 분포 ${dist}` : `객관식 ${qn}문항 (상 ${all.filter((q) => !q.hard).length} · 특상 ${all.filter((q) => q.hard).length}) · 정답 분포 ${dist}`);
if (failed) process.exit(1);
