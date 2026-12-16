// 리브 아카데미 — 2028 수능 통합사회·통합과학 설명회 + 겨울 수능 특강 OT (현장 발표용 PPT)
//   node art.mjs     (아이콘·MINT 카드·교재 표지 — 처음 한 번, 또는 그림을 바꿀 때)
//   node build.mjs   → out/승민T-리브-수능통합사회-설명회-겨울특강OT.pptx  (16:9)
//   OT_1610=1 node build.mjs → …-16대10.pptx (빔 화면이 16:10일 때)
// 발표 환경: 리브 아카데미 화이트보드에 빔으로 쏜다(학생만, 치킨·피자 먹으며 듣는 자리).
//   - 화이트보드 = 흰 바탕 → 밝은 바탕 + 아주 진한 굵은 글자 + 선명한 색 덩어리(강사 요청: "선명한 색감 + 진한 글씨").
//   - 슬라이드에는 짧게, 말할 내용은 슬라이드 노트(반말, 학생에게 하는 말투)에.
// 대학별 내용: univ-data.mjs (각 대학 2028학년도 대학입학전형 시행계획 원문, 2026년 3~5월 공표)
// 듣는 학생: 2026년 고1(리브에서 1년 동안 통합사회 내신 수업) → 2029학년도 수능(2028년 11월). 바뀐 수능의 두 번째 학년.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { COLORS as K } from './palette.mjs';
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

const THEME = {
  name: '승민T 리브 수능 특강 OT',
  colors: {
    dk1: K.text, lt1: K.white, dk2: K.sub, lt2: K.bg,
    accent1: K.blue, accent2: K.green, accent3: K.red, accent4: K.purple, accent5: K.orange, accent6: K.yellow,
    hlink: K.blue, folHlink: K.purple,
  },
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
const ML = 0.7, CW = W - 2 * ML;

// 파트: 1 2028 수능 · 2 대학별 분석 · 3 혼자 하면 안 되는 이유 · 4 겨울 특강
const PART = {
  1: { name: '2028 수능', color: K.blue },
  2: { name: '대학별 분석', color: K.purple },
  3: { name: '왜 같이 해야 할까', color: K.red },
  4: { name: '겨울 수능 특강', color: K.orange },
};

pres.defineSlideMaster({ title: 'BLANK', background: { color: K.bg } });
pres.defineSlideMaster({
  title: 'CONTENT',
  background: { color: K.bg },
  objects: [
    { placeholder: { options: { name: 'title', type: 'title', x: ML, y: 0.98 + DY, w: CW, h: 0.82, fontFace: FONT, bold: true, fontSize: 36, color: K.text, align: 'left', valign: 'middle', margin: 0 }, text: '' } },
  ],
});

// ── 그리기 도구 ──
// 글자 폭 어림(인치): 한글 1, 숫자·대문자 0.62, 소문자 0.55, 빈칸 0.3, 기호 0.38 (× 글자 크기/72)
const est = (t, size) => [...String(t)].reduce((a, c) => a + (/[가-힣ㄱ-ㅎ]/.test(c) ? 1 : /[0-9A-Z]/.test(c) ? 0.62 : /[a-z]/.test(c) ? 0.55 : c === ' ' ? 0.3 : 0.38), 0) * size / 72;
function tx(s, text, x, y, w, h, o = {}) {
  s.addText(text, {
    x, y, w, h, isTextBox: !o.fill && !o.line, margin: o.margin ?? 0,
    fontFace: FONT, bold: o.bold !== false, fontSize: o.size || 22, color: o.color || K.text,
    align: o.align || 'left', valign: o.valign || 'top', lineSpacingMultiple: o.lsm || 1.12,
    charSpacing: o.cs, paraSpaceAfter: o.psa, fit: 'none',
    ...(o.fill ? { fill: { color: o.fill } } : {}),
    ...(o.line ? { line: { color: o.line, width: o.lw || 2 } } : {}),
    ...(o.fill || o.line ? { shape: o.radius ? S.roundRect : S.rect, rectRadius: o.radius } : {}),
  });
}
const r = (text, o = {}) => { const { size, ...rest } = o; return { text, options: { ...(size ? { fontSize: size } : {}), ...rest } }; };
function box(s, x, y, w, h, o = {}) {
  s.addShape(o.shape || (o.radius ? S.roundRect : S.rect), {
    x, y, w, h, rectRadius: o.radius,
    fill: o.fill ? { color: o.fill, transparency: o.ft || 0 } : { type: 'none' },
    line: o.line ? { color: o.line, width: o.lw ?? 2, dashType: o.dash } : { type: 'none' },
    rotate: o.rotate,
  });
}
const line = (s, x1, y1, x2, y2, o = {}) => s.addShape(S.line, {
  x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1) || 0.0001, h: Math.abs(y2 - y1) || 0.0001, flipH: x2 < x1, flipV: y2 < y1,
  line: { color: o.color || K.text, width: o.w ?? 3, dashType: o.dash, endArrowType: o.arrow ? 'triangle' : undefined },
});
const icon = (s, name, color, x, y, size) => s.addImage({ path: join(ART, `ic-${name}-${color}.png`), x, y, w: size, h: size });
function img(s, path, x, y, w, h) { s.addImage({ path, x, y, w, h }); }
// 알약 모양 이름표(색 바탕 + 흰 굵은 글자). 폭을 돌려준다
function pill(s, text, x, y, o = {}) {
  const size = o.size || 18, h = o.h || size / 72 * 1.75, w = o.w || est(text, size) + h * 0.9;
  tx(s, text, x, y, w, h, { size, color: o.text || K.white, fill: o.color || K.blue, radius: h / 2, align: 'center', valign: 'middle', line: o.line });
  return w;
}
// 형광펜 띠(글자 뒤): 글자보다 먼저 그린다
const hl = (s, x, y, w, h, color = K.yellow) => box(s, x, y, w, h, { fill: color, ft: 15 });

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
// 숫자 올라가기: 같은 자리에 숫자를 여러 개 겹쳐 두고 중간 숫자는 잠깐씩만(flash). 중간 숫자(TMP)는 PDF에서 지워진다
function countUp(s, key, vals, fmt, x, y, w, h, o) {
  vals.forEach((v, i) => { mark(s, i === vals.length - 1 ? key : `${key}TMP${i}`); tx(s, fmt(v), x, y, w, h, o); });
  mark(s, null);
  return (start = 0, gap = 60) => {
    const n = vals.length - 1, end = start + n * gap;
    return [...vals.slice(0, -1).map((_, i) => [`${key}TMP${i}`, 'flash', start + i * gap, { dur: gap }]), [key, 'fade', end, { dur: 1 }], [key, 'pulse', end + 80, { by: 1.15 }]];
  };
}

// 내용 슬라이드: 왼쪽 위 파트 이름표 + 제목, 오른쪽 위 파트 진행 막대 4칸
function content(part, title, notes, o = {}) {
  const s = newSlide('CONTENT');
  if (part) {
    const p = PART[part];
    pill(s, `PART ${part}  ${p.name}${o.tag ? `  ·  ${o.tag}` : ''}`, ML, 0.42, { color: p.color, size: 17 });
    for (let i = 1; i <= 4; i++) {
      const bw = 0.42, x = W - ML - (4 - i) * (bw + 0.1) - bw;
      box(s, x, 0.55, bw, 0.13, { fill: i === part ? p.color : i < part ? K.line : undefined, line: i === part ? p.color : K.line, lw: 1.25, radius: 0.06 });
    }
  }
  s.addText(title, { placeholder: 'title' });
  s.notes = notes || '';
  return s;
}
// 파트 첫 화면: 파트 색으로 가득 채운 화면 + 큰 PART 숫자
function divider(part, title, sub, ic, notes) {
  const s = newSlide('BLANK');
  const c = PART[part].color;
  box(s, 0, -DY, W, H, { fill: c });
  mark(s, 'big');
  tx(s, `PART ${part}`, ML, 1.55, 8, 1.0, { size: 40, color: K.yellow, cs: 2 });
  tx(s, title, ML, 2.55, 9.2, 2.1, { size: 60, color: K.white, lsm: 1.05 });
  mark(s, 'sub');
  tx(s, sub, ML, 4.95, 9.2, 0.9, { size: 26, color: K.white, bold: false, lsm: 1.2 });
  mark(s, 'ic');
  box(s, 9.55, 1.75, 3.2, 3.2, { fill: K.white, ft: 82, radius: 0.5 });
  icon(s, ic, 'white', 9.85, 2.05, 2.6);
  plan(s, { auto: [['big', 'float', 0], ['sub', 'fade', 400], ['ic', 'zoom', 300, { from: 0.7 }]] });
  s.notes = notes || '';
  return s;
}
const SRC = (s, t = SOURCE_NOTE) => tx(s, t, ML, 7.02, CW, 0.32, { size: 13, color: K.dim, bold: false });

// ════════════════════════ 슬라이드 ════════════════════════

// 1. 표지 — '통합사회 이승민'이 가장 잘 보이게
section('시작');
{
  const s = newSlide('BLANK');
  mark(s, 'top');
  pill(s, '리브 아카데미', ML, 0.7, { color: K.navy, size: 20 });
  mark(s, 'k1');
  tx(s, '2028 수능 통합사회 · 통합과학', ML, 1.55, 7.6, 0.62, { size: 32, color: K.blue });
  mark(s, 'k2');
  tx(s, '입시 설명회 + 겨울 수능 특강 OT', ML, 2.17, 7.6, 0.62, { size: 32 });
  mark(s, 'name');
  hl(s, ML - 0.05, 4.55, 4.15, 1.3);
  tx(s, [r('통합사회', { size: 50, breakLine: true }), r('이승민', { size: 104 })], ML, 3.2, 7, 2.9, { lsm: 0.98 });
  // 오른쪽: 통합사회 + 통합과학 두 칸
  mark(s, 't1');
  box(s, 7.75, 1.0, 3.6, 3.6, { fill: K.blue, radius: 0.35, rotate: -6 });
  tx(s, '통합사회', 7.85, 1.3, 3.4, 0.8, { size: 40, color: K.white, align: 'center' });
  icon(s, 'world', 'white', 8.15, 2.15, 1.25);
  mark(s, 't2');
  box(s, 9.35, 3.35, 3.4, 3.4, { fill: K.green, radius: 0.35, rotate: 5 });
  icon(s, 'atom', 'white', 10.3, 3.75, 1.5);
  tx(s, '통합과학', 9.45, 5.45, 3.2, 0.8, { size: 38, color: K.white, align: 'center' });
  mark(s, 'plus');
  tx(s, '+', 9.95, 3.0, 1.0, 1.0, { size: 60, color: K.text, fill: K.yellow, radius: 0.5, align: 'center', valign: 'middle' });
  plan(s, { auto: [['top', 'fade', 0], ['k1', 'float', 150], ['k2', 'float', 350], ['t1', 'zoom', 550, { from: 0.6 }], ['t2', 'zoom', 800, { from: 0.6 }], ['plus', 'zoom', 1100, { from: 0.3 }], ['name', 'float', 1300], ['name', 'pulse', 2000, { by: 1.05 }]] });
  s.notes = '얘들아, 1년 동안 고생 많았어! 치킨이랑 피자 먹으면서 편하게 들어.\n오늘 얘기는 두 가지야.\n첫째, 너희가 보는 수능에서 통합사회·통합과학이 어떻게 바뀌었고, 대학들이 이 두 과목을 정시·수시에서 어떻게 쓰는지.\n둘째, 1월부터 시작하는 겨울 수능 특강 안내.';
}

// 2. 1년 동안 내신, 이제는 수능
{
  const s = content(0, '1년 동안 내신, 이제는 수능', '1년 동안 통합사회1, 통합사회2 내신 같이 했지? 개념은 이미 한 바퀴 돈 거야.\n이제부터는 같은 개념을 \'수능 문제\'로 보는 연습을 할 거야. 내신이랑 수능은 묻는 방식이 달라.\n고2가 되면 학교 내신이랑 다른 과목에 치이니까, 이번 겨울이 수능 통합사회를 시작하기 제일 좋은 때야.');
  const st = [
    { when: '2026', who: '고1', what: '통합사회1·2\n내신 1년', c: K.green, ic: 'circle-check' },
    { when: '2027. 1~2월', who: '겨울방학', what: '수능 통합사회\n특강 시작', c: K.blue, ic: 'map-pin', now: true },
    { when: '2027', who: '고2', what: '학평 · 내신 ·\n수능 준비', c: K.purple, ic: 'stairs-up' },
    { when: '2028. 11월', who: '고3', what: '수능\n(2029학년도)', c: K.red, ic: 'flag' },
  ];
  const y0 = 3.55, cw = 2.62, gap = (CW - 4 * cw) / 3;
  mark(s, 'rail');
  box(s, ML + 0.3, y0 + 0.62, CW - 0.6, 0.12, { fill: K.line, radius: 0.06 });
  st.forEach((p, i) => {
    const x = ML + i * (cw + gap);
    mark(s, `st${i}`);
    tx(s, '', x + cw / 2 - 0.68, y0, 1.36, 1.36, { fill: p.now ? p.c : K.white, line: p.c, lw: 4, radius: 0.68 });
    icon(s, p.ic, p.now ? 'white' : { [K.green]: 'green', [K.blue]: 'blue', [K.purple]: 'purple', [K.red]: 'red' }[p.c], x + cw / 2 - 0.42, y0 + 0.26, 0.84);
    tx(s, p.when, x, y0 + 1.55, cw, 0.42, { size: 19, color: p.c, align: 'center' });
    tx(s, p.who, x, y0 + 1.95, cw, 0.5, { size: 26, align: 'center' });
    tx(s, p.what, x, y0 + 2.5, cw, 0.95, { size: 20, color: K.sub, align: 'center', lsm: 1.1 });
    if (p.now) pill(s, '지금 여기', x + cw / 2 - 0.75, y0 - 0.72, { color: K.red, size: 18, w: 1.5 });
  });
  mark(s, 'msg');
  hl(s, ML, 1.95, 7.55, 0.66);
  tx(s, '내신으로 다진 개념 → 이제 수능 문제로', ML + 0.15, 1.95, 7.4, 0.66, { size: 28, valign: 'middle' });
  plan(s, { auto: [['rail', 'wipe', 0, { dir: 'l', dur: 700 }], ...seqs(range('st', 4), 'float', 200, 260), ['msg', 'wipe', 1400, { dir: 'l' }]] });
}

// ── PART 1. 2028 수능 ──
section('PART 1 2028 수능');
divider(1, '2028 수능,\n무엇이 바뀌었나', '통합사회 · 통합과학을 모두가 본다', 'news', '먼저 수능이 어떻게 바뀌었는지부터 볼게.');

// 바뀐 수능, 너희는 두 번째 학년
{
  const s = content(1, '바뀐 수능, 너희는 두 번째 학년', '2022 개정 교육과정으로 배운 학생들이 보는 새 수능은 2028학년도부터야. 2027년 11월에 지금 고2 선배들이 처음 봐.\n너희는 2028년 11월 16일, 2029학년도 수능을 보니까 두 번째 학년이야. 교육부가 2029학년도 수능도 2028학년도랑 같은 방식으로 본다고 발표했어.\n이게 좋은 점이 있어. 선배들이 2027년 6월 모의평가에서 새 수능 문제를 처음 보고, 11월에 첫 수능을 봐. 그걸 먼저 보니까, 실제로 어떻게 나왔는지, 등급컷이 어땠는지 보고 준비할 수 있어.\n그리고 오늘 보여 줄 대학별 기준은 지금 나와 있는 가장 최신인 2028학년도 기준이야. 너희 해(2029학년도) 기준은 2027년 4월 말쯤 나오니까 그때 다시 같이 확인하자.');
  const cards = [
    { k: '2028학년도 수능', d: '2027. 11. 18 (목)', who: '지금 고2 선배들', tag: '첫 시험', c: K.sub, fill: K.white },
    { k: '2029학년도 수능', d: '2028. 11. 16 (목)', who: '바로 너희', tag: '두 번째 시험', c: K.blue, fill: K.blue },
  ];
  cards.forEach((c, i) => {
    const x = ML + i * 6.1, y = 2.05, w = 5.8, h = 2.55, solid = c.fill !== K.white;
    mark(s, `c${i}`);
    box(s, x, y, w, h, { fill: c.fill, line: c.c, lw: 3, radius: 0.18 });
    tx(s, c.k, x + 0.4, y + 0.3, w - 0.8, 0.7, { size: 34, color: solid ? K.white : K.text });
    tx(s, c.d, x + 0.4, y + 1.05, w - 0.8, 0.55, { size: 26, color: solid ? K.yellow : K.blue });
    tx(s, c.who, x + 0.4, y + 1.7, 3.2, 0.55, { size: 24, color: solid ? K.white : K.sub, valign: 'middle' });
    pill(s, c.tag, x + w - 0.4 - est(c.tag, 20) - 0.6, y + 1.72, { color: solid ? K.yellow : K.sub, text: solid ? K.text : K.white, size: 20 });
  });
  mark(s, 'arrow');
  tx(s, '선배들의 첫 수능을 보고 준비할 수 있다', ML, 4.95, CW, 0.75, { size: 30, color: K.white, fill: K.red, radius: 0.12, align: 'center', valign: 'middle' });
  mark(s, 'pts');
  [['eye', '실제 문제'], ['chart-bar', '실제 등급컷'], ['target-arrow', '실제 난이도']].forEach(([ic, t], i) => {
    const x = ML + 0.9 + i * 3.9;
    icon(s, ic, 'red', x, 5.92, 0.62);
    tx(s, t, x + 0.75, 5.92, 2.9, 0.62, { size: 24, valign: 'middle' });
  });
  SRC(s, '대학별 2029학년도 입학전형 시행계획은 2027년 4월 말쯤 발표 → 오늘은 가장 최신인 2028학년도 기준으로 본다');
  plan(s, { auto: [['c0', 'float', 0], ['c1', 'float', 300]], clicks: [{ cue: '선배들의 첫 수능', steps: [['arrow', 'zoom', 0, { from: 0.85 }], ['pts', 'fade', 400]] }] });
}

// 탐구, 이렇게 바뀐다
{
  const s = content(1, '탐구 영역, 이렇게 바뀐다', '지금까지 수능 탐구는 사회탐구 9과목, 과학탐구 8과목, 모두 17과목 중에서 2과목을 골라서 봤어.\n2028학년도부터는 고르는 게 없어. 문과든 이과든 모두 통합사회, 통합과학 두 과목을 다 봐.\n범위는 고1 때 배운 통합사회1·2, 통합과학1·2야. 너희가 올해 학교에서 배운 바로 그 과목이야.\n그러니까 통합사회는 \'사탐 고르는 애들만 하는 과목\'이 아니라, 전국 수험생 모두가 보는 과목이 된 거야.');
  const old = ['생활과 윤리', '윤리와 사상', '한국지리', '세계지리', '동아시아사', '세계사', '경제', '정치와 법', '사회·문화', '물리학Ⅰ', '화학Ⅰ', '생명과학Ⅰ', '지구과학Ⅰ', '물리학Ⅱ', '화학Ⅱ', '생명과학Ⅱ', '지구과학Ⅱ'];
  mark(s, 'old');
  tx(s, '~ 2027학년도', ML, 2.0, 5.2, 0.5, { size: 22, color: K.sub });
  tx(s, '17과목 중 2개 고르기', ML, 2.48, 5.4, 0.6, { size: 28 });
  old.forEach((t, i) => {
    const col = i % 3, row = Math.floor(i / 3), x = ML + col * 1.8, y = 3.25 + row * 0.6;
    tx(s, t, x, y, 1.68, 0.48, { size: 14, color: i < 9 ? K.blue : K.green, fill: K.white, line: i < 9 ? K.blue : K.green, lw: 1.5, radius: 0.1, align: 'center', valign: 'middle' });
  });
  mark(s, 'arr');
  tx(s, '➜', 6.15, 3.9, 0.9, 0.9, { size: 54, color: K.red, align: 'center', valign: 'middle' });
  mark(s, 'new');
  tx(s, '2028학년도 ~', 7.2, 2.0, 5.4, 0.5, { size: 22, color: K.red });
  tx(s, '선택 없이 모두 두 과목', 7.2, 2.48, 5.4, 0.6, { size: 28 });
  tx(s, '통합사회', 7.2, 3.3, 2.6, 1.7, { size: 36, color: K.white, fill: K.blue, radius: 0.2, align: 'center', valign: 'middle' });
  tx(s, '통합과학', 10.03, 3.3, 2.6, 1.7, { size: 36, color: K.white, fill: K.green, radius: 0.2, align: 'center', valign: 'middle' });
  mark(s, 'note');
  tx(s, [r('문과 · 이과 구분 없이 ', { color: K.text }), r('모두 응시', { color: K.red })], 7.2, 5.25, 5.4, 0.55, { size: 26 });
  tx(s, '범위: 고1 통합사회1·2, 통합과학1·2', 7.2, 5.85, 5.4, 0.5, { size: 22, color: K.sub });
  plan(s, { auto: [['old', 'fade', 0]], clicks: [{ cue: '2028학년도부터', steps: [['arr', 'wipe', 0, { dir: 'l' }], ['new', 'zoom', 300, { from: 0.85 }], ['note', 'fade', 800]] }] });
}

// 시험은 이렇게 — EXAM (univ-data.mjs) 내용으로 그린다
{
  const s = content(1, '통합사회 시험은 이렇게', EXAM.notes);
  EXAM.tiles.forEach((t, i) => {
    const x = ML + i * 3.03, w = 2.83;
    mark(s, `t${i}`);
    box(s, x, 2.0, w, 2.45, { fill: K.white, line: t.c, lw: 3, radius: 0.16 });
    tx(s, t.k, x + 0.25, 2.18, w - 0.5, 0.45, { size: 20, color: K.sub });
    tx(s, t.v, x + 0.2, 2.65, w - 0.4, 1.0, { size: t.size || 48, color: t.c, valign: 'middle' });
    tx(s, t.d, x + 0.25, 3.68, w - 0.5, 0.65, { size: 17, color: K.sub, bold: false, lsm: 1.05 });
  });
  mark(s, 'cmp');
  EXAM.compare.forEach((c, i) => {
    const y = 4.85 + i * 0.78;
    tx(s, c.k, ML, y, 2.4, 0.62, { size: 22, color: K.white, fill: c.c, radius: 0.1, align: 'center', valign: 'middle' });
    tx(s, c.v, ML + 2.65, y, CW - 2.65, 0.62, { size: 24, valign: 'middle' });
  });
  SRC(s, EXAM.src);
  plan(s, { auto: seqs(range('t', EXAM.tiles.length), 'float', 0, 220), clicks: [{ cue: '수능과 내신 등급 비교', steps: [['cmp', 'fade', 0]] }] });
}

// ── PART 2. 대학별 분석 ──
section('PART 2 대학별 분석');
divider(2, '대학은 두 과목을\n어떻게 쓸까', '정시 · 수시 최저, 2028학년도 대학별 시행계획으로', 'building-bank', '이제 오늘의 핵심이야. 대학들이 통합사회·통합과학을 정시랑 수시에서 어떻게 쓰는지, 대학별로 하나하나 볼게.\n자료는 각 대학이 2026년 봄에 발표한 2028학년도 입학전형 시행계획 원문이야.');

// 먼저 단어 3개
{
  const s = content(2, '먼저 단어 세 개만', '대학 얘기 전에 단어 세 개만 정리하자.\n정시는 수능 점수로 뽑는 거야. 대학마다 국어, 수학, 영어, 탐구를 몇 %씩 반영하는지가 달라.\n수시는 학생부, 그러니까 내신이랑 활동으로 뽑는 건데, 많은 대학이 \'수능 최저\'를 걸어. 수시에 합격해도 수능에서 이 등급을 못 맞추면 떨어져.\n예를 들어 \'2개 합 5\'는 국어·수학·영어·탐구 중 잘 본 두 영역 등급을 더해서 5 이하면 된다는 뜻이야. 2등급이랑 3등급이면 딱 5.\n그리고 탐구를 어떻게 세는지가 대학마다 달라. 통합사회·통합과학 중 잘 본 1과목만 보는 곳, 두 과목 평균을 보는 곳, 두 과목을 각각 한 영역으로 쳐 주는 곳이 있어.');
  const cards = [
    { t: '정시', ic: 'chart-bar', c: K.blue, a: '수능 점수로 뽑기', b: '대학마다 국·수·영·탐\n반영 비율이 다르다' },
    { t: '수능 최저', ic: 'target-arrow', c: K.red, a: '수시 합격의 마지막 관문', b: '\'2개 합 5\' = 잘 본 두 영역\n등급 합이 5 이하 (예: 2+3)' },
    { t: '탐구 세는 법', ic: 'puzzle', c: K.purple, a: '대학마다 다르다', b: '잘 본 1과목 · 2과목 평균 ·\n두 과목을 각각 한 영역' },
  ];
  cards.forEach((c, i) => {
    const x = ML + i * 4.05, w = 3.8, y = 2.05;
    mark(s, `c${i}`);
    box(s, x, y, w, 4.55, { fill: K.white, line: c.c, lw: 3, radius: 0.18 });
    box(s, x, y, w, 1.25, { fill: c.c, radius: 0.18 });
    box(s, x, y + 0.9, w, 0.35, { fill: c.c });
    icon(s, c.ic, 'white', x + 0.3, y + 0.25, 0.75);
    tx(s, c.t, x + 1.2, y + 0.2, w - 1.4, 0.85, { size: 32, color: K.white, valign: 'middle' });
    tx(s, c.a, x + 0.3, y + 1.55, w - 0.6, 0.9, { size: 24, lsm: 1.1 });
    tx(s, c.b, x + 0.3, y + 2.6, w - 0.6, 1.6, { size: 20, color: K.sub, lsm: 1.2 });
  });
  plan(s, { auto: seqs(range('c', 3), 'float', 0, 300) });
}

// 정시·수시 한눈에(표 앞) / 달라진 점(표 뒤) — univ-data.mjs OVERVIEW
function ovSlide(ov) {
  const s = content(2, ov.title, ov.notes, { tag: ov.tag });
  if (ov.lead) {
    mark(s, 'lead');
    hl(s, ML, 1.93, Math.min(CW, est(ov.lead, 23) + 0.35), 0.58);
    tx(s, ov.lead, ML + 0.15, 1.93, CW, 0.58, { size: 23, valign: 'middle' });
  }
  const n = ov.cols.length, gap = 0.25, cw = (CW - gap * (n - 1)) / n, y0 = ov.lead ? 2.75 : 2.05;
  ov.cols.forEach((c, i) => {
    const x = ML + i * (cw + gap), h = 6.85 - y0;
    mark(s, `col${i}`);
    box(s, x, y0, cw, h, { fill: K.white, line: c.c, lw: 3, radius: 0.16 });
    box(s, x, y0, cw, 0.72, { fill: c.c, radius: 0.16 });
    box(s, x, y0 + 0.45, cw, 0.27, { fill: c.c });
    tx(s, c.k, x, y0, cw, 0.72, { size: 24, color: K.white, align: 'center', valign: 'middle' });
    tx(s, c.d, x + 0.2, y0 + 0.85, cw - 0.4, 0.95, { size: n >= 4 ? 16 : 18, color: K.sub, lsm: 1.1 });
    tx(s, c.list, x + 0.2, y0 + 1.75, cw - 0.4, h - 1.9, { size: c.listSize || 20, lsm: 1.25 });
  });
  SRC(s);
  plan(s, { auto: [...(ov.lead ? [['lead', 'wipe', 0, { dir: 'l' }]] : []), ...seqs(range('col', n), 'float', 300, 260)] });
}

OVERVIEW.filter((o) => o.pos !== 'after').forEach(ovSlide);

// 대학별 표: 대학 | 정시 인문 | 정시 자연 | 수시 최저 | 최저 탐구
const TAM = {
  top1: ['잘 본 1과목', K.green],
  each: ['두 과목 각각\n한 영역', K.purple],
  sci: ['이공계는\n통합과학만', K.red],
  none: ['최저 없음', K.dim],
  eachKS: ['각각 한 영역\n국·수 꼭 포함', K.purple],
  mix: ['전형마다\n다름', K.orange],
  pick: ['둘 중 1과목', K.green],
};
function bar(s, x, y, maxW, v, scale) {
  // v: { sa, gw } 통합사회·통합과학 % / { one } 잘 본 1과목 % / { best: [잘 본 과목 %, 나머지 %] }
  if (v.txt) return null;
  if (v.best) {
    const [a, b] = v.best.map((n) => n * scale);
    box(s, x, y, a, 0.26, { fill: K.orange });
    box(s, x + a, y, b, 0.26, { fill: 'FFC58F' });
    return `잘 본 과목 ${v.best[0]} + 나머지 ${v.best[1]}`;
  }
  if (v.one != null) {
    const w = v.one * scale;
    tx(s, '', x, y, w, 0.26, { fill: K.orange });
    return `잘 본 1과목 ${v.one}%`;
  }
  const a = v.sa * scale, b = v.gw * scale;
  box(s, x, y, a, 0.26, { fill: K.blue });
  box(s, x + a, y, b, 0.26, { fill: K.green });
  return `통사 ${v.sa} · 통과 ${v.gw}`;
}
for (const g of GROUPS.filter((g) => g.rows.length)) {
  // 쪽 수는 per 기준, 한 쪽에 들어가는 줄 수는 고르게 (8개 → 4+4)
  const pages = Math.ceil(g.rows.length / (g.per || 6)), per = Math.ceil(g.rows.length / pages);
  for (let p = 0; p < g.rows.length; p += per) {
    const rows = g.rows.slice(p, p + per);
    const pageNo = pages > 1 ? ` (${p / per + 1}/${pages})` : '';
    const s = content(2, `${g.title}${pageNo}`, rows.map((u) => `${u.n}: ${u.say}`).join('\n') + (g.notes ? '\n\n' + g.notes : ''), { tag: g.tag });
    const cols = [['대학', 1.45], ['정시 · 인문계 탐구', 2.78], ['정시 · 자연계 탐구', 2.78], ['수시 최저 (대표 전형)', 3.22], ['최저 탐구', 1.7]];
    const xs = []; cols.reduce((x, [, w]) => { xs.push(x); return x + w; }, ML);
    const y0 = 1.95, rh = Math.min(0.9, (6.5 - (y0 + 0.56)) / rows.length);
    mark(s, 'head');
    cols.forEach(([t, w], i) => tx(s, t, xs[i], y0, w - 0.08, 0.46, { size: 16, color: K.white, fill: K.navy, align: 'center', valign: 'middle' }));
    const scale = 1.9 / 35; // 35% = 1.9인치
    rows.forEach((u, k) => {
      const y = y0 + 0.56 + k * rh;
      mark(s, `row${k}`);
      if (k % 2 === 0) box(s, ML, y - 0.04, CW, rh, { fill: 'EAEEF5' });
      tx(s, u.n, xs[0] + 0.1, y, cols[0][1] - 0.15, rh - 0.08, { size: u.n.length >= 5 ? 18 : 21, valign: 'middle' });
      [u.h, u.z].forEach((v, j) => {
        const x = xs[1 + j] + 0.12;
        if (!v) { tx(s, '—', x, y, 2.6, rh - 0.08, { size: 18, color: K.dim, valign: 'middle' }); return; }
        if (v.txt) { tx(s, v.txt, x, y, 2.62, rh - 0.08, { size: 14.5, valign: 'middle', lsm: 1.0 }); return; }
        const label = bar(s, x, y + 0.08, 2.3, v, scale);
        tx(s, v.label || label, x, y + 0.36, 2.62, rh - 0.4, { size: 14.5, color: K.sub, valign: 'top', lsm: 1.0 });
      });
      tx(s, u.cj, xs[3] + 0.1, y, cols[3][1] - 0.15, rh - 0.08, { size: u.cjSize || 15.5, valign: 'middle', lsm: 1.05 });
      const [tt, tc] = TAM[u.tam] || [u.tam, K.sub];
      tx(s, u.tamText || tt, xs[4] + 0.05, y + 0.06, cols[4][1] - 0.12, rh - 0.2, { size: 14.5, color: K.white, fill: tc, radius: 0.1, align: 'center', valign: 'middle', lsm: 1.0 });
    });
    mark(s, 'key');
    const ky = y0 + 0.56 + rows.length * rh + 0.08;
    box(s, ML + 0.1, ky + 0.08, 0.32, 0.2, { fill: K.blue }); tx(s, '통합사회', ML + 0.5, ky, 1.2, 0.36, { size: 14, color: K.sub, valign: 'middle' });
    box(s, ML + 1.75, ky + 0.08, 0.32, 0.2, { fill: K.green }); tx(s, '통합과학', ML + 2.15, ky, 1.2, 0.36, { size: 14, color: K.sub, valign: 'middle' });
    box(s, ML + 3.4, ky + 0.08, 0.32, 0.2, { fill: K.orange }); tx(s, '통사·통과 중 잘 본 1과목', ML + 3.8, ky, 3.0, 0.36, { size: 14, color: K.sub, valign: 'middle' });
    tx(s, '막대 길이 = 정시 총점에서 탐구가 차지하는 %', ML + 7.0, ky, 5.0, 0.36, { size: 14, color: K.sub, valign: 'middle', bold: false });
    SRC(s);
    plan(s, { auto: [['head', 'fade', 0], ...seqs(range('row', rows.length), 'float', 150, 140), ['key', 'fade', 300 + rows.length * 140]] });
  }
}

OVERVIEW.filter((o) => o.pos === 'after').forEach(ovSlide);

// 직접 계산해 보기 — CALC (univ-data.mjs)
{
  const s = content(2, CALC.title, CALC.notes, { tag: '직접 계산' });
  mark(s, 'rule');
  tx(s, CALC.rule, ML, 1.95, CW, 0.62, { size: 24, color: K.white, fill: K.purple, radius: 0.1, align: 'center', valign: 'middle' });
  const subj = ['국어', '수학', '영어', '통합사회', '통합과학'];
  CALC.students.forEach((st, i) => {
    const y = 2.85 + i * 1.95;
    mark(s, `s${i}`);
    tx(s, st.name, ML, y, 1.6, 1.6, { size: 26, color: K.white, fill: st.c, radius: 0.16, align: 'center', valign: 'middle' });
    subj.forEach((t, j) => {
      const x = ML + 1.85 + j * 1.38, pick = st.pick.includes(j);
      tx(s, t, x, y, 1.25, 0.45, { size: 16, color: K.sub, align: 'center' });
      tx(s, `${st.g[j]}`, x, y + 0.48, 1.25, 1.05, { size: 40, color: pick ? K.white : K.text, fill: pick ? st.c : K.white, line: pick ? st.c : K.line, lw: 2, radius: 0.14, align: 'center', valign: 'middle' });
    });
    mark(s, `r${i}`);
    tx(s, st.calc, ML + 8.95, y + 0.1, 3.0, 0.6, { size: 24, valign: 'middle' });
    tx(s, st.result, ML + 8.95, y + 0.75, 3.0, 0.75, { size: 30, color: st.ok ? K.green : K.red, valign: 'middle' });
  });
  SRC(s, CALC.src);
  plan(s, { auto: [['rule', 'fade', 0], ['s0', 'float', 300]], clicks: [
    { cue: '학생 A 계산', steps: [['r0', 'fade', 0]] },
    { cue: '학생 B', steps: [['s1', 'float', 0], ['r1', 'fade', 700]] },
  ] });
}

// ── PART 3. 왜 같이 해야 할까 ──
section('PART 3 왜 같이 해야 할까');
divider(3, '통합사회,\n혼자 하면 안 되는 이유', '쉬운 과목? 1등급은 전혀 다른 이야기', 'alert-triangle', '자, 여기까지 보면 이런 생각 들 수 있어. "통합사회 쉬운데? 혼자 해도 되겠는데?" 지금부터 그 얘기 할게.');

// 통사 쉬워서 1등급 쉽다? — 100명 중 4명
{
  const s = content(3, '통사 쉬워서 1등급 맞기 쉽다?', '통합사회 쉽다는 말 많이 들었지? 과목 자체는 쉬울 수 있어. 중학교 사회랑 이어지고, 내용도 익숙하니까.\n근데 1등급은 얘기가 완전히 달라. 수능 1등급은 전국 상위 4%야. 100명 중에 4명.\n내신 1등급이 상위 10%였지? 수능은 그보다 훨씬 좁아. 거기다 같이 보는 사람이 전국 수험생 전부야.\n과목이 쉬운 거랑 1등급이 쉬운 건 완전히 다른 얘기야.');
  mark(s, 'grid');
  const gx = 7.55, gy = 1.95, d = 0.36, gp = 0.1;
  for (let i = 0; i < 100; i++) {
    const c = i % 10, rr = Math.floor(i / 10);
    if (i < 96) box(s, gx + c * (d + gp), gy + rr * (d + gp), d, d, { shape: S.ellipse, fill: 'C9D1DE' });
  }
  mark(s, 'four');
  for (let i = 96; i < 100; i++) {
    const c = i % 10, rr = Math.floor(i / 10);
    box(s, gx + c * (d + gp), gy + rr * (d + gp), d, d, { shape: S.ellipse, fill: K.red });
  }
  mark(s, 'q');
  tx(s, '과목이 쉬운 것', ML, 2.05, 6.4, 0.7, { size: 32 });
  tx(s, '≠', ML, 2.75, 6.4, 0.7, { size: 40, color: K.red });
  tx(s, '1등급이 쉬운 것', ML, 3.45, 6.4, 0.7, { size: 32 });
  mark(s, 'ans');
  tx(s, '절대. 네버.', ML, 4.45, 5.6, 1.05, { size: 54, color: K.white, fill: K.red, radius: 0.14, align: 'center', valign: 'middle' });
  mark(s, 'cap');
  tx(s, [r('수능 1등급 = 전국 상위 ', { color: K.text }), r('4%', { color: K.red, size: 40 })], ML, 5.75, 6.6, 0.8, { size: 28, valign: 'middle' });
  tx(s, '100명 중 4명 (내신 1등급은 상위 10%)', gx, 6.55, 4.6, 0.4, { size: 17, color: K.sub, align: 'center' });
  plan(s, { auto: [['q', 'fade', 0], ['grid', 'fade', 300]], clicks: [
    { cue: '절대. 네버.', steps: [['ans', 'zoom', 0, { from: 0.5 }], ['ans', 'pulse', 500, { by: 1.12 }]] },
    { cue: '100명 중 4명', steps: [['four', 'zoom', 0, { from: 0.3 }], ['four', 'pulse', 500, { by: 1.3 }], ['cap', 'fade', 600]] },
  ] });
}

// 컷을 내야 하니까 어렵게 낸다
{
  const s = content(3, '컷을 내야 하니까, 어떻게든 어렵게', '시험은 결국 등급을 나눠야 해. 다 맞히면 1등급을 못 가르잖아.\n그래서 과목이 쉬우면 문제를 어떻게든 어렵게 만들어. 선지에서 말장난을 하거나, 지문을 극단적으로 길게 쓰거나, 자료를 읽고 해석하는 독해형으로 내거나.\n실제로 평가원이 낸 2028 수능 예시문항을 내가 하나하나 분석해 봤는데, 25문항 중에 지도·그래프·표 같은 자료가 들어간 문제가 12문항쯤이야. 사상가 문제도 6문항이나 되고.\n이걸 혼자서 감당할 수 있을까? 솔직히 어려워.');
  const ways = [
    { t: '말장난 선지', ic: 'zoom-question', d: '한 단어만 바꿔 놓은\n선지로 헷갈리게' },
    { t: '극단적으로 긴 지문', ic: 'file-text', d: '읽다가 시간이\n부족해지게' },
    { t: '독해형 자료', ic: 'chart-histogram', d: '지도 · 그래프 · 표를\n직접 해석하게' },
  ];
  ways.forEach((w, i) => {
    const x = ML + i * 4.05, cw = 3.8;
    mark(s, `w${i}`);
    box(s, x, 2.05, cw, 2.75, { fill: K.white, line: K.red, lw: 3, radius: 0.18 });
    icon(s, w.ic, 'red', x + cw / 2 - 0.5, 2.25, 1.0);
    tx(s, w.t, x + 0.2, 3.35, cw - 0.4, 0.6, { size: 26, align: 'center' });
    tx(s, w.d, x + 0.2, 3.95, cw - 0.4, 0.8, { size: 19, color: K.sub, align: 'center', lsm: 1.1 });
  });
  mark(s, 'fact');
  box(s, ML, 5.1, CW, 1.05, { fill: K.navy, radius: 0.14 });
  tx(s, [r('2028 수능 예시문항 분석: 25문항 중 '), r('자료 문제 약 12문항', { color: K.yellow }), r(' · '), r('사상가 6문항', { color: K.yellow })], ML + 0.3, 5.1, CW - 0.6, 1.05, { size: 25, color: K.white, valign: 'middle' });
  mark(s, 'q');
  tx(s, '이걸 혼자 감당…?', ML, 6.3, CW, 0.62, { size: 30, color: K.red, align: 'right' });
  SRC(s, '2028학년도 수능 예시문항(통합사회, 한국교육과정평가원) — 승민T 직접 분석');
  plan(s, { auto: seqs(range('w', 3), 'float', 0, 280), clicks: [{ cue: '예시문항 분석 숫자', steps: [['fact', 'wipe', 0, { dir: 'l' }], ['q', 'fade', 700], ['q', 'pulse', 1200, { by: 1.1 }]] }] });
}

// 모두가 보는 과목 → 등급 사이가 촘촘 (실제 학평 등급컷)
{
  const s = content(3, '모두가 보는 과목 → 등급 사이가 촘촘', CUTS.notesA);
  mark(s, 'lead');
  hl(s, ML, 1.95, est(CUTS.lead, 24) + 0.35, 0.58);
  tx(s, CUTS.lead, ML + 0.15, 1.95, CW, 0.58, { size: 24, valign: 'middle' });
  const x0 = ML + 2.55, x1 = W - ML - 0.35, lo = 25, hi = 50, X = (v) => x0 + ((v - lo) / (hi - lo)) * (x1 - x0);
  [['통합사회', CUTS.sa, K.blue, 'blue'], ['통합과학', CUTS.gw, K.green, 'green']].forEach(([name, cuts, c], k) => {
    const y = 3.35 + k * 1.45;
    mark(s, `ln${k}`);
    tx(s, name, ML, y - 0.33, 2.2, 0.66, { size: 24, color: K.white, fill: c, radius: 0.12, align: 'center', valign: 'middle' });
    box(s, x0, y - 0.05, x1 - x0, 0.1, { fill: K.line });
    tx(s, `${lo}점`, x0 - 0.1, y + 0.12, 0.8, 0.35, { size: 14, color: K.dim, bold: false });
    tx(s, `${hi}점`, x1 - 0.6, y + 0.12, 0.8, 0.35, { size: 14, color: K.dim, bold: false, align: 'right' });
    box(s, X(cuts[3]), y - 0.14, X(cuts[0]) - X(cuts[3]), 0.28, { fill: c, ft: 70, radius: 0.14 });
    tx(s, `1~4등급이 ${cuts[0] - cuts[3]}점 안에`, X(cuts[3]), y + 0.3, X(cuts[0]) - X(cuts[3]), 0.4, { size: 17, color: c, align: 'center' });
    cuts.forEach((v, g) => {
      mark(s, `m${k}${g}`);
      tx(s, `${g + 1}`, X(v) - 0.27, y - 0.27, 0.54, 0.54, { size: 20, color: K.white, fill: c, radius: 0.27, align: 'center', valign: 'middle' });
      tx(s, `${v}`, X(v) - 0.45, y - 0.72, 0.9, 0.4, { size: 18, align: 'center' });
    });
  });
  mark(s, 'call');
  tx(s, [r('1등급 47점 · 2등급 45점 → '), r('단 2점, 한 문제 차이', { color: K.yellow })], ML, 5.72, CW, 0.72, { size: 27, color: K.white, fill: K.red, radius: 0.12, align: 'center', valign: 'middle' });
  mark(s, 'more');
  tx(s, CUTS.more, ML, 6.5, CW, 0.42, { size: 16, color: K.sub, align: 'center' });
  SRC(s, CUTS.src);
  plan(s, { auto: [['lead', 'wipe', 0, { dir: 'l' }], ['ln0', 'fade', 300], ...seqs(['m03', 'm02', 'm01', 'm00'], 'zoom', 500, 160, { from: 0.4 }), ['ln1', 'fade', 1200], ...seqs(['m13', 'm12', 'm11', 'm10'], 'zoom', 1400, 160, { from: 0.4 })],
    clicks: [{ cue: '2점, 한 문제 차이', steps: [['call', 'zoom', 0, { from: 0.85 }], ['more', 'fade', 500]] }] });
}

// 혼자 하다가는… → 잡아 줄 사람
{
  const s = content(3, '혼자 하다가는…', CUTS.notesB);
  mark(s, 'lad');
  tx(s, '수능 등급 (누적 비율)', ML, 1.98, 4.6, 0.45, { size: 20, color: K.sub });
  const steps = [['1등급', '상위 4%', K.red], ['2등급', '상위 11%', K.orange], ['3등급', '상위 23%', K.blue], ['4등급', '상위 40%', K.dim]];
  steps.forEach(([g, p, c], i) => {
    const y = 2.5 + i * 0.72;
    tx(s, g, ML, y, 1.45, 0.6, { size: 24, color: K.white, fill: c, radius: 0.1, align: 'center', valign: 'middle' });
    tx(s, p, ML + 1.6, y, 2.4, 0.6, { size: 26, valign: 'middle' });
  });
  const bx = 5.6, bw = W - ML - bx;
  [['"이 정도면 괜찮겠지…?"', 'message-question'], ['"킬러는 나중에 하지 뭐…"', 'hourglass-high']].forEach(([t, ic], i) => {
    mark(s, `th${i}`);
    tx(s, '', bx + i * 0.5, 2.0 + i * 0.95, bw - 0.5, 0.78, { fill: K.white, line: K.purple, lw: 2.5, radius: 0.39 });
    icon(s, ic, 'purple', bx + i * 0.5 + 0.3, 2.09 + i * 0.95, 0.6);
    tx(s, t, bx + i * 0.5 + 1.05, 2.0 + i * 0.95, bw - 1.7, 0.78, { size: 25, color: K.purple, valign: 'middle' });
  });
  mark(s, 'down');
  box(s, bx + bw / 2 - 0.35, 3.85, 0.7, 0.58, { shape: S.downArrow, fill: K.red });
  tx(s, [r('자칫하면 '), r('4등급 아래로', { color: K.yellow })], bx, 4.5, bw, 0.9, { size: 32, color: K.white, fill: K.red, radius: 0.14, align: 'center', valign: 'middle' });
  mark(s, 'end');
  hl(s, ML, 5.95, 8.4, 0.85);
  tx(s, '그래서 잡아 줄 사람이 꼭 필요하다', ML + 0.15, 5.95, 8.3, 0.85, { size: 36, valign: 'middle' });
  plan(s, { auto: [['lad', 'fade', 0]], clicks: [
    { cue: '혼자 하다가 하는 생각', steps: [['th0', 'float', 0], ['th1', 'float', 500], ['down', 'zoom', 1100, { from: 0.7 }], ['down', 'pulse', 1600, { by: 1.08 }]] },
    { cue: '잡아 줄 사람', steps: [['end', 'wipe', 0, { dir: 'l', dur: 700 }]] },
  ] });
}

// ── PART 4. 겨울 수능 특강 ──
section('PART 4 겨울 수능 특강');
divider(4, '겨울 수능 특강\n안내', '1월 3일부터, 매주 일요일 오후 4시', 'calendar-event', '그래서 이번 겨울에 같이 할 수능 특강 안내할게.');

// 특강 한눈에 + 달력
{
  const s = content(4, '특강 한눈에', '특강은 1월 3일 일요일부터 2월 28일 일요일까지, 매주 일요일 오후 4시부터 7시까지 세 시간이야.\n기본은 8주야. 통합사회1 4주, 통합사회2 4주.\n2월 7일 일요일이 설날이거든. 설 연휴에 수업을 하는지는 학원 일정에 따라 달라져. 수업을 하게 되면 9주가 되고, 그러면 마지막 주는 실전 모의고사 보는 날이야. 정해지면 바로 공지할게.');
  const info = [['calendar', '기간', '2027. 1. 3 (일) ~ 2. 28 (일)'], ['clock', '시간', '매주 일요일 오후 4시 ~ 7시 (3시간)'], ['books', '구성', '8주 기본 · 통합사회1 4주 + 통합사회2 4주']];
  info.forEach(([ic, k, v], i) => {
    const y = 1.98 + i * 0.82;
    mark(s, `i${i}`);
    icon(s, ic, 'orange', ML, y + 0.02, 0.62);
    tx(s, k, ML + 0.8, y, 1.2, 0.66, { size: 22, color: K.orange, valign: 'middle' });
    tx(s, v, ML + 2.0, y, CW - 2.0, 0.66, { size: 27, valign: 'middle' });
  });
  // 달력 띠: 일요일 9번
  const days = [['1/3', 1], ['1/10', 1], ['1/17', 1], ['1/24', 1], ['1/31', 2], ['2/7', 0], ['2/14', 2], ['2/21', 2], ['2/28', 3]];
  const bw = (CW - 8 * 0.14) / 9, y = 4.6;
  days.forEach(([d, t], i) => {
    const x = ML + i * (bw + 0.14);
    mark(s, `d${i}`);
    const c = t === 1 ? K.blue : t === 2 ? K.purple : t === 3 ? K.orange : K.white;
    tx(s, d, x, y, bw, 0.6, { size: 22, color: t ? K.white : K.red, fill: c, line: t ? undefined : K.red, lw: 3, radius: 0.1, align: 'center', valign: 'middle' });
    tx(s, t === 0 ? '설날' : t === 3 ? '수업 / 모의고사' : '일', x, y + 0.66, bw, 0.4, { size: t === 3 ? 13 : 16, color: t === 0 ? K.red : K.sub, align: 'center' });
  });
  mark(s, 'note');
  box(s, ML, 5.85, CW, 1.0, { fill: 'FFF4D6', line: K.orange, lw: 2, radius: 0.12 });
  tx(s, [r('설 연휴(2/7)', { color: K.red }), r(' 수업 여부는 학원 일정에 따라 → '), r('수업하면 9주', { color: K.orange }), r(', 마지막 주(2/28)는 '), r('실전 모의고사', { color: K.orange })], ML + 0.3, 5.85, CW - 0.6, 1.0, { size: 22, valign: 'middle' });
  plan(s, { auto: [...seqs(range('i', 3), 'float', 0, 200), ...seqs(range('d', 9), 'fade', 700, 90)], clicks: [{ cue: '설 연휴 안내', steps: [['d5', 'pulse', 0, { by: 1.2 }], ['note', 'fade', 300]] }] });
}

// 8주 로드맵
{
  const s = content(4, '8주 로드맵', '앞 4주는 통합사회1, 뒤 4주는 통합사회2야.\n1주 차에는 통합적 관점이랑 행복을 같이 하고, 그다음 자연환경, 문화, 생활공간 순서로 가.\n통합사회2는 인권과 헌법, 정의와 불평등, 시장경제, 그리고 마지막 주에 세계화와 평화, 미래와 지속가능한 삶을 묶어서 해.\n내신 때 배운 개념을 다시 처음부터 하는 게 아니라, 수능에서 어떻게 나오는지 중심으로 다시 보는 거야.\n설 연휴에도 수업하게 되면 9주 차에 실전 모의고사를 봐.');
  const wk = [
    ['1', 'Ⅰ 통합적 관점 + Ⅱ 인간, 사회, 환경과 행복'], ['2', 'Ⅲ 자연환경과 인간'], ['3', 'Ⅳ 문화와 다양성'], ['4', 'Ⅴ 생활공간과 사회'],
    ['5', 'Ⅰ 인권 보장과 헌법'], ['6', 'Ⅱ 사회 정의와 불평등'], ['7', 'Ⅲ 시장경제와 지속가능발전'], ['8', 'Ⅳ 세계화와 평화 + Ⅴ 미래와 지속가능한 삶'],
  ];
  [[0, '통합사회1', K.blue], [1, '통합사회2', K.purple]].forEach(([b, name, c]) => {
    const x = ML + b * 6.05, w = 5.85;
    mark(s, `b${b}`);
    tx(s, name, x, 1.95, w, 0.62, { size: 26, color: K.white, fill: c, radius: 0.12, align: 'center', valign: 'middle' });
    wk.slice(b * 4, b * 4 + 4).forEach(([n, t], i) => {
      const y = 2.72 + i * 0.86;
      tx(s, `${n}주`, x, y, 1.0, 0.72, { size: 24, color: c, fill: K.white, line: c, lw: 3, radius: 0.12, align: 'center', valign: 'middle' });
      tx(s, t, x + 1.15, y, w - 1.15, 0.72, { size: t.length > 18 ? 18 : 21, valign: 'middle', lsm: 1.0 });
    });
  });
  mark(s, 'w9');
  tx(s, [r('+ 9주 '), r('실전 모의고사', { color: K.orange }), r('  (설 연휴에도 수업하게 되면)', { size: 19, color: K.sub, bold: false })], ML, 6.25, CW, 0.66, { size: 24, line: K.orange, lw: 2.5, radius: 0.12, align: 'center', valign: 'middle' });
  plan(s, { auto: [['b0', 'float', 0], ['b1', 'float', 500], ['w9', 'fade', 1100]] });
}

// 교재
{
  const s = content(4, '교재: MINIMAP 통합사회1·2 + 주간지 MINT', 'MINIMAP 통합사회1·2와 주간지 MINT 쓸 거야.\nMINIMAP은 내가 2028 수능 예시문항이랑 고1·고2 학력평가를 분석해서 만든 개념서야. 개념마다 얼마나 자주 나오는지 표시해 뒀고, 실제 시험 선지를 O/X로 바꾼 \'이렇게 나온다\', 사상가 카드, 실제 지도랑 통계, 중단원 끝 한 장 정리랑 수능형 문제까지 들어 있어.\nMINT는 매주 받는 주간지야. 하루 30분씩 매일 풀어. 빈칸 채우기로 개념 확인하고, O/X 변형, 사료 분석, 그다음 실전문제 순서야.');
  const ch = 3.3, cw = (ch * 1590) / 2246;
  const items = [['cover-mmap1.jpg', 'MINIMAP 통합사회1'], ['cover-mmap2.jpg', 'MINIMAP 통합사회2'], ['mint-card.jpg', '주간지 MINT']];
  items.forEach(([f, t], i) => {
    const x = ML + i * (cw + 0.3);
    mark(s, `cv${i}`);
    img(s, join(ART, f), x, 1.98, cw, ch);
    tx(s, t, x - 0.1, 1.98 + ch + 0.1, cw + 0.2, 0.45, { size: 17, align: 'center' });
  });
  const fx = ML + 3 * (cw + 0.3) + 0.15, fw = W - ML - fx;
  mark(s, 'f0');
  tx(s, 'MINIMAP · 개념서', fx, 1.98, fw, 0.55, { size: 22, color: K.white, fill: K.blue, radius: 0.1, align: 'center', valign: 'middle' });
  tx(s, '· 개념마다 출제 빈도 표시\n· 기출 선지 O/X \'이렇게 나온다\'\n· 사상가 카드, 실제 지도·통계\n· 한 장 정리 + 수능형 문제', fx + 0.1, 2.62, fw - 0.1, 1.75, { size: 19, lsm: 1.25 });
  mark(s, 'f1');
  tx(s, 'MINT · 주간지', fx, 4.45, fw, 0.55, { size: 22, color: K.navy, fill: '7CFFB2', radius: 0.1, align: 'center', valign: 'middle' });
  tx(s, '· 매주 1권, 하루 30분 매일\n· 빈칸 → O/X 변형\n  → 사료 분석 → 실전문제', fx + 0.1, 5.09, fw - 0.1, 1.3, { size: 19, lsm: 1.25 });
  plan(s, { auto: [...seqs(range('cv', 3), 'float', 0, 250), ['f0', 'fade', 800], ['f1', 'fade', 1100]] });
}

// 수업은 이렇게 (3시간)
{
  const s = content(4, '3시간 수업은 이렇게', '수업은 세 시간이야.\n시작하면 지난주 개념 쪽지 시험으로 확인하고, 수능 개념 강의, 그다음 수능형 문제를 풀고 해설해. 마지막에 정리하고 숙제 안내.\n숙제는 MINT 매일 30분. 그리고 틀린 문제는 내가 1:1로 왜 틀렸는지 봐 줄 거야. 개념을 몰라서인지, 자료를 잘못 읽어서인지, 실수인지.\n혼자 하면 \'이 정도면 됐겠지\' 하고 넘어가는 그 부분을 내가 잡아 주는 거야.');
  const flow = [['쪽지 시험', '20분', '지난주 개념 확인', 'checklist'], ['수능 개념 강의', '110분', '수능에서 묻는 방식으로', 'bulb'], ['수능형 문제', '40분', '풀이와 해설', 'pencil'], ['정리', '10분', '숙제 안내', 'flag']];
  const bw = (CW - 3 * 0.35) / 4;
  flow.forEach(([t, m, d, ic], i) => {
    const x = ML + i * (bw + 0.35);
    mark(s, `f${i}`);
    box(s, x, 1.98, bw, 2.55, { fill: K.white, line: K.orange, lw: 3, radius: 0.16 });
    icon(s, ic, 'orange', x + 0.25, 2.15, 0.7);
    tx(s, m, x + 1.0, 2.15, bw - 1.2, 0.7, { size: 30, color: K.orange, align: 'right', valign: 'middle' });
    tx(s, t, x + 0.25, 3.0, bw - 0.5, 0.6, { size: 25 });
    tx(s, d, x + 0.25, 3.62, bw - 0.5, 0.75, { size: 18, color: K.sub, lsm: 1.1 });
    if (i < 3) tx(s, '›', x + bw, 2.85, 0.35, 0.7, { size: 40, color: K.orange, align: 'center', valign: 'middle' });
  });
  const care = [['notebook', '숙제', 'MINT 하루 30분, 매일'], ['user-check', '1:1 오답 관리', '왜 틀렸는지 진단 → 교정'], ['target', '킬러 대비', '1등급을 가르는 자료 · 사상가 문제']];
  care.forEach(([ic, t, d], i) => {
    const x = ML + i * 4.05;
    mark(s, `c${i}`);
    box(s, x, 4.85, 3.85, 1.9, { fill: K.orange, radius: 0.16 });
    icon(s, ic, 'white', x + 0.25, 5.05, 0.7);
    tx(s, t, x + 1.1, 5.05, 2.6, 0.7, { size: 25, color: K.white, valign: 'middle' });
    tx(s, d, x + 0.25, 5.85, 3.4, 0.75, { size: 19, color: K.white, lsm: 1.1 });
  });
  plan(s, { auto: seqs(range('f', 4), 'float', 0, 220), clicks: [{ cue: '숙제·오답 관리·킬러 대비', steps: seqs(range('c', 3), 'zoom', 0, 250, { from: 0.85 }) }] });
}

// ── 마무리 ──
section('마무리');
{
  const s = content(0, '요즘 이런 생각, 하지?', '요즘 이런 말 많이 하지? AI가 다 하는데 공부가 무슨 소용이냐, 나중에 나 뭐 먹고 사냐.\n근데 얘들아, 너희 아직 대학도 안 간 미성년자야. 왜 벌써 그런 걱정을 해?\n현실을 살자. 지금 너희 앞에 있는 현실은 대학 입시야.\n일단 대학을 가자. 그 고민은 대학 가고 나서 해도 늦지 않아.');
  mark(s, 'q1');
  tx(s, '“AI 시대에 공부가 무슨 소용?”', ML, 1.98, 6.6, 0.78, { size: 26, color: K.sub, fill: K.white, line: K.line, lw: 2, radius: 0.39, align: 'center', valign: 'middle' });
  mark(s, 'q2');
  tx(s, '“나 뭐 먹고 살지…?”', ML + 1.2, 2.92, 5.0, 0.78, { size: 26, color: K.sub, fill: K.white, line: K.line, lw: 2, radius: 0.39, align: 'center', valign: 'middle' });
  mark(s, 'a');
  tx(s, [r('너희 아직 '), r('대학도 안 간 미성년자', { color: K.red }), r('.', { breakLine: true }), r('왜 벌써 그런 생각을?')], 7.75, 2.0, W - ML - 7.75, 1.7, { size: 26, lsm: 1.25, valign: 'middle' });
  const big = [['현실을 살자.', K.text], ['일단 대학을 가자.', K.blue], ['고민은 가고 나서.', K.red]];
  big.forEach(([t, c], i) => {
    mark(s, `b${i}`);
    if (i === 1) hl(s, ML, 4.95, est(t, 50) + 0.4, 0.95);
    tx(s, t, ML + 0.15, 4.0 + i * 0.95, CW, 0.95, { size: 50, color: c, valign: 'middle' });
  });
  plan(s, { auto: [['q1', 'float', 0], ['q2', 'float', 400]], clicks: [
    { cue: '대학도 안 간 미성년자', steps: [['a', 'fade', 0]] },
    { cue: '현실을 살자 · 일단 대학을 가자', steps: seqs(range('b', 3), 'float', 0, 650) },
  ] });
}
{
  const s = newSlide('BLANK');
  mark(s, 'a');
  tx(s, '1월 3일 일요일 오후 4시', ML, 1.55, CW, 0.8, { size: 36, color: K.orange, align: 'center' });
  mark(s, 'b');
  tx(s, '수능 통합사회, 같이 시작하자', ML, 2.4, CW, 1.1, { size: 52, align: 'center' });
  mark(s, 'name');
  hl(s, W / 2 - 3.0, 4.15, 6.0, 1.15);
  tx(s, '통합사회 이승민', ML, 4.05, CW, 1.3, { size: 60, align: 'center', valign: 'middle' });
  mark(s, 'qa');
  pill(s, '궁금한 거 있으면 지금 질문!', W / 2 - 2.6, 5.85, { color: K.blue, size: 24, w: 5.2 });
  plan(s, { auto: [['a', 'fade', 0], ['b', 'float', 300], ['name', 'zoom', 800, { from: 0.85 }], ['qa', 'fade', 1400]] });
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
