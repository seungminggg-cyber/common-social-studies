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

// 글꼴: 모두 'Pretendard' + 굵게(강사 PC에 글꼴이 없어도 맑은 고딕 굵게로 나오게 — 겨울특강 OT에서 정한 방식)
export const F = { head: 'Pretendard', body: 'Pretendard' };
export const W = 13.333, H = 8.333, ML = 0.75, LW = 8.55; // LW: 왼쪽 글 칸 너비(오른쪽은 강사 자리)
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

// ── 그리기 도구 ── 색은 흰색·노랑 두 가지가 중심(강사 2026-12-18). sub·dim은 옅은 흰색.
export const C = { white: K.text, yellow: K.yellow, sub: K.sub, dim: K.dim, line: K.line, card: K.card, card2: K.card2, black: K.bg };
// 글자 조각
export const r = (text, o = {}) => ({ text, options: { bold: o.light ? false : true, ...o, light: undefined } });
// '**낱말**' → 노란 글씨. 줄바꿈은 \n
export function rich(str, o = {}) {
  const out = [];
  const lines = String(str).split('\n');
  lines.forEach((ln, li) => {
    const parts = ln.split(/(\*\*[^*]+\*\*)/).filter((p) => p !== '');
    if (!parts.length) parts.push(' ');
    parts.forEach((p, pi) => {
      const run = p.startsWith('**') ? r(p.slice(2, -2), { color: o.hl || C.yellow }) : r(p, { light: o.light });
      if (pi === parts.length - 1 && li < lines.length - 1) run.options.breakLine = true;
      out.push(run);
    });
  });
  return out;
}
// 줄바꿈은 자동으로 하지 않는다(wrap: false). 강사 PC에 Pretendard가 없으면 폭이 넓은 맑은 고딕으로 바뀌어
//   애매한 곳에서 줄이 넘어갔음(2026-12-18 강사). 줄을 나눌 곳은 글에 '\n'으로 직접 적고,
//   build 뒤 checkLines()가 맑은 고딕 기준으로 넉넉히 재어 칸을 넘는 줄을 알려 준다.
export const TEXTS = [];
const plainOf = (t) => (typeof t === 'string' ? t : t.map((x) => x.text + (x.options?.breakLine ? '\n' : '')).join(''));
export function tx(s, text, x, y, w, h, o = {}) {
  let t = typeof text === 'string' && text.includes('**') ? rich(text, o) : text;
  const before = plainOf(t);
  if (o.nowrap !== true) t = autoWrap(t, w, o.size || 22);
  const plain = plainOf(t).replace(/\*\*/g, '');
  TEXTS.push({ s, text: plain, w, h, size: o.size || 22, lsm: o.lsm || 1.15, auto: before.replace(/\*\*/g, '') !== plain });
  s.addText(t, {
    x, y, w, h, isTextBox: true, margin: o.margin ?? 0, wrap: false,
    fontFace: 'Pretendard', bold: !o.light, fontSize: o.size || 22, color: o.color || C.white,
    align: o.align || 'left', valign: o.valign || 'top', lineSpacingMultiple: o.lsm || 1.15,
    charSpacing: o.cs, paraSpaceAfter: o.psa, fit: 'none', rotate: o.rotate,
  });
}
// 칸보다 긴 줄은 어절(띄어쓰기) 경계에서만 나눈다. 줄 길이가 고르게 되도록 나누고,
//   쉼표·마침표·물음표 뒤에서 나누는 것을 더 좋아한다(낱말 가운데서 끊기지 않게).
function breakLine(line, w, size) {
  if (lineWidth(line, size) <= w) return [line];
  const words = line.split(' ');
  const n = words.length;
  const wid = (i, j) => lineWidth(words.slice(i, j).join(' '), size);
  // best[i] = words[i..]를 나누는 가장 좋은 [비용, 다음 시작]
  const best = Array(n + 1).fill(null); best[n] = [0, n];
  for (let i = n - 1; i >= 0; i--) {
    for (let j = i + 1; j <= n; j++) {
      const lw = wid(i, j);
      if (lw > w && j > i + 1) break;
      const last = j === n;
      const end = words[j - 1].slice(-1);
      let c = (w - lw) ** 2 + 4; // 줄마다 남는 폭의 제곱 → 줄 길이가 고르게, 줄 하나마다 비용 → 줄 수는 적게
      if (!last && /[,.?!)]/.test(end)) c -= 1.2; // 쉼표·마침표 뒤에서 나누기를 좋아함
      if (last && j - i === 1) c += 3; // 마지막 줄에 어절 하나만 남지 않게
      if (best[j] && (!best[i] || c + best[j][0] < best[i][0])) best[i] = [c + best[j][0], j];
    }
  }
  const out = []; let i = 0;
  while (i < n) { const j = best[i][1]; out.push(words.slice(i, j).join(' ')); i = j; }
  return out;
}
function autoWrap(t, w, size) {
  if (typeof t === 'string') return t.split('\n').map((ln) => breakLine(ln, w, size).join('\n')).join('\n');
  // 글자 조각 배열: 줄 단위로 평문을 만들어 나눈 뒤, 나눈 자리에서 조각을 쪼갠다
  const lines = [[]];
  for (const run of t) { lines.at(-1).push(run); if (run.options?.breakLine) lines.push([]); }
  const out = [];
  for (const L of lines) {
    if (!L.length) continue;
    const plain = L.map((x) => x.text).join('');
    const parts = breakLine(plain, w, size);
    if (parts.length === 1) { out.push(...L); continue; }
    // 나눌 위치(평문 글자 번호) 모으기
    const cuts = []; let pos = 0;
    for (const p of parts.slice(0, -1)) { pos += p.length; cuts.push(pos); pos += 1; } // 뒤 빈칸 하나 건너뜀
    let at = 0;
    L.forEach((run, ri) => {
      const lastRun = ri === L.length - 1;
      let txt = run.text, start = at;
      at += txt.length;
      const local = cuts.filter((c) => c >= start && c < start + txt.length).map((c) => c - start);
      let prev = 0;
      local.forEach((c) => {
        out.push({ text: txt.slice(prev, c), options: { ...run.options, breakLine: true } });
        prev = c + 1; // 빈칸 버림
      });
      const rest = txt.slice(prev);
      const opt = { ...run.options }; if (!lastRun || !run.options?.breakLine) delete opt.breakLine; if (lastRun && run.options?.breakLine) opt.breakLine = true;
      if (rest.length || !local.length) out.push({ text: rest, options: opt });
    });
  }
  return out;
}
// 한 줄의 폭(인치) 어림: 맑은 고딕 굵게를 넉넉히 잡음(한글 1.0, 영문·숫자 0.6, 빈칸 0.35, 문장 부호 0.38 em)
export function lineWidth(str, size) {
  let em = 0;
  for (const ch of str) {
    if (/[\uAC00-\uD7A3\u3130-\u318F\u4E00-\u9FFF\u2460-\u24FF\u3000-\u303F]/.test(ch)) em += 1.0;
    else if (ch === ' ') em += 0.35;
    else if (/[A-Z0-9]/.test(ch)) em += 0.66;
    else if (/[a-z]/.test(ch)) em += 0.56;
    else if (/[·,.:;!?'"()\[\]~\-—/|]/.test(ch)) em += 0.4;
    else em += 0.9; // 화살표·기호
  }
  return (em * size) / 72;
}
export function box(s, x, y, w, h, o = {}) {
  s.addShape(o.shape || (o.round ? 'roundRect' : 'rect'), {
    x, y, w, h,
    fill: o.fill ? { color: o.fill, transparency: o.ft || 0 } : { type: 'none' },
    line: o.line === false ? { type: 'none' } : { color: o.line || C.white, width: o.lw ?? 1.5, transparency: o.lt || 0, dashType: o.dash },
    rectRadius: o.radius ?? (o.round ? 0.14 : undefined), rotate: o.rotate,
  });
}
// 칸(레퍼런스의 반투명 판처럼: 어두운 바탕 + 옅은 흰 테두리). active = 지금 보는 칸
export const card = (s, x, y, w, h, o = {}) => box(s, x, y, w, h, { round: true, radius: o.radius ?? 0.14, fill: o.active ? C.card2 : C.card, line: o.line || C.white, lt: o.active ? 15 : 62, lw: o.lw ?? (o.active ? 2 : 1.5) });
export const line = (s, x1, y1, x2, y2, o = {}) => s.addShape('line', {
  x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1) || 0.0001, h: Math.abs(y2 - y1) || 0.0001, flipH: x2 < x1, flipV: y2 < y1,
  line: { color: o.color || C.white, width: o.w ?? 2.5, dashType: o.dash, endArrowType: o.arrow ? 'triangle' : undefined, transparency: o.t || 0 },
});
export const icon = (s, name, color, x, y, size) => {
  const p = join(ART, `ic-${name}-${color}.png`);
  if (!existsSync(p)) throw new Error('아이콘 없음: ' + name + ' ' + color);
  s.addImage({ path: p, x, y, w: size, h: size });
};
export const dot = (s, color, cx, cy, size = 0.32) => s.addImage({ path: join(ART, `dot-${color}.png`), x: cx - size / 2, y: cy - size / 2, w: size, h: size });
export const face_ = (s, id, x, y, size) => s.addImage({ path: join(ART, `face-${id}.png`), x, y, w: size, h: size });
export function img(s, path, x, y, w, h) { s.addImage({ path, x, y, w, h }); }
export const sizeOf = (p) => { const b = readFileSync(p); return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) }; }; // PNG 크기
export const mapInfo = (name) => JSON.parse(readFileSync(join(ART, `map-${name}.json`), 'utf8'));
export const disc = (s, cx, cy, d, color = C.yellow) => s.addShape('ellipse', { x: cx - d / 2, y: cy - d / 2, w: d, h: d, fill: { color }, line: { type: 'none' } });

// 말풍선: 둥근 네모 + 꼬리. tail = 'l' | 'r' | 'b' | 't'
export function bubble(s, text, x, y, w, h, o = {}) {
  const col = o.color || C.white;
  box(s, x, y, w, h, { round: true, radius: 0.16, line: col, lw: 2, lt: o.lt ?? 0, fill: C.card });
  const t = o.tail || 'l', k = 0.24;
  const tri = (xx, yy, rot) => s.addShape('triangle', { x: xx, y: yy, w: k, h: k * 0.8, rotate: rot, fill: { color: col, transparency: o.lt ?? 0 }, line: { type: 'none' } });
  if (t === 'l') tri(x - k + 0.04, y + h / 2 - k * 0.4, 270);
  if (t === 'r') tri(x + w - 0.04, y + h / 2 - k * 0.4, 90);
  if (t === 'b') tri(x + (o.tx ?? 0.5), y + h - 0.02, 180);
  if (t === 't') tri(x + (o.tx ?? 0.5), y - k * 0.8 + 0.02, 0);
  tx(s, text, x + 0.25, y + 0.08, w - 0.5, h - 0.16, { size: o.size || 20, valign: 'middle', lsm: o.lsm || 1.2, align: o.align, color: o.tc });
}
// O/X: O는 노란 동그라미, X는 흰 가위표
export function oxMark(s, v, cx, cy, d = 0.62) {
  if (v === 'O') s.addShape('ellipse', { x: cx - d / 2, y: cy - d / 2, w: d, h: d, fill: { type: 'none' }, line: { color: C.yellow, width: 5 } });
  else {
    const k = d * 0.4;
    line(s, cx - k, cy - k, cx + k, cy + k, { color: C.white, w: 5.5 });
    line(s, cx - k, cy + k, cx + k, cy - k, { color: C.white, w: 5.5 });
  }
}
export const ring = (s, x, y, w, h, color = C.yellow, lw = 4) => s.addShape('ellipse', { x, y, w, h, fill: { type: 'none' }, line: { color, width: lw } });
export const under = (s, x, y, w, color = C.yellow, lw = 4) => line(s, x, y, x + w, y, { color, w: lw });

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
  s.spec = { auto: conv([...(s.head || []).filter(([g]) => s.groups[g]?.length), ...auto]), clicks: clicks.map((c) => conv(c.steps)) };
  s.cues = clicks.map((c) => c.cue);
}
export const seqs = (names, fx, start, gap, o) => names.map((g, i) => [g, fx, start + i * gap, o]); // 차례로
export const range = (p, n) => Array.from({ length: n }, (_, i) => `${p}${i}`);

// ── 슬라이드 만들기 ──
export function deckTools(pres) {
  // 슬라이드에 plan이 없으면 머리만 자동으로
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
    ALL.push(s);
    return s;
  }
  // 내용 슬라이드(레퍼런스 화면 짜임): 왼쪽 위 이름표(노란 막대 + 흰 굵은 글씨) + 오른쪽 'MINIMAP n쪽'
  //   + 그 아래 가는 선 + 큰 제목(흰 굵은 글씨, **노랑** 포인트). 이름표·선·제목은 슬라이드가 열리면 저절로 나타남.
  function content({ kicker, page, title, notes, full, size }) {
    const s = newSlide();
    const tw = full ? FW : LW;
    mark(s, '_k');
    if (kicker) {
      s.addShape('rect', { x: ML, y: 0.5, w: 0.09, h: 0.36, fill: { color: C.yellow }, line: { type: 'none' } });
      tx(s, kicker, ML + 0.22, 0.48, tw - 2.8, 0.4, { size: 18, valign: 'middle' });
    }
    if (page) tx(s, page, ML + tw - 2.6, 0.48, 2.6, 0.4, { size: 15, color: C.dim, align: 'right', valign: 'middle' });
    mark(s, '_l'); s.addShape('line', { x: ML, y: 1.06, w: tw, h: 0.0001, line: { color: C.white, width: 1.2, transparency: 55 } });
    if (title) { mark(s, '_t'); tx(s, title, ML, 1.25, tw, 0.8, { size: size || 38, valign: 'middle' }); }
    mark(s, null);
    s.notes = notes || '';
    s.head = [['_k', 'fade', 0], ['_l', 'wipe', 100, { dir: 'l', dur: 500 }], ...(title ? [['_t', 'slideL', 150]] : [])];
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
