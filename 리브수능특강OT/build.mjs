// 리브 아카데미 — 2028 수능 통합사회·통합과학 설명회 + 겨울 수능 특강 OT (현장 발표용 PPT)
//   node art.mjs     (MINT 카드·교재 표지 — 처음 한 번, 또는 그림을 바꿀 때)
//   node build.mjs   → out/승민T-리브-수능통합사회-설명회-겨울특강OT.pptx  (16:9)
//   OT_1610=1 node build.mjs → …-16대10.pptx (빔 화면이 16:10일 때)
// 발표 환경: 리브 아카데미 화이트보드에 빔으로 쏜다(학생만, 치킨·피자 먹으며 듣는 자리).
// 디자인(2026-12-16 강사 요청 "디자인이 너무 많다, 1타 강사 설명회처럼 완전 심플하게"):
//   - 흰 바탕 + 검은 굵은 글자 + 강조색은 파랑 하나. 아이콘·색 상자·알약 이름표·진행 막대·막대그래프 없음.
//   - 한 장에 메시지 하나, 크게. 표는 글자와 얇은 선만.
//   - 검은 바탕은 쓰지 않는다(빔의 검정 = 빛이 없음 → 화이트보드에서는 흐려 보임).
//   - 말할 내용은 슬라이드 노트(반말, 학생에게 하는 말투).
// 대학별 내용: univ-data.mjs (각 대학 2028학년도 대학입학전형 시행계획 원문, 2026년 3~5월 공표)
// 듣는 학생: 2026년 고1(리브에서 1년 동안 통합사회 내신 수업) → 2029학년도 수능(2028년 11월). 바뀐 수능의 두 번째 학년.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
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
const FILE = join(OUT, `승민T-리브-수능통합사회-설명회-겨울특강OT${WIDE ? '-16대10' : ''}.pptx`);

// 색: 글자 검정 · 회색 두 단계 · 강조 파랑 하나
const C = { bg: 'FFFFFF', ink: '111111', sub: '4A4F57', gray: '8A9099', line: 'D5D9DF', acc: '1E50FF' };
const THEME = {
  name: '승민T 리브 수능 특강 OT',
  colors: { dk1: C.ink, lt1: C.bg, dk2: C.sub, lt2: 'F2F3F5', accent1: C.acc, accent2: C.ink, accent3: C.sub, accent4: C.gray, accent5: C.line, accent6: C.acc, hlink: C.acc, folHlink: C.sub },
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
const ML = 0.8, CW = W - 2 * ML;
const PART = { 1: '2028 수능', 2: '대학별 분석', 3: '왜 같이 해야 할까', 4: '겨울 수능 특강' };

pres.defineSlideMaster({ title: 'BLANK', background: { color: C.bg } });
pres.defineSlideMaster({
  title: 'CONTENT',
  background: { color: C.bg },
  objects: [
    { placeholder: { options: { name: 'title', type: 'title', x: ML, y: 0.82 + DY, w: CW, h: 0.8, fontFace: FONT, bold: true, fontSize: 38, color: C.ink, align: 'left', valign: 'middle', margin: 0 }, text: '' } },
  ],
});

// ── 그리기 도구 ──
function tx(s, text, x, y, w, h, o = {}) {
  s.addText(text, {
    x, y, w, h, isTextBox: true, margin: 0,
    fontFace: FONT, bold: o.bold !== false, fontSize: o.size || 24, color: o.color || C.ink,
    align: o.align || 'left', valign: o.valign || 'top', lineSpacingMultiple: o.lsm || 1.15,
    charSpacing: o.cs, fit: 'none',
  });
}
const r = (text, o = {}) => { const { size, ...rest } = o; return { text, options: { ...(size ? { fontSize: size } : {}), ...rest } }; };
const hr = (s, x, y, w, o = {}) => s.addShape(S.line, { x, y, w, h: 0.0001, line: { color: o.color || C.line, width: o.w ?? 1 } });
const vr = (s, x, y, h, o = {}) => s.addShape(S.line, { x, y, w: 0.0001, h, line: { color: o.color || C.line, width: o.w ?? 1 } });
function img(s, path, x, y, w, h) { s.addImage({ path, x, y, w, h }); }

let SECTION = '';
function section(title) { SECTION = title; pres.addSection({ title }); }

// ── 애니메이션 표시(실제 효과는 anim.mjs가 파일에 써 넣음) ──
// mark(s, '이름') 다음에 만든 도형은 그 이름의 묶음이 된다(mark(s, null)로 끝).
// plan(s, { auto, clicks }) — auto = 슬라이드가 열리면 저절로, clicks = 클릭 한 번마다(그 안에서는 차례로 저절로).
const ALL = [];
let NAMEK = 0;
function newSlide(masterName) {
  const s = pres.addSlide({ masterName, sectionTitle: SECTION });
  s.groups = {}; s.cur = null; s.spec = null; s.cues = []; s.notes = '';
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

// 내용 슬라이드: 왼쪽 위 작은 회색 파트 표시 + 큰 제목
function page(part, title, notes, tag) {
  const s = newSlide('CONTENT');
  if (part) tx(s, `0${part}   ${PART[part]}${tag ? `  ·  ${tag}` : ''}`, ML, 0.42, CW, 0.36, { size: 15, color: C.gray });
  if (title) s.addText(title, { placeholder: 'title' });
  s.notes = notes || '';
  return s;
}
// 파트 첫 화면: 흰 바탕 + 파란 큰 숫자 + 제목
function divider(part, title, sub, notes) {
  const s = newSlide('BLANK');
  const lines = title.split('\n').length, y0 = lines > 1 ? 1.15 : 1.65;
  mark(s, 'no');
  tx(s, `0${part}`, ML, y0, 4, 1.4, { size: 96, color: C.acc });
  mark(s, 'big');
  tx(s, title, ML, y0 + 1.6, CW, lines * 1.0, { size: 56, lsm: 1.08 });
  mark(s, 'sub');
  tx(s, sub, ML, y0 + 1.75 + lines * 1.0, CW, 0.6, { size: 24, color: C.gray });
  plan(s, { auto: [['no', 'fade', 0], ['big', 'float', 200], ['sub', 'fade', 600]] });
  s.notes = notes || '';
  return s;
}
const SRC = (s, t = SOURCE_NOTE) => tx(s, t, ML, 6.98, CW, 0.3, { size: 12, color: C.gray });

// ════════════════════════ 슬라이드 ════════════════════════

// 1. 표지 — '통합사회 이승민'이 가장 잘 보이게
section('시작');
{
  const s = newSlide('BLANK');
  mark(s, 'a');
  tx(s, '2028 수능 통합사회 · 통합과학', ML, 1.35, CW, 0.6, { size: 30, color: C.acc });
  tx(s, '입시 설명회 + 겨울 수능 특강 OT', ML, 1.95, CW, 0.6, { size: 30 });
  mark(s, 'name');
  tx(s, '통합사회 이승민', ML, 3.35, CW, 1.6, { size: 96 });
  mark(s, 'c');
  hr(s, ML, 5.45, 0.9, { color: C.ink, w: 3 });
  tx(s, '리브 아카데미', ML, 5.65, CW, 0.5, { size: 22, color: C.gray });
  plan(s, { auto: [['a', 'fade', 0], ['name', 'float', 300], ['c', 'fade', 800]] });
  s.notes = '얘들아, 1년 동안 고생 많았어! 치킨이랑 피자 먹으면서 편하게 들어.\n오늘 얘기는 두 가지야.\n첫째, 너희가 보는 수능에서 통합사회·통합과학이 어떻게 바뀌었고, 대학들이 이 두 과목을 정시·수시에서 어떻게 쓰는지.\n둘째, 1월부터 시작하는 겨울 수능 특강 안내.';
}

// 2. 1년 동안 내신 → 이제는 수능
{
  const s = page(0, '', '1년 동안 통합사회1, 통합사회2 내신 같이 했지? 개념은 이미 한 바퀴 돈 거야.\n이제부터는 같은 개념을 \'수능 문제\'로 보는 연습을 할 거야. 내신이랑 수능은 묻는 방식이 달라.\n고2가 되면 학교 내신이랑 다른 과목에 치이니까, 이번 겨울이 수능 통합사회를 시작하기 제일 좋은 때야.');
  mark(s, 'a');
  tx(s, '1년 동안 내신을 함께했다.', ML, 1.7, CW, 1.0, { size: 56 });
  mark(s, 'b');
  tx(s, '이제는 수능이다.', ML, 2.75, CW, 1.0, { size: 56, color: C.acc });
  mark(s, 'c');
  hr(s, ML, 4.55, CW);
  tx(s, [r('2026  고1 내신', { color: C.gray }), r('   →   ', { color: C.gray }), r('2027 겨울  수능 특강 시작', { color: C.ink }), r('   →   ', { color: C.gray }), r('2028. 11. 16  수능', { color: C.gray })], ML, 4.8, CW, 0.6, { size: 24 });
  plan(s, { auto: [['a', 'fade', 0], ['b', 'float', 500], ['c', 'fade', 1100]] });
}

// ── PART 1 ──
section('PART 1 2028 수능');
divider(1, '2028 수능,\n무엇이 바뀌었나', '통합사회 · 통합과학을 모두가 본다', '먼저 수능이 어떻게 바뀌었는지부터 볼게.');

{
  const s = page(1, '너희는 바뀐 수능의 두 번째 학년', '2022 개정 교육과정으로 배운 학생들이 보는 새 수능은 2028학년도부터야. 2027년 11월에 지금 고2 선배들이 처음 봐.\n너희는 2028년 11월 16일, 2029학년도 수능을 보니까 두 번째 학년이야. 교육부가 2029학년도 수능도 2028학년도랑 같은 방식으로 본다고 발표했어.\n이게 좋은 점이 있어. 선배들이 2027년 6월 모의평가에서 새 수능 문제를 처음 보고, 11월에 첫 수능을 봐. 그걸 먼저 보니까, 실제로 어떻게 나왔는지, 등급컷이 어땠는지 보고 준비할 수 있어.\n그리고 오늘 보여 줄 대학별 기준은 지금 나와 있는 가장 최신인 2028학년도 기준이야. 너희 해(2029학년도) 기준은 2027년 4월 말쯤 나오니까 그때 다시 같이 확인하자.');
  const rows = [
    ['2028학년도 수능', '2027. 11. 18 (목)', '지금 고2 선배들 · 첫 시험', C.gray],
    ['2029학년도 수능', '2028. 11. 16 (목)', '바로 너희 · 두 번째 시험', C.acc],
  ];
  rows.forEach(([a, b, c, col], i) => {
    const y = 2.0 + i * 1.15;
    mark(s, `r${i}`);
    hr(s, ML, y, CW);
    tx(s, a, ML, y + 0.2, 3.6, 0.75, { size: 30, color: i ? C.ink : C.gray, valign: 'middle' });
    tx(s, b, ML + 3.8, y + 0.2, 4.0, 0.75, { size: 36, color: col, valign: 'middle' });
    tx(s, c, ML + 8.0, y + 0.2, CW - 8.0, 0.75, { size: 22, color: col, valign: 'middle' });
  });
  mark(s, 'r1');
  hr(s, ML, 4.3, CW);
  mark(s, 'k');
  tx(s, '선배들의 첫 수능을 보고 준비할 수 있다', ML, 4.85, CW, 0.75, { size: 36 });
  tx(s, '실제 문제 · 실제 등급컷 · 실제 난이도', ML, 5.6, CW, 0.5, { size: 22, color: C.gray });
  SRC(s, '대학별 2029학년도 입학전형 시행계획은 2027년 4월 말께 발표 → 오늘은 가장 최신인 2028학년도 기준으로 본다');
  plan(s, { auto: [['r0', 'fade', 0], ['r1', 'fade', 500]], clicks: [{ cue: '선배들의 첫 수능', steps: [['k', 'float', 0]] }] });
}

{
  const s = page(1, '탐구, 이렇게 바뀐다', '지금까지 수능 탐구는 사회탐구 9과목, 과학탐구 8과목, 모두 17과목 중에서 2과목을 골라서 봤어.\n2028학년도부터는 고르는 게 없어. 문과든 이과든 모두 통합사회, 통합과학 두 과목을 다 봐.\n범위는 고1 때 배운 통합사회1·2, 통합과학1·2야. 너희가 올해 학교에서 배운 바로 그 과목이야.\n그러니까 통합사회는 \'사탐 고르는 애들만 하는 과목\'이 아니라, 전국 수험생 모두가 보는 과목이 된 거야.');
  mark(s, 'a');
  tx(s, '~ 2027학년도', ML, 2.0, 5, 0.5, { size: 22, color: C.gray });
  tx(s, '17과목 중 2개 골라서', ML, 2.55, 5.2, 0.8, { size: 38, color: C.gray });
  tx(s, '사회탐구 9 · 과학탐구 8', ML, 3.4, 5.2, 0.5, { size: 20, color: C.gray });
  mark(s, 'b');
  tx(s, '2028학년도 ~', ML + 6.0, 2.0, 5, 0.5, { size: 22, color: C.acc });
  tx(s, '통합사회 + 통합과학', ML + 6.0, 2.55, CW - 6.0, 0.8, { size: 44 });
  tx(s, '고르는 것 없이 모두 두 과목', ML + 6.0, 3.4, CW - 6.0, 0.5, { size: 24, color: C.acc });
  mark(s, 'c');
  hr(s, ML, 4.55, CW);
  tx(s, '문과 · 이과 구분 없이 전국 수험생 모두가 본다', ML, 4.85, CW, 0.7, { size: 32 });
  tx(s, '범위: 고1 통합사회1·2, 통합과학1·2', ML, 5.6, CW, 0.5, { size: 22, color: C.gray });
  plan(s, { auto: [['a', 'fade', 0], ['b', 'float', 500], ['c', 'fade', 1100]] });
}

{
  const s = page(1, '통합사회 시험은 이렇게', EXAM.notes);
  const cw = CW / 4;
  EXAM.tiles.forEach((t, i) => {
    const x = ML + i * cw;
    mark(s, `t${i}`);
    if (i) vr(s, x, 2.0, 2.2);
    const px = x + (i ? 0.35 : 0);
    tx(s, t.k, px, 2.0, cw - 0.4, 0.45, { size: 20, color: C.gray });
    tx(s, t.v, px, 2.5, cw - 0.4, 1.0, { size: 54, color: i === 3 ? C.acc : C.ink });
    tx(s, t.d.replace('\n', ' '), px, 3.55, cw - 0.45, 0.7, { size: 17, color: C.gray });
  });
  mark(s, 'c');
  hr(s, ML, 4.65, CW);
  tx(s, [r('수능 1등급 = 상위 4%', { color: C.acc })], ML, 4.95, CW, 0.7, { size: 36 });
  tx(s, '고교 내신 1등급 = 상위 10% (5등급제)', ML, 5.7, CW, 0.5, { size: 24, color: C.gray });
  SRC(s, EXAM.src);
  plan(s, { auto: seqs(range('t', 4), 'fade', 0, 250), clicks: [{ cue: '수능 1등급 = 상위 4%', steps: [['c', 'float', 0]] }] });
}

// ── PART 2 ──
section('PART 2 대학별 분석');
divider(2, '대학은 두 과목을\n어떻게 쓸까', '정시 · 수시 최저, 2028학년도 대학별 시행계획으로', '이제 오늘의 핵심이야. 대학들이 통합사회·통합과학을 정시랑 수시에서 어떻게 쓰는지, 대학별로 하나하나 볼게.\n자료는 각 대학이 2026년 봄에 발표한 2028학년도 입학전형 시행계획 원문이야.');

{
  const s = page(2, '먼저 단어 세 개만', '대학 얘기 전에 단어 세 개만 정리하자.\n정시는 수능 점수로 뽑는 거야. 대학마다 국어, 수학, 영어, 탐구를 몇 %씩 반영하는지가 달라.\n수시는 학생부, 그러니까 내신이랑 활동으로 뽑는 건데, 많은 대학이 \'수능 최저\'를 걸어. 수시에 합격해도 수능에서 이 등급을 못 맞추면 떨어져.\n예를 들어 \'2개 합 5\'는 국어·수학·영어·탐구 중 잘 본 두 영역 등급을 더해서 5 이하면 된다는 뜻이야. 2등급이랑 3등급이면 딱 5.\n그리고 탐구를 어떻게 세는지가 대학마다 달라. 통합사회·통합과학 중 잘 본 1과목만 보는 곳, 두 과목 평균을 보는 곳, 두 과목을 각각 한 영역으로 쳐 주는 곳이 있어.');
  const rows = [
    ['정시', '수능 점수로 뽑는다', '대학마다 국어 · 수학 · 영어 · 탐구 반영 비율이 다르다'],
    ['수능 최저', '수시 합격의 마지막 관문', '\'2개 합 5\' = 잘 본 두 영역 등급 합이 5 이하 (예: 2등급 + 3등급)'],
    ['탐구 세는 법', '대학마다 다르다', '잘 본 1과목만 · 두 과목 평균 · 두 과목을 각각 한 영역으로'],
  ];
  rows.forEach(([a, b, c], i) => {
    const y = 1.95 + i * 1.5;
    mark(s, `r${i}`);
    hr(s, ML, y, CW);
    tx(s, a, ML, y + 0.28, 3.2, 0.7, { size: 32, color: C.acc });
    tx(s, b, ML + 3.4, y + 0.22, CW - 3.4, 0.6, { size: 30 });
    tx(s, c, ML + 3.4, y + 0.85, CW - 3.4, 0.5, { size: 20, color: C.gray });
  });
  mark(s, 'r2');
  hr(s, ML, 1.95 + 3 * 1.5, CW);
  plan(s, { auto: seqs(range('r', 3), 'fade', 0, 450) });
}

// 한눈에 보기 — OVERVIEW (univ-data.mjs): 큰 문장 하나 + 단(열)마다 제목 · 설명 · 대학 목록
function ovSlide(ov) {
  const s = page(2, ov.title, ov.notes, ov.tag);
  mark(s, 'lead');
  tx(s, ov.lead, ML, 1.85, CW, 0.6, { size: 26, color: C.acc });
  const n = ov.cols.length, gap = n >= 4 ? 0.4 : 0.55, cw = (CW - gap * (n - 1)) / n, y0 = 2.75;
  ov.cols.forEach((c, i) => {
    const x = ML + i * (cw + gap);
    mark(s, `col${i}`);
    hr(s, x, y0, cw, { color: C.ink, w: 2.5 });
    tx(s, c.k, x, y0 + 0.15, cw, 0.55, { size: 24 });
    tx(s, c.d, x, y0 + 0.72, cw, 0.75, { size: 16, color: C.gray, lsm: 1.1 });
    tx(s, c.list, x, y0 + 1.5, cw, 6.8 - (y0 + 1.5), { size: c.listSize ? c.listSize + 1 : 19, color: C.sub, lsm: 1.3 });
  });
  SRC(s);
  plan(s, { auto: [['lead', 'fade', 0], ...seqs(range('col', n), 'fade', 400, 300)] });
}
OVERVIEW.filter((o) => o.pos !== 'after').forEach(ovSlide);

// 대학별 표 — 글자와 얇은 선만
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
    const s = page(2, `${g.title}${pageNo}`, rows.map((u) => `${u.n}: ${u.say}`).join('\n') + (g.notes ? '\n\n' + g.notes : ''), g.tag);
    const cols = [['대학', 1.55], ['정시 · 인문계 탐구', 2.7], ['정시 · 자연계 탐구', 2.7], ['수시 최저 (대표 전형)', 3.33], ['최저 탐구', 1.45]];
    const xs = []; cols.reduce((x, [, w]) => { xs.push(x); return x + w; }, ML);
    const y0 = 1.8, top = y0 + 0.5, rh = Math.min(1.0, (6.8 - top) / rows.length);
    mark(s, 'head');
    cols.forEach(([t, w], i) => tx(s, t, xs[i], y0, w - 0.15, 0.42, { size: 15, color: C.gray, valign: 'bottom' }));
    hr(s, ML, top, CW, { color: C.ink, w: 2 });
    rows.forEach((u, k) => {
      const y = top + k * rh;
      mark(s, `row${k}`);
      if (k) hr(s, ML, y, CW);
      const ih = rh - 0.06, iy = y + 0.03;
      tx(s, u.n, xs[0], iy, cols[0][1] - 0.1, ih, { size: u.n.length >= 6 ? 17 : u.n.length >= 5 ? 20 : 23, valign: 'middle' });
      [u.h, u.z].forEach((v, j) => tx(s, jungsi(v), xs[1 + j], iy, cols[1 + j][1] - 0.2, ih, { size: 16, color: C.sub, valign: 'middle', lsm: 1.05 }));
      tx(s, u.cj, xs[3], iy, cols[3][1] - 0.2, ih, { size: u.cjSize || 16, valign: 'middle', lsm: 1.05 });
      const tt = u.tamText || TAM[u.tam] || u.tam;
      tx(s, tt, xs[4], iy, cols[4][1], ih, { size: 16, color: u.tam === 'none' ? C.gray : u.tam === 'top1' || u.tam === 'pick' ? C.ink : C.acc, valign: 'middle', lsm: 1.05 });
    });
    mark(s, null);
    hr(s, ML, top + rows.length * rh, CW, { color: C.ink, w: 1 });
    SRC(s);
    plan(s, { auto: [['head', 'fade', 0], ...seqs(range('row', rows.length), 'fade', 150, 130)] });
  }
}

// 2027 → 2028 달라진 점 — 줄마다 제목 + 내용
{
  const ov = OVERVIEW.find((o) => o.pos === 'after');
  const s = page(2, ov.title, ov.notes, ov.tag);
  ov.rows.forEach(([k, v], i) => {
    const y = 1.85 + i * 1.25;
    mark(s, `r${i}`);
    hr(s, ML, y, CW);
    tx(s, k, ML, y + 0.2, 3.0, 0.85, { size: 26, color: C.acc });
    tx(s, v, ML + 3.1, y + 0.2, CW - 3.1, 0.9, { size: 17, lsm: 1.25 });
  });
  mark(s, 'r3');
  hr(s, ML, 1.85 + 4 * 1.25, CW);
  SRC(s);
  plan(s, { auto: seqs(range('r', 4), 'fade', 0, 400) });
}

// 직접 계산해 보기 — CALC
{
  const s = page(2, CALC.title, CALC.notes, '직접 계산');
  mark(s, 'rule');
  tx(s, CALC.rule, ML, 1.75, CW, 0.5, { size: 20, color: C.sub });
  const subj = ['국어', '수학', '영어', '통합사회', '통합과학'];
  CALC.students.forEach((st, i) => {
    const y = 2.6 + i * 1.95;
    mark(s, `s${i}`);
    hr(s, ML, y, CW);
    tx(s, `학생 ${st.name}`, ML, y + 0.35, 1.6, 0.9, { size: 28, valign: 'middle' });
    subj.forEach((t, j) => {
      const x = ML + 1.75 + j * 1.15;
      const pick = st.pick.includes(j);
      tx(s, t, x, y + 0.2, 1.1, 0.35, { size: 14, color: C.gray, align: 'center' });
      tx(s, String(st.g[j]), x, y + 0.55, 1.1, 0.9, { size: 48, color: pick ? (st.ok ? C.acc : C.ink) : C.line, align: 'center', valign: 'middle' });
      if (pick) hr(s, x + 0.3, y + 1.48, 0.5, { color: st.ok ? C.acc : C.ink, w: 3 });
    });
    mark(s, `res${i}`);
    tx(s, st.calc, ML + 7.75, y + 0.35, CW - 7.75, 0.5, { size: 22, color: C.sub });
    tx(s, st.result, ML + 7.75, y + 0.85, CW - 7.75, 0.65, { size: 32, color: st.ok ? C.acc : C.ink });
  });
  mark(s, null);
  hr(s, ML, 2.6 + 2 * 1.95, CW);
  SRC(s, CALC.src);
  plan(s, { auto: [['rule', 'fade', 0], ['s0', 'fade', 300], ['s1', 'fade', 600]], clicks: [
    { cue: '학생 A 결과', steps: [['res0', 'fade', 0]] },
    { cue: '학생 B 결과', steps: [['res1', 'fade', 0]] },
  ] });
}

// ── PART 3 ──
section('PART 3 왜 같이 해야 할까');
divider(3, '통합사회,\n혼자 하면 안 되는 이유', '쉬운 과목? 1등급은 전혀 다른 이야기', '자, 여기까지 보면 이런 생각 들 수 있어. "통합사회 쉬운데? 혼자 해도 되겠는데?" 지금부터 그 얘기 할게.');

{
  const s = page(3, '', '통합사회 쉽다는 말 많이 들었지? 과목 자체는 쉬울 수 있어. 중학교 사회랑 이어지고, 내용도 익숙하니까.\n근데 1등급은 얘기가 완전히 달라.');
  mark(s, 'q');
  tx(s, '"통사 쉬워서 1등급 맞기 쉽다?"', ML, 1.6, CW, 1.0, { size: 48 });
  mark(s, 'a');
  tx(s, '절대. 네버.', ML, 3.0, CW, 2.2, { size: 130, color: C.acc });
  plan(s, { auto: [['q', 'fade', 0]], clicks: [{ cue: '절대. 네버.', steps: [['a', 'zoom', 0, { from: 0.8 }]] }] });
}
{
  const s = page(3, '', '수능 1등급은 전국 상위 4%야. 100명 중에 4명.\n내신 1등급이 상위 10%였지? 수능은 그보다 훨씬 좁아. 거기다 같이 보는 사람이 전국 수험생 전부야.\n과목이 쉬운 거랑 1등급이 쉬운 건 완전히 다른 얘기야.');
  mark(s, 'a');
  tx(s, '과목이 쉬운 것 ≠ 1등급이 쉬운 것', ML, 1.4, CW, 0.9, { size: 40 });
  mark(s, 'b');
  tx(s, '수능 1등급', ML, 2.75, CW, 0.6, { size: 30, color: C.gray });
  tx(s, '전국 상위 4%', ML, 3.2, CW, 2.0, { size: 120, color: C.acc });
  tx(s, '100명 중 4명 · 내신 1등급은 상위 10%', ML, 5.65, CW, 0.6, { size: 24, color: C.gray });
  plan(s, { auto: [['a', 'fade', 0]], clicks: [{ cue: '전국 상위 4%', steps: [['b', 'float', 0]] }] });
}
{
  const s = page(3, '컷을 내야 하니까, 어떻게든 어렵게', '시험은 결국 등급을 나눠야 해. 다 맞히면 1등급을 못 가르잖아.\n그래서 과목이 쉬우면 문제를 어떻게든 어렵게 만들어. 선지에서 말장난을 하거나, 지문을 극단적으로 길게 쓰거나, 자료를 읽고 해석하는 독해형으로 내거나.\n실제로 평가원이 낸 2028 수능 예시문항을 내가 하나하나 분석해 봤는데, 25문항 중에 지도·그래프·표 같은 자료가 들어간 문제가 12문항쯤이야. 사상가 문제도 6문항이나 되고.\n이걸 혼자서 감당할 수 있을까? 솔직히 어려워.');
  const items = [['1', '말장난 선지', '한 단어만 바꿔 놓은 선지로 헷갈리게'], ['2', '극단적으로 긴 지문', '읽다가 시간이 부족하게'], ['3', '독해형 자료', '지도 · 그래프 · 표를 직접 해석하게']];
  items.forEach(([n, a, b], i) => {
    const y = 1.95 + i * 1.0;
    mark(s, `i${i}`);
    tx(s, n, ML, y, 0.6, 0.8, { size: 40, color: C.acc, valign: 'middle' });
    tx(s, a, ML + 0.75, y, 5.0, 0.8, { size: 34, valign: 'middle' });
    tx(s, b, ML + 6.0, y, CW - 6.0, 0.8, { size: 22, color: C.gray, valign: 'middle' });
  });
  mark(s, 'f');
  hr(s, ML, 5.15, CW);
  tx(s, '2028 수능 예시문항: 25문항 중 자료 문제 약 12문항 · 사상가 6문항 (승민T 분석)', ML, 5.35, CW, 0.5, { size: 20, color: C.sub });
  mark(s, 'q');
  tx(s, '이걸 혼자 감당…?', ML, 5.95, CW, 0.8, { size: 36, color: C.acc });
  plan(s, { auto: [...seqs(range('i', 3), 'fade', 0, 450), ['f', 'fade', 1500]], clicks: [{ cue: '이걸 혼자 감당…?', steps: [['q', 'float', 0]] }] });
}
{
  const s = page(3, '모두가 보는 과목, 등급 사이가 촘촘하다', CUTS.notesA);
  mark(s, 'lead');
  tx(s, CUTS.lead, ML, 1.8, CW, 0.5, { size: 20, color: C.gray });
  const cx = [ML, ML + 3.2], cw = (CW - 3.2) / 4;
  mark(s, 'head');
  ['1등급', '2등급', '3등급', '4등급'].forEach((t, i) => tx(s, t, cx[1] + i * cw, 2.5, cw, 0.45, { size: 20, color: C.gray, align: 'center' }));
  hr(s, ML, 3.0, CW, { color: C.ink, w: 2 });
  [['통합사회', CUTS.sa, C.ink], ['통합과학', CUTS.gw, C.gray]].forEach(([k, v, col], i) => {
    const y = 3.05 + i * 1.05;
    mark(s, `r${i}`);
    if (i) hr(s, ML, y, CW);
    tx(s, k, ML, y, 3.0, 1.0, { size: 30, color: col, valign: 'middle' });
    v.forEach((n, j) => tx(s, String(n), cx[1] + j * cw, y, cw, 1.0, { size: 46, color: col, align: 'center', valign: 'middle' }));
  });
  mark(s, null);
  hr(s, ML, 5.15, CW, { color: C.ink, w: 1 });
  mark(s, 'k');
  tx(s, '1등급 47 · 2등급 45 → 단 2점, 한 문제 차이', ML, 5.35, CW, 0.7, { size: 32, color: C.acc });
  tx(s, CUTS.more, ML, 6.1, CW, 0.45, { size: 16, color: C.gray });
  SRC(s, CUTS.src);
  plan(s, { auto: [['lead', 'fade', 0], ['head', 'fade', 200], ['r0', 'fade', 500], ['r1', 'fade', 900]], clicks: [{ cue: '단 2점, 한 문제 차이', steps: [['k', 'float', 0]] }] });
}
{
  const s = page(3, '', CUTS.notesB);
  mark(s, 'a');
  tx(s, '"이 정도면 괜찮겠지…?"', ML, 1.4, CW, 0.8, { size: 36, color: C.gray });
  tx(s, '"킬러는 나중에 하지 뭐…"', ML, 2.2, CW, 0.8, { size: 36, color: C.gray });
  mark(s, 'b');
  tx(s, '자칫하면 4등급 아래로.', ML, 3.45, CW, 1.0, { size: 56 });
  mark(s, 'c');
  tx(s, '그래서, 잡아 줄 사람이 필요하다.', ML, 4.65, CW, 1.0, { size: 56, color: C.acc });
  plan(s, { auto: [['a', 'fade', 0]], clicks: [
    { cue: '자칫하면 4등급 아래로', steps: [['b', 'float', 0]] },
    { cue: '잡아 줄 사람이 필요하다', steps: [['c', 'float', 0]] },
  ] });
}

// ── PART 4 ──
section('PART 4 겨울 수능 특강');
divider(4, '겨울 수능 특강', '1월 3일부터, 매주 일요일 오후 4시', '그래서 이번 겨울에 같이 할 수능 특강 안내할게.');

{
  const s = page(4, '특강 안내', '특강은 1월 3일 일요일부터 2월 28일 일요일까지, 매주 일요일 오후 4시부터 7시까지 세 시간이야.\n기본은 8주야. 통합사회1 4주, 통합사회2 4주.\n2월 7일 일요일이 설날이거든. 설 연휴에 수업을 하는지는 학원 일정에 따라 달라져. 수업을 하게 되면 9주가 되고, 그러면 마지막 주는 실전 모의고사 보는 날이야. 정해지면 바로 공지할게.');
  const rows = [
    ['기간', '2027. 1. 3 (일) ~ 2. 28 (일)', ''],
    ['시간', '매주 일요일 오후 4시 ~ 7시 (3시간)', ''],
    ['구성', '8주 · 통합사회1 4주 + 통합사회2 4주', ''],
    ['설 연휴', '2/7 수업 여부는 학원 일정에 따라', '수업하면 9주, 마지막 주는 실전 모의고사'],
  ];
  rows.forEach(([a, b, c], i) => {
    const y = 1.9 + i * 1.2;
    mark(s, `r${i}`);
    hr(s, ML, y, CW);
    tx(s, a, ML, y + 0.12, 2.4, 0.95, { size: 26, color: C.gray, valign: 'middle' });
    if (c) {
      tx(s, b, ML + 2.5, y + 0.12, CW - 2.5, 0.55, { size: 28 });
      tx(s, c, ML + 2.5, y + 0.68, CW - 2.5, 0.45, { size: 20, color: C.acc });
    } else tx(s, b, ML + 2.5, y + 0.12, CW - 2.5, 0.95, { size: 32, valign: 'middle' });
  });
  mark(s, 'r3');
  hr(s, ML, 1.9 + 4 * 1.2, CW);
  plan(s, { auto: seqs(range('r', 4), 'fade', 0, 400) });
}
{
  const s = page(4, '8주 로드맵', '앞 4주는 통합사회1, 뒤 4주는 통합사회2야.\n1주 차에는 통합적 관점이랑 행복을 같이 하고, 그다음 자연환경, 문화, 생활공간 순서로 가.\n통합사회2는 인권과 헌법, 정의와 불평등, 시장경제, 그리고 마지막 주에 세계화와 평화, 미래와 지속가능한 삶을 묶어서 해.\n내신 때 배운 개념을 다시 처음부터 하는 게 아니라, 수능에서 어떻게 나오는지 중심으로 다시 보는 거야.\n설 연휴에도 수업하게 되면 9주 차에 실전 모의고사를 봐.');
  const L = [['1주', 'Ⅰ 통합적 관점 + Ⅱ 인간, 사회, 환경과 행복'], ['2주', 'Ⅲ 자연환경과 인간'], ['3주', 'Ⅳ 문화와 다양성'], ['4주', 'Ⅴ 생활공간과 사회']];
  const R = [['5주', 'Ⅰ 인권 보장과 헌법'], ['6주', 'Ⅱ 사회 정의와 불평등'], ['7주', 'Ⅲ 시장경제와 지속가능발전'], ['8주', 'Ⅳ 세계화와 평화 + Ⅴ 미래와 지속가능한 삶']];
  const cw = (CW - 0.5) / 2;
  [['통합사회1', L], ['통합사회2', R]].forEach(([t, list], c) => {
    const x = ML + c * (cw + 0.5);
    mark(s, `c${c}`);
    tx(s, t, x, 1.85, cw, 0.6, { size: 28 });
    hr(s, x, 2.5, cw, { color: C.ink, w: 2 });
    list.forEach(([w, u], i) => {
      const y = 2.5 + i * 0.85;
      if (i) hr(s, x, y, cw);
      tx(s, w, x, y, 0.9, 0.85, { size: 22, color: C.acc, valign: 'middle' });
      tx(s, u, x + 0.95, y, cw - 0.95, 0.85, { size: 19, valign: 'middle' });
    });
  });
  mark(s, 'e');
  tx(s, [r('+ 9주  ', { color: C.acc }), r('실전 모의고사', { color: C.ink }), r('   설 연휴에도 수업하게 되면', { color: C.gray, size: 18 })], ML, 6.05, CW, 0.55, { size: 24 });
  plan(s, { auto: [['c0', 'fade', 0], ['c1', 'fade', 500], ['e', 'fade', 1000]] });
}
{
  const s = page(4, '교재', 'MINIMAP 통합사회1·2와 주간지 MINT 쓸 거야.\nMINIMAP은 내가 2028 수능 예시문항이랑 고1·고2 학력평가를 분석해서 만든 개념서야. 개념마다 얼마나 자주 나오는지 표시해 뒀고, 실제 시험 선지를 O/X로 바꾼 \'이렇게 나온다\', 사상가 카드, 실제 지도랑 통계, 중단원 끝 한 장 정리랑 수능형 문제까지 들어 있어.\nMINT는 매주 받는 주간지야. 하루 30분씩 매일 풀어. 빈칸 채우기로 개념 확인하고, O/X 변형, 사료 분석, 그다음 실전문제 순서야.');
  const items = [['cover-mmap1.jpg', 'MINIMAP 통합사회1'], ['cover-mmap2.jpg', 'MINIMAP 통합사회2'], ['mint-card.jpg', '주간지 MINT']];
  const ch = 3.3, cw = ch / 1.414;
  items.forEach(([f, t], i) => {
    const x = ML + i * (cw + 0.3);
    mark(s, `b${i}`);
    img(s, join(ART, f), x, 1.85, cw, ch);
    tx(s, t, x - 0.1, 1.85 + ch + 0.12, cw + 0.2, 0.45, { size: 17, align: 'center' });
  });
  const tx0 = ML + 3 * (cw + 0.3) + 0.45, tw = W - ML - tx0;
  mark(s, 't0');
  tx(s, 'MINIMAP  개념서', tx0, 1.85, tw, 0.55, { size: 24 });
  tx(s, '개념마다 출제 빈도\n기출 선지 O/X\n사상가 카드 · 지도 · 통계\n한 장 정리 + 수능형 문제', tx0, 2.45, tw, 1.6, { size: 17, color: C.sub, lsm: 1.25 });
  mark(s, 't1');
  hr(s, tx0, 4.25, tw);
  tx(s, 'MINT  주간지', tx0, 4.45, tw, 0.55, { size: 24 });
  tx(s, '매주 1권 · 하루 30분\n빈칸 → O/X → 사료\n→ 실전문제', tx0, 5.05, tw, 1.2, { size: 17, color: C.sub, lsm: 1.25 });
  plan(s, { auto: [...seqs(range('b', 3), 'fade', 0, 250), ['t0', 'fade', 900], ['t1', 'fade', 1200]] });
}
{
  const s = page(4, '3시간 수업은 이렇게', '수업은 세 시간이야.\n시작하면 지난주 개념 쪽지 시험으로 확인하고, 수능 개념 강의, 그다음 수능형 문제를 풀고 해설해. 마지막에 정리하고 숙제 안내.\n숙제는 MINT 매일 30분. 그리고 틀린 문제는 내가 1:1로 왜 틀렸는지 봐 줄 거야. 개념을 몰라서인지, 자료를 잘못 읽어서인지, 실수인지.\n혼자 하면 \'이 정도면 됐겠지\' 하고 넘어가는 그 부분을 내가 잡아 주는 거야.');
  const flow = [['20분', '쪽지 시험'], ['110분', '수능 개념 강의'], ['40분', '수능형 문제'], ['10분', '정리 · 숙제 안내']];
  const cw = CW / 4;
  flow.forEach(([t, k], i) => {
    const x = ML + i * cw;
    mark(s, `f${i}`);
    if (i) vr(s, x, 1.95, 1.5);
    const px = x + (i ? 0.3 : 0);
    tx(s, t, px, 1.9, cw - 0.35, 0.9, { size: 48, color: C.acc });
    tx(s, k, px, 2.85, cw - 0.35, 0.55, { size: 22 });
  });
  const rows = [['숙제', 'MINT 하루 30분, 매일'], ['1:1 오답 관리', '왜 틀렸는지 진단 → 교정'], ['킬러 대비', '1등급을 가르는 자료 · 사상가 문제']];
  rows.forEach(([a, b], i) => {
    const y = 4.0 + i * 0.85;
    mark(s, `r${i}`);
    hr(s, ML, y, CW);
    tx(s, a, ML, y, 3.2, 0.85, { size: 24, valign: 'middle' });
    tx(s, b, ML + 3.3, y, CW - 3.3, 0.85, { size: 22, color: C.sub, valign: 'middle' });
  });
  mark(s, 'r2');
  hr(s, ML, 4.0 + 3 * 0.85, CW);
  plan(s, { auto: [...seqs(range('f', 4), 'fade', 0, 300), ...seqs(range('r', 3), 'fade', 1400, 300)] });
}

// ── 마무리 ──
section('마무리');
{
  const s = page(0, '', '요즘 이런 말 많이 하지? AI가 다 하는데 공부가 무슨 소용이냐, 나중에 나 뭐 먹고 사냐.\n근데 얘들아, 너희 아직 대학도 안 간 미성년자야. 왜 벌써 그런 걱정을 해?\n현실을 살자. 지금 너희 앞에 있는 현실은 대학 입시야.\n일단 대학을 가자. 그 고민은 대학 가고 나서 해도 늦지 않아.');
  mark(s, 'q');
  tx(s, '"AI 시대에 공부가 무슨 소용?"', ML, 0.9, CW, 0.7, { size: 32, color: C.gray });
  tx(s, '"나 뭐 먹고 살지…?"', ML, 1.6, CW, 0.7, { size: 32, color: C.gray });
  mark(s, 'a');
  tx(s, '너희 아직 대학도 안 간 미성년자. 왜 벌써 그런 생각을?', ML, 2.65, CW, 0.7, { size: 30 });
  [['현실을 살자.', C.ink], ['일단 대학을 가자.', C.acc], ['고민은 가고 나서.', C.ink]].forEach(([t, c], i) => {
    mark(s, `b${i}`);
    tx(s, t, ML, 3.75 + i * 1.0, CW, 1.0, { size: 56, color: c, valign: 'middle' });
  });
  plan(s, { auto: [['q', 'fade', 0]], clicks: [
    { cue: '대학도 안 간 미성년자', steps: [['a', 'fade', 0]] },
    { cue: '현실을 살자 · 일단 대학을 가자', steps: seqs(range('b', 3), 'float', 0, 650) },
  ] });
}
{
  const s = newSlide('BLANK');
  mark(s, 'a');
  tx(s, '1월 3일 일요일 오후 4시', ML, 1.7, CW, 0.7, { size: 32, color: C.acc });
  mark(s, 'b');
  tx(s, '수능 통합사회,\n같이 시작하자.', ML, 2.45, CW, 2.2, { size: 64, lsm: 1.08 });
  mark(s, 'c');
  hr(s, ML, 5.05, 0.9, { color: C.ink, w: 3 });
  tx(s, '통합사회 이승민', ML, 5.25, 6, 0.7, { size: 32 });
  tx(s, '궁금한 거 있으면 지금 질문!', ML, 5.95, CW, 0.5, { size: 22, color: C.gray });
  plan(s, { auto: [['a', 'fade', 0], ['b', 'float', 300], ['c', 'fade', 900]] });
  s.notes = '오늘 얘기한 거 정리하면, 통합사회는 이제 전국 수험생 모두가 보는 과목이고, 대학들도 정시랑 수시 최저에서 꽤 크게 쓴다는 거야. 쉬운 과목이라고 방심하면 등급이 확 떨어질 수 있고.\n1월 3일 일요일 오후 4시에 보자. 궁금한 거 있으면 지금 편하게 물어봐!';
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
