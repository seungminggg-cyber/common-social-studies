// 수업 PPT 공통 도구 — 슬라이드 틀, 글자·도형·그림 그리기, 애니메이션 표시
// 겨울특강 OT(브랜치 claude/youthful-dijkstra-0vvonr의 겨울특강OT/)에서 가져와 수업용으로 고쳤다.
//   - 화면: 16:10(학원 빔), 바탕 검정(칠판 색 그대로), 밝은 색 글자·선.
//   - 글·그림은 화면 왼쪽(약 63%)에 두고 오른쪽은 강사가 서서 설명하는 자리로 비운다(강사 답 2026-12-18).
//     큰 지도·표·흐름도는 화면 전체를 쓴다(full).
//   - 네온 빛 번짐 없음, 알약 모양 이름표·이모지·별·스티커 없음(강사 취향).
//   - 화면 말투: '~함 / ~임', 강사가 학생에게 하는 말은 '~하자! / ~자!'. 말할 내용은 슬라이드 노트에.
import { createRequire } from 'node:module';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { COLORS as K } from './palette.mjs';

const require = createRequire(import.meta.url);
const pptxgen = require('pptxgenjs');
export const ROOT = dirname(fileURLToPath(import.meta.url));
export const ART = join(ROOT, 'out/art');
export { K };

export const F = { head: 'Pretendard ExtraBold', body: 'Pretendard', semi: 'Pretendard SemiBold', med: 'Pretendard Medium' };
export const W = 13.333, H = 8.333, ML = 0.7, LW = 7.75; // LW: 왼쪽 글 칸 너비(오른쪽은 강사 자리)
export const FW = W - 2 * ML; // 화면 전체를 쓸 때 너비

export function makeDeck({ title }) {
  const pres = new pptxgen();
  pres.defineLayout({ name: 'W1610', width: W, height: H });
  pres.layout = 'W1610';
  pres.author = '이승민';
  pres.title = title;
  pres.theme = { headFontFace: 'Pretendard', bodyFontFace: 'Pretendard' };
  pres.defineSlideMaster({ title: 'BLANK_DARK', background: { color: K.bg } });
  return pres;
}

// ── 그리기 도구 ── (C = 색 이름 → hex)
export const C = { white: K.text, sub: K.sub, dim: K.dim, line: K.line, neon: K.neon, mint: K.mint, yellow: K.yellow, pink: K.pink, orange: K.orange, black: K.bg, panel: K.panel };
const HEAVY = new Set([F.head]);
const face = (font) => (HEAVY.has(font) ? { fontFace: F.body, bold: true } : { fontFace: font || F.body });
// 글자 조각(색·굵기 바꾸기)
export const r = (text, o = {}) => { const { font, ...rest } = o; return { text, options: font ? { ...face(font), ...rest } : rest }; };
// '**낱말**' → 노란 굵은 글자, '__낱말__' → 민트 굵은 글자. 줄바꿈은 \n
export function rich(str, o = {}) {
  const out = [];
  const lines = String(str).split('\n');
  lines.forEach((ln, li) => {
    const parts = ln.split(/(\*\*[^*]+\*\*|__[^_]+__)/).filter((p) => p !== '');
    if (!parts.length) parts.push(' ');
    parts.forEach((p, pi) => {
      const last = pi === parts.length - 1 && li < lines.length - 1;
      let run;
      if (p.startsWith('**')) run = r(p.slice(2, -2), { font: F.head, color: o.hl || C.yellow });
      else if (p.startsWith('__')) run = r(p.slice(2, -2), { font: F.head, color: o.hl2 || C.mint });
      else run = r(p, {});
      if (last) run.options.breakLine = true;
      out.push(run);
    });
  });
  return out;
}
export function tx(s, text, x, y, w, h, o = {}) {
  const t = typeof text === 'string' && /\*\*|__/.test(text) ? rich(text, o) : text;
  s.addText(t, {
    x, y, w, h, isTextBox: true, margin: o.margin ?? 0,
    ...face(o.font), fontSize: o.size || 22, color: o.color || C.white, ...(o.bold ? { bold: true } : {}),
    align: o.align || 'left', valign: o.valign || 'top', lineSpacingMultiple: o.lsm || 1.15,
    charSpacing: o.cs, paraSpaceAfter: o.psa, objectName: o.name, fit: 'none',
    fill: o.fill ? { color: o.fill } : undefined, bullet: o.bullet,
  });
}
export function box(s, x, y, w, h, o = {}) {
  s.addShape(o.shape || (o.round ? 'roundRect' : 'rect'), {
    x, y, w, h,
    fill: o.fill ? { color: o.fill, transparency: o.ft || 0 } : { type: 'none' },
    line: o.line === false ? { type: 'none' } : { color: o.line || C.line, width: o.lw ?? 1.5, transparency: o.lt || 0, dashType: o.dash },
    rectRadius: o.radius ?? (o.round ? 0.12 : undefined), rotate: o.rotate, flipH: o.flipH, flipV: o.flipV,
  });
}
export const line = (s, x1, y1, x2, y2, o = {}) => s.addShape('line', {
  x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1) || 0.0001, h: Math.abs(y2 - y1) || 0.0001, flipH: x2 < x1, flipV: y2 < y1,
  line: { color: o.color || C.neon, width: o.w ?? 2.5, dashType: o.dash, endArrowType: o.arrow ? 'triangle' : undefined, beginArrowType: o.arrow2 ? 'triangle' : undefined, transparency: o.t || 0 },
});
export const icon = (s, name, color, x, y, size) => {
  const p = join(ART, `ic-${name}-${color}.png`);
  if (!existsSync(p)) throw new Error('아이콘 없음: ' + name + ' ' + color);
  s.addImage({ path: p, x, y, w: size, h: size });
};
export const dot = (s, color, cx, cy, size = 0.32) => s.addImage({ path: join(ART, `dot-${color}.png`), x: cx - size / 2, y: cy - size / 2, w: size, h: size });
export const face_ = (s, id, x, y, size) => s.addImage({ path: join(ART, `face-${id}.png`), x, y, w: size, h: size });
export function img(s, path, x, y, w, h, o = {}) { s.addImage({ path, x, y, w, h, rotate: o.rotate, transparency: o.transparency }); }
export const sizeOf = (p) => { const b = readFileSync(p); return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) }; }; // PNG 크기
export const mapInfo = (name) => JSON.parse(readFileSync(join(ART, `map-${name}.json`), 'utf8'));

// 말풍선: 둥근 네모 + 꼬리(작은 삼각형). tail = 'l'(왼쪽 가운데) | 'b'(아래 왼쪽) | 't'(위 왼쪽) | 'r'
export function bubble(s, text, x, y, w, h, o = {}) {
  const col = o.color || C.neon;
  box(s, x, y, w, h, { round: true, radius: 0.14, line: col, lw: 2, fill: o.fill || C.black });
  const t = o.tail || 'l', k = 0.22;
  if (t === 'l') s.addShape('triangle', { x: x - k + 0.02, y: y + h / 2 - k / 2, w: k, h: k, rotate: 270, fill: { color: col }, line: { type: 'none' } });
  if (t === 'r') s.addShape('triangle', { x: x + w - 0.02, y: y + h / 2 - k / 2, w: k, h: k, rotate: 90, fill: { color: col }, line: { type: 'none' } });
  if (t === 'b') s.addShape('triangle', { x: x + (o.tx ?? 0.5), y: y + h - 0.02, w: k, h: k, rotate: 180, fill: { color: col }, line: { type: 'none' } });
  if (t === 't') s.addShape('triangle', { x: x + (o.tx ?? 0.5), y: y - k + 0.02, w: k, h: k, fill: { color: col }, line: { type: 'none' } });
  tx(s, text, x + 0.22, y + 0.1, w - 0.44, h - 0.2, { size: o.size || 20, font: o.font || F.med, valign: 'middle', lsm: o.lsm || 1.2, align: o.align });
}
// O/X 표시: 동그라미 또는 가위표를 크게(도형으로)
export function oxMark(s, v, cx, cy, d = 0.62) {
  if (v === 'O') s.addShape('ellipse', { x: cx - d / 2, y: cy - d / 2, w: d, h: d, fill: { type: 'none' }, line: { color: C.mint, width: 4.5 } });
  else {
    const k = d * 0.42;
    line(s, cx - k, cy - k, cx + k, cy + k, { color: C.pink, w: 5 });
    line(s, cx - k, cy + k, cx + k, cy - k, { color: C.pink, w: 5 });
  }
}
// 동그라미 치기(정답·단서 표시용, 'wheel' 효과와 함께)
export const ring = (s, x, y, w, h, color = C.yellow, lw = 3.5) => s.addShape('ellipse', { x, y, w, h, fill: { type: 'none' }, line: { color, width: lw } });
// 밑줄 긋기('wipe' 효과와 함께)
export const under = (s, x, y, w, color = C.yellow, lw = 3.5) => line(s, x, y, x + w, y, { color, w: lw });

// ── 애니메이션 표시(실제 효과는 anim.mjs가 파일에 써 넣음) ──
// mark(s, '이름') 다음에 만든 도형은 그 이름의 묶음(mark(s, null)로 끝).
// plan(s, { auto, clicks })로 묶음마다 [이름, 효과, 시작 ms, 설정]을 정한다.
//   auto = 슬라이드가 열리면 저절로, clicks = 클릭 한 번마다(그 안에서는 차례로 저절로).
let NAMEK = 0;
export function mark(s, label) { s.cur = label; if (label) s.groups[label] ||= []; }
export function plan(s, { auto = [], clicks = [] }) {
  mark(s, null);
  const conv = (steps) => steps.map(([g, fx, at, o = {}]) => {
    if (!s.groups[g]?.length) throw new Error(`묶음 없음: ${g}`);
    return { names: s.groups[g], fx, at, ...o };
  });
  s.spec = { auto: conv(auto), clicks: clicks.map((c) => conv(c.steps)) };
  s.cues = clicks.map((c) => c.cue);
}
export const seqs = (names, fx, start, gap, o) => names.map((g, i) => [g, fx, start + i * gap, o]); // 차례로
export const range = (p, n) => Array.from({ length: n }, (_, i) => `${p}${i}`);

// ── 진행 표시: 화면 맨 아래 가는 선(오늘 수업 다섯 부분, 지금 부분만 노랑) ──
export const PARTS = ['시작', 'Ⅰ 통합적 관점', 'Ⅱ-03 행복의 기준과 의미', 'Ⅱ-04 행복한 삶의 조건', '문제 풀이 · 정리'];
function progress(s, part) {
  if (part == null) return;
  const y = H - 0.32, gap = 0.08, n = PARTS.length;
  const segW = (W - 2 * ML - gap * (n - 1)) / n;
  PARTS.forEach((_, i) => {
    s.addShape('line', { x: ML + i * (segW + gap), y, w: segW, h: 0.0001, line: { color: i === part ? C.yellow : C.line, width: i === part ? 3 : 1.5 } });
  });
  tx(s, PARTS[part], ML, y - 0.36, 5, 0.3, { size: 12, color: C.dim, font: F.semi });
}

// ── 슬라이드 만들기 ──
export function deckTools(pres) {
  const ALL = [];
  let SECTION = '';
  const section = (title) => { SECTION = title; pres.addSection({ title }); };
  function newSlide({ part } = {}) {
    const s = pres.addSlide({ masterName: 'BLANK_DARK', sectionTitle: SECTION });
    s.groups = {}; s.cur = null; s.spec = null; s.cues = []; s.notes = '';
    const tag = (o) => {
      if (s.cur && o) { o.objectName = `${s.cur}~${++NAMEK}`; s.groups[s.cur].push(o.objectName); }
      return o;
    };
    const at = s.addText.bind(s), as = s.addShape.bind(s), ai = s.addImage.bind(s);
    s.addText = (t, o = {}) => at(t, tag(o));
    s.addShape = (k, o = {}) => as(k, tag(o));
    s.addImage = (o = {}) => ai(tag(o));
    progress(s, part);
    ALL.push(s);
    return s;
  }
  // 내용 슬라이드: 위 작은 머리말(kicker, 하늘) + 오른쪽 끝 'MINIMAP n쪽' + 큰 제목
  //   full: 제목 줄도 화면 전체 너비
  function content({ part, kicker, page, title, sub, notes, full }) {
    const s = newSlide({ part });
    const tw = full ? FW : LW;
    if (kicker) tx(s, kicker, ML, 0.42, tw - 2.2, 0.36, { size: 16, color: C.neon, font: F.semi, cs: 0.5 });
    if (page) tx(s, page, ML + tw - 2.6, 0.42, 2.6, 0.36, { size: 14, color: C.dim, font: F.semi, align: 'right' });
    if (title) tx(s, title, ML, 0.82, tw, 0.75, { size: 34, font: F.head, valign: 'middle' });
    if (sub) tx(s, sub, ML, 1.55, tw, 0.5, { size: 20, color: C.sub, font: F.med });
    s.notes = notes || '';
    return s;
  }
  return { ALL, section, newSlide, content };
}

// 발표자 노트: 맨 위에 '▶ 클릭 N번 — ①…'를 붙인다
export function finishNotes(ALL) {
  const circ = '①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮';
  let clicks = 0;
  for (const s of ALL) {
    const n = s.cues.length; clicks += n;
    const head = n ? `▶ 클릭 ${n}번 — ${s.cues.map((c, i) => `${circ[i]} ${c}`).join('  ')}\n\n` : '';
    if (head || s.notes) s.addNotes(head + (s.notes || ''));
  }
  return clicks;
}
