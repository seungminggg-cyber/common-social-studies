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
// set=f2 → 기출 변형 2회차(items-f2.js, 24문항), set=map → 분쟁 지도·동아시아 영토 분쟁 10문항(items-map.js, 배점 없음).
// 없으면 기출유사(items.js, 25문항)
const SET = (args.find((a) => a.startsWith('set=')) || 'set=f1').slice(4);
const SETS = {
  f1: { file: 'items.js', n: 25, title: '기말 직보 · 기출유사 시험지', short: '기출유사', tab: '직보', name: '기말직보-기출유사', points: true, time: '50분' },
  f2: { file: 'items-f2.js', n: 24, title: '기말 직보 · 기출 변형 2회', short: '기출 변형 2회', tab: '변형2', name: '기말직보-변형2회', points: true, time: '50분' },
  map: { file: 'items-map.js', n: 10, title: '세계 분쟁 지도 · 동아시아 영토 분쟁', short: '분쟁 지도·영토 분쟁', tab: '분쟁', name: '분쟁지도-영토분쟁-10문항', points: false, time: '20분' },
};
const CF = SETS[SET];
if (!CF) throw new Error(`set=${SET}을 모름 (${Object.keys(SETS).join(', ')})`);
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
const qsAll = (await import(pathToFileURL(join(ROOT, CF.file)).href)).default.questions;
{
  const msg = [];
  if (qsAll.length !== CF.n) msg.push(`문항 ${qsAll.length}개(계획 ${CF.n})`);
  const total = Math.round(qsAll.reduce((a, q) => a + (q.points || 0), 0) * 10) / 10;
  if (CF.points && total !== 100) msg.push(`배점 합 ${total}점(계획 100)`);
  const out = qsAll.filter((q) => !SC.units.includes(q.unit.slice(3))).map((q) => q.id);
  if (out.length) msg.push(`범위 밖 단원: ${out.join(', ')}`);
  for (let i = 2; i < qsAll.length; i++) if (qsAll[i].answer === qsAll[i - 1].answer && qsAll[i].answer === qsAll[i - 2].answer) msg.push(`정답 3번 연속: ${i - 1}~${i + 1}번`);
  if (msg.length) console.warn(`계획과 다름: ${msg.join(' / ')}`);
}
const lvName = (q) => q.level;
const TITLE = CF.title;
const parts = [{ no: 1, title: TITLE, qs: qsAll.map((q) => structuredClone(q)) }];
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
    const F = 23; // 이름표 글씨(단 너비 약 85mm에서 약 8.7pt)
    const box = (x, y, w, h, t, fs) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#fff" stroke="#1f1d1b" stroke-width="1.6"/><text x="${x + w / 2}" y="${y + h / 2 + fs * 0.36}" text-anchor="middle" font-size="${fs}" font-weight="700">${t}</text>`;
    const arr = (d, lab, lx, ly) => `<path d="${d}" fill="none" stroke="#1f1d1b" stroke-width="1.6" marker-end="url(#ea)"/><text x="${lx}" y="${ly}" text-anchor="middle" font-size="${F}">${lab}</text>`;
    let s = '<defs><marker id="ea" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0L10,5L0,10z" fill="#1f1d1b"/></marker></defs>';
    s += box(4, 145, 88, 66, 'A', 30) + box(548, 145, 88, 66, 'B', 30);
    s += box(235, 14, 170, 52, '(가)', 24) + box(235, 292, 170, 52, '(나)', 24) + box(280, 155, 80, 46, '정부', 22);
    s += arr('M233,28 H22 V142', '재화·서비스', 128, 20);
    s += arr('M62,143 V54 H232', '소비 지출', 150, 84);
    s += arr('M618,143 V28 H408', '재화·서비스', 512, 20);
    s += arr('M407,54 H578 V142', '㉠', 492, 84);
    s += arr('M22,213 V332 H232', '㉡', 128, 356);
    s += arr('M233,306 H62 V214', '㉢', 150, 288);
    s += arr('M407,332 H618 V214', '노동·자본·토지', 512, 356);
    s += arr('M578,213 V306 H408', '임금·이자·지대', 488, 288);
    s += arr('M93,168 H277', '㉣', 186, 160) + arr('M279,190 H95', '공공 서비스', 186, 216);
    s += arr('M547,168 H363', '㉣', 454, 160) + arr('M361,190 H545', '공공 서비스', 454, 216);
    return `<div class="fig" style="margin:1mm 0"><svg viewBox="0 0 640 362" style="width:100%;height:auto;font-family:var(--sans, sans-serif)">${s}</svg></div>`;
  })(),
  // 변형 2회 2번: 질문 (가)(나) → A~C 예(실선)·아니요(점선) 화살표
  arrows: (() => {
    let s = '<defs><marker id="aa" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0L10,5L0,10z" fill="#1f1d1b"/></marker></defs>';
    const box = (y, t) => `<rect x="14" y="${y}" width="200" height="58" fill="#fff" stroke="#1f1d1b" stroke-width="1.6"/><text x="114" y="${y + 37}" text-anchor="middle" font-size="24" font-weight="700">${t}</text>`;
    const circ = (y, t) => `<circle cx="440" cy="${y}" r="30" fill="#fff" stroke="#1f1d1b" stroke-width="1.8"/><text x="440" y="${y + 9}" text-anchor="middle" font-size="26" font-weight="700">${t}</text>`;
    const arr = (y1, y2, yes) => { const x1 = 216, x2 = 440, dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), k = (L - 33) / L; return `<line x1="${x1}" y1="${y1}" x2="${(x1 + dx * k).toFixed(1)}" y2="${(y1 + dy * k).toFixed(1)}" stroke="#1f1d1b" stroke-width="1.8"${yes ? '' : ' stroke-dasharray="7 5"'} marker-end="url(#aa)"/>`; };
    s += box(40, '(가)') + box(170, '(나)') + circ(40, 'A') + circ(135, 'B') + circ(230, 'C');
    s += arr(69, 40, true) + arr(69, 135, false) + arr(69, 230, true);
    s += arr(199, 40, false) + arr(199, 135, true) + arr(199, 230, true);
    s += `<rect x="494" y="92" width="140" height="86" fill="#fff" stroke="#1f1d1b" stroke-width="1.2"/><line x1="504" y1="120" x2="550" y2="120" stroke="#1f1d1b" stroke-width="1.8" marker-end="url(#aa)"/><text x="558" y="128" font-size="23">예</text><line x1="504" y1="154" x2="550" y2="154" stroke="#1f1d1b" stroke-width="1.8" stroke-dasharray="7 5" marker-end="url(#aa)"/><text x="558" y="162" font-size="23">아니요</text>`;
    return `<div class="fig" style="margin:1mm 0"><svg viewBox="0 0 642 270" style="width:100%;height:auto;font-family:var(--sans, sans-serif)">${s}</svg></div>`;
  })(),
  // 변형 2회 10번: 민간 경제 순환의 일부((가) 시장 — A — 생산물 시장)
  flow2: (() => {
    let s = '<defs><marker id="fa" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0L10,5L0,10z" fill="#1f1d1b"/></marker></defs>';
    const box = (x, t) => `<rect x="${x}" y="52" width="160" height="64" fill="#fff" stroke="#1f1d1b" stroke-width="1.6"/><text x="${x + 80}" y="92" text-anchor="middle" font-size="22" font-weight="700">${t}</text>`;
    const ln = (x1, x2, y, solid, lab, ly) => `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="#1f1d1b" stroke-width="1.8"${solid ? '' : ' stroke-dasharray="7 5"'} marker-end="url(#fa)"/><text x="${(x1 + x2) / 2}" y="${ly}" text-anchor="middle" font-size="24">${lab}</text>`;
    s += box(8, '(가) 시장') + box(442, '생산물 시장') + `<circle cx="305" cy="84" r="34" fill="#fff" stroke="#1f1d1b" stroke-width="1.8"/><text x="305" y="93" text-anchor="middle" font-size="26" font-weight="700">A</text>`;
    s += ln(270, 170, 70, true, '㉠', 56) + ln(170, 270, 100, false, '㉡', 130);
    s += ln(440, 340, 70, true, '재화·서비스', 40) + ln(340, 440, 100, false, '㉢', 130);
    s += `<rect x="175" y="150" width="260" height="66" fill="#fff" stroke="#1f1d1b" stroke-width="1.2"/><text x="190" y="178" font-size="23">실물의 흐름</text><line x1="335" y1="170" x2="420" y2="170" stroke="#1f1d1b" stroke-width="1.8" marker-end="url(#fa)"/><text x="190" y="206" font-size="23">화폐의 흐름</text><line x1="335" y1="198" x2="420" y2="198" stroke="#1f1d1b" stroke-width="1.8" stroke-dasharray="7 5" marker-end="url(#fa)"/>`;
    return `<div class="fig" style="margin:1mm 0"><svg viewBox="0 0 610 224" style="width:100%;height:auto;font-family:var(--sans, sans-serif)">${s}</svg></div>`;
  })(),
  // 23번: 흑백 인쇄용 막대그래프((가) 흰 막대, (나) 빗금 막대), 축 글씨 진하게
  energy: (() => {
    const L = 70, R = 590, T = 46, B = 250, max = 200;
    const sy = (v) => B - ((B - T) * v) / max;
    let s = '<defs><pattern id="hat" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#fff"/><line x1="0" y1="0" x2="0" y2="8" stroke="#1f1d1b" stroke-width="3"/></pattern></defs>';
    for (const v of [0, 50, 100, 150, 200]) s += `<line x1="${L}" y1="${sy(v)}" x2="${R}" y2="${sy(v)}" stroke="#bdb8b2" stroke-width="1"${v ? ' stroke-dasharray="4 4"' : ''}/><text x="${L - 10}" y="${sy(v) + 7}" text-anchor="end" font-size="20" fill="#1f1d1b">${v}</text>`;
    s += `<line x1="${L}" y1="${T - 6}" x2="${L}" y2="${B}" stroke="#1f1d1b" stroke-width="1.5"/><line x1="${L}" y1="${B}" x2="${R}" y2="${B}" stroke="#1f1d1b" stroke-width="1.5"/>`;
    s += `<text x="${L - 50}" y="24" font-size="19" fill="#1f1d1b">(1990년 (가) = 100)</text>`;
    const data = [['1990년', 100, 72], ['2005년', 112, 120], ['2020년', 104, 178]];
    data.forEach(([c, a, b], k) => {
      const cx = L + ((R - L) / 3) * (k + 0.5), w = 54;
      s += `<rect x="${cx - w - 4}" y="${sy(a)}" width="${w}" height="${B - sy(a)}" fill="#fff" stroke="#1f1d1b" stroke-width="1.6"/><text x="${cx - w / 2 - 4}" y="${sy(a) - 8}" text-anchor="middle" font-size="20" font-weight="700">${a}</text>`;
      s += `<rect x="${cx + 4}" y="${sy(b)}" width="${w}" height="${B - sy(b)}" fill="url(#hat)" stroke="#1f1d1b" stroke-width="1.6"/><text x="${cx + w / 2 + 4}" y="${sy(b) - 8}" text-anchor="middle" font-size="20" font-weight="700">${b}</text>`;
      s += `<text x="${cx}" y="${B + 28}" text-anchor="middle" font-size="21">${c}</text>`;
    });
    s += `<rect x="400" y="8" width="22" height="18" fill="#fff" stroke="#1f1d1b" stroke-width="1.5"/><text x="430" y="24" font-size="20">(가)</text><rect x="490" y="8" width="22" height="18" fill="url(#hat)" stroke="#1f1d1b" stroke-width="1.5"/><text x="520" y="24" font-size="20">(나)</text>`;
    return `<div class="fig" style="margin:1mm 0"><svg viewBox="0 0 600 290" style="width:100%;height:auto;font-family:var(--sans, sans-serif)">${s}</svg></div>`;
  })(),
};
// 부등호(> <)가 명조 글꼴에서 꺾쇠처럼 보이지 않게 고딕으로(앞에 빈칸이 있는 것만 — <보기>는 그대로)
const mathSym = (html) => html.replace(/(\s)(&gt;|&lt;)(?=[\s　])/g, '$1<span style="font-family:\'Pretendard Variable\',sans-serif;font-weight:700">$2</span>');
const svgFill = (html) => mathSym(html.replace(/<p class="p">@@SVG:(\w+)@@<\/p>/g, (m, k) => SVGS[k] || m));

function partPage(p) {
  const total = Math.round(p.qs.reduce((a, q) => a + (q.points || 0), 0));
  const idLine = `<div style="display:flex;justify-content:space-between;align-items:flex-end;font:600 9.5pt var(--disp);border-bottom:.8pt solid var(--ink);padding-bottom:1.6mm;margin-bottom:3mm"><span><b style="font-weight:800">${esc(SC.name)}</b> · 통합사회2 2학기 기말 대비 직보 · ${CF.short} ${p.qs.length}문항 · ${CF.time}</span><span>이름 <i style="display:inline-block;width:40mm;border-bottom:.6pt solid var(--ink)"></i></span></div>`;
  const top = `<div class="top" id="part-1">${idLine}<div class="wk-day">
      <div class="wk-day-no"><span>FINAL</span><em>${CF.tab}</em></div>
      <div class="wk-day-t"><span>${CF.points ? `${esc(SC.range)} · ${total}점 만점 · 배점은 문항 끝에` : '학습지 지도 · 동아시아 영토 분쟁 내용만'}</span><h2>${esc(p.title)}</h2></div>
      <div class="wk-day-log"><span>시작 <i></i>시 <i></i>분</span><span>끝 <i></i>시 <i></i>분</span><span>${CF.points ? `점수 <i></i>/ ${total}` : `맞힌 수 <i></i>/ ${p.qs.length}`}</span></div>
    </div><div class="wk-sep"><b>객관식</b><i>${p.qs.length}문항 · 5지 선다</i></div></div>`;
  const qrows = p.qs.map((q) => svgFill(questionHtml(q, q._n, { unit: UNITS[q.unit], mock: true }))).join('\n');
  return `<section class="flow" data-kind="day" data-tab="${TAB}" data-head-left="${headLeft}" data-head-right="${esc(p.title)}">${top}${qrows}</section>`;
}

function answersSection() {
  const rows = [];
  rows.push(`<div class="row row-ac"><div class="main"><div class="ans-check wb-quick"><div class="ans-list">${all.map((q) => `<span><b>${two(q._n)}</b> ${CIRCLED[q.answer - 1]}</span>`).join('')}</div></div></div></div>`);
  for (const p of live) {
    for (const q of p.qs) {
      rows.push(`<div class="row row-ae"><div class="main"><div class="ans-q"><div class="aq-h"><span class="aq-no">${two(q._n)}</span><span class="aq-a">${CIRCLED[q.answer - 1]}</span><span class="aq-lv lv-상">${esc(lvName(q))}</span><span class="aq-meta">${q.points ? `${q.points}점 · ` : ''}예상 오답률 ${q.wrong}% · ${esc(UNITS[q.unit].no)} ${esc(UNITS[q.unit].title)}</span></div>${mathSym(`<p>${inl(q.explain)}</p>${q.note ? `<div class="aq-note"><b>보충 설명</b> ${inl(q.note)}</div>` : ''}`)}<div class="aq-note"><b>근거</b> ${inl(q.basis)}</div></div></div></div>`);
    }
  }
  return `<section class="flow" data-kind="answers" data-tab="답" data-head-left="${headLeft}" data-head-right="정답과 해설"><div class="top"><div class="band band-answers"><span class="band-title">정답과 해설</span><span class="band-sub">${esc(SC.name)} · ${esc(TITLE)} (교사용: 근거·예상 오답률)</span></div></div>${rows.join('\n')}</section>`;
}

const name = `${SC.name}-${CF.name}`;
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
  }, CF.tab);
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
await render(`${name}-문제`, doc(`${SC.name} ${TITLE}`, live.map(partPage)));
await render(`${name}-정답과해설`, doc(`${name} 정답과 해설`, [answersSection()]));
await browser.close();
// 정답 번호 고르게: ①~⑤ 몇 번씩
const dist = [1, 2, 3, 4, 5].map((n) => `${CIRCLED[n - 1]}${all.filter((q) => q.answer === n).length}`).join(' ');
const avg = Math.round((all.reduce((a, q) => a + q.wrong, 0) / all.length) * 10) / 10;
console.log(`객관식 ${qn}문항 (${['하', '중', '상'].map((l) => `${l} ${all.filter((q) => q.level === l).length}`).join(' · ')}) · 정답 분포 ${dist} · 예상 오답률 평균 ${avg}%`);
if (failed) process.exit(1);
