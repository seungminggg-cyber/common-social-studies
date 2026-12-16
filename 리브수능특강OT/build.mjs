// 리브 아카데미 — 2028 수능 통합사회·통합과학 설명회 + 겨울 수능 특강 OT (현장 발표용 PPT)
//   python3 board-bg.py   (초록 칠판 배경 → out/art/board.jpg)
//   node build.mjs        → out/승민T-리브-수능통합사회-설명회-겨울특강OT.pptx  (16:9)
//   OT_1610=1 node build.mjs → …-16대10.pptx (빔 화면이 16:10일 때)
// 발표 환경: 리브 아카데미 화이트보드에 빔으로 쏜다(학생만, 치킨·피자 먹으며 듣는 자리).
// 디자인(2026-12-16 강사 요청: 1타 강사 OT 영상 캡처처럼):
//   - 초록 칠판 바탕(옅은 격자) + 흰 글자 + 연두색 강조. 화이트보드에서 연해지지 않게 영상보다 조금 진한 초록.
//   - 위쪽 메뉴(Intro · Analysis · Curriculum · Outro, 지금 부분만 연두) + 연두 진행선 + 오른쪽 '번호 · 쪽 이름'.
//   - 작은 영어 머리말 → 흰 큰 제목 → 연두 부제. 번호 목록(01 02 …)과 얇은 선 표.
//   - 글은 화면 왼쪽(약 60%)에만 — 오른쪽은 강사가 서서 설명하는 자리. 대학별 표·한눈에 보기·계산 쪽만 화면 전체.
//   - 오른쪽 위 로고 자리는 비움(강사 답).
//   - 말할 내용은 슬라이드 노트(반말, 학생에게 하는 말투). 노트 맨 위에 클릭 안내.
// 대학별 내용: univ-data.mjs (각 대학 2028학년도 대학입학전형 시행계획 원문, 2026년 3~5월 공표)
// 듣는 학생: 2026년 고1(리브에서 1년 동안 통합사회 내신 수업) → 2029학년도 수능(2028년 11월). 바뀐 수능의 두 번째 학년.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { applyAnimations } from './anim.mjs';
import { GROUPS, SOURCE_NOTE, EXAM, CUTS, OVERVIEW, CALC } from './univ-data.mjs';

const require = createRequire(import.meta.url);
const pptxgen = require('pptxgenjs');
const JSZip = require(require.resolve('jszip', { paths: [require.resolve('pptxgenjs')] }));
const ROOT = dirname(fileURLToPath(import.meta.url));
const OUT = join(ROOT, 'out');
const ART = join(OUT, 'art');
mkdirSync(OUT, { recursive: true });
const WIDE = process.env.OT_1610 === '1';
const TEST = process.env.OT_ANIM ? `-시험-${process.env.OT_ANIM === 'none' ? '효과없음' : '예전효과'}` : ''; // 복구 메시지 원인 찾기용
const FILE = join(OUT, `승민T-리브-수능통합사회-설명회-겨울특강OT${WIDE ? '-16대10' : ''}${TEST}.pptx`);
const BOARD = join(ART, 'board.jpg');
if (!existsSync(BOARD)) throw new Error('배경 그림이 없음 → 먼저 python3 board-bg.py');

// 색: 흰 글자 · 옅은 초록 회색 두 단계 · 강조 연두 하나
const C = {
  bg: '2F7552',     // 배경 그림의 평균 초록(그림을 못 불러올 때)
  txt: 'F4F8F1',    // 흰 글자
  sub: 'D3E6D8',    // 조금 옅은 흰 글자
  dim: 'A6CCB3',    // 작은 설명·안 고른 메뉴
  faint: '7FAE8F',  // 아주 흐린 글자(지금이 아닌 목차)
  line: '8DBD9C',   // 표 안쪽 얇은 선
  lime: 'BDF26A',   // 강조 연두
};
const THEME = {
  name: '승민T 리브 수능 특강 OT',
  colors: { dk1: '1F4F37', lt1: C.txt, dk2: C.bg, lt2: C.sub, accent1: C.lime, accent2: C.txt, accent3: C.dim, accent4: C.line, accent5: C.faint, accent6: C.lime, hlink: C.lime, folHlink: C.dim },
};
const FONT = 'Pretendard'; // 없는 PC에서는 맑은 고딕으로 바뀐다(굵기는 bold로 주므로 그대로 굵게 나옴)

const pres = new pptxgen();
const W = 13.333, H = WIDE ? 8.333 : 7.5, DY = (H - 7.5) / 2;
pres.defineLayout({ name: 'OT', width: W, height: H });
pres.layout = 'OT';
pres.author = '이승민';
pres.title = '2028 수능 통합사회·통합과학 설명회 + 겨울 수능 특강 OT';
pres.theme = { headFontFace: FONT, bodyFontFace: FONT };
const S = pres.ShapeType;
const ML = 1.0;            // 왼쪽 여백
const HX = 8.6;            // 위쪽 메뉴·진행선이 끝나는 곳(화면 약 65%)
const LW = 7.4;            // 왼쪽 글 영역 폭(오른쪽은 강사 자리)
const FW = W - ML - 0.9;   // 화면 전체를 쓰는 쪽의 폭(표)
const NAV = ['Intro', 'Analysis', 'Curriculum', 'Outro'];

const bgOpt = { path: BOARD };
pres.defineSlideMaster({ title: 'BLANK', background: bgOpt });
pres.defineSlideMaster({
  title: 'CONTENT',
  background: bgOpt,
  objects: [
    { placeholder: { options: { name: 'title', type: 'title', x: ML, y: 1.5 + DY, w: LW + 1.5, h: 0.7, fontFace: FONT, bold: true, fontSize: 32, color: C.txt, align: 'left', valign: 'middle', margin: 0 }, text: '' } },
  ],
});

// ── 그리기 도구 ──
function tx(s, text, x, y, w, h, o = {}) {
  s.addText(text, {
    x, y, w, h, isTextBox: true, margin: 0,
    fontFace: FONT, bold: o.bold !== false, fontSize: o.size || 20, color: o.color || C.txt,
    align: o.align || 'left', valign: o.valign || 'top', lineSpacingMultiple: o.lsm || 1.15,
    charSpacing: o.cs, fit: 'none',
  });
}
const r = (text, o = {}) => { const { size, ...rest } = o; return { text, options: { ...(size ? { fontSize: size } : {}), ...rest } }; };
// 연두 강조가 섞인 한 줄: '보통 [연두] 보통' → 글자 조각
const hl = (t, base = C.txt, acc = C.lime) => t.split(/(\[[^\]]+\])/).filter(Boolean).map((p) => (p.startsWith('[') ? r(p.slice(1, -1), { color: acc }) : r(p, { color: base })));
const hr = (s, x, y, w, o = {}) => s.addShape(S.line, { x, y, w, h: 0.0001, line: { color: o.color || C.line, width: o.w ?? 0.75 } });
const vr = (s, x, y, h, o = {}) => s.addShape(S.line, { x, y, w: 0.0001, h, line: { color: o.color || C.line, width: o.w ?? 0.75 } });
function img(s, path, x, y, w, h) { s.addImage({ path, x, y, w, h }); }
// 연두 빛 번짐(그림자를 번지게 써서 빛나 보이게) — 부를 때마다 새 객체(pptxgenjs가 값을 바꿔 놓으므로)
const GLOW = (color = C.lime, blur = 14, opacity = 0.85) => ({ type: 'outer', color, blur, offset: 0, angle: 0, opacity });
const DARK = '1F4F37'; // 연두 칸 안의 진한 글자
const NOLINE = { type: 'none' };
// 이름에 TMP가 들어간 묶음 = 효과에만 쓰는 도형(PDF 예비본에서는 pdf.py가 지운다)

let SECTION = '';
function section(title) { SECTION = title; pres.addSection({ title }); }

// ── 애니메이션 표시(실제 효과는 anim.mjs가 파일에 써 넣음) ──
// mark(s, '이름') 다음에 만든 도형은 그 이름의 묶음이 된다(mark(s, null)로 끝).
// plan(s, { auto, clicks }) — auto = 슬라이드가 열리면 저절로, clicks = 클릭 한 번마다(그 안에서는 차례로 저절로).
const ALL = [];
let NAMEK = 0;
function newSlide(masterName) {
  const s = pres.addSlide({ masterName, sectionTitle: SECTION });
  s.groups = {}; s.cur = null; s.spec = null; s.cues = []; s.notes = ''; s.head = null;
  const tag = (o) => {
    if (o && !o.placeholder && typeof o.y === 'number' && !o.noShift) o.y += DY;
    if (s.cur && o && !o.placeholder) { o.objectName = `${s.cur}~${++NAMEK}`; s.groups[s.cur].push(o.objectName); }
    return o;
  };
  const at = s.addText.bind(s), as = s.addShape.bind(s), ai = s.addImage.bind(s);
  s.addText = (t, o = {}) => at(t, tag(o));
  s.addShape = (k, o = {}) => as(k, tag(o));
  s.addImage = (o = {}) => ai(tag(o));
  ALL.push(s);
  return s;
}
function mark(s, label) { s.cur = label; if (label) s.groups[label] ||= []; }
function plan(s, { auto = [], clicks = [] }) {
  mark(s, null);
  const conv = (steps) => steps.map(([g, fx, at, o = {}]) => {
    if (!s.groups[g]?.length) throw new Error(`묶음 없음: ${g}`);
    return { names: s.groups[g], fx, at, ...o };
  });
  s.spec = { auto: conv(auto), clicks: clicks.map((c) => conv(c.steps)) };
  s.cues = clicks.map((c) => c.cue);
}
const seqs = (names, fx, start, gap, o) => names.map((g, i) => [g, fx, start + i * gap, o]);
const range = (p, n) => Array.from({ length: n }, (_, i) => `${p}${i}`);

// 내용 슬라이드: 위쪽 메뉴(마지막에 그림) + 작은 영어 머리말 + 큰 제목 + 연두 부제
//   nav = 메뉴 번호(0 Intro · 1 Analysis · 2 Curriculum · 3 Outro), code = 영어 머리말, label = 오른쪽 위 쪽 이름
function page({ nav, code, label, title, sub, notes }) {
  const s = newSlide('CONTENT');
  s.head = { nav, code, label };
  tx(s, code, ML, 1.22, LW, 0.3, { size: 12, color: C.dim, cs: 1 });
  if (title) s.addText(title, { placeholder: 'title' });
  if (sub) tx(s, sub, ML, 2.2, FW, 0.45, { size: 18, color: C.lime });
  s.notes = notes || '';
  return s;
}
const SRC = (s, t = SOURCE_NOTE) => tx(s, t, ML, 7.0, FW, 0.28, { size: 11, color: C.dim, bold: false });

// 파트 첫 화면 = 오늘 이야기 목차(지금 파트만 연두)
const PARTS = [
  ['2028 수능, 무엇이 바뀌었나', '통합사회 · 통합과학, 모두가 보는 시험'],
  ['대학은 두 과목을 어떻게 쓸까', '정시 · 수시 최저, 2028학년도 대학별 시행계획으로'],
  ['통합사회, 혼자 하면 안 되는 이유', '쉬운 과목? 1등급은 전혀 다른 이야기'],
  ['겨울 수능 특강', '1월 3일부터, 매주 일요일 오후 4시'],
];
function divider(part, nav, notes) {
  const s = page({ nav, code: 'CONTENTS', label: '오늘 이야기', title: '오늘 이야기', notes });
  PARTS.forEach(([t, d], i) => {
    const on = i + 1 === part, y = 2.55 + i * 1.0;
    mark(s, `p${i}`);
    tx(s, `0${i + 1}`, ML, y, 0.8, 0.5, { size: 24, color: on ? C.lime : C.faint });
    tx(s, t, ML + 0.85, y, LW - 0.85, 0.5, { size: 26, color: on ? C.lime : C.faint });
    tx(s, d, ML + 0.85, y + 0.5, LW - 0.85, 0.36, { size: 15, color: on ? C.txt : C.faint, bold: false });
  });
  plan(s, { auto: seqs(range('p', 4), 'fade', 0, 150) });
  return s;
}

// 번호 목록(01 02 …): [제목(연두 강조는 [ ]), 설명]
function numList(s, items, { x = ML, y = 2.85, w = LW, gap = 0.95, size = 24, dsize = 15, prefix = 'n' } = {}) {
  items.forEach(([t, d], i) => {
    const yy = y + i * gap;
    mark(s, `${prefix}${i}`);
    tx(s, `0${i + 1}`, x, yy, 0.75, 0.5, { size: size - 2, color: C.lime });
    tx(s, hl(t), x + 0.75, yy, w - 0.75, 0.5, { size });
    if (d) tx(s, d, x + 0.75, yy + 0.48, w - 0.75, 0.36, { size: dsize, color: C.dim, bold: false });
  });
}
// 얇은 선 표: cols = [[머리 글자, 폭], …], rows = [[칸, …], …], style(칸 번호, 줄 번호) → tx 옵션
function table(s, { x = ML, y, cols, rows, rh, head = true, style = () => ({}), prefix = 'row', headMark = 'head' }) {
  const xs = []; cols.reduce((xx, [, w]) => { xs.push(xx); return xx + w; }, x);
  const tw = cols.reduce((a, [, w]) => a + w, 0);
  let top = y;
  if (head) {
    mark(s, headMark);
    cols.forEach(([t, w], i) => tx(s, t, xs[i], y, w - 0.1, 0.34, { size: 13, color: C.dim, valign: 'bottom' }));
    top = y + 0.42;
  }
  mark(s, head ? headMark : `${prefix}0`);
  hr(s, x, top, tw, { color: C.lime, w: 1.75 });
  rows.forEach((row, k) => {
    const yy = top + k * rh;
    mark(s, `${prefix}${k}`);
    if (k) hr(s, x, yy, tw);
    row.forEach((cell, i) => {
      if (cell == null) return;
      const o = { size: 17, valign: 'middle', lsm: 1.05, ...style(i, k) };
      tx(s, cell, xs[i] + (o.pad || 0), yy + 0.03, cols[i][1] - 0.15 - (o.pad || 0), rh - 0.06, o);
    });
  });
  mark(s, `${prefix}${rows.length - 1}`);
  hr(s, x, top + rows.length * rh, tw, { color: C.sub, w: 1 });
  mark(s, null);
  return { top, bottom: top + rows.length * rh, xs };
}

// ════════════════════════ 슬라이드 ════════════════════════

// 1. 표지 — '통합사회 이승민'이 가장 잘 보이게
section('시작');
{
  const s = newSlide('BLANK');
  mark(s, 'a');
  tx(s, '2028 수능 통합사회 · 통합과학', ML, 1.7, LW + 2, 0.5, { size: 22, color: C.lime });
  tx(s, '입시 설명회 + 겨울 수능 특강 OT', ML, 2.25, LW + 2, 0.6, { size: 30 });
  mark(s, 'name');
  tx(s, '통합사회 이승민', ML, 3.2, LW + 2, 1.3, { size: 80 });
  mark(s, 'c');
  hr(s, ML, 4.85, 1.1, { color: C.lime, w: 2.5 });
  tx(s, '리브 아카데미', ML, 5.1, LW, 0.45, { size: 20, color: C.dim });
  plan(s, { auto: [['a', 'fade', 0], ['name', 'float', 300], ['c', 'fade', 800]] });
  s.notes = '얘들아, 1년 동안 고생 많았어! 치킨이랑 피자 먹으면서 편하게 들어.\n오늘 얘기는 두 가지야.\n첫째, 너희가 보는 수능에서 통합사회·통합과학이 어떻게 바뀌었고, 대학들이 이 두 과목을 정시·수시에서 어떻게 쓰는지.\n둘째, 1월부터 시작하는 겨울 수능 특강 안내.';
}

// 2. 1년 동안 내신 → 이제는 수능
{
  const s = page({ nav: 0, code: 'INTRO', label: '시작', notes: '1년 동안 통합사회1, 통합사회2 내신 같이 했지? 개념은 이미 한 바퀴 돈 거야.\n이제부터는 같은 개념을 \'수능 문제\'로 보는 연습을 할 거야. 내신이랑 수능은 묻는 방식이 달라.\n고2가 되면 학교 내신이랑 다른 과목에 치이니까, 이번 겨울이 수능 통합사회를 시작하기 제일 좋은 때야.' });
  mark(s, 'a');
  tx(s, '1년 동안 함께한 내신,', ML, 1.55, LW, 0.7, { size: 34 });
  mark(s, 'b');
  tx(s, '이제는 수능까지 가자!', ML, 2.3, LW, 0.9, { size: 50, color: C.lime });
  // 타임라인: 선이 왼쪽부터 그어지며 점 세 개가 차례로 켜지고, '지금(2027 겨울)' 점은 계속 반짝
  const LY = 4.85, PX = [ML + 0.14, ML + LW / 2, ML + LW - 0.14];
  mark(s, 'line');
  hr(s, ML, LY, LW, { color: C.line, w: 2 });
  const pts = [
    { y: '2026', d: '고1\n통합사회 내신', c: C.dim, dc: C.sub, r: 0.2, al: 'left' },
    { y: '2027 겨울', d: '수능 통합사회\n특강 시작', c: C.lime, dc: C.lime, r: 0.32, al: 'center' },
    { y: '2028. 11. 16', d: '수능\n(2029학년도)', c: C.txt, dc: C.txt, r: 0.24, al: 'right' },
  ];
  pts.forEach((p, i) => {
    const x = PX[i], bx = p.al === 'left' ? x - 0.1 : p.al === 'center' ? x - 1.6 : x + 0.12 - 3.2;
    if (i === 1) { mark(s, 'halo'); s.addShape(S.ellipse, { x: x - 0.4, y: LY - 0.4, w: 0.8, h: 0.8, fill: { color: C.lime, transparency: 68 }, line: NOLINE }); }
    mark(s, `p${i}`);
    s.addShape(S.ellipse, { x: x - p.r / 2, y: LY - p.r / 2, w: p.r, h: p.r, fill: { color: p.c }, line: NOLINE, ...(i === 1 ? { shadow: GLOW() } : {}) });
    tx(s, p.y, bx, LY - 0.9, 3.2, 0.45, { size: 22, color: p.c, align: p.al });
    tx(s, p.d, bx, LY + 0.32, 3.2, 0.9, { size: 19, color: p.dc, align: p.al, bold: i > 0, lsm: 1.1 });
  });
  plan(s, { auto: [['a', 'fade', 0], ['b', 'float', 500], ['line', 'wipe', 1100, { dur: 1300 }],
    ['p0', 'zoom', 1100, { from: 0.4 }], ['p1', 'zoom', 1700, { from: 0.4 }], ['p2', 'zoom', 2300, { from: 0.4 }], ['halo', 'breathe', 2200, { dur: 900 }]] });
}

// ── PART 1 ──
section('PART 1 2028 수능');
divider(1, 0, '오늘 이야기는 네 가지야. 먼저 수능이 어떻게 바뀌었는지부터 볼게.');

{
  const s = page({ nav: 0, code: '01 CSAT 2028', label: '두 번째 학년', title: '너희는 바뀐 수능의 두 번째 학년', sub: '선배들의 첫 수능을 보고 준비할 수 있는 학년', notes: '2022 개정 교육과정으로 배운 학생들이 보는 새 수능은 2028학년도부터야. 2027년 11월에 지금 고2 선배들이 처음 봐.\n너희는 2028년 11월 16일, 2029학년도 수능을 보니까 두 번째 학년이야. 교육부가 2029학년도 수능도 2028학년도랑 같은 방식으로 본다고 발표했어.\n이게 좋은 점이 있어. 선배들이 2027년 6월 모의평가에서 새 수능 문제를 처음 보고, 11월에 첫 수능을 봐. 그걸 먼저 보니까, 실제로 어떻게 나왔는지, 등급컷이 어땠는지 보고 준비할 수 있어.\n그리고 오늘 보여 줄 대학별 기준은 지금 나와 있는 가장 최신인 2028학년도 기준이야. 너희 해(2029학년도) 기준은 2027년 4월 말쯤 나오니까 그때 다시 같이 확인하자.' });
  table(s, {
    y: 2.95, rh: 0.8,
    cols: [['구분', 2.35], ['시험일', 2.6], ['누가', LW - 4.95]],
    rows: [['2028학년도 수능', '2027. 11. 18 (목)', '고2 선배들 · 첫 시험'], ['2029학년도 수능', '2028. 11. 16 (목)', '너희 · 두 번째 시험']],
    style: (i, k) => (k === 0 ? { color: C.dim, size: i === 2 ? 17 : 18 } : { color: i === 1 ? C.lime : C.txt, size: i === 1 ? 21 : i === 2 ? 17 : 18 }),
  });
  mark(s, 'k');
  tx(s, hl('[실제 문제 · 실제 등급컷 · 실제 난이도]를 보고 시작'), ML, 5.05, LW, 0.5, { size: 22 });
  tx(s, '2027년 6월 모의평가 → 11월 첫 수능', ML, 5.6, LW, 0.4, { size: 16, color: C.dim, bold: false });
  SRC(s, '대학별 2029학년도 입학전형 시행계획은 2027년 4월 말께 발표 → 오늘은 가장 최신인 2028학년도 기준');
  plan(s, { auto: [['head', 'fade', 0], ['row0', 'fade', 300], ['row1', 'fade', 700]], clicks: [{ cue: '선배들의 첫 수능을 보고 시작', steps: [['k', 'float', 0]] }] });
}

{
  const s = page({ nav: 0, code: '01 CSAT 2028', label: '탐구 변화', title: '탐구 영역의 변화', sub: '문과 · 이과 구분 없이, 전국 수험생 모두', notes: '지금까지 수능 탐구는 사회탐구 9과목, 과학탐구 8과목, 모두 17과목 중에서 2과목을 골라서 봤어.\n2028학년도부터는 고르는 게 없어. 문과든 이과든 모두 통합사회, 통합과학 두 과목을 다 봐.\n범위는 고1 때 배운 통합사회1·2, 통합과학1·2야. 너희가 올해 학교에서 배운 바로 그 과목이야.\n그러니까 통합사회는 \'사탐 고르는 애들만 하는 과목\'이 아니라, 전국 수험생 모두가 보는 과목이 된 거야.' });
  // 지금까지: 17과목(칸) 중 2개 → 클릭하면 17칸이 흐려지고 통합사회·통합과학 2칸이 켜짐
  const SA = ['생윤', '윤사', '한지', '세지', '동아', '세계', '경제', '정법', '사문'], GW = ['물1', '화1', '생1', '지1', '물2', '화2', '생2', '지2'];
  const BW = 0.62, BH = 0.42, BG = 0.1, BX = ML + 0.8, old = [];
  mark(s, 'oh');
  tx(s, '~ 2027학년도', ML, 2.85, 2.0, 0.4, { size: 16, color: C.dim, valign: 'middle' });
  tx(s, '17과목 중 2개 골라서', ML + 2.0, 2.85, LW - 2.0, 0.4, { size: 20, valign: 'middle' });
  [['사탐', SA, 3.42], ['과탐', GW, 3.94]].forEach(([lab, list, y], k) => {
    mark(s, `ol${k}`);
    tx(s, lab, ML, y, 0.75, BH, { size: 15, color: C.dim, valign: 'middle' });
    list.forEach((t, c) => {
      mark(s, `ob${k}_${c}`); old.push(`ob${k}_${c}`);
      s.addText(t, { shape: S.rect, x: BX + c * (BW + BG), y, w: BW, h: BH, fill: { color: 'FFFFFF', transparency: 82 }, line: { color: C.line, width: 0.75 }, fontFace: FONT, bold: true, fontSize: 13, color: C.txt, align: 'center', valign: 'middle', margin: 0 });
    });
  });
  mark(s, 'nh');
  tx(s, '2028학년도 ~', ML, 4.72, 2.0, 0.4, { size: 16, color: C.dim, valign: 'middle' });
  tx(s, '고르는 것 없이 모두', ML + 2.0, 4.72, LW - 2.0, 0.4, { size: 20, color: C.lime, valign: 'middle' });
  ['통합사회', '통합과학'].forEach((t, i) => {
    mark(s, `nb${i}`);
    s.addText(t, { shape: S.rect, x: ML + i * (LW / 2 + 0.08), y: 5.27, w: LW / 2 - 0.08, h: 0.85, fill: { color: C.lime }, line: NOLINE, shadow: GLOW(C.lime, 7, 0.5), fontFace: FONT, bold: true, fontSize: 28, color: DARK, align: 'center', valign: 'middle', margin: 0 });
  });
  mark(s, 'rng');
  tx(s, hl('범위   고2 · 고3 선택 과목  →  [고1 통합사회1·2, 통합과학1·2]', C.sub), ML, 6.38, LW + 0.6, 0.4, { size: 16 });
  const mix = old.map((g, k) => [g, (k * 7) % old.length]).sort((p, q) => p[1] - q[1]).map(([g]) => g); // 흐려지는 순서를 섞음
  plan(s, {
    auto: [['oh', 'fade', 0], ['ol0', 'fade', 200], ['ol1', 'fade', 200], ...old.map((g, k) => [g, 'zoom', 300 + k * 45, { from: 0.5, dur: 300 }])],
    clicks: [{ cue: '17과목 → 통합사회 + 통합과학 2과목', steps: [
      ...mix.map((g, k) => [g, 'dim', k * 30, { to: 0.22, dur: 300 }]), ['oh', 'dim', 0, { to: 0.4 }], ['ol0', 'dim', 0, { to: 0.4 }], ['ol1', 'dim', 0, { to: 0.4 }],
      ['nh', 'fade', 700], ['nb0', 'zoom', 950, { from: 0.6 }], ['nb1', 'zoom', 1150, { from: 0.6 }], ['rng', 'fade', 1600],
    ] }],
  });
}

{
  const s = page({ nav: 0, code: '01 CSAT 2028', label: '시험 형식', title: '통합사회 시험은 이렇게', notes: EXAM.notes });
  const cw = LW / 4;
  EXAM.tiles.forEach((t, i) => {
    const x = ML + i * cw;
    mark(s, `t${i}`);
    if (i) vr(s, x, 2.6, 1.85);
    const px = x + (i ? 0.25 : 0);
    tx(s, t.k, px, 2.6, cw - 0.3, 0.35, { size: 14, color: C.dim });
    tx(s, t.v, px, 2.95, cw - 0.25, 0.8, { size: 32, color: i === 3 ? C.lime : C.txt });
    tx(s, t.d.replace('\n', ' '), px, 3.8, cw - 0.3, 0.65, { size: 13, color: C.dim, bold: false });
  });
  mark(s, 'c');
  hr(s, ML, 4.85, LW, { color: C.lime, w: 1.75 });
  tx(s, hl('수능 1등급 = [전국 상위 4%]'), ML, 5.1, LW, 0.6, { size: 30 });
  tx(s, '고교 내신 1등급 = 상위 10% (5등급제)', ML, 5.75, LW, 0.4, { size: 17, color: C.dim, bold: false });
  SRC(s, EXAM.src);
  plan(s, { auto: seqs(range('t', 4), 'fade', 0, 250), clicks: [{ cue: '수능 1등급 = 상위 4%', steps: [['c', 'float', 0]] }] });
}

// ── PART 2 ──
section('PART 2 대학별 분석');
divider(2, 1, '이제 오늘의 핵심이야. 대학들이 통합사회·통합과학을 정시랑 수시에서 어떻게 쓰는지, 대학별로 하나하나 볼게.\n자료는 각 대학이 2026년 봄에 발표한 2028학년도 입학전형 시행계획 원문이야.');

{
  const s = page({ nav: 1, code: '02 UNIVERSITY', label: '단어 세 개', title: '먼저 단어 세 개만', notes: '대학 얘기 전에 단어 세 개만 정리하자.\n정시는 수능 점수로 뽑는 거야. 대학마다 국어, 수학, 영어, 탐구를 몇 %씩 반영하는지가 달라.\n수시는 학생부, 그러니까 내신이랑 활동으로 뽑는 건데, 많은 대학이 \'수능 최저\'를 걸어. 수시에 합격해도 수능에서 이 등급을 못 맞추면 떨어져.\n예를 들어 \'2개 합 5\'는 국어·수학·영어·탐구 중 잘 본 두 영역 등급을 더해서 5 이하면 된다는 뜻이야. 2등급이랑 3등급이면 딱 5.\n그리고 탐구를 어떻게 세는지가 대학마다 달라. 통합사회·통합과학 중 잘 본 1과목만 보는 곳, 두 과목 평균을 보는 곳, 두 과목을 각각 한 영역으로 쳐 주는 곳이 있어.' });
  numList(s, [
    ['[정시]  수능 점수로 뽑는 전형', '대학마다 다른 국어 · 수학 · 영어 · 탐구 반영 비율'],
    ['[수능 최저]  수시 합격의 마지막 관문', '\'2개 합 5\' = 잘 본 두 영역 등급 합이 5 이하 (예: 2등급 + 3등급)'],
    ['[탐구 세는 법]  대학마다 제각각', '잘 본 1과목만 · 두 과목 평균 · 두 과목을 각각 한 영역으로'],
  ], { y: 2.6, gap: 1.2 });
  plan(s, { auto: seqs(range('n', 3), 'fade', 0, 450) });
}

// 한눈에 보기 — OVERVIEW (univ-data.mjs): 화면 전체, 단(열)마다 제목 · 설명 · 대학 목록
function ovSlide(ov) {
  const s = page({ nav: 1, code: '02 UNIVERSITY', label: ov.tag === '한눈에' ? `${ov.title.split(':')[0]} 한눈에` : ov.tag, title: ov.title, sub: ov.lead, notes: ov.notes });
  const n = ov.cols.length, gap = 0.45, cw = (FW - gap * (n - 1)) / n, y0 = 2.95;
  ov.cols.forEach((c, i) => {
    const x = ML + i * (cw + gap);
    mark(s, `col${i}`);
    tx(s, c.k, x, y0, cw, 0.45, { size: 21, color: C.lime });
    tx(s, c.d, x, y0 + 0.47, cw, 0.6, { size: 13, color: C.dim, bold: false, lsm: 1.1 });
    hr(s, x, y0 + 1.12, cw, { color: C.lime, w: 1.5 });
    tx(s, c.list, x, y0 + 1.27, cw, 6.85 - (y0 + 1.27), { size: c.listSize ? c.listSize : 17, color: C.txt, lsm: 1.3 });
  });
  SRC(s);
  plan(s, { auto: seqs(range('col', n), 'fade', 0, 300) });
}
OVERVIEW.filter((o) => o.pos !== 'after').forEach(ovSlide);

// 대학별 표 — 화면 전체, 글자와 얇은 선만
const TAM = {
  top1: '잘 본 1과목', each: '두 과목 각각', eachKS: '두 과목 각각\n(국·수 1개 꼭)', sci: '이공계는\n통합과학만', none: '최저 없음', pick: '둘 중 1과목', mix: '전형마다 다름',
};
function jungsi(v) {
  if (!v) return '—';
  if (v.txt) return v.txt;
  if (v.label) return v.label;
  if (v.one != null) return `잘 본 1과목 ${v.one}%`;
  if (v.best) return `잘 본 과목 ${v.best[0]}% + 나머지 ${v.best[1]}%`;
  return `통사 ${v.sa}% · 통과 ${v.gw}%`;
}
for (const g of GROUPS.filter((g) => g.rows.length)) {
  // 쪽 수는 per 기준, 한 쪽에 들어가는 줄 수는 고르게 (8개 → 4+4)
  const pages = Math.ceil(g.rows.length / (g.per || 6)), per = Math.ceil(g.rows.length / pages);
  for (let p = 0; p < g.rows.length; p += per) {
    const rows = g.rows.slice(p, p + per);
    const pageNo = pages > 1 ? ` (${p / per + 1}/${pages})` : '';
    const s = page({ nav: 1, code: '02 UNIVERSITY', label: g.tag, title: `${g.title}${pageNo}`, notes: rows.map((u) => `${u.n}: ${u.say}`).join('\n') + (g.notes ? '\n\n' + g.notes : '') });
    const top = 2.5, rh = Math.min(0.95, (6.85 - (top + 0.42)) / rows.length);
    table(s, {
      y: top, rh,
      cols: [['대학', 1.65], ['정시 · 인문계 탐구', 2.55], ['정시 · 자연계 탐구', 2.55], ['수시 최저 (대표 전형)', 3.25], ['최저 탐구', FW - 10.0]],
      rows: rows.map((u) => [u.n, jungsi(u.h), jungsi(u.z), u.cj, u.tamText || TAM[u.tam] || u.tam]),
      style: (i, k) => {
        const u = rows[k];
        if (i === 0) return { size: u.n.length >= 6 ? 16 : u.n.length >= 5 ? 18 : 21, color: C.lime };
        if (i <= 2) return { size: 15, color: C.sub, bold: false };
        if (i === 3) return { size: u.cjSize || 15 };
        return { size: 15, color: u.tam === 'none' ? C.dim : u.tam === 'top1' || u.tam === 'pick' ? C.txt : C.lime };
      },
    });
    SRC(s);
    plan(s, { auto: [['head', 'fade', 0], ...seqs(range('row', rows.length), 'fade', 150, 130)] });
  }
}

// 2027 → 2028 달라진 점 — 화면 전체, 줄마다 제목 + 내용
{
  const ov = OVERVIEW.find((o) => o.pos === 'after');
  const s = page({ nav: 1, code: '02 UNIVERSITY', label: ov.tag, title: ov.title, sub: ov.lead, notes: ov.notes });
  table(s, {
    y: 2.95, head: false, rh: 0.95, prefix: 'r',
    cols: [['', 2.9], ['', FW - 2.9]],
    rows: ov.rows,
    style: (i) => (i === 0 ? { size: 21, color: C.lime } : { size: 16, lsm: 1.25 }),
  });
  SRC(s);
  plan(s, { auto: seqs(range('r', ov.rows.length), 'fade', 0, 400) });
}

// 직접 계산해 보기 — CALC (화면 전체)
{
  const s = page({ nav: 1, code: '02 UNIVERSITY', label: '직접 계산', title: CALC.title, sub: CALC.rule, notes: CALC.notes });
  const subj = ['국어', '수학', '영어', '통합사회', '통합과학'];
  CALC.students.forEach((st, i) => {
    const y = 2.95 + i * 1.85;
    mark(s, `s${i}`);
    hr(s, ML, y, FW, { color: i ? C.line : C.lime, w: i ? 0.75 : 1.75 });
    tx(s, `학생 ${st.name}`, ML, y + 0.35, 1.7, 0.9, { size: 26, valign: 'middle' });
    subj.forEach((t, j) => {
      const x = ML + 1.85 + j * 1.15;
      const pick = st.pick.includes(j);
      tx(s, t, x, y + 0.2, 1.1, 0.32, { size: 13, color: C.dim, align: 'center', bold: false });
      tx(s, String(st.g[j]), x, y + 0.55, 1.1, 0.85, { size: 44, color: pick ? (st.ok ? C.lime : C.txt) : C.faint, align: 'center', valign: 'middle' });
      if (pick) { // 고른 등급: 클릭하면 동그라미가 그려짐
        mark(s, `c${i}_${j}`);
        s.addShape(S.ellipse, { x: x + 0.1, y: y + 0.52, w: 0.9, h: 0.9, fill: { color: 'FFFFFF', transparency: 100 }, line: { color: st.ok ? C.lime : C.txt, width: 3 } });
        mark(s, `s${i}`);
      }
    });
    mark(s, `res${i}`);
    tx(s, st.calc, ML + 7.85, y + 0.35, FW - 7.85, 0.45, { size: 20, color: C.sub });
    tx(s, st.result, ML + 7.85, y + 0.85, FW - 7.85, 0.6, { size: 30, color: st.ok ? C.lime : C.txt });
  });
  mark(s, null);
  hr(s, ML, 2.95 + 2 * 1.85, FW, { color: C.sub, w: 1 });
  SRC(s, CALC.src);
  const circ = (i) => CALC.students[i].pick.map((j, k) => [`c${i}_${j}`, 'wheel', k * 350, { dur: 450 }]);
  plan(s, { auto: [['s0', 'fade', 0], ['s1', 'fade', 300]], clicks: [
    { cue: '학생 A: 잘 본 두 개에 동그라미 → 결과', steps: [...circ(0), ['res0', 'fade', 850]] },
    { cue: '학생 B: 잘 본 두 개에 동그라미 → 결과', steps: [...circ(1), ['res1', 'fade', 850]] },
  ] });
}

// ── PART 3 ──
section('PART 3 왜 같이 해야 할까');
divider(3, 1, '자, 여기까지 보면 이런 생각 들 수 있어. "통합사회 쉬운데? 혼자 해도 되겠는데?" 지금부터 그 얘기 할게.');

{
  const s = page({ nav: 1, code: '03 GRADE', label: '1등급', notes: '통합사회 쉽다는 말 많이 들었지? 과목 자체는 쉬울 수 있어. 중학교 사회랑 이어지고, 내용도 익숙하니까.\n근데 1등급은 얘기가 완전히 달라.' });
  mark(s, 'q');
  tx(s, '"통사 쉬워서 1등급 맞기 쉽다?"', ML, 2.0, LW, 0.8, { size: 36 });
  mark(s, 'a');
  tx(s, '절대. 네버.', ML, 3.05, LW, 1.7, { size: 96, color: C.lime });
  plan(s, { auto: [['q', 'fade', 0]], clicks: [{ cue: '절대. 네버. (도장 쾅)', steps: [['a', 'zoom', 0, { from: 1.7, dur: 200 }], ['a', 'teeter', 230, { deg: 2.5, dur: 420 }]] }] });
}
{
  const s = page({ nav: 1, code: '03 GRADE', label: '상위 4%', title: '과목이 쉬운 것 ≠ 1등급이 쉬운 것', notes: '여기 네모 100개가 전국 수험생 100명이라고 해 보자.\n(클릭) 이 중에 1등급은 딱 4칸. 수능 1등급은 전국 상위 4%야. 100명 중에 4명.\n내신 1등급이 상위 10%였지? 수능은 그보다 훨씬 좁아. 거기다 같이 보는 사람이 전국 수험생 전부야.\n과목이 쉬운 거랑 1등급이 쉬운 건 완전히 다른 얘기야.' });
  // 100칸(10 × 10) = 전국 수험생 100명. 처음에 칸이 물결처럼 깔리고, 클릭하면 맨 윗줄 4칸만 연두로 켜져 반짝인다.
  const CELL = 0.33, GAP = 0.07, GX = ML, GY = 2.55;
  const cellX = (c) => GX + c * (CELL + GAP), cellY = (r0) => GY + r0 * (CELL + GAP);
  const glow = { type: 'outer', color: C.lime, blur: 16, offset: 0, angle: 0, opacity: 0.9 };
  const wave = [];
  for (let r0 = 0; r0 < 10; r0++) for (let c = 0; c < 10; c++) {
    mark(s, `g${r0}_${c}`);
    s.addShape(S.rect, { x: cellX(c), y: cellY(r0), w: CELL, h: CELL, fill: { color: 'FFFFFF', transparency: 76 }, line: { type: 'none' } });
    wave.push([`g${r0}_${c}`, 'fade', (r0 + c) * 45, { dur: 260 }]);
  }
  mark(s, 'lit');
  for (let c = 0; c < 4; c++) s.addShape(S.rect, { x: cellX(c), y: cellY(0), w: CELL, h: CELL, fill: { color: C.lime }, line: { type: 'none' }, shadow: glow });
  // 반짝임: 켜진 칸 위에 밝은 칸이 나타났다 사라지기를 엇갈려 되풀이
  for (let c = 0; c < 4; c++) {
    mark(s, `twTMP${c}`);
    s.addShape(S.rect, { x: cellX(c), y: cellY(0), w: CELL, h: CELL, fill: { color: 'FFFFFF', transparency: 45 }, line: { type: 'none' } });
  }
  const TX = GX + 10 * CELL + 9 * GAP + 0.55, TW = ML + LW - TX + 0.4;
  mark(s, 'b');
  tx(s, '수능 1등급', TX, 2.7, TW, 0.45, { size: 24, color: C.dim });
  tx(s, '전국 상위', TX, 3.2, TW, 0.55, { size: 34 });
  tx(s, '4%', TX, 3.3, TW, 2.2, { size: 132, color: C.lime });
  tx(s, '100명 중 단 4명', TX, 5.75, TW, 0.45, { size: 22, color: C.sub });
  tx(s, '내신 1등급은 상위 10%', TX, 6.2, TW, 0.4, { size: 16, color: C.dim, bold: false });
  plan(s, {
    auto: wave,
    clicks: [{
      cue: '100칸 중 4칸만 반짝 → 전국 상위 4%',
      steps: [['lit', 'flicker', 0], ...[0, 1, 2, 3].map((c) => [`twTMP${c}`, 'breathe', 500 + c * 260, { dur: 650 }]), ['b', 'float', 700]],
    }],
  });
}
{
  const s = page({ nav: 1, code: '03 GRADE', label: '어렵게 내는 방식', title: '컷을 내야 하니까, 어떻게든 어렵게', notes: '시험은 결국 등급을 나눠야 해. 다 맞히면 1등급을 못 가르잖아.\n그래서 과목이 쉬우면 문제를 어떻게든 어렵게 만들어. 선지에서 말장난을 하거나, 지문을 극단적으로 길게 쓰거나, 자료를 읽고 해석하는 독해형으로 내거나.\n실제로 평가원이 낸 2028 수능 예시문항을 내가 하나하나 분석해 봤는데, 25문항 중에 지도·그래프·표 같은 자료가 들어간 문제가 12문항쯤이야. 사상가 문제도 6문항이나 되고.\n이걸 혼자서 감당할 수 있을까? 솔직히 어려워.' });
  numList(s, [
    ['[말장난] 선지', '한 단어만 바꿔 놓은 선지로 헷갈리게'],
    ['극단적으로 [긴 지문]', '읽다가 시간이 부족하게'],
    ['[독해형] 자료', '지도 · 그래프 · 표를 직접 해석하게'],
  ], { y: 2.6, gap: 0.95 });
  mark(s, 'f');
  hr(s, ML, 5.5, LW);
  tx(s, '2028 수능 예시문항 25문항 중 자료 문제 약 12 · 사상가 6 (승민T 분석)', ML, 5.65, LW, 0.4, { size: 15, color: C.dim, bold: false });
  mark(s, 'q');
  tx(s, '이걸 혼자 감당…?', ML, 6.1, LW, 0.6, { size: 28, color: C.lime });
  plan(s, { auto: [...seqs(range('n', 3), 'fade', 0, 450), ['f', 'fade', 1500]], clicks: [{ cue: '이걸 혼자 감당…?', steps: [['q', 'float', 0]] }] });
}
{
  const s = page({ nav: 1, code: '03 GRADE', label: '등급컷', title: '모두가 보는 과목, 촘촘한 등급컷', sub: CUTS.lead, notes: CUTS.notesA });
  // 점수 자(25~50점) 위에 등급컷 핀이 떨어지고, 클릭하면 통합사회 1·2등급 사이 '단 2점' 칸이 반짝
  const RX = ML + 1.55, RW = LW - 1.55, X = (v) => RX + ((v - 25) / 25) * RW;
  mark(s, 'leg');
  tx(s, '동그라미 숫자 = 등급 · 아래 숫자 = 그 등급 컷(원점수)', ML, 2.72, LW, 0.3, { size: 12, color: C.dim, bold: false });
  const rulers = [['통합사회', CUTS.sa, 3.9, C.lime], ['통합과학', CUTS.gw, 5.25, C.txt]];
  rulers.forEach(([name, cuts, ly, col], k) => {
    mark(s, `rl${k}`);
    tx(s, name, ML, ly - 0.3, 1.45, 0.5, { size: 22, color: col, valign: 'middle' });
    hr(s, RX, ly, RW, { color: C.sub, w: 1.5 });
    for (let v = 25; v <= 50; v++) { const big = v % 5 === 0; vr(s, X(v), ly - (big ? 0.13 : 0.06), big ? 0.13 : 0.06, { color: big ? C.line : C.faint, w: big ? 1 : 0.5 }); }
    [25, 50].forEach((v) => tx(s, String(v), X(v) - 0.3, ly + 0.1, 0.6, 0.28, { size: 11, color: C.dim, align: 'center', bold: false }));
    if (k === 0) { // 1·2등급 사이 칸(핀보다 아래에 그림)
      mark(s, 'band');
      s.addShape(S.rect, { x: X(45), y: ly - 0.58, w: X(47) - X(45), h: 0.58, fill: { color: C.lime, transparency: 62 }, line: NOLINE });
      tx(s, '단 2점', X(46) - 0.6, ly - 1.3, 1.2, 0.32, { size: 15, color: C.lime, align: 'center' });
      mark(s, 'bandTMP');
      s.addShape(S.rect, { x: X(45), y: ly - 0.58, w: X(47) - X(45), h: 0.58, fill: { color: C.lime, transparency: 30 }, line: NOLINE, shadow: GLOW() });
    }
    cuts.forEach((v, g) => {
      mark(s, `pin${k}_${g}`);
      vr(s, X(v), ly - 0.56, 0.56, { color: col, w: 2.25 });
      s.addText(String(g + 1), { shape: S.ellipse, x: X(v) - 0.18, y: ly - 0.92, w: 0.36, h: 0.36, fill: { color: col }, line: NOLINE, fontFace: FONT, bold: true, fontSize: 14, color: DARK, align: 'center', valign: 'middle', margin: 0 });
      tx(s, String(v), X(v) - 0.35, ly + 0.08, 0.7, 0.34, { size: 16, color: col, align: 'center' });
    });
  });
  mark(s, 'k');
  tx(s, hl('1등급 47 · 2등급 45 → [단 2점, 한 문제 차이]'), ML, 5.85, LW, 0.5, { size: 24 });
  tx(s, CUTS.more, ML, 6.36, LW, 0.6, { size: 13, color: C.dim, bold: false });
  SRC(s, CUTS.src);
  plan(s, {
    auto: [['leg', 'fade', 0], ['rl0', 'fade', 0], ['rl1', 'fade', 250],
      ...[0, 1, 2, 3].map((g) => [`pin0_${g}`, 'drop', 600 + g * 220, { by: 0.08 }]), ...[0, 1, 2, 3].map((g) => [`pin1_${g}`, 'drop', 1500 + g * 220, { by: 0.08 }])],
    clicks: [{ cue: '1·2등급 사이 단 2점 칸 반짝', steps: [['band', 'flicker', 0], ['bandTMP', 'breathe', 550, { dur: 700 }], ['k', 'float', 700]] }],
  });
}
{
  const s = page({ nav: 1, code: '03 GRADE', label: '잡아 줄 사람', notes: CUTS.notesB });
  mark(s, 'a');
  tx(s, '"이 정도면 괜찮겠지…?"', ML, 1.55, LW, 0.5, { size: 24, color: C.dim });
  tx(s, '"킬러는 나중에 하지 뭐…"', ML, 2.05, LW, 0.5, { size: 24, color: C.dim });
  // 등급 사다리(1~5등급)
  const gy = (g) => 3.1 + (g - 1) * 0.82, DX = ML + 1.3, R = 0.34, TX2 = ML + 2.55;
  mark(s, 'lad');
  vr(s, DX, gy(1), gy(5) - gy(1), { color: C.faint, w: 1 });
  for (let g = 1; g <= 5; g++) {
    tx(s, `${g}등급`, ML, gy(g) - 0.2, 0.8, 0.4, { size: 16, color: g === 1 ? C.lime : g >= 4 ? C.faint : C.dim, valign: 'middle' });
    hr(s, ML + 0.9, gy(g), 0.8, { color: g >= 4 ? C.faint : C.line, w: 1.5 });
  }
  const dot = (y, o = {}) => s.addShape(S.ellipse, { x: DX - R / 2, y: y - R / 2, w: R, h: R, fill: { color: o.c || C.txt, transparency: o.t || 0 }, line: NOLINE, ...(o.glow ? { shadow: GLOW(o.c || C.txt, 10) } : {}) });
  mark(s, 'meTMP'); dot(gy(2), { glow: true });            // 처음: 2등급
  const fall = []; // 미끄러지는 중간 자리(효과 전용)
  for (let k = 1; k <= 9; k++) { mark(s, `fTMP${k}`); dot(gy(2) + (k / 10) * (gy(5) - gy(2)), { t: 20 }); fall.push([`fTMP${k}`, 'flash', 60 + (k - 1) * 70, { dur: 75 }]); }
  mark(s, 'down'); dot(gy(5), { glow: true });              // 끝: 4등급 아래
  mark(s, 'b');
  tx(s, '자칫하면\n4등급 아래로.', TX2, 3.0, ML + LW + 0.4 - TX2, 1.4, { size: 40, lsm: 1.08 });
  // 잡아 주면: 연두 화살표가 위로 → 1등급에 연두 점
  mark(s, 'up');
  s.addShape(S.line, { x: DX + 0.42, y: gy(1) + 0.05, w: 0.0001, h: gy(5) - gy(1) - 0.1, line: { color: C.lime, width: 3, beginArrowType: 'triangle' } });
  mark(s, 'haloTMP');
  s.addShape(S.ellipse, { x: DX - 0.38, y: gy(1) - 0.38, w: 0.76, h: 0.76, fill: { color: C.lime, transparency: 60 }, line: NOLINE });
  mark(s, 'top'); dot(gy(1), { c: C.lime, glow: true });
  mark(s, 'c');
  tx(s, '그래서, 꼭 필요한 건\n잡아 줄 사람.', TX2, 4.75, ML + LW + 0.4 - TX2, 1.4, { size: 36, color: C.lime, lsm: 1.1 });
  plan(s, { auto: [['a', 'fade', 0], ['lad', 'fade', 300], ['meTMP', 'zoom', 600, { from: 0.3 }]], clicks: [
    { cue: '점이 2등급 → 4등급 아래로 미끄러짐', steps: [['meTMP', 'out', 0, { dur: 60 }], ...fall, ['down', 'fade', 690, { dur: 150 }], ['b', 'float', 900]] },
    { cue: '잡아 주면 다시 위로 (1등급)', steps: [['down', 'dim', 0, { to: 0.35 }], ['up', 'wipe', 0, { dir: 'b', dur: 700 }], ['top', 'zoom', 650, { from: 0.3 }], ['haloTMP', 'breathe', 950, { dur: 800 }], ['c', 'float', 700]] },
  ] });
}

// ── PART 4 ──
section('PART 4 겨울 수능 특강');
divider(4, 2, '그래서 이번 겨울에 같이 할 수능 특강 안내할게.');

{
  const s = page({ nav: 2, code: '04 CURRICULUM', label: '특강 안내', title: '겨울 수능 특강', sub: '1월 3일부터, 매주 일요일 오후 4시', notes: '특강은 1월 3일 일요일부터 2월 28일 일요일까지, 매주 일요일 오후 4시부터 7시까지 세 시간이야.\n기본은 8주야. 통합사회1 4주, 통합사회2 4주.\n2월 7일 일요일이 설날이거든. 설 연휴에 수업을 하는지는 학원 일정에 따라 달라져. 수업을 하게 되면 9주가 되고, 그러면 마지막 주는 실전 모의고사 보는 날이야. 정해지면 바로 공지할게.' });
  table(s, {
    y: 2.95, rh: 0.8,
    cols: [['구분', 1.7], ['내용', LW - 1.7]],
    rows: [['기간', '2027. 1. 3 (일) ~ 2. 28 (일)'], ['시간', '매주 일요일 오후 4시 ~ 7시 (3시간)'], ['구성', '8주 · 통합사회1 4주 + 통합사회2 4주'], ['설 연휴', [r('2/7 수업 여부는 학원 일정에 따라\n'), r('수업하면 9주, 마지막 주는 실전 모의고사', { color: C.lime, size: 15 })]]],
    style: (i) => (i === 0 ? { size: 17, color: C.dim } : { size: 21 }),
  });
  plan(s, { auto: [['head', 'fade', 0], ...seqs(range('row', 4), 'fade', 300, 350)] });
}
{
  const s = page({ nav: 2, code: '04 CURRICULUM', label: '8주 로드맵', title: '8주 로드맵', sub: '내신 때 배운 개념을, 수능에서 나오는 방식으로 다시', notes: '앞 4주는 통합사회1, 뒤 4주는 통합사회2야.\n1주 차에는 통합적 관점이랑 행복을 같이 하고, 그다음 자연환경, 문화, 생활공간 순서로 가.\n통합사회2는 인권과 헌법, 정의와 불평등, 시장경제, 그리고 마지막 주에 세계화와 평화, 미래와 지속가능한 삶을 묶어서 해.\n내신 때 배운 개념을 다시 처음부터 하는 게 아니라, 수능에서 어떻게 나오는지 중심으로 다시 보는 거야.\n설 연휴에도 수업하게 되면 9주 차에 실전 모의고사를 봐.' });
  const rows = [
    ['1주', '통합사회1', 'Ⅰ 통합적 관점 + Ⅱ 인간, 사회, 환경과 행복'], ['2주', null, 'Ⅲ 자연환경과 인간'], ['3주', null, 'Ⅳ 문화와 다양성'], ['4주', null, 'Ⅴ 생활공간과 사회'],
    ['5주', '통합사회2', 'Ⅰ 인권 보장과 헌법'], ['6주', null, 'Ⅱ 사회 정의와 불평등'], ['7주', null, 'Ⅲ 시장경제와 지속가능발전'], ['8주', null, 'Ⅳ 세계화와 평화 + Ⅴ 미래와 지속가능한 삶'],
  ];
  table(s, {
    y: 2.8, rh: 0.42,
    cols: [['주차', 0.9], ['과목', 1.55], ['단원', LW - 2.45]],
    rows,
    style: (i) => (i === 0 ? { size: 14, color: C.dim } : i === 1 ? { size: 15, color: C.txt } : { size: 16, color: C.lime }),
  });
  // 진행 막대(표 왼쪽): 회색 길 위로 연두 막대가 위에서 아래로 차오르며 주차가 하나씩 켜짐
  const BT = 2.8 + 0.42, BH8 = 8 * 0.42, STEP = 330;
  mark(s, 'head');
  s.addShape(S.rect, { x: ML - 0.32, y: BT, w: 0.08, h: BH8, fill: { color: 'FFFFFF', transparency: 80 }, line: NOLINE });
  mark(s, 'bar');
  s.addShape(S.rect, { x: ML - 0.32, y: BT, w: 0.08, h: BH8, fill: { color: C.lime }, line: NOLINE, shadow: GLOW(C.lime, 8) });
  mark(s, 'e');
  tx(s, [r('+ 9주  ', { color: C.lime }), r('실전 모의고사', { color: C.txt }), r('   설 연휴에도 수업하게 되면', { color: C.dim, size: 14, bold: false })], ML, 6.66, LW, 0.4, { size: 17 });
  plan(s, { auto: [['head', 'fade', 0], ['bar', 'wipe', 250, { dir: 't', dur: 8 * STEP }], ...seqs(range('row', 8), 'fade', 250, STEP), ['e', 'fade', 250 + 8 * STEP + 200]] });
}
{
  const s = page({ nav: 2, code: '04 CURRICULUM', label: '교재', title: '교재', sub: 'MINIMAP 통합사회1 · 2 + 주간지 MINT', notes: 'MINIMAP 통합사회1·2와 주간지 MINT 쓸 거야.\nMINIMAP은 내가 2028 수능 예시문항이랑 고1·고2 학력평가를 분석해서 만든 수능 개념서야. 개념마다 얼마나 자주 나오는지 표시해 뒀고, 실제 시험 선지를 O/X로 바꾼 문제, 사상가 정리, 실제 지도랑 통계, 중단원 끝 한 장 정리랑 수능형 문제까지 들어 있어.\nMINT는 매주 받는 주간지야. 하루 30분씩 매일 풀어. 빈칸 채우기로 개념 확인하고, O/X 변형, 사료 분석, 그다음 실전문제 순서야.' });
  const items = [
    ['cover-sn1.jpg', 'MINIMAP 통합사회1', '수능 개념서'],
    ['cover-sn2.jpg', 'MINIMAP 통합사회2', '수능 개념서'],
    ['cover-mint.jpg', '주간지 MINT', '매주 1권 · 하루 30분'],
  ];
  const ch = 2.95, cw = ch * 900 / 1271, gap = (LW - 3 * cw) / 2;
  items.forEach(([f, t, d], i) => {
    const x = ML + i * (cw + gap);
    mark(s, `b${i}`);
    img(s, join(ART, f), x, 2.85, cw, ch);
    tx(s, t, x - 0.2, 2.85 + ch + 0.12, cw + 0.4, 0.36, { size: 15, align: 'center' });
    tx(s, d, x - 0.2, 2.85 + ch + 0.48, cw + 0.4, 0.3, { size: 12, color: C.dim, align: 'center', bold: false });
  });
  mark(s, 'm');
  tx(s, hl('MINT  [빈칸 → O/X → 사료 → 실전문제], 매일 30분'), ML, 6.75, LW + 1, 0.4, { size: 16 });
  plan(s, { auto: [...seqs(range('b', 3), 'fade', 0, 250), ['m', 'fade', 1000]] });
}
{
  const s = page({ nav: 2, code: '04 CURRICULUM', label: '수업 방식', title: '3시간 수업은 이렇게', notes: '수업은 세 시간이야.\n시작하면 지난주 개념 쪽지 시험으로 확인하고, 수능 개념 강의, 그다음 수능형 문제를 풀고 해설해. 마지막에 정리하고 숙제 안내.\n숙제는 MINT 매일 30분. 그리고 틀린 문제는 내가 1:1로 왜 틀렸는지 봐 줄 거야. 개념을 몰라서인지, 자료를 잘못 읽어서인지, 실수인지.\n혼자 하면 \'이 정도면 됐겠지\' 하고 넘어가는 그 부분을 내가 잡아 주는 거야.' });
  // 3시간 막대: 칸 너비 = 시간 비율, 왼쪽부터 차례로 채워짐
  const SEG = [[20, '20분', 0], [110, '110분 · 수능 개념 강의', 35], [40, '40분 · 문제', 0], [10, '10분', 35]], SG = 0.05, UW = LW - SG * 3;
  let sx = ML, st = 0; const segFx = [];
  SEG.forEach(([m, t, tr], i) => {
    const w = (UW * m) / 180, d = Math.round((1700 * m) / 180);
    mark(s, `seg${i}`);
    s.addText(t, { shape: S.rect, x: sx, y: 2.38, w, h: 0.48, fill: { color: C.lime, transparency: tr }, line: NOLINE, fontFace: FONT, bold: true, fontSize: i === 3 ? 11 : 15, color: DARK, align: 'center', valign: 'middle', margin: 0 });
    segFx.push([`seg${i}`, 'wipe', st, { dir: 'l', dur: d }], [`row${i}`, 'fade', st]);
    sx += w + SG; st += d;
  });
  mark(s, null);
  table(s, {
    y: 3.05, rh: 0.5,
    cols: [['시간', 1.3], ['구성', 2.3], ['내용', LW - 3.6]],
    rows: [['20분', '쪽지 시험', '지난주 개념 확인'], ['110분', '수능 개념 강의', 'MINIMAP'], ['40분', '수능형 문제', '풀이와 해설'], ['10분', '정리', '숙제 안내']],
    style: (i) => (i === 0 ? { size: 21, color: C.lime } : i === 1 ? { size: 18 } : { size: 15, color: C.dim, bold: false }),
  });
  numList(s, [
    ['[숙제]  MINT 하루 30분, 매일', null],
    ['[1:1 오답 관리]  왜 틀렸는지 진단 → 교정', null],
    ['[킬러 대비]  1등급을 가르는 자료 · 사상가 문제', null],
  ], { y: 5.75, gap: 0.42, size: 18, prefix: 'k' });
  plan(s, { auto: [['head', 'fade', 0], ...segFx.map(([g, fx, at, o]) => [g, fx, at + 250, o]), ...seqs(range('k', 3), 'fade', 2200, 300)] });
}

// ── 마무리 ──
section('마무리');
{
  const s = page({ nav: 3, code: 'CLOSING MESSAGE', label: '최종 정리', notes: '요즘 이런 말 많이 하지? AI가 다 하는데 공부가 무슨 소용이냐, 나중에 나 뭐 먹고 사냐.\n근데 얘들아, 너희 아직 대학도 안 간 미성년자야. 왜 벌써 그런 걱정을 해?\n현실을 살자. 지금 너희 앞에 있는 현실은 대학 입시야.\n일단 대학을 가자. 그 고민은 대학 가고 나서 해도 늦지 않아.' });
  // 영상의 CLOSING MESSAGE처럼 번호 + 한 줄 + 아랫줄 (글은 왼쪽 영역 안에만)
  const items = [
    ['"AI 시대에 공부가 무슨 소용?"', '"나 뭐 먹고 살지…?"', true],
    ['너희 아직 [대학도 안 간 미성년자.]', '왜 벌써 그런 생각을?'],
    ['[현실을 살자!]', '지금 너희 앞에 있는 건 대학 입시'],
    ['[일단 대학을 가자!]', '고민은 가고 나서'],
  ];
  items.forEach(([t, d, quote], i) => {
    const y = 1.75 + i * 1.18;
    mark(s, `m${i}`);
    tx(s, `0${i + 1}`, ML, y, 0.75, 0.55, { size: 24, color: C.lime });
    tx(s, quote ? [r(t, { color: C.dim })] : hl(t), ML + 0.8, y, LW - 0.8, 0.55, { size: i >= 2 ? 32 : 26 });
    tx(s, d, ML + 0.8, y + 0.58, LW - 0.8, 0.4, { size: 18, color: quote ? C.dim : C.sub, bold: !!quote });
  });
  plan(s, { auto: [['m0', 'fade', 0]], clicks: [
    { cue: '대학도 안 간 미성년자', steps: [['m1', 'fade', 0]] },
    { cue: '현실을 살자 · 일단 대학을 가자', steps: [['m2', 'float', 0], ['m3', 'float', 700]] },
  ] });
}
{
  const s = page({ nav: 3, code: 'SEE YOU', label: '1월 3일', notes: '오늘 얘기한 거 정리하면, 통합사회는 이제 전국 수험생 모두가 보는 과목이고, 대학들도 정시랑 수시 최저에서 꽤 크게 쓴다는 거야. 쉬운 과목이라고 방심하면 등급이 확 떨어질 수 있고.\n1월 3일 일요일 오후 4시에 보자. 궁금한 거 있으면 지금 편하게 물어봐!' });
  mark(s, 'a');
  tx(s, '1월 3일 일요일 오후 4시', ML, 1.9, LW, 0.55, { size: 26, color: C.lime });
  mark(s, 'b');
  tx(s, '수능 통합사회,\n같이 시작하자!', ML, 2.6, LW, 2.0, { size: 56, lsm: 1.08 });
  mark(s, 'c');
  hr(s, ML, 4.85, 1.1, { color: C.lime, w: 2.5 });
  tx(s, '통합사회 이승민', ML, 5.05, LW, 0.55, { size: 26 });
  tx(s, '궁금한 거 있으면 지금 질문!', ML, 5.65, LW, 0.45, { size: 18, color: C.dim, bold: false });
  plan(s, { auto: [['a', 'fade', 0], ['b', 'float', 300], ['c', 'fade', 900]] });
}

// ════════════════════════ 위쪽 메뉴 · 진행선 (모든 내용 쪽, 마지막에 한꺼번에) ════════════════════════
{
  const heads = ALL.filter((s) => s.head);
  heads.forEach((s, i) => {
    const { nav, code, label } = s.head;
    s.cur = null;
    const runs = [];
    NAV.forEach((t, j) => {
      if (j) runs.push(r('     ', { size: 15, color: C.txt }));
      runs.push(r(t, { size: j === nav ? 17 : 15, color: j === nav ? C.lime : C.txt }));
    });
    tx(s, runs, ML, 0.48, 5.2, 0.42, { valign: 'bottom' });
    tx(s, [r(code, { color: C.lime }), r(`  ·  ${label}`, { color: C.txt })], HX - 3.6, 0.48, 3.6, 0.42, { size: 14, align: 'right', valign: 'bottom' });
    const p = heads.length > 1 ? i / (heads.length - 1) : 1;
    hr(s, ML, 1.0, Math.max(0.9, (HX - ML) * p), { color: C.lime, w: 2.25 });
  });
}

// ════════════════════════ 저장 + 테마 색 넣기 + 애니메이션 ════════════════════════
const CIRC = '①②③④⑤⑥';
for (const s of ALL) {
  let cue = '';
  if (s.cues.length) cue = `▶ 클릭 ${s.cues.length}번 — ${s.cues.map((c, i) => `${CIRC[i]} ${c}`).join('   ')}\n(나머지 움직임은 저절로 나옵니다)\n\n`;
  else if (s.spec?.auto.length) cue = '▶ 클릭 없음 — 움직임은 저절로 나옵니다(다음 클릭 = 다음 슬라이드)\n\n';
  if (cue || s.notes) s.addNotes(cue + s.notes);
}
await pres.writeFile({ fileName: FILE });
{
  const zip = await JSZip.loadAsync(readFileSync(FILE));
  const part = 'ppt/theme/theme1.xml';
  let xml = await zip.file(part).async('string');
  const SLOTS = ['dk1', 'lt1', 'dk2', 'lt2', 'accent1', 'accent2', 'accent3', 'accent4', 'accent5', 'accent6', 'hlink', 'folHlink'];
  const scheme = `<a:clrScheme name="${THEME.name}">` + SLOTS.map((k) => `<a:${k}><a:srgbClr val="${THEME.colors[k]}"/></a:${k}>`).join('') + '</a:clrScheme>';
  xml = xml.replace(/<a:clrScheme\b[\s\S]*?<\/a:clrScheme>/, scheme).replace(/(<a:(?:theme|fontScheme)\b[^>]*?\bname=")[^"]*"/g, (_, h) => `${h}${THEME.name}"`);
  zip.file(part, xml);
  for (const k of Object.keys(zip.files)) if (zip.files[k].dir) delete zip.files[k];
  writeFileSync(FILE, await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' }));
}
const an = await applyAnimations(FILE, ALL.map((s) => s.spec));
console.log('완성:', FILE, `(${pres.slides.length}장, 애니메이션 ${an.slides}장, 같은 그림 ${an.dedup}개 합침)`);
