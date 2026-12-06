// 작전고 통합사회2 2학기 기말 직보 — '기출유사' 시험지 25문항 (2026-12-06)
//
//   node 주간지/content/jakjeon/final/build.mjs [png]   (기출변형 폴더에서)
//   → 주간지/content/jakjeon/final/out/작전고-기말직보-기출유사-문제.pdf · -정답과해설.pdf(교사용: 근거·예상 오답률)
//
// 학교모의고사/build.mjs를 복사해 고친 것(공통 파일은 고치지 않음): 배점은 문항마다 q.points(합 100점),
// 해설에 근거(q.basis)·예상 오답률(q.wrong), 국민 경제 순환 그림(svgfig 블록)은 이 파일이 직접 그린다.
// 주의: 학교 학습지·기출 사진과 결과 PDF는 저장소에 올리지 않는다(out/은 .gitignore).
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
const target = 'jakjeon';
const round = '직보';
const wantPng = args.includes('png');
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
const qsAll = (await import(pathToFileURL(join(ROOT, 'items.js')).href)).default.questions;
{
  const msg = [];
  if (qsAll.length !== 25) msg.push(`문항 ${qsAll.length}개(계획 25)`);
  const total = Math.round(qsAll.reduce((a, q) => a + q.points, 0) * 10) / 10;
  if (total !== 100) msg.push(`배점 합 ${total}점(계획 100)`);
  const out = qsAll.filter((q) => !SC.units.includes(q.unit.slice(3))).map((q) => q.id);
  if (out.length) msg.push(`범위 밖 단원: ${out.join(', ')}`);
  for (let i = 2; i < qsAll.length; i++) if (qsAll[i].answer === qsAll[i - 1].answer && qsAll[i].answer === qsAll[i - 2].answer) msg.push(`정답 3번 연속: ${i - 1}~${i + 1}번`);
  if (msg.length) console.warn(`계획과 다름: ${msg.join(' / ')}`);
}
const lvName = (q) => q.level;
const parts = [{ no: 1, title: '기말 직보 · 기출유사 시험지', qs: qsAll.map((q) => structuredClone(q)) }];
// 그림 블록(svgfig)은 자리표시 글로 바꿔 두었다가 HTML에서 그림으로 바꾼다
for (const q of parts[0].qs) q.data = (q.data || []).map((d) => (d.t === 'svgfig' ? { t: 'p', text: `@@SVG:${d.key}@@` } : d));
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
const headLeft = `<b>MINT</b> | 기말 직보 · ${esc(SC.name)}`;
// 문제 머리: 개념서 번호 없이 '중단원 번호 + 개념 이름'(주간지와 같은 방식, 긴 이름은 줄임)
function ccName(q) {
  const unit = UNITS[q.unit];
  const first = (Array.isArray(q.concept) ? q.concept : q.concept ? [q.concept] : [])[0];
  const c = unit && first ? unit.concepts.find((x) => x.no === two(+first)) : null;
  let t = c ? c.title.split(' — ')[0] : '';
  if (t.length > 13) t = t.split(/[와과] (?=\S)/).pop();
  return `<span class="q-cc">${esc(unit.no)}${t ? ` <em>${esc(t)}</em>` : ''}</span>`;
}

// 국민 경제의 순환 그림(A·B·(가)·(나)·㉠~㉣) — 학습지 3쪽 자료 1을 새로 그림. 실물·화폐 구분 없이 같은 선(학생이 판별)
const SVGS = {
  econ: (() => {
    const box = (x, y, w, h, t, fs) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#fff" stroke="#1f1d1b" stroke-width="1.5"/><text x="${x + w / 2}" y="${y + h / 2 + fs * 0.36}" text-anchor="middle" font-size="${fs}" font-weight="700">${t}</text>`;
    const arr = (d, lab, lx, ly) => `<path d="${d}" fill="none" stroke="#1f1d1b" stroke-width="1.4" marker-end="url(#ea)"/><text x="${lx}" y="${ly}" text-anchor="middle" font-size="17">${lab}</text>`;
    let s = '<defs><marker id="ea" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0L10,5L0,10z" fill="#1f1d1b"/></marker></defs>';
    s += box(8, 130, 90, 66, 'A', 26) + box(502, 130, 90, 66, 'B', 26);
    s += box(220, 12, 160, 50, '(가)', 19) + box(220, 274, 160, 50, '(나)', 19) + box(255, 140, 90, 46, '정부', 18);
    // 위: (가) ↔ A, (가) ↔ B
    s += arr('M218,26 H36 V127', '재화·서비스', 128, 19);
    s += arr('M74,128 V50 H217', '소비 지출', 150, 72);
    s += arr('M564,128 V26 H383', '재화·서비스', 472, 19);
    s += arr('M383,50 H526 V127', '㉠', 455, 72);
    // 아래: A ↔ (나), (나) ↔ B
    s += arr('M36,198 V310 H217', '㉡', 128, 330);
    s += arr('M218,288 H74 V199', '㉢', 150, 278);
    s += arr('M383,310 H564 V199', '노동·자본·토지', 472, 330);
    s += arr('M526,198 V288 H384', '임금·이자·지대', 452, 278);
    // 가운데: 정부
    s += arr('M99,152 H252', '㉣', 176, 145) + arr('M254,176 H101', '공공재·공공 서비스', 176, 202);
    s += arr('M501,152 H348', '㉣', 424, 145) + arr('M346,176 H499', '공공재·공공 서비스', 424, 202);
    return `<div class="fig" style="margin:1mm 0"><svg viewBox="0 0 600 338" style="width:100%;height:auto;font-family:var(--sans, sans-serif)">${s}</svg></div>`;
  })(),
};
const svgFill = (html) => html.replace(/<p class="p">@@SVG:(\w+)@@<\/p>/g, (m, k) => SVGS[k] || m);

function partPage(p) {
  const total = Math.round(p.qs.reduce((a, q) => a + q.points, 0));
  const idLine = `<div style="display:flex;justify-content:space-between;align-items:flex-end;font:600 9.5pt var(--disp);border-bottom:.8pt solid var(--ink);padding-bottom:1.6mm;margin-bottom:3mm"><span><b style="font-weight:800">${esc(SC.name)}</b> · 통합사회2 2학기 기말 대비 직보 · 기출유사 ${p.qs.length}문항 · 50분</span><span>이름 <i style="display:inline-block;width:40mm;border-bottom:.6pt solid var(--ink)"></i></span></div>`;
  const top = `<div class="top" id="part-1">${idLine}<div class="wk-day">
      <div class="wk-day-no"><span>FINAL</span><em>직보</em></div>
      <div class="wk-day-t"><span>${esc(SC.range)} · ${total}점 만점 · 배점은 문항 끝에</span><h2>${esc(p.title)}</h2></div>
      <div class="wk-day-log"><span>시작 <i></i>시 <i></i>분</span><span>끝 <i></i>시 <i></i>분</span><span>점수 <i></i>/ ${total}</span></div>
    </div><div class="wk-sep"><b>객관식</b><i>${p.qs.length}문항 · 5지 선다</i></div></div>`;
  const qrows = p.qs.map((q) => svgFill(questionHtml(q, q._n, { unit: UNITS[q.unit], mock: true }))).join('\n');
  return `<section class="flow" data-kind="day" data-tab="${TAB}" data-head-left="${headLeft}" data-head-right="${esc(p.title)}">${top}${qrows}</section>`;
}

function answersSection() {
  const rows = [];
  rows.push(`<div class="row row-ac"><div class="main"><div class="ans-check wb-quick"><div class="ans-list">${all.map((q) => `<span><b>${two(q._n)}</b> ${CIRCLED[q.answer - 1]}</span>`).join('')}</div></div></div></div>`);
  for (const p of live) {
    for (const q of p.qs) {
      rows.push(`<div class="row row-ae"><div class="main"><div class="ans-q"><div class="aq-h"><span class="aq-no">${two(q._n)}</span><span class="aq-a">${CIRCLED[q.answer - 1]}</span><span class="aq-lv lv-상">${esc(lvName(q))}</span><span class="aq-meta">${q.points}점 · 예상 오답률 ${q.wrong}% · ${esc(UNITS[q.unit].no)} ${esc(UNITS[q.unit].title)}</span></div><p>${inl(q.explain)}</p>${q.note ? `<div class="aq-note"><b>보충 설명</b> ${inl(q.note)}</div>` : ''}<div class="aq-note"><b>근거</b> ${inl(q.basis)}</div></div></div></div>`);
    }
  }
  return `<section class="flow" data-kind="answers" data-tab="답" data-head-left="${headLeft}" data-head-right="정답과 해설"><div class="top"><div class="band band-answers"><span class="band-title">정답과 해설</span><span class="band-sub">${esc(SC.name)} · 기말 직보 기출유사 (교사용: 근거·예상 오답률)</span></div></div>${rows.join('\n')}</section>`;
}

const name = `${SC.name}-기말직보-기출유사`;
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
  }, round);
  await pg.pdf({ path: join(OUT, `${file}.pdf`), preferCSSPageSize: true, printBackground: true });
  if (wantPng) {
    const dir = join(OUT, 'png', file);
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(dir, { recursive: true });
    const els = await pg.$$('.page');
    for (let i = 0; i < els.length; i++) await els[i].screenshot({ path: join(dir, `${two(i + 1)}.png`) });
  }
  console.log(`${file}: ${pages}쪽 → ${join(OUT, file)}.pdf`);
  await pg.close();
}
await render(`${name}-문제`, doc(`${SC.name} 기말 직보 기출유사`, live.map(partPage)));
await render(`${name}-정답과해설`, doc(`${name} 정답과 해설`, [answersSection()]));
await browser.close();
// 정답 번호 고르게: ①~⑤ 몇 번씩
const dist = [1, 2, 3, 4, 5].map((n) => `${CIRCLED[n - 1]}${all.filter((q) => q.answer === n).length}`).join(' ');
const avg = Math.round((all.reduce((a, q) => a + q.wrong, 0) / all.length) * 10) / 10;
console.log(`객관식 ${qn}문항 (${['하', '중', '상'].map((l) => `${l} ${all.filter((q) => q.level === l).length}`).join(' · ')}) · 정답 분포 ${dist} · 예상 오답률 평균 ${avg}%`);
if (failed) process.exit(1);
