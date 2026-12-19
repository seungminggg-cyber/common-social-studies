// 1주차 둘째 부분 — Ⅱ 인간, 사회, 환경과 행복(03 55분, 04 40분) + 문제 풀이·정리(20분)
// 사상가 썰(강사 2026-12-18): 화면으로 띄우는 썰은 5개(소크라테스 신탁, 에피쿠로스 미식가, 스토아 이름, 칸트 산책, 벤담 유해),
//   나머지(아리스토텔레스·아퀴나스·밀·석가모니·노자·정약용·맹자)는 슬라이드 노트에. 썰은 늘 시험 개념으로 이어지게.
//   순서(강사 2026-12-19): 사상가마다 핵심 사상 → 관련 이론(원전·기출 O/X) → 사상가 이야기. 썰 마지막 줄은 '앞에서 배운 ○○' 복습.
//   사실로 확인된 것과 '전해지는 이야기'를 구분해 적는다(칸트 산책, 아퀴나스 황소, 노자 관문, 에피쿠로스 치즈 편지는 전해지는 이야기).
// 내용 출처: textbook/content/t1-2.js, _cc/t1-2.js. 문제 번호·쪽은 개념서 최종본(251쪽, order-r-t1.json).
import { join } from 'node:path';
import { C, W, H, ML, LW, FW, ART, tx, r, rich, lineWidth, box, card, line, icon, disc, face_, img, bubble, oxMark, ring, under, mark, plan, seqs, range, mapInfo } from './lib.mjs';
import { divider, menu, breakSlide, oxSlide, problemSlide } from './parts.mjs';

const PG = { ch1: 24, u03: 26, k0301: 26, k0302: 27, k0303: 30, k0304: 32, k0305: 34, k0306: 36, k0307: 40, k0308: 42, s03: 47, x03: 50,
  u04: 53, k0401: 53, k0402: 54, k0403: 55, k0404: 57, k0405: 58, k0406: 61, k0407: 61, s04: 64, x04: 66, x01: 13, x02: 21 };
const pg = (k) => `MINIMAP ${PG[k]}쪽`;
const fx = (x) => +(x / W).toFixed(4), fy = (y) => +(y / H).toFixed(4);

// 썰 화면: 왼쪽 초상 + 이야기 줄(클릭마다 하나씩) + 마지막에 '그래서 시험에서는' 노란 줄
function story(content, { kicker, page, title, face, name, lines, link, notes }) {
  const s = content({ kicker, page, title, notes });
  const fs = 2.0;
  mark(s, 'f'); face_(s, face, ML, 2.35, fs); tx(s, name, ML - 0.3, 2.35 + fs + 0.08, fs + 0.6, 0.45, { size: 20, color: C.yellow, align: 'center' });
  const x = ML + fs + 0.45, w = LW - fs - 0.45;
  let y = 2.35;
  lines.forEach((t, i) => {
    const h = t.h || 0.95;
    mark(s, `l${i}`);
    if (t.say) bubble(s, t.say, x + 0.2, y, w - 0.2, h, { size: t.size || 20, tail: 'l' });
    else tx(s, t.text, x, y, w, h, { size: t.size || 20, lsm: 1.25, valign: 'middle', color: t.sub ? C.sub : C.white });
    y += h + 0.2;
  });
  mark(s, 'link');
  line(s, ML, 6.75, ML + LW, 6.75, { color: C.white, w: 1, t: 60 });
  tx(s, link, ML, 6.9, LW, 0.6, { size: 23 });
  plan(s, { auto: [['f', 'pop', 450]], clicks: [
    ...lines.map((t, i) => ({ cue: t.cue || `이야기 ${i + 1}`, steps: [[`l${i}`, t.say ? 'pop' : 'slideL', 0]] })),
    { cue: '시험 개념으로', steps: [['link', 'rise', 0]] },
  ] });
  return s;
}


// 교재 연결 표시(강사 2026-12-19): 화면 내용이 MINIMAP 사상가 카드 '핵심 주장' 몇 번인지 작은 회색 글씨로.
//   번호는 textbook/content/t1-2.js 사상가 카드 claims 순서(1부터). 카드 내용이 바뀌면 같이 고친다.
const ct = (s, label, x, y, w = 1.7, align = 'left') => tx(s, label, x, y, w, 0.3, { size: 13, color: C.sub, nowrap: true, align });


// 사상가 핵심 사상 화면(강사 2026-12-19: "핵심 사상 → 관련 이론 → 이야기" 순서, 핵심 주장을 먼저 보여 주기)
//   rows: [[머리말, 설명, 핵심 주장 번호]…] — MINIMAP 사상가 카드 claims를 화면용으로 줄인 것(번호 = 카드 순서).
//   오른쪽 단: 초상 + 그림(art: 'circles' 유교 / 'pratitya' 불교 / 'water' 도가 / 'jeong' 정약용).
function coreSlide(content, Q) {
  const s = content({ kicker: Q.kicker, page: Q.page, title: Q.title, notes: Q.notes });
  const RX = ML + LW + 0.35, RW = W - ML - RX;
  mark(s, 'f'); face_(s, Q.face, RX + (RW - 1.45) / 2, 1.2, 1.45);
  const hw = 2.55, bw = LW - hw - 0.1, size = 18;
  let y = 2.15;
  Q.rows.forEach(([h, b, c], i) => {
    const n = Math.max(1, Math.ceil(lineWidth(b.replace(/\*\*/g, ''), size) / (bw * 0.97)));
    const rh = Math.max(0.72, n * 0.33 + 0.1);
    mark(s, `r${i}`);
    tx(s, h, ML, y - 0.02, hw, 0.42, { size: 20, color: C.yellow });
    if (c) ct(s, `핵심 주장 ${c}`, ML, y + 0.4);
    tx(s, b, ML + hw + 0.1, y, bw, rh, { size, lsm: 1.15 });
    y += rh + (Q.gap ?? 0.16);
  });
  if (y > 8.15) throw new Error(`핵심 사상 화면 넘침: ${Q.title} ${y.toFixed(2)}`);
  const art = [];
  const cx = RX + RW / 2;
  if (Q.art === 'circles') {
    const cy = 5.15, R = [[1.42, '사회'], [1.0, '이웃'], [0.55, '나 · 가정\n효(孝)']];
    R.forEach(([rr, t], i) => {
      mark(s, `a${i}`);
      s.addShape('ellipse', { x: cx - rr, y: cy - rr, w: 2 * rr, h: 2 * rr, fill: i === 2 ? { color: C.card2 } : { type: 'none' }, line: { color: i === 2 ? C.yellow : C.white, width: 2, transparency: i === 2 ? 0 : 30 } });
      if (i < 2) tx(s, t, cx - 0.8, cy - rr + 0.08, 1.6, 0.35, { size: 15, align: 'center', color: C.sub });
      else tx(s, t, cx - 0.8, cy - 0.33, 1.6, 0.66, { size: 15, align: 'center', lsm: 1.05 });
    });
    mark(s, 'cap'); tx(s, '인(仁)은 가정에서 사회로 넓혀 감', RX - 0.2, 6.75, RW + 0.4, 0.35, { size: 14, align: 'center', color: C.sub });
    art.push(['a2', 'pop', 0], ['a1', 'zoom', 350], ['a0', 'zoom', 700], ['cap', 'fade', 1100]);
  } else if (Q.art === 'pratitya') {
    const cy = 5.0, d = 1.05;
    mark(s, 'a0'); disc(s, cx, cy, 0.95, C.yellow); tx(s, '꽃', cx - 0.5, cy - 0.25, 1.0, 0.5, { size: 22, align: 'center', color: C.bg });
    [['씨앗', 0, -1], ['햇빛', 1, 0], ['흙', 0, 1], ['물', -1, 0]].forEach(([t, dx, dy], i) => {
      mark(s, `p${i}`);
      tx(s, t, cx + dx * d * 1.15 - 0.55, cy + dy * d * 1.05 - 0.22, 1.1, 0.44, { size: 18, align: 'center' });
      line(s, cx + dx * (d * 1.15 - 0.42), cy + dy * (d * 1.05 - 0.3), cx + dx * 0.55, cy + dy * 0.55, { color: C.white, w: 2, arrow: true, t: 20 });
    });
    mark(s, 'cap'); tx(s, '조건이 모이면 생기고\n흩어지면 사라짐 = 연기', RX - 0.2, 6.55, RW + 0.4, 0.7, { size: 14, align: 'center', color: C.sub, lsm: 1.1 });
    art.push(...seqs(range('p', 4), 'pop', 0, 200), ['a0', 'pop', 900, { from: 0.3 }], ['cap', 'fade', 1300]);
  } else if (Q.art === 'water') {
    mark(s, 'a0'); img(s, join(ART, 'draw-water.png'), RX + 0.15, 3.15, 2.6, 2.73);
    mark(s, 'cap'); tx(s, '물은 다투지 않고\n낮은 곳으로 흐름', RX - 0.2, 6.05, RW + 0.4, 0.7, { size: 14, align: 'center', color: C.sub, lsm: 1.1 });
    art.push(['a0', 'wipe', 0, { dir: 't', dur: 1400 }], ['cap', 'fade', 1200]);
  } else if (Q.art === 'jeong') {
    [['열복', ['crown', 'building-bank', 'coin'], 3.2], ['청복', ['trees', 'book', 'leaf'], 5.0]].forEach(([t, ics, yy], i) => {
      mark(s, `a${i}`);
      tx(s, t, RX, yy, RW, 0.4, { size: 18, align: 'center', color: i ? C.yellow : C.white });
      ics.forEach((ic, k) => icon(s, ic, i ? 'yellow' : 'white', RX + 0.25 + k * 0.95, yy + 0.5, 0.6));
    });
    art.push(['a0', 'pop', 0], ['a1', 'pop', 400]);
  }
  const clicks = Q.rows.map((row, i) => ({ cue: row[0], steps: [[`r${i}`, 'slideL', 0]] }));
  if (art.length) {
    const at = Math.min(Q.artAt ?? Q.rows.length - 1, Q.rows.length - 1);
    clicks[at].steps.push(...art.map(([g, fx, t, o]) => [g, fx, t + 400, o || {}]));
  }
  plan(s, { auto: [['f', 'pop', 300]], clicks });
  return s;
}
// 사상가별 원전 읽기 + 기출 선지 O/X(강사 2026-12-19: 사상가마다 원전 1개 + 기출 O/X)
//   원전·O/X 문장은 MINIMAP 내신판 사상가 카드(textbook/content/t1-2.js)와 똑같이 가져온다.
//   원전: 흰 글씨로 먼저 나오고, 클릭하면 같은 자리에 핵심어만 노란 글이 겹쳐 켜짐(→ 핵심어가 노랗게 바뀌는 효과) + 풀이 한 줄.
//   O/X: 문장이 먼저 미끄러져 들어오고, 클릭마다 O·X 표시(틀린 문장엔 이유).
//   Q = { kicker, page, face, name, title?, quote?, from?, keys?: [핵심어…], gist?, ox: [[문장, 'O'|'X', 이유, 사상가 이름?]…], notes }
function sourceSlide(content, Q) {
  const s = content({ kicker: Q.kicker, page: Q.page, title: Q.title || `${Q.name}  **원전**과 **기출 O/X**`, notes: Q.notes });
  if (Q.face) { mark(s, 'f'); face_(s, Q.face, W - ML - 1.35, 1.2, 1.35); }
  let y = 2.15;
  const clicks = [];
  const auto = Q.face ? [['f', 'pop', 300]] : [];
  if (Q.quote) {
    const size = 18, tw = LW - 0.6, lines = Q.quote.split('\n').length; // 원전은 줄을 직접 나눠 둠(뜻이 끊기는 곳)
    const h = lines * (size / 72) * 1.3 * 1.2 + 0.5;
    mark(s, 'qc'); card(s, ML, y, LW, h);
    tx(s, Q.quote, ML + 0.3, y + 0.1, tw, h - 0.45, { size, lsm: 1.3, valign: 'middle' });
    tx(s, Q.from, ML + 0.3, y + h - 0.4, tw, 0.32, { size: 11, color: C.sub, align: 'right', nowrap: true });
    if (Q.claim) ct(s, `핵심 주장 ${Q.claim}`, ML + 0.3, y + h - 0.4, 2.2);
    // 같은 글을 핵심어만 노랗게 해서 겹쳐 둠(나머지는 흰 글씨 그대로라 겹쳐도 티가 안 남)
    let marked = Q.quote;
    (Q.keys || []).forEach((k) => { if (!marked.includes(k)) throw new Error('원전에 핵심어 없음: ' + k); marked = marked.replace(k, `**${k}**`); });
    mark(s, 'qk'); tx(s, marked, ML + 0.3, y + 0.1, tw, h - 0.45, { size, lsm: 1.3, valign: 'middle' });
    y += h + 0.12;
    mark(s, 'gist'); tx(s, `→ ${Q.gist}`, ML, y, LW, 0.45, { size: 18, color: C.yellow });
    y += 0.55;
    auto.push(['qc', 'rise', 500]);
    clicks.push({ cue: '원전 핵심어', steps: [['qk', 'fade', 0, { dur: 700 }], ['gist', 'slideL', 600]] });
  }
  const size = 17, tw = LW - 1.2;
  const rows = Q.ox.map(([t, v, why, who]) => {
    const text = who ? `${who}  ${t}` : t;
    const n = Math.ceil(lineWidth(text, size) / (tw * 0.95));
    return { text: who ? [r(who + '  ', { color: C.sub }), r(t)] : t, v, why, h: n * 0.29 + 0.06 + (why ? 0.32 : 0) };
  });
  const total = rows.reduce((a, b) => a + b.h + 0.14, 0);
  mark(s, 'oxh'); tx(s, '기출 선지 O/X', ML, y, 3, 0.4, { size: 16, color: C.sub });
  y += 0.45;
  const gap = Math.max(0.1, Math.min(0.5, (8.05 - y - total) / rows.length + 0.14));
  let bottom = y;
  rows.forEach((o, i) => {
    mark(s, `t${i}`);
    tx(s, `${i + 1}`, ML, y - 0.02, 0.4, 0.4, { size: 19, color: C.yellow });
    tx(s, o.text, ML + 0.45, y, tw, o.h - (o.why ? 0.36 : 0), { size, lsm: 1.15 });
    mark(s, `m${i}`); oxMark(s, o.v, ML + LW - 0.35, y + 0.2, 0.42);
    if (o.why) tx(s, `→ ${o.why}`, ML + 0.45, y + o.h - 0.34, tw, 0.32, { size: 14, color: C.yellow });
    bottom = y + Math.max(o.h, 0.45);
    y += Math.max(o.h + gap, 0.6); // O·X 표시끼리 붙지 않게
  });
  if (bottom > 8.1) throw new Error(`원전·O/X 화면 넘침: ${Q.name} ${bottom.toFixed(2)}`);
  auto.push(['oxh', 'fade', Q.quote ? 900 : 400], ...seqs(range('t', rows.length), 'slideL', Q.quote ? 1000 : 500, 140));
  clicks.push(...rows.map((o, i) => ({ cue: `${i + 1}번 ${o.v}`, steps: [[`m${i}`, o.v === 'O' ? 'wheel' : 'pop', 0, o.v === 'O' ? {} : { from: 2.2, over: 0.9 }]] })));
  plan(s, { auto, clicks });
  return s;
}

export default function partII({ section, newSlide, content }) {
  // ════════════════════ Ⅱ-03 행복의 기준과 의미 (55분) ════════════════════
  section('Ⅱ-03 행복의 기준과 의미');
  divider(newSlide, 'Ⅱ', '인간, 사회, 환경과 행복', 'MINIMAP 24~68쪽',
    '⏱ 10:55 시작 — 03은 11:50까지.\n자, Ⅱ단원. 이번 단원은 "행복". 사상가가 정말 많이 나와. 2028 수능 예시문항 1번도 여기서 나왔어. 아리스토텔레스랑 에피쿠로스.');
  const MENU = [['03', '행복의 기준과 의미', '행복의 의미 · 동서양 사상가의 행복론 · 행복의 기준 · 진정한 행복'], ['04', '행복한 삶을 실현하기 위한 조건', '정주 환경 · 경제적 안정 · 민주주의 · 도덕적 실천과 성찰']];
  menu(content, 'Ⅱ단원 미리보기', MENU, 0, '03 행복의 기준과 의미부터. 사상가 이름이 많이 나오는데, 이야기랑 같이 기억하면 안 헷갈려.');

  // 개념 01 행복의 의미
  {
    const s = content({ kicker: '03  개념 01   ●○○ 기본 개념', title: '행복이란 **무엇일까?**', page: pg('k0301'),
      notes: '너희는 언제 행복했어? 시험 끝난 날? 치킨 먹을 때? 사람마다 다르지.\n행복은 생활에서 충분한 만족감과 즐거움을 느끼는 상태야. 그런데 세 가지 특징이 있어.\n첫째, 남을 해치면서 얻은 즐거움을 행복이라 하긴 어렵지? 그래서 행복은 윤리적 문제이기도 해.\n둘째, 행복은 사람들이 바라는 삶의 목표, 이상이야.\n셋째, 행복은 이성을 가진 인간이 삶 전체를 보며 느끼는 거라서, 순간적인 쾌락이랑은 달라. "행복 = 순간적 쾌락"은 틀린 선지.' });
    mark(s, 'def'); tx(s, '생활에서 충분한 **만족감과 즐거움**을 느끼는 상태', ML, 2.25, LW, 0.65, { size: 27 });
    mark(s, 'def2'); tx(s, '무엇을 행복으로 여기는지는 사람·시대·지역마다 다름.', ML, 2.95, LW, 0.45, { size: 19, color: C.sub });
    const T3 = [['관계 속에서 형성', '남을 해친 즐거움 X → **윤리적 문제**'], ['삶의 이상', '사람들이 추구하는 **삶의 목표**'], ['이성을 가진 인간의 경험', '삶 전체의 만족 → **순간적 쾌락과 다름**']];
    T3.forEach(([t, d], i) => {
      const y = 3.75 + i * 1.0;
      mark(s, `t${i}`);
      card(s, ML, y, LW, 0.85);
      tx(s, [r(`${i + 1}  `, { color: C.yellow }), r(t)], ML + 0.3, y, 3.8, 0.85, { size: 21, valign: 'middle' });
      tx(s, d, ML + 4.1, y, LW - 4.25, 0.85, { size: 18, valign: 'middle', color: C.sub });
    });
    mark(s, 'trap'); tx(s, '"행복 = 순간적인 육체적 쾌락" → **X**', ML, 6.95, LW, 0.5, { size: 21 });
    plan(s, { auto: [['def', 'rise', 500], ['def2', 'fade', 900]], clicks: [
      { cue: '세 가지 특징', steps: seqs(range('t', 3), 'slideL', 0, 300) },
      { cue: '함정', steps: [['trap', 'pop', 0], ['trap', 'teeter', 600]] },
    ] });
  }

  // 서양 행복론의 흐름 — 점이 시대를 따라 이동하며 사상가가 튀어나옴
  {
    const s = content({ kicker: '03  흐름 잡기', title: '서양 행복론, **한 줄로 보기**', page: pg('k0302'), full: true,
      notes: '오늘 만날 서양 사상가들을 시대 순서로 한 줄에 놓아 보자.\n고대 그리스는 이성과 덕, 헬레니즘은 전쟁이 계속되니까 흔들리지 않는 마음의 평온, 중세는 신앙, 근대는 칸트의 도덕 법칙과 벤담·밀의 쾌락.\n시대가 사상을 만든다는 것, 이게 뒤에 나오는 "행복의 기준"이랑도 이어져.' });
    const y = 3.0, x0 = ML + 0.4, x1 = W - ML - 0.4;
    mark(s, 'axis'); line(s, x0, y, x1, y, { color: C.white, w: 2.5, t: 40, arrow: true });
    const E = [['고대 그리스', ['socrates', 'aristotle'], '이성과 덕을 갖춘 삶'], ['헬레니즘', ['epicurus', 'zeno'], '흔들리지 않는\n마음의 평온'], ['중세', ['aquinas'], '신앙, 신과 하나 됨'], ['근대', ['kant', 'bentham', 'mill'], '도덕 법칙 / 쾌락의 증진']];
    const step = (x1 - x0) / 4;
    E.forEach(([era, fs, kw], i) => {
      const cx = x0 + step * (i + 0.5);
      mark(s, `e${i}`);
      disc(s, cx, y, 0.22, C.white);
      tx(s, era, cx - 1.4, y - 0.75, 2.8, 0.5, { size: 24, align: 'center', color: C.yellow });
      const fsz = 0.95, tot = fs.length * fsz + (fs.length - 1) * 0.1;
      fs.forEach((f, j) => face_(s, f, cx - tot / 2 + j * (fsz + 0.1), y + 0.45, fsz));
      tx(s, kw, cx - 1.45, y + 1.6, 2.9, 0.9, { size: 18, align: 'center', lsm: 1.2 });
    });
    mark(s, 'mv'); disc(s, x0 + step * 0.5, y, 0.4, C.yellow);
    mark(s, 'msg'); tx(s, '시대가 바뀌면 **행복의 기준**도 바뀜.', ML, 6.6, FW, 0.6, { size: 26, align: 'center' });
    plan(s, { auto: [['axis', 'wipe', 400, { dir: 'l', dur: 800 }]], clicks: [
      { cue: '고대 그리스', steps: [['e0', 'pop', 0], ['mv', 'pop', 300]] },
      ...[1, 2, 3].map((i) => ({ cue: E[i][0], steps: [['mv', 'move', 0, { dx: fx(step), dur: 600 }], [`e${i}`, 'pop', 450]] })),
      { cue: '시대와 기준', steps: [['msg', 'rise', 0]] },
    ] });
  }

  // 소크라테스의 기본 사상 — 앎 → 덕 → 행복이 차례로 이어짐
  {
    const s = content({ kicker: '03  개념 02   ●●● 최다 빈출', title: '소크라테스  **앎 = 덕 = 행복**', page: pg('k0302'),
      notes: '소크라테스 핵심은 지덕복합일. 참된 앎을 가진 사람은 덕을 실천하고, 덕을 갖춘 사람은 행복해. 앎, 덕, 행복이 하나로 이어져.\n그러면 나쁜 짓은 왜 할까? 소크라테스는 몰라서 한다고 봤어. 정말 옳은 걸 아는 사람은 일부러 악을 행하지 않아. 그래서 덕은 가르치고 배울 수 있는 앎이야.\n그리고 날마다 자기 삶을 검토하는 성찰. "검토하지 않는 삶은 살 가치가 없다." 부와 명예보다 영혼을 돌보는 일이 더 중요해.\n함정: "선을 알면서도 일부러 악을 행하는 경우가 많다"는 소크라테스 X.' });
    mark(s, 'f'); face_(s, 'socrates', W - ML - 1.6, 1.25, 1.6);
    const K = [['앎', '참된 앎(지혜)'], ['덕', '덕을 실천함'], ['행복', '행복한 삶']];
    const bw = 2.3, gap = 0.55;
    K.forEach(([t, d], i) => {
      const x = ML + i * (bw + gap);
      mark(s, `k${i}`);
      card(s, x, 2.35, bw, 1.45, { active: true });
      tx(s, t, x, 2.42, bw, 0.8, { size: 40, align: 'center', color: C.yellow });
      tx(s, d, x, 3.2, bw, 0.45, { size: 17, align: 'center', color: C.sub });
      if (i < 2) { mark(s, `a${i}`); line(s, x + bw + 0.08, 3.07, x + bw + gap - 0.08, 3.07, { color: C.white, w: 3, arrow: true }); }
    });
    mark(s, 'name'); tx(s, '지덕복합일', ML, 3.95, 3 * bw + 2 * gap, 0.5, { size: 21, align: 'center' }); ct(s, '핵심 주장 1', ML + 4.95, 4.07);
    const P = [['무지의 자각', '"나는 내가 모른다는 것을 안다" = 참된 앎의 출발점'], ['악행은 무지에서', '옳은 것을 참으로 알면 일부러 악을 행하지 않음'], ['성찰하는 삶', '검토하지 않는 삶은 살 가치가 없음 · **영혼을 돌봄**']];
    const PC = ['2', '5', '3·4'];
    P.forEach(([t, d], i) => {
      const y = 4.75 + i * 0.8;
      mark(s, `p${i}`);
      tx(s, t, ML, y - 0.02, 2.7, 0.42, { size: 21, color: C.yellow });
      ct(s, `핵심 주장 ${PC[i]}`, ML, y + 0.4);
      tx(s, d, ML + 2.75, y, LW - 2.75, 0.65, { size: 18, valign: 'middle' });
    });
    plan(s, { auto: [['f', 'pop', 400]], clicks: [
      { cue: '앎 → 덕 → 행복', steps: [['k0', 'pop', 0], ['a0', 'wipe', 400, { dir: 'l', dur: 300 }], ['k1', 'pop', 650], ['a1', 'wipe', 1050, { dir: 'l', dur: 300 }], ['k2', 'pop', 1300], ['name', 'rise', 1800]] },
      ...range('p', 3).map((g, i) => ({ cue: P[i][0], steps: [[g, 'slideL', 0]] })),
    ] });
  }

  sourceSlide(content, { kicker: '03  개념 02   소크라테스', page: pg('k0302'), face: 'socrates', name: '소크라테스',
    claim: '3', quote: '날마다 덕에 대해 이야기하고\n나 자신과 다른 사람을 검토하는 것이야말로\n사람에게 가장 큰 좋음이다.\n검토하지 않는 삶은 사람에게 살 가치가 없다.',
    from: '플라톤, 『소크라테스의 변론』을 바탕으로 새로 옮김', keys: ['검토하는 것', '가장 큰 좋음', '검토하지 않는 삶'], gist: '자기 삶을 되돌아보는 **성찰**이 좋은 삶의 조건임.',
    ox: [['자신의 무지를 깨닫는 것이 참된 앎의 출발점이라고 보았다.', 'O', ''],
      ['선이 무엇인지 알면서도 일부러 악을 행하는 경우가 많다.', 'X', '악행은 무지에서 나온다고 보았음.'],
      ['부와 명예를 쌓는 것이 영혼을 돌보는 것보다 중요하다고 보았다.', 'X', '영혼을 돌보는 일을 더 중시했음.']],
    notes: '원전은 내가 읽어 줄게. 노란 말이 핵심어야. 그다음 O/X는 손으로 먼저 표시하고 같이 확인하자.\n원전: 날마다 덕을 이야기하고 자기와 남을 검토하는 게 가장 큰 좋음. "검토하지 않는 삶은 살 가치가 없다" = 성찰. 04 단원의 도덕적 성찰과도 이어져.\n2번이 제일 자주 나오는 함정. 소크라테스는 알면 안 한다고 봤어.' });

  // ★ 썰: 소크라테스와 델포이 신탁
  story(content, {
    kicker: '03  사상가 이야기', page: pg('k0302'), title: '"나는 **모른다**는 것을 안다"', face: 'socrates', name: '소크라테스',
    lines: [
      { say: '소크라테스보다 지혜로운 사람은 없다.', cue: '델포이 신탁', h: 0.85 },
      { text: '"내가 제일 지혜롭다고? 확인해 보자!"\n정치가·시인·기술자를 찾아가 질문을 던짐.', cue: '확인하러 다님', h: 1.0 },
      { text: '모두 **모르면서 안다고 착각**하고 있었음.\n나는 적어도 **내가 모른다는 것을 앎.**', cue: '깨달음', h: 1.0 },
    ],
    link: '앞에서 배운  **무지의 자각**이 이 이야기에서 나옴',
    notes: '소크라테스 사상 배웠으니 썰 하나. 앞에서 배운 무지의 자각이 어디서 나왔는지 알려 줄게.\n친구가 델포이 신전에 가서 "소크라테스보다 지혜로운 사람이 있냐" 물었더니 "없다"는 신탁이 나왔대.\n소크라테스는 "내가? 그럴 리가" 하고 확인하러 다녀. 똑똑하다는 정치가, 시인, 기술자한테 질문을 계속 던져 봐.\n그랬더니 다들 모르면서 안다고 착각하고 있더래. 그래서 소크라테스가 내린 결론: "나는 적어도 내가 모른다는 걸 안다."\n이게 무지의 자각. 참된 앎의 출발점이야.\n(더 하면) 어머니가 산파였대서, 질문으로 상대가 스스로 깨닫게 돕는 대화법을 산파술이라고 불렀어. 책을 한 권도 안 써서 제자 플라톤이 기록을 남겼고, 그래서 원전 이름이 『소크라테스의 변론』이야.',
  });

  // 아리스토텔레스: 목적의 사다리와 인간 고유의 기능
  {
    const s = content({ kicker: '03  개념 02   아리스토텔레스', title: '"왜?"를 끝까지 물으면 **행복**', page: pg('k0302'), full: true,
      notes: '너 왜 공부해? 시험 잘 보려고. 시험은 왜? 좋은 대학 가려고. 대학은 왜? 원하는 일 하려고. 그건 왜? 행복하려고.\n그럼 행복은 왜 원해? ... 더 이상 이유가 없지? 행복은 그 자체로 원하는 거야. 이걸 아리스토텔레스는 최고선, 궁극적 목적이라고 했어.\n그리고 인간만 가진 기능이 뭘까? 식물도 살고, 동물도 느끼지만 생각하는 건 인간만 해. 그래서 이성을 덕에 따라 잘 발휘하는 활동이 행복이야.' });
    const steps = ['공부', '시험 점수', '원하는 진로', '하고 싶은 일', '행복'];
    const sw = 1.45, sh = 0.62;
    steps.forEach((t, i) => {
      const x = ML + i * (sw + 0.12), y = 6.1 - i * 0.78;
      mark(s, `s${i}`);
      card(s, x, y, sw, sh, { active: i === 4 });
      tx(s, t, x, y, sw, sh, { size: i === 4 ? 23 : 18, align: 'center', valign: 'middle', color: i === 4 ? C.yellow : C.white });
      if (i < 4) tx(s, '왜?', x + sw - 0.2, y - 0.55, 0.8, 0.4, { size: 16, color: C.sub });
    });
    mark(s, 'top'); tx(s, '더 이상 "왜?"가 없음\n= **최고선**', ML + 4 * (sw + 0.12) - 1.2, 2.2, 2.7, 0.75, { size: 19, align: 'right', lsm: 1.1 }); ct(s, '핵심 주장 1', ML + 4 * (sw + 0.12) - 2.95, 2.62, 1.6, 'right');
    const rx = ML + 8.9, rw = W - ML - rx;
    const F3 = [['식물', '생명 유지'], ['동물', '+ 감각'], ['인간', '+ **이성**']];
    mark(s, 'fh'); tx(s, '인간만의 기능은?', rx, 2.0, rw, 0.45, { size: 19, color: C.sub });
    F3.forEach(([a, b], i) => { mark(s, `g${i}`); tx(s, [r(a), r('   '), ...rich(b)], rx, 2.6 + i * 0.6, rw, 0.5, { size: 21 }); });
    mark(s, 'res'); tx(s, '이성을 덕에 따라\n**평생** 발휘하는 활동', rx, 4.6, rw, 1.0, { size: 21, lsm: 1.2 }); ct(s, '핵심 주장 2·5', rx, 5.65);
    plan(s, { clicks: [
      { cue: '왜? 왜? 왜?', steps: seqs(range('s', 5), 'rise', 0, 420) },
      { cue: '최고선', steps: [['s4', 'pulse', 0], ['top', 'pop', 300]] },
      { cue: '인간만의 기능', steps: [['fh', 'fade', 0], ...seqs(range('g', 3), 'slideL', 200, 300), ['res', 'rise', 1200]] },
    ] });
  }

  // 아리스토텔레스의 중용
  {
    const s = content({ kicker: '03  개념 02   아리스토텔레스', title: '아리스토텔레스의 **중용**', page: pg('k0302'),
      notes: '아리스토텔레스의 중용. 용기를 예로 들면, 모자라면 비겁, 지나치면 만용이야. 그 사이 알맞은 게 용기.\n주의! 중용은 산술적인 한가운데가 아니야. 상황에 맞는 마땅한 때, 마땅한 방식이야.\n그리고 이런 품성적인 덕은 좋은 행동을 되풀이하는 습관으로 길러져. 지성적인 덕(지혜)은 교육으로 길러지고. 이 구분 시험에 나와.' });
    const y = 3.55, x0 = ML + 0.35, x1 = ML + LW - 0.35;
    mark(s, 'axis'); line(s, x0, y, x1, y, { color: C.white, w: 3, t: 35 });
    const pts = [['비겁', '모자람', 0.08], ['용기', '중용', 0.5], ['만용', '지나침', 0.92]];
    pts.forEach(([t, d, f], i) => {
      mark(s, `p${i}`);
      const cx = x0 + (x1 - x0) * f;
      disc(s, cx, y, 0.2, C.white);
      tx(s, t, cx - 1.0, y - 1.0, 2.0, 0.7, { size: i === 1 ? 38 : 30, align: 'center', color: i === 1 ? C.yellow : C.white });
      tx(s, d, cx - 1.0, y + 0.3, 2.0, 0.45, { size: 19, color: C.sub, align: 'center' });
    });
    const span = (x1 - x0) * 0.84;
    mark(s, 'mv'); disc(s, x0 + (x1 - x0) * 0.08, y, 0.42, C.yellow);
    mark(s, 'note'); tx(s, '산술적 한가운데가 아니라, 상황에 **마땅한** 때·대상·방식', ML, 4.55, LW, 0.5, { size: 21, align: 'center' }); ct(s, '핵심 주장 4', ML, 5.0, LW, 'center');
    const D = [['품성적 덕', '용기·절제', '← **습관**(반복된 실천)'], ['지성적 덕', '지혜', '← **교육**과 오랜 경험']];
    D.forEach(([t, e, how], i) => {
      const x = ML + i * (LW / 2 + 0.1), w = LW / 2 - 0.1;
      mark(s, `d${i}`);
      card(s, x, 5.35, w, 1.75, { active: true });
      tx(s, [r(t), r(`  ${e}`, { fontSize: 18, color: C.sub })], x + 0.3, 5.5, w - 0.6, 0.55, { size: 25 });
      tx(s, how, x + 0.3, 6.2, w - 0.6, 0.6, { size: 22 });
      ct(s, '핵심 주장 3', x + w - 1.75, 5.52, 1.45, 'right');
    });
    plan(s, { auto: [['axis', 'wipe', 400, { dir: 'l', dur: 600 }], ['p0', 'fade', 700], ['p2', 'fade', 700]], clicks: [
      { cue: '모자람 → 지나침', steps: [['mv', 'pop', 0], ['mv', 'move', 500, { dx: fx(span), dur: 1000 }]] },
      { cue: '알맞은 곳 = 용기', steps: [['mv', 'move', 0, { dx: fx(-span / 2), dur: 700 }], ['p1', 'pop', 650, { from: 0.3 }], ['note', 'rise', 1100]] },
      { cue: '덕 두 가지', steps: [['d0', 'rise', 0], ['d1', 'rise', 300]] },
    ] });
  }

  sourceSlide(content, { kicker: '03  개념 02   아리스토텔레스', page: pg('k0302'), face: 'aristotle', name: '아리스토텔레스',
    claim: '3', quote: '우리는 정의로운 일을 행함으로써 정의로운 사람이 되고,\n절제 있는 일을 행함으로써 절제 있는 사람이 되며,\n용감한 일을 행함으로써 용감한 사람이 된다.',
    from: '아리스토텔레스, 『니코마코스 윤리학』을 바탕으로 새로 옮김', keys: ['정의로운 일을 행함으로써', '절제 있는 일을 행함으로써', '용감한 일을 행함으로써'], gist: '품성적인 덕은 **반복적인 실천으로 습관**이 될 때 생김.',
    ox: [['행복은 그 자체로 추구되는 궁극적이고 자족적인 목적이다.', 'O', ''],
      ['한 번의 도덕적 행위로 좋은 품성이 형성된다.', 'X', '되풀이된 실천으로 습관이 되어야 함.'],
      ['재산이나 친구 같은 외적 조건은 행복과 전혀 관계없다.', 'X', '어느 정도의 외적 조건도 필요하다고 보았음.'],
      ['행복은 내세에서만 완전히 이루어진다.', 'X', '현실에서 이룰 수 있다고 봄(내세는 아퀴나스).']],
    notes: '원전은 내가 읽어 줄게. 노란 말이 핵심어야. 그다음 O/X는 손으로 먼저 표시하고 같이 확인하자.\n원전: 정의로운 일을 해야 정의로운 사람이 된다 = 습관. 줄넘기 하루 한다고 줄넘기 잘하는 사람 안 되지? 같은 원리야.\n4번 "내세"가 보이면 아퀴나스. 아리스토텔레스는 현실에서 이루는 행복.' });

  // 소크라테스와 아리스토텔레스 비교(말풍선) — 두 사람을 하나씩 배운 뒤(강사 2026-12-19)
  {
    const s = content({ kicker: '03  개념 02   비교', page: pg('k0302'), full: true,
      notes: '두 사람을 나란히 놓고 보자. 소크라테스는 지덕복합일, 성찰하는 삶. 아리스토텔레스는 최고선, 이성을 덕에 따라 평생 발휘하는 활동.\n차이점! 소크라테스는 알면 실천한다고 봤지만, 아리스토텔레스는 알기만 해선 부족하고 반복된 실천, 습관이 있어야 한다고 봤어.\n(썰) 아리스토텔레스는 알렉산드로스 대왕의 스승이었어. 대왕을 가르친 사람이 "하루 운동했다고 몸짱 안 된다"는 얘기를 한 거지.' });
    const fs = 1.55;
    mark(s, 'f0'); face_(s, 'socrates', ML, 1.35, fs); tx(s, '소크라테스', ML - 0.2, 1.35 + fs + 0.05, fs + 0.4, 0.45, { size: 20, color: C.yellow, align: 'center' });
    mark(s, 'b0'); bubble(s, '날마다 덕을 이야기하고 나를 검토하는 것이 가장 큰 좋음.\n**검토하지 않는 삶은 살 가치가 없다.**', ML + fs + 0.4, 1.45, 7.6, 1.2, { size: 19, tail: 'l' });
    mark(s, 'f1'); face_(s, 'aristotle', W - ML - fs, 2.95, fs); tx(s, '아리스토텔레스', W - ML - fs - 0.45, 2.95 + fs + 0.05, fs + 0.9, 0.45, { size: 20, color: C.yellow, align: 'center' });
    mark(s, 'b1'); bubble(s, '행복은 이성을 덕에 따라 발휘하는 활동이다.\n**제비 한 마리가 봄을 만들지 못한다.**', W - ML - fs - 0.4 - 7.6, 3.05, 7.6, 1.2, { size: 19, tail: 'r' });
    const cw = (FW - 0.3) / 2, cy = 5.2, ch = 2.2;
    const K2 = [['지덕복합일: 앎 → 덕 → 행복', '무지의 자각, 성찰하는 삶', '부와 명예보다 영혼을 돌봄'], ['행복 = 최고선(궁극적 목적)', '이성을 덕에 따라 평생 발휘', '품성적 덕은 습관 · 중용']];
    K2.forEach((ks, i) => {
      const x = ML + i * (cw + 0.3);
      mark(s, `k${i}`);
      card(s, x, cy, cw, ch);
      ks.forEach((k, j) => { disc(s, x + 0.38, cy + 0.5 + j * 0.6, 0.16, C.yellow); tx(s, k, x + 0.6, cy + 0.28 + j * 0.6, cw - 0.8, 0.45, { size: 20 }); });
    });
    mark(s, 'vs'); tx(s, '차이  알면 실천함(소크라테스)  vs  **반복된 실천, 습관**이 필요함(아리스토텔레스)', ML, 7.6, FW, 0.45, { size: 19, color: C.sub });
    plan(s, { auto: [['f0', 'pop', 300], ['f1', 'pop', 450]], clicks: [
      { cue: '소크라테스', steps: [['b0', 'slideL', 0], ['k0', 'rise', 500]] },
      { cue: '아리스토텔레스', steps: [['b1', 'slideR', 0], ['k1', 'rise', 500]] },
      { cue: '차이', steps: [['vs', 'pop', 0]] },
    ] });
  }

  coreSlide(content, { kicker: '03  개념 03   ●●● 최다 빈출', page: pg('k0303'), face: 'epicurus', title: '에피쿠로스  쾌락 = **고통 없는 평온**',
    rows: [['최고선 = 쾌락', '몸에 고통이 없고 마음에 불안이 없는 상태 **아타락시아**', '1'],
      ['소극적 쾌락주의', '쾌락을 늘리기보다 **고통을 없애는** 데 힘씀', '2'],
      ['쾌락의 역설', '감각적 쾌락을 좇으면 더 큰 고통 → **이성적 숙고**로 가려냄', '3'],
      ['자족', '적은 것에 만족하는 **검소한 삶**', '5'],
      ['죽음', '"죽음은 우리에게 아무것도 아니다" → 두려워할 것 없음', '6'],
      ['우정', '정치를 멀리하고 친구들과 조용히 삶', '7']],
    notes: '에피쿠로스는 헬레니즘 시대 사람. 쾌락주의자야. 근데 쾌락이 뭐냐가 핵심.\n쾌락 = 몸에 고통이 없고 마음에 불안이 없는 상태, 아타락시아. 그래서 쾌락을 늘리는 게 아니라 고통을 없애는 데 힘써. 소극적 쾌락주의.\n맛있는 걸 계속 먹으면? 배탈 나지. 쾌락의 역설. 그래서 이성으로 어떤 욕구를 채울지 가려내야 해. 다음 화면이 그 방법.\n(오른쪽 회색 글씨는 교재 사상가 카드의 핵심 주장 번호야.)' });

  // 에피쿠로스: 욕구 세 가지 — 물건이 알맞은 칸으로 날아감
  {
    const s = content({ kicker: '03  개념 03   ●●● 최다 빈출', title: '에피쿠로스의 **욕구 정리법**', page: pg('k0303'), full: true,
      notes: '에피쿠로스는 욕구를 세 가지로 나눴어. 밥, 잠처럼 살려면 꼭 필요한 건 채워. 맛집 음식처럼 자연스럽지만 꼭 필요하진 않은 건 절제해. 명품, 명예, 권력처럼 자연스럽지도 필요하지도 않은 건 버려.\n주의! 모든 욕구를 다 버리라는 게 아니야. 필수적인 건 채워. 그리고 쾌락을 늘리는 게 아니라 고통을 없애는 데 힘써. 이걸 소극적 쾌락주의라고 해.' });
    const B = [['채움', '자연적 · 필수적'], ['절제', '자연적 · 필수적이지 않음'], ['버림', '자연적 X · 필수적 X']];
    const bw = (FW - 0.6) / 3, by = 4.15, bh = 2.0;
    B.forEach(([t, d], i) => {
      const x = ML + i * (bw + 0.3);
      mark(s, `b${i}`);
      card(s, x, by, bw, bh, { active: true });
      tx(s, t, x, by + 0.15, bw, 0.7, { size: 34, align: 'center', color: C.yellow });
      tx(s, d, x + 0.2, by + 0.9, bw - 0.4, 0.5, { size: 17, align: 'center', color: C.sub });
      if (i === 0) ct(s, '핵심 주장 4', ML, by + bh + 0.05);
    });
    const items = [['밥 · 잠', 0], ['맛집 음식', 1], ['명품 · 명예 · 권력', 2]];
    const sx = [ML + 0.5, ML + 3.3, ML + 6.4];
    items.forEach(([t, k], i) => {
      mark(s, `i${i}`);
      const w = 2.7, x = sx[i], y = 2.35;
      box(s, x, y, w, 0.7, { round: true, fill: C.card2, line: C.white, lt: 30 });
      tx(s, t, x, y, w, 0.7, { size: 21, align: 'center', valign: 'middle' });
    });
    mark(s, 'atx'); tx(s, '고통 제거 → 몸과 마음의 평온 **아타락시아**  (소극적 쾌락주의)', ML, 6.55, FW, 0.55, { size: 24, align: 'center' }); ct(s, '핵심 주장 1·2', ML, 7.12, FW, 'center');
    const dest = (i) => ML + i * (bw + 0.3) + bw / 2 - 1.35;
    plan(s, { auto: [...seqs(range('b', 3), 'rise', 400, 150), ...seqs(range('i', 3), 'pop', 900, 150)], clicks: [0, 1, 2].map((i) => ({ cue: ['채움', '절제', '버림'][i], steps: [[`i${i}`, 'move', 0, { dx: fx(dest(i) - sx[i]), dy: fy(by + 1.25 - 2.35), dur: 650 }], [`b${i}`, 'pulse', 600]] })).concat([{ cue: '아타락시아', steps: [['atx', 'rise', 0]] }]) });
  }

  sourceSlide(content, { kicker: '03  개념 03   에피쿠로스', page: pg('k0303'), face: 'epicurus', name: '에피쿠로스',
    claim: '1', quote: '우리가 쾌락이 목적이라고 말할 때, 그것은\n방탕한 자의 쾌락이나 감각적 향락을 뜻하지 않는다.\n그것은 몸에 고통이 없고 마음에 혼란이 없는 상태이다.',
    from: '에피쿠로스, 「메노이케우스에게 보내는 편지」를 바탕으로 새로 옮김', keys: ['몸에 고통이 없고 마음에 혼란이 없는 상태'], gist: '에피쿠로스의 쾌락 = **고통이 없는 평온함**(아타락시아).',
    ox: [['모든 쾌락을 택하고 모든 고통을 피해야 하는 것은 아니다.', 'O', ''],
      ['감각적이고 순간적인 쾌락을 최대한 많이 누려야 한다.', 'X', '많은 쾌락을 추구하지 않았음.'],
      ['행복하려면 모든 욕구를 남김없이 버려야 한다.', 'X', '자연적·필수적 욕구는 채우라고 했음.'],
      ['명예와 권력을 적극적으로 추구해야 한다.', 'X', '고통을 낳는 욕구라며 멀리했음.']],
    notes: '원전은 내가 읽어 줄게. 노란 말이 핵심어야. 그다음 O/X는 손으로 먼저 표시하고 같이 확인하자.\n원전: 쾌락이 목적이라는 건 방탕한 쾌락이 아니라, 몸에 고통 없고 마음에 혼란 없는 상태. (원전에서 이 문장 바로 뒤가 "적은 것에 만족하는 자족" 이야기야.)\n1번 O: 더 큰 고통을 낳는 쾌락은 피하고, 더 큰 쾌락을 주는 고통은 견딤. 치과 치료 생각하면 돼.' });

  // ★ 썰: 에피쿠로스 = 미식가?
  story(content, {
    kicker: '03  사상가 이야기', page: pg('k0303'), title: '쾌락주의자는 **맛집 탐방러**?', face: 'epicurus', name: '에피쿠로스',
    lines: [
      { text: '정작 본인은 **빵과 물**로 소박하게 살았음.\n정원이 딸린 집에서 친구들과 공부함.', cue: '빵과 물', h: 1.0 },
      { say: '치즈 한 단지만 보내 주게.\n가끔은 잔치를 해 보고 싶네.', cue: '치즈 편지(전해지는 이야기)', h: 1.0 },
    ],
    link: '앞에서 배운  쾌락 = **고통 없는 평온**, 진짜 그렇게 산 사람',
    notes: '앞에서 배운 에피쿠로스의 쾌락, 본인은 어떻게 살았을까? 썰 하나.\n(칠판에 epicure = 미식가 쓰고 시작) 영어로 epicure, 미식가라는 단어가 에피쿠로스 이름에서 나왔어. 쾌락주의자라니까 맛있는 거 엄청 먹고 다녔을 것 같지?\n근데 정작 본인은 빵이랑 물로 소박하게 살았어. 친구한테 "치즈 한 단지만 보내 줘, 가끔 잔치 좀 하게"라고 편지를 썼다는 이야기가 전해져. 치즈가 잔치였던 사람이야.\n에피쿠로스가 말한 쾌락은 많이 즐기는 게 아니라 몸에 고통이 없고 마음에 불안이 없는 상태, 아타락시아야. "감각적 쾌락을 최대한 누려라"는 틀린 선지.',
  });

  coreSlide(content, { kicker: '03  개념 03   ●●● 최다 빈출', page: pg('k0303'), face: 'zeno', title: '스토아학파  **이성**으로 **부동심**',
    rows: [['자연의 질서', '세계는 **이성(로고스)**에 따라 필연적으로 움직임 → 이성으로 이해하고 따름', '1'],
      ['정념 → 부동심', '분노·두려움·욕망은 잘못된 판단에서 생김 → 이성으로 이겨 **아파테이아**', '2'],
      ['달린 것 구별', '나에게 달린 것(판단·태도)에만 마음을 씀', '3'],
      ['금욕', '쾌락을 좇지 않고 욕망을 **절제**', '4'],
      ['세계 시민주의', '모든 인간은 이성을 나눠 가져 **평등**', '5'],
      ['성찰', '날마다 자신을 돌아봄(에픽테토스)', '6']],
    notes: '스토아학파도 헬레니즘 시대. 핵심 단어는 이성이야.\n세상은 이성의 법칙대로 돌아가. 분노, 두려움 같은 정념은 잘못된 판단에서 생기니까 이성으로 이겨 내면 흔들리지 않는 마음, 아파테이아(부동심).\n쾌락은 멀리하는 금욕. 모든 사람이 이성을 가졌으니 신분·국적 상관없이 평등, 세계 시민주의.\n세 번째 "달린 것 구별"은 다음 화면에서 자세히.' });

  // 스토아: 나에게 달린 것 / 달리지 않은 것 — 낱말이 양쪽으로 갈라짐
  {
    const s = content({ kicker: '03  개념 03   ●●● 최다 빈출', title: '나에게 **달린 것**과 **달리지 않은 것**', page: pg('k0303'), full: true,
      notes: '자, 너희 상황으로 해 보자. 시험 점수, 남들의 평가, 날씨, 건강은 내 마음대로 돼? 아니지. 그런데 오늘 공부하는 태도, 판단, 의지는? 나한테 달려 있지.\n스토아학파는 달리지 않은 것에 마음 쓰지 말고, 이성으로 정념(분노, 두려움, 욕망)을 이겨서 흔들리지 않는 마음, 아파테이아에 이르라고 했어.\n그리고 세계는 이성(로고스)에 따라 필연적으로 움직이니까 그 질서에 따라 살아라. 쾌락은 멀리하는 금욕.' });
    const lx = ML, rx = W / 2 + 0.2, cw = W / 2 - ML - 0.2;
    mark(s, 'cols');
    card(s, lx, 2.25, cw, 3.3, { active: true }); tx(s, '나에게 달린 것', lx, 2.35, cw, 0.6, { size: 26, align: 'center', color: C.yellow });
    card(s, rx, 2.25, cw, 3.3); tx(s, '나에게 달리지 않은 것', rx, 2.35, cw, 0.6, { size: 26, align: 'center' }); ct(s, '핵심 주장 3', lx + 0.25, 5.2);
    const items = [['판단', 0], ['시험 결과', 1], ['오늘의 노력', 0], ['남들의 평가', 1], ['태도', 0], ['재산 · 건강', 1]];
    const cx = W / 2 - 1.1;
    let li = 0, ri = 0;
    items.forEach(([t, side], i) => {
      mark(s, `w${i}`);
      const y0 = 3.15;
      tx(s, t, cx, y0, 2.2, 0.55, { size: 22, align: 'center', valign: 'middle', color: side ? C.white : C.yellow });
    });
    mark(s, 'apa'); tx(s, '이성으로 정념을 이겨 → 흔들리지 않는 마음 **아파테이아(부동심)**', ML, 5.85, FW, 0.55, { size: 24, align: 'center' }); ct(s, '핵심 주장 2', ML, 6.3, FW, 'center');
    mark(s, 'more'); tx(s, '자연(이성)의 질서에 따르는 삶 · 쾌락을 멀리하는 **금욕**', ML, 6.6, FW, 0.5, { size: 20, align: 'center', color: C.sub }); ct(s, '핵심 주장 1·4', ML, 7.05, FW, 'center');
    const clicks = items.map(([t, side], i) => {
      const k = side ? ri++ : li++;
      const tx_ = side ? rx + cw / 2 - 1.1 : lx + cw / 2 - 1.1, ty = 3.1 + k * 0.72;
      return { cue: t, steps: [[`w${i}`, 'pop', 0], [`w${i}`, 'move', 350, { dx: fx(tx_ - cx), dy: fy(ty - 3.15), dur: 550 }]] };
    });
    plan(s, { auto: [['cols', 'fade', 400]], clicks: [...clicks, { cue: '아파테이아', steps: [['apa', 'rise', 0], ['more', 'fade', 500]] }] });
  }

  sourceSlide(content, { kicker: '03  개념 03   스토아학파', page: pg('k0303'), face: 'zeno', name: '스토아학파',
    claim: '2·3', quote: '어떤 것은 우리에게 달려 있고,\n어떤 것은 우리에게 달려 있지 않다.\n사람을 괴롭히는 것은 일 그 자체가 아니라\n그 일에 대한 생각이다.',
    from: '에픽테토스, 『엥케이리디온』을 바탕으로 새로 옮김', keys: ['우리에게 달려 있고', '그 일에 대한 생각'], gist: '이성으로 자기 판단을 바로잡아 **부동심**(아파테이아)에 이름.',
    ox: [['정념에 방해받지 않는 초연한 삶을 추구해야 한다.', 'O', ''],
      ['이성으로 자연의 질서를 이해하고 그에 따라 살아야 한다.', 'O', ''],
      ['행복은 쾌락의 양에 달려 있다.', 'X', '마음의 평온에 달려 있음(쾌락의 양은 벤담).']],
    notes: '원전은 내가 읽어 줄게. 노란 말이 핵심어야. 그다음 O/X는 손으로 먼저 표시하고 같이 확인하자.\n원전(에픽테토스): 생각·바람은 우리에게 달렸지만 몸·재산·평판은 아님. 괴로움은 일 자체가 아니라 그 일에 대한 생각에서 와. (교재 원전에는 가운데 문장이 하나 더 있음 — 화면은 줄임.)\n스토아 = 이성, 자연의 질서, 금욕. 쾌락이 보이면 스토아 아님. (교재 O/X 하나 더: "스토아학파는 쾌락이 최고선이라고 본다" → X, 에피쿠로스 입장.)' });

  // ★ 썰: 스토아라는 이름
  {
    const s = content({ kicker: '03  사상가 이야기', title: '**스토아**는 사람 이름이 아님', page: pg('k0303'),
      notes: '스토아 사상 배웠으니 이름 이야기. 스토아학파, 스토아가 사람 이름 같지? 아니야. 아테네 광장에 기둥이 쭉 늘어선 지붕 있는 복도가 있었는데, 그걸 스토아라고 불렀어. 제논이 거기서 강의해서 스토아학파가 된 거야.\n재밌는 건, 이 사상을 따른 사람 중에 노예 출신 에픽테토스도 있고, 로마 황제 마르쿠스 아우렐리우스도 있어. 노예부터 황제까지.\n노예는 자기 몸도 마음대로 못 하잖아. 앞에서 배운 "나한테 달린 것과 달리지 않은 것을 구별해라", 이게 바로 노예였던 에픽테토스가 한 말이야.' });
    const cx0 = ML + 0.6, cw = 0.32, gap = 0.95, n = 8, top = 2.75, h = 2.3;
    mark(s, 'roof'); box(s, cx0 - 0.35, top - 0.45, (n - 1) * gap + cw + 0.7, 0.32, { fill: C.card2, line: C.white, lt: 30 });
    for (let i = 0; i < n; i++) { mark(s, `c${i}`); box(s, cx0 + i * gap, top, cw, h, { fill: C.card, line: C.white, lt: 35 }); }
    mark(s, 'base'); box(s, cx0 - 0.35, top + h, (n - 1) * gap + cw + 0.7, 0.22, { fill: C.card2, line: C.white, lt: 30 });
    mark(s, 'lab'); tx(s, '스토아 = 기둥이 늘어선 **지붕 있는 복도**', ML, 5.5, LW, 0.5, { size: 23 });
    mark(s, 'who'); tx(s, [r('노예 출신 '), r('에픽테토스', { color: C.yellow }), r('부터 로마 황제 '), r('마르쿠스 아우렐리우스', { color: C.yellow }), r('까지')], ML, 6.25, LW, 0.5, { size: 19 });
    mark(s, 'link'); tx(s, '앞에서 배운  "**달린 것**과 **달리지 않은 것**" = 에픽테토스의 말', ML, 6.95, LW, 0.5, { size: 21 });
    plan(s, { clicks: [
      { cue: '기둥 복도', steps: [['base', 'wipe', 0, { dir: 'l', dur: 500 }], ...seqs(range('c', n), 'rise', 200, 90), ['roof', 'drop', 1000, { by: 0.1 }], ['lab', 'slideL', 1400]] },
      { cue: '노예부터 황제까지', steps: [['who', 'slideL', 0]] },
      { cue: '앞에서 배운 것', steps: [['link', 'pop', 0]] },
    ] });
  }

  // 에피쿠로스 vs 스토아(+ 2028 예시문항)
  {
    const s = content({ kicker: '03  비교', title: '**평온**은 같고, **방법**은 다름', page: pg('s03'), full: true,
      notes: '둘 다 헬레니즘 시대, 전쟁이 계속되던 때 마음의 평온을 행복으로 봤어. 이성도 둘 다 중시해.\n차이! 에피쿠로스는 고통이 없는 평온 아타락시아, 쾌락이 최고선. 스토아는 정념이 없는 부동심 아파테이아, 쾌락은 멀리해.\n"쾌락을 최고선으로 본 쪽"은 에피쿠로스뿐이야. 2028 수능 예시문항 1번은 아리스토텔레스랑 에피쿠로스를 비교했어. 둘 다 이성을 중시한다는 게 공통점이었고.' });
    const fs = 1.2;
    mark(s, 'f0'); face_(s, 'epicurus', ML, 2.2, fs); tx(s, '에피쿠로스', ML + fs + 0.2, 2.45, 3, 0.6, { size: 26, color: C.yellow });
    mark(s, 'f1'); face_(s, 'zeno', W - ML - fs, 2.2, fs); tx(s, '스토아학파', W - ML - fs - 3.2, 2.45, 3, 0.6, { size: 26, color: C.yellow, align: 'right' });
    const R = [['평온', '고통 없음 **아타락시아**', '정념 없음 **아파테이아**'], ['쾌락', '**최고선**(정신적·지속적)', '멀리함(**금욕**)'], ['욕구', '필수적 욕구만 채움', '우리에게 달린 것에 집중']];
    R.forEach(([k, a, b], i) => {
      const y = 3.75 + i * 0.85;
      mark(s, `r${i}`);
      line(s, ML, y + 0.72, W - ML, y + 0.72, { color: C.white, w: 0.8, t: 70 });
      tx(s, k, W / 2 - 0.9, y, 1.8, 0.65, { size: 21, align: 'center', color: C.sub, valign: 'middle' });
      tx(s, a, ML, y, W / 2 - ML - 1.0, 0.65, { size: 22, valign: 'middle' });
      tx(s, b, W / 2 + 1.0, y, W / 2 - ML - 1.0, 0.65, { size: 22, valign: 'middle', align: 'right' });
    });
    mark(s, 'com'); tx(s, '공통  헬레니즘 시대 · **마음의 평온** · 이성 중시', ML, 6.45, FW, 0.5, { size: 23, align: 'center' });
    mark(s, 'exam'); tx(s, '2028 수능 예시문항 1번 = 아리스토텔레스 vs 에피쿠로스 (공통점: 이성 중시)', ML, 7.15, FW, 0.45, { size: 18, color: C.sub, align: 'center' });
    plan(s, { auto: [['f0', 'slideL', 400], ['f1', 'slideR', 400]], clicks: [
      ...range('r', 3).map((g, i) => ({ cue: R[i][0], steps: [[g, 'rise', 0]] })),
      { cue: '공통점', steps: [['com', 'pop', 0], ['exam', 'fade', 500]] },
    ] });
  }

  // 아퀴나스·칸트
  {
    const s = content({ kicker: '03  개념 04   ●○○ 기본 개념', title: '**아퀴나스**와 **칸트**', page: pg('k0304'), full: true,
      notes: '아퀴나스는 중세 사람이야. 이성으로 얻는 현세의 행복은 불완전한 행복이고, 신과 하나가 되는 게 완전한 행복이야. 그건 인간 힘만으로는 안 되고 신의 은총이 필요해.\n칸트는 선의지, 의무 의식. 도덕 법칙을 지키면 행복을 누릴 자격이 생겨. 행복을 도덕의 동기로 삼으면 안 돼.\n함정: "결과로 생기는 쾌락이 도덕의 기준"은 칸트가 아니라 공리주의. "인간 힘만으로 완전한 행복"은 아퀴나스 X.' });
    const cw = (FW - 0.4) / 2;
    const T = [['aquinas', '아퀴나스', '중세', [['불완전한 행복', '현세에서 이성으로 · 자연적 덕'], ['완전한 행복', '**신과 하나 됨** · 신의 은총 필요']]], ['kant', '칸트', '근대', [['선의지 · 의무 의식', '옳기 때문에 옳은 일을 함'], ['도덕 법칙을 지킴', '→ 행복을 누릴 **자격**']]]];
    T.forEach(([f, n, era, rows], i) => {
      const x = ML + i * (cw + 0.4);
      mark(s, `h${i}`);
      face_(s, f, x, 2.2, 1.15);
      tx(s, [r(n, { color: C.yellow }), r(`  ${era}`, { fontSize: 18, color: C.sub })], x + 1.35, 2.45, cw - 1.35, 0.6, { size: 28 });
      rows.forEach(([a, b], j) => {
        mark(s, `r${i}${j}`);
        const y = 3.65 + j * 1.25;
        card(s, x, y, cw, 1.05, { active: j === 1 });
        tx(s, a, x + 0.3, y + 0.08, cw - 0.6, 0.45, { size: 21 });
        tx(s, b, x + 0.3, y + 0.53, cw - 0.6, 0.45, { size: 18, color: C.sub });
        ct(s, `핵심 주장 ${[['2', '1·3'], ['1', '2·3']][i][j]}`, x + cw - 1.75, y + 0.12, 1.5, 'right');
      });
    });
    mark(s, 'trap'); tx(s, '"결과로 생기는 쾌락이 도덕의 기준" → 칸트 **X** (공리주의임)', ML, 6.4, FW, 0.5, { size: 21 });
    plan(s, { auto: [['h0', 'slideL', 400], ['h1', 'slideR', 500]], clicks: [
      { cue: '아퀴나스', steps: [['r00', 'rise', 0], ['r01', 'rise', 350]] },
      { cue: '칸트', steps: [['r10', 'rise', 0], ['r11', 'rise', 350]] },
      { cue: '함정', steps: [['trap', 'pop', 0]] },
    ] });
  }

  sourceSlide(content, { kicker: '03  개념 04   아퀴나스 · 칸트', page: pg('k0304'), face: 'kant', name: '칸트', claim: '3', title: '**아퀴나스**와 **칸트**  원전과 기출 O/X',
    quote: '도덕은 본래\n우리가 어떻게 행복하게 될 것인가에 대한 가르침이 아니라,\n우리가 어떻게 행복을 누릴 자격이 있게 될 것인가에 대한\n가르침이다.',
    from: '칸트, 『실천 이성 비판』을 바탕으로 새로 옮김', keys: ['행복을 누릴 자격'], gist: '도덕 법칙의 실천 → **행복을 누릴 자격**.',
    ox: [
      ['완전한 행복은 신의 은총 없이 인간의 힘만으로 얻을 수 있다.', 'X', '신의 은총이 필요함.', '아퀴나스'],
      ['도덕 법칙을 지키는 것은 행복을 누릴 자격을 준다.', 'O', '', '칸트'],
      ['행위의 결과로 생기는 쾌락이 도덕 판단의 기준이다.', 'X', '쾌락·결과를 기준으로 삼는 것은 공리주의임.', '칸트']],
    notes: '원전은 내가 읽어 줄게. 노란 말이 핵심어야. 그다음 O/X는 손으로 먼저 표시하고 같이 확인하자.\n원전은 칸트. 도덕은 행복해지는 법이 아니라 행복을 누릴 "자격"을 갖추는 법. 아퀴나스는 교재에 원전이 없어서 O/X만.\n아퀴나스 = 신, 은총, 완전한 행복(교재 O/X: "신과 하나가 되는 것이 최고의 행복이다" → O). 칸트 = 의무, 도덕 법칙, 자격. 결과·쾌락이 나오면 공리주의(다음에 배울 벤담·밀).' });

  // ★ 썰: 칸트의 산책
  story(content, {
    kicker: '03  사상가 이야기', page: pg('k0304'), title: '칸트는 **걸어 다니는 시계**', face: 'kant', name: '칸트',
    lines: [
      { text: '평생 고향 쾨니히스베르크를 거의 떠나지 않음.\n매일 **같은 시각**에 같은 길을 산책했다고 전해짐.', cue: '매일 같은 산책', h: 1.0 },
      { text: '그래서 동네 사람들이 칸트를 보고\n**시계를 맞췄다**는 이야기가 있음.', cue: '시계를 맞춤', h: 1.0 },
      { text: '"하고 싶어서"가 아니라\n"해야 하니까" 지키는 규칙', cue: '규칙의 사람', h: 1.0, sub: true },
    ],
    link: '앞에서 배운  **의무 의식**, 산책까지 규칙대로 산 사람',
    notes: '칸트 사상 배웠으니 썰 하나.\n칸트는 평생 고향 쾨니히스베르크를 거의 안 떠났고, 매일 정해진 시각에 같은 길을 산책해서 동네 사람들이 칸트를 보고 시계를 맞췄다는 이야기가 전해져. (정확한 시각은 이야기마다 달라.)\n앞에서 배운 칸트 사상도 딱 이래. 하고 싶어서가 아니라 해야 하니까, 의무 의식에서 나온 행동만 도덕적 가치가 있어.\n그리고 도덕은 "어떻게 행복해질까"가 아니라 "어떻게 행복을 누릴 자격을 갖출까"를 가르쳐.\n(아퀴나스 썰) 아퀴나스는 덩치가 크고 말이 없어서 친구들이 "벙어리 황소"라고 놀렸대. 그런데 스승이 "이 황소의 울음소리가 온 세상에 울릴 것"이라고 했다는 이야기가 전해져.',
  });

  coreSlide(content, { kicker: '03  개념 05   ●○○ 기본 개념', page: pg('k0305'), face: 'bentham', title: '벤담  쾌락의 **양**',
    rows: [['공리의 원리', '쾌락 = 선, 고통 = 악. 쾌락을 늘리고 고통을 줄이는 행위가 옳음', '1'],
      ['최대 행복', '**최대 다수의 최대 행복** · 사회 전체의 행복 = 개인 행복의 **총합**', '2'],
      ['쾌락의 양', '질의 차이는 없음 → 강도·지속성·확실성 등으로 **계산**', '3'],
      ['정책과 법', '공동체의 행복을 늘리는 방향이어야 정당함', '4'],
      ['평등한 계산', '모든 사람은 똑같이 **한 사람**으로 계산', '5'],
      ['결과로 판단', '옳고 그름은 행위가 낳는 **결과**로 판단', '6']],
    notes: '이제 근대 영국, 공리주의. 공리 = 유용함, 쓸모.\n벤담: 쾌락은 좋은 것, 고통은 나쁜 것. 쾌락을 늘리고 고통을 줄이면 옳은 행위. 개인만이 아니라 사회 전체, 최대 다수의 최대 행복.\n쾌락은 양만 다르니까 계산할 수 있어. 계산할 때 왕이든 노예든 똑같이 한 사람.\n칸트는 동기, 벤담은 결과! 이 대비가 시험에 나와. 자, 진짜 계산해 보자.' });

  // 벤담의 쾌락 계산 — 합계가 하나씩 쌓임
  {
    const s = content({ kicker: '03  개념 05   벤담', title: '벤담처럼 **쾌락 계산**해 보자!', page: pg('k0305'),
      notes: '상황: 내가 미리 부른 택시를 탔는데, 아이 둘 데리고 급히 병원 가야 하는 사람이 택시를 찾고 있어. 양보할까?\n벤담은 관련된 모든 사람의 쾌락과 고통을 다 더하고 빼. (클릭하며 하나씩) 아이와 보호자가 빨리 가는 쾌락 +8, 내 뿌듯함 +3, 내가 다시 기다리는 불편 -3, 기다릴 친구의 불편 -2.\n합계 +6. 양보하는 게 옳아. 핵심: 결과로 판단, 모든 사람은 똑같이 한 사람으로 계산. 숫자는 가상의 크기야.' });
    mark(s, 'sit'); tx(s, '내가 잡은 택시, 아픈 아이를 데리고\n급히 병원에 가야 하는 사람에게 **양보할까?**', ML, 2.2, LW, 0.9, { size: 21, lsm: 1.2 });
    const R = [['아이와 보호자가 빨리 병원에 감', '+8'], ['남을 도운 나의 뿌듯함', '+3'], ['다른 택시를 기다리는 나의 불편', '−3'], ['약속 장소에서 더 기다릴 친구의 불편', '−2']];
    R.forEach(([t, v], i) => {
      const y = 3.3 + i * 0.68;
      mark(s, `r${i}`);
      tx(s, t, ML, y, LW - 1.4, 0.6, { size: 20, valign: 'middle' });
      tx(s, v, ML + LW - 1.3, y, 1.3, 0.6, { size: 26, align: 'right', valign: 'middle', color: v.startsWith('+') ? C.yellow : C.white });
    });
    mark(s, 'sum');
    line(s, ML, 6.1, ML + LW, 6.1, { color: C.white, w: 2 });
    tx(s, '양보할 때 합계', ML, 6.2, 4, 0.7, { size: 23, valign: 'middle' }); ct(s, '핵심 주장 3', ML + 2.15, 6.42);
    tx(s, '+6', ML + LW - 1.6, 6.2, 1.6, 0.7, { size: 40, align: 'right', valign: 'middle', color: C.yellow });
    mark(s, 'pt'); tx(s, '모든 사람은 **똑같이 한 사람**으로 계산 · 옳고 그름은 **결과**로 판단', ML, 7.05, LW, 0.5, { size: 19 }); ct(s, '핵심 주장 5·6', ML, 7.5);
    plan(s, { auto: [['sit', 'rise', 400]], clicks: [
      ...range('r', 4).map((g, i) => ({ cue: R[i][1], steps: [[g, 'slideL', 0]] })),
      { cue: '합계 +6', steps: [['sum', 'pop', 0, { from: 0.4 }], ['pt', 'fade', 600]] },
    ] });
  }

  sourceSlide(content, { kicker: '03  개념 05   벤담', page: pg('k0305'), face: 'bentham', name: '벤담',
    claim: '1', quote: '자연은 인류를 고통과 쾌락이라는\n두 군주의 지배 아래에 두었다.\n우리가 무엇을 해야 할지 알려 주고 무엇을 할지\n결정하는 것은 오직 이 둘뿐이다.',
    from: '벤담, 『도덕과 입법의 원리 서설』을 바탕으로 새로 옮김', keys: ['고통과 쾌락', '두 군주'], gist: '쾌락과 고통이 행위의 기준 → 쾌락은 **계산**할 수 있음.',
    ox: [['쾌락은 수량화하여 계산할 수 있다.', 'O', ''],
      ['사회 전체의 행복은 개인 행복의 총합이다.', 'O', ''],
      ['행위의 옳고 그름은 결과가 아니라 동기로 판단해야 한다.', 'X', '결과로 판단함. 동기를 중시한 것은 칸트임.'],
      ['쾌락에는 질적 차이가 있으므로 고상한 쾌락을 추구해야 한다.', 'X', '쾌락의 질적 차이는 밀임.']],
    notes: '원전은 내가 읽어 줄게. 노란 말이 핵심어야. 그다음 O/X는 손으로 먼저 표시하고 같이 확인하자.\n원전: 쾌락과 고통이 두 임금처럼 우리를 다스린다. 그러니 쾌락이 행위의 기준이고, 계산할 수 있다는 거야. 아까 택시 양보 계산 기억나지?' });

  // ★ 썰: 벤담의 유해(쾌락 계산 뒤)
  story(content, {
    kicker: '03  사상가 이야기', page: pg('k0305'), title: '지금도 **런던 대학에 있는** 철학자', face: 'bentham', name: '벤담',
    lines: [
      { text: '죽기 전 "내 몸을 보존해서 전시해 달라"는\n유언을 남김.', cue: '유언', h: 1.0 },
      { text: '지금도 런던 대학(UCL)에\n옷을 입은 채 **앉아 있음**. (머리는 밀랍 모형)', cue: '오토 아이콘', h: 1.0 },
      { text: '죽어서도 쓸모 있게!\n모든 것을 쾌락과 고통으로 **계산**한 사람', cue: '계산하는 사람', h: 1.0 },
    ],
    link: '앞에서 한  쾌락 **계산**, 자기 몸까지 계산에 넣은 사람',
    notes: '벤담 썰 하나.\n벤담은 죽기 전에 자기 몸을 해부해서 연구에 쓰고, 뼈대에 옷을 입혀 보존해 달라고 유언했어. 그래서 지금도 런던 대학(UCL)에 앉아 있어. 진짜 머리는 보존이 잘 안 돼서 지금은 밀랍 모형이야. 이걸 "오토 아이콘"이라고 불러.\n죽어서도 쓸모 있게, 이게 벤담다운 계산이야. 벤담은 모든 걸 쾌락과 고통의 양으로 계산했거든.\n앞에서 우리가 택시 양보로 쾌락 계산 했지? 벤담은 자기 몸까지 계산에 넣은 거야.',
  });

  coreSlide(content, { kicker: '03  개념 05   ●○○ 기본 개념', page: pg('k0305'), face: 'mill', title: '밀  쾌락의 **질**',
    rows: [['질적 공리주의', '공리의 원리는 받아들임 + 쾌락에는 **질**의 차이도 있음', '1'],
      ['정신적 쾌락', '지적·도덕적 쾌락이 감각적 쾌락보다 높음 → 인간의 **존엄성** 감각', '2'],
      ['돼지와 소크라테스', '만족한 돼지보다 **불만족한 인간**이 나음', '3'],
      ['자기희생', '그 자체로 선이 아님 → 행복의 총합을 늘릴 때만 가치', '4'],
      ['질을 가리는 기준', '두 쾌락을 **모두 경험한 사람**이 고르는 쪽', '5'],
      ['내적 제재', '처벌보다 의무를 어겼을 때의 **양심**의 가책을 중시', '6']],
    notes: '밀도 공리주의자. 벤담 제자의 아들이야(아버지 제임스 밀이 벤담 친구).\n그런데 쾌락에 질이 있다고 봤어. 게임 1시간 vs 좋은 책 1시간, 양이 같아도 질이 달라.\n누가 정해? 둘 다 해 본 사람이 고르는 쪽. 그리고 사람을 도덕적으로 만드는 힘은 처벌보다 양심.\n(썰) 세 살에 그리스어를 배운 영재였는데, 스무 살에 마음의 위기가 와서 시를 읽으며 회복했대(밀 『자서전』). 계산만으론 안 되는 정신의 즐거움을 이때 깨달은 거야.' });

  // 벤담 vs 밀
  {
    const s = content({ kicker: '03  개념 05   ●○○ 기본 개념', title: '**양**의 벤담, **질**의 밀', page: pg('k0305'), full: true,
      notes: '벤담과 밀 둘 다 공리주의. "최대 다수의 최대 행복", 결과로 판단하는 것도 같아.\n차이는 쾌락을 양으로만 보느냐(벤담), 질까지 보느냐(밀).\n밀: "만족한 돼지보다 불만족한 인간이, 만족한 바보보다 불만족한 소크라테스가 낫다." 두 쾌락을 다 겪어 본 사람이 고르는 쪽이 질 높은 쾌락이야.\n(밀 썰) 밀은 아버지한테 세 살 때부터 그리스어를 배운 영재였는데, 스무 살에 마음이 무너지는 위기를 겪고 시를 읽으며 회복했대. 그때 계산만으로는 행복을 다 설명할 수 없다는 걸 느꼈대. 그래서 "쾌락에도 질이 있다".' });
    const fs = 1.4;
    mark(s, 'f0'); face_(s, 'bentham', ML, 2.15, fs); tx(s, '벤담', ML + fs + 0.25, 2.35, 3, 0.6, { size: 28, color: C.yellow });
    tx(s, '양적 공리주의', ML + fs + 0.25, 2.95, 3, 0.45, { size: 18, color: C.sub });
    mark(s, 'f1'); face_(s, 'mill', W - ML - fs, 2.15, fs); tx(s, '밀', W - ML - fs - 3.25, 2.35, 3, 0.6, { size: 28, color: C.yellow, align: 'right' });
    tx(s, '질적 공리주의', W - ML - fs - 3.25, 2.95, 3, 0.45, { size: 18, color: C.sub, align: 'right' });
    mark(s, 'b1'); bubble(s, '만족한 돼지보다 **불만족한 인간**이,\n만족한 바보보다 **불만족한 소크라테스**가 낫다.', W / 2 - 2.0, 3.75, 6.95, 1.1, { size: 19, tail: 'r' }); ct(s, '밀 핵심 주장 2·3', W / 2 - 2.0, 4.9, 6.95, 'right');
    mark(s, 'a'); tx(s, '쾌락의 **양**만 계산\n강도 · 지속성 · 범위 …', ML, 3.75, 4.0, 1.1, { size: 20, lsm: 1.2 }); ct(s, '벤담 핵심 주장 3', ML, 4.88, 2.5);
    mark(s, 'com');
    card(s, ML, 5.3, FW, 1.25, { active: true });
    tx(s, '공통', ML + 0.35, 5.3, 1.2, 1.25, { size: 21, color: C.sub, valign: 'middle' });
    tx(s, '공리의 원리 · **최대 다수의 최대 행복** · 행위의 **결과**로 판단', ML + 1.5, 5.3, FW - 1.8, 1.25, { size: 23, valign: 'middle' }); ct(s, '벤담 핵심 주장 1·2·6 · 밀 핵심 주장 1', ML + FW - 4.2, 5.36, 4.0, 'right');
    mark(s, 'trap'); tx(s, '"쾌락의 질적 차이를 중시" → 벤담 **X**, 밀 O', ML, 6.85, FW, 0.5, { size: 21 });
    plan(s, { auto: [['f0', 'slideL', 400], ['f1', 'slideR', 400]], clicks: [
      { cue: '벤담: 양', steps: [['a', 'slideL', 0]] },
      { cue: '밀: 질', steps: [['b1', 'pop', 0]] },
      { cue: '공통점', steps: [['com', 'rise', 0]] },
      { cue: '함정', steps: [['trap', 'pop', 0], ['trap', 'teeter', 600]] },
    ] });
  }

  sourceSlide(content, { kicker: '03  개념 05   밀', page: pg('k0305'), face: 'mill', name: '밀',
    claim: '3', quote: '만족한 돼지보다 불만족한 인간이 되는 것이 낫고,\n만족한 바보보다 불만족한 소크라테스가 되는 것이 낫다.',
    from: '밀, 『공리주의』를 바탕으로 새로 옮김', keys: ['불만족한 인간', '불만족한 소크라테스'], gist: '쾌락의 **질**을 따지는 질적 공리주의.',
    ox: [['쾌락의 양뿐 아니라 질도 고려해야 한다.', 'O', ''],
      ['정신적 쾌락은 감각적 쾌락보다 질적으로 더 높다.', 'O', ''],
      ['쾌락의 양이 같다면 어떤 쾌락을 택하든 가치가 같다.', 'X', '양이 같아도 질이 높은 쾌락이 더 바람직함.'],
      ['모든 쾌락은 질적으로 같으므로 양만 비교하면 된다.', 'X', '벤담의 입장임.']],
    notes: '원전은 내가 읽어 줄게. 노란 말이 핵심어야. 그다음 O/X는 손으로 먼저 표시하고 같이 확인하자.\n이 문장은 시험에 정말 자주 나와. "돼지", "소크라테스"가 보이면 바로 밀.\n질이 높은지는 누가 정해? 두 쾌락을 다 겪어 본 사람이 고르는 쪽(교재 원전 두 번째).' });

  // 서양 사상가 비교표
  {
    const s = content({ kicker: '03  정리', title: '서양 사상가 **한 장 비교**', page: pg('k0305'), full: true,
      notes: '서양 사상가 한 번에 정리. 행복이란 무엇인지, 쾌락을 어떻게 보는지 두 칸만 기억해도 선지 대부분 걸러져.' });
    const rows = [['아리스토텔레스', '덕에 따른 영혼의 활동', '목적이 아님'], ['에피쿠로스', '고통 없는 평온(아타락시아)', '**최고선**(정신적·지속적)'], ['스토아학파', '정념 없는 부동심(아파테이아)', '멀리함(금욕)'], ['아퀴나스', '신과의 합일', '적절하면 선'], ['칸트', '도덕 실천 → 행복할 자격', '도덕의 기준 아님'], ['벤담 · 밀', '최대 다수의 최대 행복', '쾌락 = 선 (**양** / **질**)']];
    const cw = [2.9, 4.9, FW - 7.8], y0 = 2.2, rh = 0.74;
    mark(s, 'hd');
    ['사상가', '행복이란', '쾌락에 대한 태도'].forEach((t, i) => tx(s, t, ML + cw.slice(0, i).reduce((a, b) => a + b, 0) + 0.2, y0, cw[i], 0.55, { size: 19, color: C.sub, valign: 'middle' }));
    line(s, ML, y0 + 0.6, W - ML, y0 + 0.6, { color: C.white, w: 1.5, t: 30 });
    rows.forEach((row, ri) => {
      const y = y0 + 0.7 + ri * rh;
      mark(s, `r${ri}`);
      row.forEach((v, ci) => tx(s, v, ML + cw.slice(0, ci).reduce((a, b) => a + b, 0) + 0.2, y, cw[ci] - 0.2, rh, { size: ci ? 20 : 22, valign: 'middle', color: ci === 0 ? C.yellow : C.white }));
      line(s, ML, y + rh, W - ML, y + rh, { color: C.white, w: 0.8, t: 75 });
    });
    plan(s, { auto: [['hd', 'fade', 400], ...seqs(range('r', 6), 'slideL', 600, 160)] });
  }

  // 동양의 행복론
  {
    const s = content({ kicker: '03  개념 06   ●●○ 빈출', title: '동양의 **행복론**', page: pg('k0306'), full: true,
      notes: '동양은 세 개 + 하나. 유교는 선한 본성을 넓혀 인(仁)을 실천. "내가 원하지 않는 것을 남에게 하지 말라", 이게 서(恕).\n불교는 모든 것이 서로 의존해 생겨난다는 연기를 깨달아서 집착을 버리고 해탈.\n도가는 억지로 꾸미지 않고 자연 그대로, 무위자연. 물처럼 다투지 않고 낮은 곳에, 상선약수.\n정약용은 열복(높은 관직, 부귀)과 청복(소박한 맑은 삶) 둘 다 행복으로 봤지만 청복이 더 참된 행복.\n(썰) 석가모니는 왕자였는데 성문 밖에서 노인, 병자, 죽은 사람을 처음 보고 출가했다는 이야기가 있어. 그래서 생로병사가 고통의 출발점.\n노자는 국경 관문지기가 가르침을 남겨 달라고 하자 5천 자를 써 주고 떠났다는 전설이 있어. 그게 『도덕경』.\n정약용은 강진 유배지에서 18년 동안 500권 넘게 책을 썼어. 청복은 그런 사람이 한 말이라 더 와닿지.' });
    const T = [['confucius', '유교', '공자 · 맹자', '선한 본성 → **인(仁)** 실천', '서(恕) · 극기복례'], ['buddha', '불교', '석가모니', '**연기** 깨달음 → 집착 버림', '해탈 · 자비'], ['laozi', '도가', '노자 · 장자', '**무위자연**', '상선약수 · 소국과민']];
    const cw = (FW - 0.6) / 3;
    T.forEach(([f, n, who, k1, k2], i) => {
      const x = ML + i * (cw + 0.3);
      mark(s, `c${i}`);
      card(s, x, 2.2, cw, 3.75, { active: true });
      face_(s, f, x + cw / 2 - 0.65, 2.4, 1.3);
      tx(s, n, x, 3.8, cw, 0.6, { size: 28, align: 'center', color: C.yellow });
      tx(s, who, x, 4.35, cw, 0.4, { size: 16, align: 'center', color: C.sub });
      tx(s, k1, x + 0.2, 4.8, cw - 0.4, 0.45, { size: 20, align: 'center' });
      tx(s, k2, x + 0.2, 5.25, cw - 0.4, 0.4, { size: 17, align: 'center', color: C.sub });
      ct(s, `핵심 주장 ${['1·2·3', '2·3·4', '1·3·4'][i]}`, x, 5.63, cw, 'center');
    });
    mark(s, 'jy');
    face_(s, 'jeongyakyong', ML, 6.05, 1.15);
    tx(s, [r('정약용  ', { color: C.yellow }), r('열복(관직·부귀)과 청복(소박한 맑은 삶) 모두 행복', { breakLine: true }), r('청복이 더 참된 행복', { color: C.yellow })], ML + 1.4, 6.05, FW - 1.4, 1.15, { size: 21, valign: 'middle' });
    ct(s, '정약용 핵심 주장 1·2', ML + FW - 2.6, 6.15, 2.6, 'right');
    plan(s, { clicks: [
      ...range('c', 3).map((g, i) => ({ cue: T[i][1], steps: [[g, 'rise', 0]] })),
      { cue: '정약용', steps: [['jy', 'slideL', 0]] },
    ] });
  }

  coreSlide(content, { kicker: '03  개념 06   유교', page: pg('k0306'), face: 'confucius', title: '유교  **인(仁)**을 실천하는 삶', art: 'circles', artAt: 1,
    rows: [['선한 본성', '하늘에서 받은 선한 본성을 넓혀 사랑의 덕 **인(仁)** 실천', '1'],
      ['극기복례', '사사로운 욕심을 이기고 예를 회복함 · 가정의 **효**에서 시작해 사회로', '2'],
      ['서(恕)', '"내가 원하지 않는 것을 남에게 하지 말라"', '3'],
      ['도덕적 즐거움', '배움 · 벗 · 군자의 인격에서 오는 기쁨 > 물질적 풍요', '4'],
      ['정명 · 대동 사회', '각자 역할을 다하며 모두 더불어 사는 공동체', '5'],
      ['군자삼락(맹자)', '부모 형제가 무탈함 · 부끄럽지 않음 · 인재를 가르침', '6']],
    notes: '유교부터 하나씩. 공자, 맹자.\n사람은 착하게 태어났어(선한 본성). 이걸 넓혀서 사람을 사랑하는 인(仁)을 실천하는 게 행복한 삶.\n인은 어디서 시작? 집에서 부모님께 효도하는 것부터, 이웃, 사회로 넓혀 가(오른쪽 그림).\n서(恕): 내가 싫은 건 남한테도 하지 마. 물질보다 도덕적인 삶이 중요. 맹자의 군자삼락도 알아 두자.\n(맹자 썰은 04 정주 환경에서 맹모삼천지교로.)' });

  sourceSlide(content, { kicker: '03  개념 06   유교', page: pg('k0306'), face: 'confucius', name: '공자',
    title: '**유교**  원전과 기출 O/X',
    claim: '4', quote: '배우고 때때로 익히면 기쁘지 않은가?\n벗이 먼 곳에서 찾아오면 즐겁지 않은가?\n남이 나를 알아주지 않아도 성내지 않으면 군자가 아닌가?',
    from: '『논어』 학이편을 바탕으로 새로 옮김', keys: ['배우고 때때로 익히면', '벗이 먼 곳에서 찾아오면', '성내지 않으면'], gist: '배움 · 좋은 인간관계 · **도덕적 인격**에서 오는 즐거움.',
    ox: [['타고난 선한 본성을 바탕으로 사랑의 덕인 인을 실천해야 한다.', 'O', ''],
      ['자신이 원하지 않는 것을 남에게 시키지 말아야 한다.', 'O', ''],
      ['인간은 타고난 이기적 본성을 후천적 노력으로 바로잡아야 한다.', 'X', '성악설은 순자. 공자·맹자는 선한 본성.'],
      ['경제적 풍요를 이루는 것이 가장 중요한 행복의 조건이다.', 'X', '물질보다 도덕적 삶을 중시했음.']],
    notes: '원전은 내가 읽어 줄게. 노란 말이 핵심어야. 그다음 O/X는 손으로 먼저 표시하고 같이 확인하자.\n『논어』 첫 문장이야. 공부하면 기쁘다… 너희는 아직 동의 안 하겠지만.\n2번 = 서(恕). 3번 순자 함정 조심.' });
  coreSlide(content, { kicker: '03  개념 06   불교', page: pg('k0306'), face: 'buddha', title: '불교  집착을 버리고 **해탈**', art: 'pratitya', artAt: 1,
    rows: [['고통의 원인', '삶은 생로병사의 고통 · 원인은 **무지와 집착**', '1'],
      ['연기', '모든 것은 서로 의존해 생기고 사라짐 → 무상 · 무아', '2'],
      ['해탈 · 열반', '"나"에 대한 집착을 버리는 수행(팔정도) → 윤회에서 벗어남', '3'],
      ['자비', '모두 연결되어 있음 → 남의 고통을 내 고통처럼', '4'],
      ['뗏목의 비유', '강을 건넜으면 뗏목은 내려놓음 → 가르침에도 집착하지 않음', '5'],
      ['불성', '모든 사람은 부처가 될 수 있는 본성을 지님', '6']],
    notes: '불교, 석가모니.\n삶은 늙고 병들고 죽는 고통으로 가득해. 원인은 모든 게 변한다는 걸 모르는 무지, 그리고 집착.\n연기(오른쪽 그림): 꽃 한 송이도 씨앗, 흙, 물, 햇빛이 모여서 피어. 혼자 있는 건 없어. 그러니 영원한 것도, 고정된 "나"도 없어.\n집착을 버리면 해탈. 다 연결돼 있으니 남의 고통을 내 고통처럼, 자비.\n(썰) 왕자 싯다르타가 성문 밖에서 노인, 병자, 죽은 사람을 보고 출가했다는 이야기가 전해져(사문유관).' });

  sourceSlide(content, { kicker: '03  개념 06   불교', page: pg('k0306'), face: 'buddha', name: '석가모니',
    title: '**불교**  원전과 기출 O/X',
    claim: '2', quote: '이것이 있으므로 저것이 있고,\n이것이 생기므로 저것이 생긴다.\n이것이 없으므로 저것이 없고,\n이것이 사라지므로 저것이 사라진다.',
    from: '초기 불교 경전의 연기 설명을 바탕으로 새로 옮김', keys: ['이것이 있으므로 저것이 있고'], gist: '모든 것은 서로 의존함(**연기**) → 집착을 버리고 **자비**를 실천함.',
    ox: [['연기를 깨달아 자비를 실천해야 한다.', 'O', ''],
      ['고통의 근본 원인은 무지와 집착이다.', 'O', ''],
      ['"나"라는 의식을 찾아 굳게 지켜야 행복하다.', 'X', '고정된 "나"에 대한 집착을 버려야 함.'],
      ['선행으로 다시 인간으로 태어나면 고통이 끝난다.', 'X', '윤회 자체에서 벗어나는 것(해탈)이 이상임.']],
    notes: '원전은 내가 읽어 줄게. 노란 말이 핵심어야. 그다음 O/X는 손으로 먼저 표시하고 같이 확인하자.\n연기: 이게 있어서 저게 있다. 혼자 있는 건 없어. 그러니 "나"에 집착할 것도 없고, 남과 더불어 사는 자비로 이어져.\n4번 함정: 다시 태어나는 게 목표가 아니라 윤회에서 벗어나는 해탈이 목표.' });
  coreSlide(content, { kicker: '03  개념 06   도가', page: pg('k0306'), face: 'laozi', title: '도가  **무위자연**', art: 'water', artAt: 2,
    rows: [['무위자연', '도(道)에 따라 억지로 꾸미지 않고 자연 그대로 삶', '1'],
      ['인위 비판', '인·예 같은 규범, 지나친 지식과 욕심이 오히려 본성을 해침', '2'],
      ['상선약수', '물처럼 다투지 않고(**부쟁**) 낮은 곳에 머묾(**겸허**)', '3'],
      ['소국과민', '작은 나라에 적은 백성이 소박하게 사는 이상 사회', '4'],
      ['지족', '만족할 줄 아는 사람은 늘 넉넉함', '5'],
      ['소요유(장자)', '얽매임 없이 노니는 정신적 자유', '6']],
    notes: '도가, 노자와 장자.\n무위자연: 억지로 하지 말고 자연 그대로. 유교가 강조한 인·예 같은 규범도 오히려 사람을 어지럽힌다고 봤어. 유교랑 반대!\n상선약수(오른쪽 그림): 물은 다투지 않고 낮은 데로 흘러. 그렇게 겸손하게.\n이상 사회는 작은 나라, 적은 백성, 소국과민.\n(썰) 노자가 국경 관문을 지날 때 관문지기 부탁으로 5천 자를 써 주고 떠났는데 그게 『도덕경』이라는 이야기가 『사기』에 전해져.' });
  coreSlide(content, { kicker: '03  개념 06   정약용', page: pg('k0306'), face: 'jeongyakyong', title: '정약용  **열복**과 **청복**', art: 'jeong', artAt: 1, gap: 0.5,
    rows: [['열복(熱福)', '높은 관직에 올라 권력과 부귀를 누리는 세속적인 행복 → 누구나 원해서 다툼이 생기기 쉬움', '1·2'],
      ['청복(淸福)', '자연 속에서 소박하게 살며 누리는 맑은 마음의 평화 → 얻기 어렵지만 더 **참된 행복**', '1·2'],
      ['함정', '"열복만 행복으로 보고 청복은 부정했다" → **X**. 둘 다 행복으로 인정함', '']],
    notes: '우리나라 조선 후기 정약용. 행복을 두 가지로 나눴어.\n열복: 뜨거울 열, 높은 벼슬하고 잘사는 행복. 청복: 맑을 청, 자연 속에서 소박하게 사는 행복.\n둘 다 행복이지만 청복이 더 참된 행복. 열복은 다들 원해서 다툼이 생겨.\n(썰) 정약용은 1801년 신유박해로 강진에 18년 유배됐는데, 거기서 『목민심서』 등 500여 권을 썼어. 그래서 청복 이야기가 더 와닿지.' });

  sourceSlide(content, { kicker: '03  개념 06   도가 · 정약용', page: pg('k0306'), face: 'laozi', name: '노자',
    title: '**도가**와 **정약용**  원전과 기출 O/X',
    claim: '3', quote: '가장 훌륭한 것은 물과 같다.\n물은 만물을 이롭게 하면서도 다투지 않고,\n모두가 꺼리는 낮은 곳에 머문다.\n그래서 물은 도에 가깝다.',
    from: '『노자(도덕경)』 8장을 바탕으로 새로 옮김', keys: ['물과 같다', '다투지 않고', '낮은 곳에 머문다'], gist: '겸허하고 다투지 않는 삶(**상선약수**) → 무위자연.',
    ox: [['자연의 순리인 도에 따라 소박하게 살아야 한다.', 'O', '', '도가'],
      ['통치자는 인과 예 같은 규범을 넓혀 백성을 이끌어야 한다.', 'X', '인위적 규범이 오히려 혼란을 낳는다고 봄.', '도가'],
      ['열복과 청복을 모두 행복으로 보았다.', 'O', '', '정약용'],
      ['열복만을 행복으로 보고 청복은 부정했다.', 'X', '청복을 더 참된 행복으로 보았음.', '정약용']],
    notes: '원전은 내가 읽어 줄게. 노란 말이 핵심어야. 그다음 O/X는 손으로 먼저 표시하고 같이 확인하자.\n노자: 최고의 선은 물 같다(상선약수). 물은 다투지 않고 낮은 데로 흘러. 겸손하게, 억지로 하지 않고(무위) 자연스럽게.\n정약용은 교재에 원전이 없어서 O/X만. 열복 = 높은 벼슬·부귀, 청복 = 소박한 맑은 삶. 둘 다 행복이지만 청복이 더 참된 행복.' });

  // 행복의 기준 ① 시대 — 칸이 차례로 켜짐
  {
    const s = content({ kicker: '03  개념 07   ●●○ 빈출', title: '시대에 따라 다른 **행복의 기준**', page: pg('k0307'), full: true,
      notes: '선사 시대에는 먹을 거 구하고 살아남는 게 행복. 고대 그리스는 이성과 덕. 헬레니즘은 전쟁 때문에 마음의 평온. 중세는 신앙과 구원. 근대는 시민 계급이 커지면서 자유와 평등. 현대는 자아실현과 삶의 질.\n우리나라로 오면 1970년대 산업화 시기에는 열심히 일해 가난에서 벗어나는 것, 오늘날은 일상의 작은 즐거움.' });
    const E = [['선사', '살아남기\n식량 확보'], ['고대 그리스', '이성과 덕'], ['헬레니즘', '**마음의 평온**'], ['중세', '신앙 · 구원'], ['근대', '**자유와 평등**'], ['현대', '자아실현\n삶의 질']];
    const bw = (FW - 5 * 0.15) / 6;
    E.forEach(([t, d], i) => {
      const x = ML + i * (bw + 0.15);
      mark(s, `e${i}`);
      card(s, x, 2.5, bw, 2.6, { active: true });
      tx(s, t, x, 2.7, bw, 0.55, { size: 21, align: 'center', color: C.yellow });
      tx(s, d, x + 0.1, 3.5, bw - 0.2, 1.3, { size: 19, align: 'center', lsm: 1.2 });
    });
    mark(s, 'kr'); tx(s, [r('우리나라  ', { color: C.sub }), r('1970년대 산업화: 가난에서 벗어나기  →  오늘날: '), r('일상의 작은 즐거움', { color: C.yellow })], ML, 5.6, FW, 0.55, { size: 21 });
    mark(s, 'msg'); tx(s, '과거의 기준을 오늘에 **그대로 적용하기 어려움.**', ML, 6.4, FW, 0.55, { size: 24, align: 'center' });
    plan(s, { auto: seqs(range('e', 6), 'rise', 400, 160), clicks: [{ cue: '우리나라', steps: [['kr', 'slideL', 0]] }, { cue: '정리', steps: [['msg', 'pop', 0]] }] });
  }

  // 행복의 기준 ② 지역 — 세계 지도에 점이 찍히고 자연/인문으로 나뉨
  {
    const s = content({ kicker: '03  개념 07   ●●○ 빈출', title: '지역에 따라 다른 **행복의 기준**', page: pg('k0307'), full: true,
      notes: '지역 여건에 따라서도 달라. 북유럽 스웨덴은 겨울에 해가 짧아서 햇볕 쬐는 게 행복이고, 낮이 가장 긴 하지를 축제로 기념해. 사막에서는 깨끗한 물, 지진이 잦은 곳은 안전한 집.\n여기까진 자연환경. 그런데 카슈미르처럼 분쟁이 계속되는 곳은 평화가 가장 절실하지. 이건 인문환경.\n시험 함정: "분쟁 지역에서 평화를 바라는 건 자연환경의 영향" → X. 분쟁·차별·빈곤은 인문환경.' });
    const M = mapInfo('world'), mh = 5.4, mw = mh * M.aspect, mx = ML, my = 2.15;
    mark(s, 'map'); img(s, join(ART, 'map-world.png'), mx, my, mw, mh);
    const P = (k) => [mx + M.points[k][0] * mw, my + M.points[k][1] * mh];
    const pins = [['sweden', '스웨덴', '햇볕', 0], ['sahara', '사막 지역', '깨끗한 물', 0], ['turkiye', '튀르키예', '안전한 집', 0], ['kashmir', '카슈미르', '평화', 1]];
    pins.forEach(([k, n, want, hum], i) => {
      const [x, y] = P(k);
      mark(s, `p${i}`); disc(s, x, y, 0.3, hum ? C.yellow : C.white);
      tx(s, [r(n, { breakLine: true }), r(want, { color: C.yellow })], x + 0.22, y - 0.3, 2.0, 0.7, { size: 17, lsm: 1.05 });
    });
    const rx = mx + mw + 0.35, rw = W - ML - rx;
    mark(s, 'nat'); tx(s, '자연환경', rx, 2.4, rw, 0.55, { size: 26 }); tx(s, '기후 · 지형 · 재해\n→ 햇볕, 물, 안전', rx, 2.95, rw, 0.9, { size: 18, color: C.sub, lsm: 1.2 });
    mark(s, 'hum'); tx(s, '인문환경', rx, 4.3, rw, 0.55, { size: 26, color: C.yellow }); tx(s, '분쟁 · 차별 · 빈곤\n→ 평화, 평등, 의료', rx, 4.85, rw, 0.9, { size: 18, color: C.sub, lsm: 1.2 });
    mark(s, 'trap'); tx(s, '분쟁 지역의 평화\n= 자연환경? **X**', rx, 6.2, rw, 0.9, { size: 19, lsm: 1.2 });
    plan(s, { auto: [['map', 'fade', 400]], clicks: [
      ...[0, 1, 2].map((i) => ({ cue: pins[i][1], steps: [[`p${i}`, 'pop', 0]] })),
      { cue: '자연환경', steps: [['nat', 'slideR', 0]] },
      { cue: '카슈미르', steps: [['p3', 'pop', 0], ['hum', 'slideR', 400]] },
      { cue: '함정', steps: [['trap', 'pop', 0], ['trap', 'teeter', 500]] },
    ] });
  }

  // 개인 중심 vs 공동체 중심
  {
    const s = content({ kicker: '03  개념 07   행복의 기준', title: '**나**의 행복과 **우리**의 행복', page: pg('k0307'), full: true,
      notes: '개인 중심 관점은 내가 정한 목표와 가치를 추구할 때 행복해. 국가는 개인의 자유와 권리를 보장해.\n공동체 중심 관점은 연대감으로 공공선을 위해 함께 노력할 때 행복해. 국가가 공동체의 덕목과 책임을 강조해.\n시험은 "(가)와 비교한 (나)의 상대적 특징" 식으로 나와. 공동체 중심이 연대성, 공공선, 국가의 덕목 강조가 "더 높아".\n진정한 행복은 둘이 조화를 이룰 때.' });
    const cw = (FW - 1.4) / 2;
    const T = [['개인 중심', ['스스로 정한 **목표와 가치**', '개인의 **자유와 권리** 보장', '독립적·자율적 존재']], ['공동체 중심', ['**연대감**으로 **공공선** 추구', '국가가 공동체의 **덕목과 책임** 강조', '공동체에 뿌리를 둔 존재']]];
    T.forEach(([t, ks], i) => {
      const x = ML + i * (cw + 1.4);
      mark(s, `c${i}`);
      card(s, x, 2.25, cw, 3.4, { active: true });
      tx(s, t, x, 2.4, cw, 0.7, { size: 30, align: 'center', color: C.yellow });
      ks.forEach((k, j) => tx(s, k, x + 0.35, 3.3 + j * 0.7, cw - 0.7, 0.55, { size: 20 }));
    });
    mark(s, 'vs'); tx(s, 'vs', W / 2 - 0.5, 3.5, 1.0, 0.8, { size: 30, align: 'center', color: C.sub });
    mark(s, 'msg'); tx(s, '진정한 행복 = 나의 행복과 공동체의 행복의 **조화**', ML, 6.15, FW, 0.6, { size: 25, align: 'center' });
    plan(s, { clicks: [{ cue: '개인 중심', steps: [['c0', 'slideL', 0]] }, { cue: '공동체 중심', steps: [['vs', 'pop', 0], ['c1', 'slideR', 200]] }, { cue: '조화', steps: [['msg', 'rise', 0]] }] });
  }

  // 진정한 행복 — 수단이 모두 행복으로 모임 + 쾌락 기계
  {
    const s = content({ kicker: '03  개념 08   ●○○ 기본 개념', title: '돈 · 명예 · 권력은 **왜** 원할까?', page: pg('k0308'), full: true,
      notes: '돈, 명예, 권력, 건강을 왜 원해? 결국 행복하려고지. 이것들은 수단적 가치, 행복은 본래적 가치, 삶의 궁극적 목적이야.\n그래서 돈이 많아도 불행할 수 있어. 그리고 자극적인 쾌락만 좇으면 점점 더 센 자극을 원하다가 권태나 고통을 겪어. 쾌락의 역설.\n질문! 원하는 경험을 평생 진짜처럼 느끼게 해 주는 기계가 있어. 우승, 부자, 아이돌 데뷔 다 경험해. 대신 평생 기계 안에 누워 있어야 해. 들어갈 사람 손! (손들기) 많이들 망설이지? 진짜 노력해서 이룬 게 아니니까. 이게 진정한 행복은 실제로 의미 있게 사는 데서 온다는 거야. 철학자 노직의 사고 실험이야.' });
    const items = ['돈', '명예', '권력', '건강'];
    const cx = ML + 5.6, cy = 4.1;
    items.forEach((t, i) => {
      mark(s, `i${i}`);
      const y = 2.25 + i * 0.95;
      box(s, ML, y, 1.9, 0.72, { round: true, fill: C.card2, line: C.white, lt: 30 });
      tx(s, t, ML, y, 1.9, 0.72, { size: 23, align: 'center', valign: 'middle' });
      mark(s, `a${i}`); line(s, ML + 2.0, y + 0.36, cx - 1.4, cy, { color: C.white, w: 2, t: 30, arrow: true });
    });
    mark(s, 'lab0'); tx(s, '수단적 가치', ML, 6.15, 2.2, 0.45, { size: 18, color: C.sub, align: 'center' });
    mark(s, 'core'); s.addShape('ellipse', { x: cx - 1.35, y: cy - 0.85, w: 2.7, h: 1.7, fill: { color: C.card2 }, line: { color: C.yellow, width: 3 } });
    tx(s, '행복', cx - 1.35, cy - 0.85, 2.7, 1.7, { size: 36, align: 'center', valign: 'middle', color: C.yellow });
    tx(s, '본래적 가치 · 궁극적 목적', cx - 1.8, cy + 0.95, 3.6, 0.45, { size: 18, color: C.sub, align: 'center' });
    const rx = ML + 8.6, rw = W - ML - rx;
    mark(s, 'par'); tx(s, '쾌락의 역설', rx, 2.25, rw, 0.5, { size: 23, color: C.yellow }); tx(s, '자극만 좇으면\n더 센 자극 → 권태·고통', rx, 2.8, rw, 0.9, { size: 18, lsm: 1.2 });
    mark(s, 'mac'); tx(s, '쾌락 기계에\n들어갈래?', rx, 4.1, rw, 1.0, { size: 26, lsm: 1.1 }); tx(s, '평생 원하는 경험을 진짜처럼.\n대신 평생 기계 안에.', rx, 5.15, rw, 0.9, { size: 16, color: C.sub, lsm: 1.2 });
    mark(s, 'ans'); tx(s, '진정한 행복 =\n**스스로 노력해**\n**의미 있게 사는 삶**', rx, 6.0, rw, 1.3, { size: 19, lsm: 1.15 });
    plan(s, { auto: seqs(range('i', 4), 'slideL', 400, 120), clicks: [
      { cue: '모두 행복으로', steps: [...seqs(range('a', 4), 'wipe', 0, 120, { dir: 'l', dur: 400 }), ['core', 'pop', 600, { from: 0.3, over: 1.15 }], ['lab0', 'fade', 900]] },
      { cue: '쾌락의 역설', steps: [['par', 'slideR', 0]] },
      { cue: '쾌락 기계 (손들기)', steps: [['mac', 'pop', 0]] },
      { cue: '진정한 행복', steps: [['ans', 'rise', 0]] },
    ] });
  }

  // 행복의 객관적·주관적 요소 — 막대가 하나씩 자람
  {
    const s = content({ kicker: '03  개념 08   행복의 요소', title: '객관적 요소 + **주관적 요소**', page: pg('k0308'), full: true,
      notes: '소득, 주거, 기대 수명, 교육처럼 수치로 잴 수 있는 건 객관적 요소. 내가 느끼는 삶의 만족도는 주관적 요소. 행복 지수는 둘을 함께 봐.\n세계 행복 보고서 2024년 순위를 보자. 1위 핀란드. 우리나라는? (클릭) 52위. 경제 규모에 비하면 낮지? 객관적 조건이 좋다고 주관적 만족이 반드시 높은 건 아니야.\n"객관적 조건이 가장 좋은 나라는 삶의 만족도도 반드시 가장 높다" → X.' });
    const D = [['핀란드 (1위)', 7.741], ['덴마크 (2위)', 7.583], ['아이슬란드 (3위)', 7.525], ['미국 (23위)', 6.725], ['일본 (51위)', 6.06], ['대한민국 (52위)', 6.058]];
    const lx = ML, lw = 2.6, bx = lx + lw + 0.1, bmax = 4.9, y0 = 2.35, rh = 0.62;
    mark(s, 'src'); tx(s, '세계 행복 보고서(2024) · 10점 만점', lx, y0 - 0.05, 6, 0.4, { size: 15, color: C.sub });
    D.forEach(([n, v], i) => {
      const y = y0 + 0.45 + i * rh, kr = n.startsWith('대한민국');
      mark(s, `n${i}`); tx(s, n, lx, y, lw, 0.48, { size: 18, align: 'right', valign: 'middle', color: kr ? C.yellow : C.white });
      mark(s, `b${i}`); box(s, bx, y + 0.06, (v / 8) * bmax, 0.36, { fill: kr ? C.yellow : C.white, line: false, ft: kr ? 0 : 20 });
      mark(s, `v${i}`); tx(s, v.toFixed(2), bx + (v / 8) * bmax + 0.1, y, 0.9, 0.48, { size: 16, valign: 'middle', color: C.sub });
    });
    mark(s, 'srcl'); tx(s, '자료: 지속가능발전해법네트워크(SDSN), 2024', lx, y0 + 0.5 + 6 * rh, 6, 0.35, { size: 12, color: C.dim });
    const rx = ML + 8.55, rw = W - ML - rx;
    mark(s, 'obj'); tx(s, '객관적 요소', rx, 2.35, rw, 0.5, { size: 23 }); tx(s, '소득 · 주거 · 기대 수명\n교육 · 안전 · 환경', rx, 2.85, rw, 0.9, { size: 18, color: C.sub, lsm: 1.2 });
    mark(s, 'sub'); tx(s, '주관적 요소', rx, 4.0, rw, 0.5, { size: 23, color: C.yellow }); tx(s, '삶의 만족도 · 행복감', rx, 4.5, rw, 0.5, { size: 18, color: C.sub });
    mark(s, 'msg'); tx(s, '조건이 좋다고\n만족도가 **반드시**\n높은 건 아님.', rx, 5.4, rw, 1.3, { size: 20, lsm: 1.15 });
    plan(s, { auto: [['src', 'fade', 400], ...seqs(range('n', 5), 'fade', 500, 100), ...range('b', 5).map((g, i) => [g, 'wipe', 600 + i * 150, { dir: 'l', dur: 700 }]), ...seqs(range('v', 5), 'fade', 1300, 100), ['srcl', 'fade', 1400]], clicks: [
      { cue: '대한민국은?', steps: [['n5', 'pop', 0], ['b5', 'wipe', 300, { dir: 'l', dur: 900 }], ['v5', 'fade', 1100]] },
      { cue: '두 요소', steps: [['obj', 'slideR', 0], ['sub', 'slideR', 300]] },
      { cue: '정리', steps: [['msg', 'pop', 0]] },
    ] });
  }

  // 기출 선지 O/X (03)
  oxSlide(content, { kicker: '03  기출 선지 O/X', page: pg('s03'), items: [
    ['에피쿠로스는 쾌락을 적극적으로 늘려 나가는 것이 행복에 이르는 길이라고 본다.', 'X', '고통을 없애는 데 힘씀(소극적 쾌락주의).'],
    ['스토아학파는 재산이나 평판처럼 우리에게 달리지 않은 것에 마음을 쓰지 말라고 본다.', 'O', ''],
    ['벤담과 밀은 행위의 옳고 그름을 행위자의 동기만으로 판단한다.', 'X', '둘 다 결과(쾌락과 고통)로 판단함.'],
    ['분쟁 지역 주민이 평화를 가장 절실한 행복의 조건으로 여기는 것은 자연환경의 영향이다.', 'X', '분쟁은 인문환경.'],
  ], notes: '03 기출 선지. 먼저 손으로 O/X 표시하고, 하나씩 확인하자.\n(시간이 모자라면 건너뛰자. 사상가 O/X는 사상가마다 이미 풀었음.)' });

  // 03 한 장 정리
  {
    const s = content({ kicker: '03  정리', title: '한 장 정리', page: pg('s03'), full: true,
      notes: '03 정리. 쉬는 시간 끝나면 04 행복한 삶의 조건.' });
    const L = [['소크라테스', '지덕복합일 · **무지의 자각** · 성찰하는 삶'], ['아리스토텔레스', '최고선 · 이성을 덕에 따라 발휘 · 품성적 덕은 **습관**(중용)'], ['에피쿠로스 / 스토아', '**아타락시아**(쾌락 = 최고선) / **아파테이아**(금욕)'], ['아퀴나스 / 칸트', '신과의 합일, 신의 은총 / 도덕 실천 → 행복할 **자격**'], ['벤담 / 밀', '쾌락의 **양** / 쾌락의 **질** · 둘 다 결과로 판단'], ['동양', '유교 인 · 불교 연기 · 도가 무위자연 · 정약용 청복'], ['행복의 기준', '시대 · 지역(**자연환경 / 인문환경**) · 개인 ↔ 공동체']];
    L.forEach(([t, d], i) => {
      const y = 2.2 + i * 0.76;
      mark(s, `l${i}`);
      tx(s, t, ML, y, 3.3, 0.66, { size: 21, valign: 'middle' });
      tx(s, d, ML + 3.4, y, FW - 3.4, 0.66, { size: 19, valign: 'middle', color: C.sub });
      line(s, ML, y + 0.71, ML + FW, y + 0.71, { color: C.white, w: 0.8, t: 70 });
    });
    plan(s, { auto: seqs(range('l', 7), 'slideL', 400, 140) });
  }

  breakSlide(newSlide, '12:00', 'Ⅱ단원  04 행복한 삶을 실현하기 위한 조건');

  // ════════════════════ Ⅱ-04 행복한 삶을 실현하기 위한 조건 (40분) ════════════════════
  section('Ⅱ-04 행복한 삶의 조건');
  menu(content, 'Ⅱ단원 미리보기', MENU, 1, '⏱ 12:00 시작 — 04는 12:40까지.\n04는 행복한 삶을 위해 사회가 갖춰야 할 조건 네 가지.');

  // 네 가지 조건
  {
    const s = content({ kicker: '04  미리보기', title: '행복한 삶의 **네 가지 조건**', page: pg('u04'), full: true,
      notes: '네 가지. 질 높은 정주 환경, 경제적 안정, 민주주의의 발전, 도덕적 실천과 성찰.\n시험은 사례를 주고 "어떤 조건이냐"를 많이 물어. 『택리지』면 정주 환경, 맹자 항산이면 경제적 안정, 란츠게마인데·기근이면 민주주의, 소크라테스 성찰이면 도덕적 성찰.' });
    const T = [['01', '질 높은\n정주 환경', '『택리지』'], ['02', '경제적\n안정', '맹자 · 이스털린'], ['03', '민주주의의\n발전', '란츠게마인데 · 센'], ['04', '도덕적 실천과\n성찰', '사회적 자본 · 증자']];
    const bw = (FW - 0.9) / 4;
    T.forEach(([n, t, d], i) => {
      const x = ML + i * (bw + 0.3);
      mark(s, `c${i}`);
      card(s, x, 2.4, bw, 3.4, { active: true });
      tx(s, n, x + 0.3, 2.6, bw, 0.9, { size: 48, color: C.dim });
      tx(s, t, x + 0.3, 3.65, bw - 0.5, 1.0, { size: 23, lsm: 1.15 });
      mark(s, `k${i}`); tx(s, d, x + 0.3, 4.95, bw - 0.6, 0.5, { size: 18, color: C.yellow });
    });
    plan(s, { auto: seqs(range('c', 4), 'rise', 400, 170), clicks: [{ cue: '자주 나오는 자료', steps: seqs(range('k', 4), 'pop', 0, 200) }] });
  }

  // 정주 환경 + 택리지
  {
    const s = content({ kicker: '04  개념 01   ●●● 최다 빈출', title: '살기 좋은 곳의 조건, **『택리지』**', page: pg('k0401'), full: true,
      notes: '정주 환경은 사람이 자리 잡고 사는 곳의 자연환경과 인문환경을 다 포함해. 깨끗한 자연, 상하수도·교통·병원 같은 기반 시설, 치안·복지 같은 인문환경.\n조선 후기 이중환의 『택리지』는 살기 좋은 곳의 조건으로 네 가지를 꼽았어. 지리, 생리, 인심, 산수.\n시험 함정: 경제활동에 유리한 곳은 "생리"야. "산수"는 아름다운 경치. 그리고 『택리지』는 자연환경만 본 게 아니라 인심 같은 인문환경도 봤어.\n(맹자 썰) 맹모삼천지교 알지? 맹자 어머니가 아들 교육 때문에 세 번 이사했다는 이야기. 사는 곳이 사람을 바꾼다는 거, 이게 정주 환경이야. 요즘 학원가 근처로 이사 가는 것도 비슷하지.' });
    const T = [['지리', '좋은 터(배산임수)', '안전·쾌적한 입지'], ['생리', '땅이 기름지고\n물자가 잘 오감', '**일자리 · 경제적 여건**'], ['인심', '이웃의 정\n좋은 풍속', '공동체 · 관계'], ['산수', '아름다운 자연 경치', '녹지 · 여가']];
    const bw = (FW - 0.9) / 4;
    T.forEach(([t, d, now], i) => {
      const x = ML + i * (bw + 0.3);
      mark(s, `c${i}`);
      card(s, x, 2.25, bw, 2.4, { active: i === 1 });
      tx(s, t, x, 2.4, bw, 0.75, { size: 36, align: 'center', color: C.yellow });
      tx(s, d, x + 0.2, 3.25, bw - 0.4, 1.1, { size: 18, align: 'center', lsm: 1.2 });
      mark(s, `n${i}`);
      tx(s, '오늘날로 보면', x, 4.85, bw, 0.4, { size: 14, align: 'center', color: C.dim });
      tx(s, now, x, 5.2, bw, 0.5, { size: 19, align: 'center' });
    });
    mark(s, 'trap'); tx(s, '경제활동에 유리한 곳 = **생리** (산수 아님!)   ·   『택리지』는 인문환경도 봄', ML, 6.25, FW, 0.55, { size: 21, align: 'center' });
    mark(s, 'def'); tx(s, '정주 환경 = 자연환경 + 기반 시설 + 인문환경(치안·복지·문화)', ML, 7.0, FW, 0.45, { size: 18, color: C.sub, align: 'center' });
    plan(s, { auto: [['def', 'fade', 400]], clicks: [
      { cue: '네 가지 조건', steps: seqs(range('c', 4), 'pop', 0, 200) },
      { cue: '오늘날로 보면', steps: seqs(range('n', 4), 'drop', 0, 180) },
      { cue: '생리 함정', steps: [['c1', 'pulse', 0], ['trap', 'rise', 300]] },
    ] });
  }

  // 『택리지』의 좋은 터 — 배산임수 그림(강사 2026-12-19): 뒷산 → 마을 → 앞 물 차례로
  {
    const s = content({ kicker: '04  개념 01   『택리지』 지리', title: '좋은 터, **배산임수**', page: pg('k0401'), full: true,
      notes: '『택리지』의 첫째 조건 지리, 좋은 터의 대표가 배산임수야.\n(클릭) 뒤에는 산: 겨울에 차가운 북서풍을 막아 주고, 땔감도 얻어.\n(클릭) 산을 등지고 마을이 앉아. 집은 대개 남쪽을 바라봐서 햇볕이 잘 들어.\n(클릭) 앞에는 물: 농사짓고 생활하는 데 쓸 물이 가깝고, 배로 오가기도 좋아.\n우리 조상들 마을, 옛 도읍 자리가 대부분 이런 모양이야. 오늘날로 보면 안전하고 쾌적한 입지.' });
    const iw = 9.0, ih = iw * 760 / 1600, ix = ML, iy = 2.15;
    mark(s, 'm'); img(s, join(ART, 'draw-bs-mtn.png'), ix, iy, iw, ih);
    mark(s, 'v'); img(s, join(ART, 'draw-bs-village.png'), ix, iy, iw, ih);
    mark(s, 'w'); img(s, join(ART, 'draw-bs-river.png'), ix, iy, iw, ih);
    const rx = ix + iw + 0.35, rw = W - ML - rx;
    const L = [['배산(背山)', '뒤에 산\n찬 북서풍을 막고 땔감'], ['남향 마을', '햇볕이 잘 듦'], ['임수(臨水)', '앞에 물\n농사·생활용수, 교통']];
    L.forEach(([t, d], i) => {
      mark(s, `l${i}`);
      tx(s, t, rx, 2.3 + i * 1.45, rw, 0.45, { size: 22, color: C.yellow });
      tx(s, d, rx, 2.78 + i * 1.45, rw, 0.8, { size: 16, lsm: 1.15 });
    });
    mark(s, 'now'); tx(s, '오늘날로 보면 → 자연재해가 적고 **쾌적한 입지**', ML, 6.85, FW, 0.5, { size: 21 });
    plan(s, { clicks: [
      { cue: '뒤에 산', steps: [['m', 'rise', 0], ['l0', 'slideR', 500]] },
      { cue: '남향 마을', steps: [['v', 'pop', 0], ['l1', 'slideR', 400]] },
      { cue: '앞에 물', steps: [['w', 'wipe', 0, { dir: 'l', dur: 1100 }], ['l2', 'slideR', 800]] },
      { cue: '오늘날', steps: [['now', 'rise', 0]] },
    ] });
  }

  // 공간적 불평등
  {
    const s = content({ kicker: '04  개념 02   ●○○ 기본 개념', title: '좋은 곳은 **누가** 살까?', page: pg('k0402'), full: true,
      notes: '교통 편하고 시설 좋은 곳은 땅값이 비싸서 고소득층이 주로 살고, 저소득층은 시설이 부족한 외곽에 모이기 쉬워. 이게 공간적 불평등.\n해결책은 저렴한 공공 주택, 누구나 쓰는 대중교통, 시설을 고르게 배치하기. 반대로 고급 주택가에만 문화 시설을 지으면 격차가 더 커져.\n그리고 하이데거는 참된 거주는 집을 소유하는 게 아니라 사는 땅과 존재를 아끼고 보살피는 거라고 했어. 집을 돈으로만 보지 말자는 거야.' });
    const cx = ML + 2.9, cy = 4.4;
    mark(s, 'out'); s.addShape('ellipse', { x: cx - 2.6, y: cy - 2.0, w: 5.2, h: 4.0, fill: { color: C.card }, line: { color: C.white, width: 1.5, transparency: 50 } });
    tx(s, '외곽: 시설 부족 · 교통 불편', cx - 2.2, cy + 1.2, 4.4, 0.45, { size: 16, align: 'center', color: C.sub });
    mark(s, 'in'); s.addShape('ellipse', { x: cx - 1.3, y: cy - 1.0, w: 2.6, h: 1.8, fill: { color: C.card2 }, line: { color: C.yellow, width: 2.5 } });
    tx(s, '중심: 시설·교통\n땅값 ↑', cx - 1.3, cy - 1.0, 2.6, 1.8, { size: 19, align: 'center', valign: 'middle', lsm: 1.15 });
    const rx = ML + 6.2, rw = W - ML - rx;
    mark(s, 'p'); tx(s, '**공간적 불평등**', rx, 2.25, rw, 0.55, { size: 26 }); tx(s, '좋은 곳은 고소득층, 열악한 곳은 저소득층', rx, 2.85, rw, 0.5, { size: 18, color: C.sub });
    const S3 = ['저렴한 **공공 주택**', '누구나 이용하는 **대중교통**', '학교·병원·문화 시설을 **고르게**'];
    S3.forEach((t, i) => { mark(s, `s${i}`); tx(s, [r('→  ', { color: C.yellow }), ...rich(t)], rx, 3.65 + i * 0.6, rw, 0.5, { size: 21 }); });
    mark(s, 'x'); tx(s, '고급 주택가에만 문화 시설 → 격차 **더 커짐**', rx, 5.6, rw, 0.5, { size: 19, color: C.sub });
    mark(s, 'hd'); tx(s, [r('하이데거', { color: C.yellow, breakLine: true }), ...rich('참된 거주 = 소유가 아니라 땅과 존재를 **보살핌**')], rx, 6.2, rw, 0.95, { size: 17 });
    plan(s, { auto: [['out', 'pop', 400, { from: 0.6, over: 1.03 }], ['in', 'pop', 700]], clicks: [
      { cue: '공간적 불평등', steps: [['p', 'slideR', 0]] },
      { cue: '해결 방법', steps: seqs(range('s', 3), 'slideR', 0, 250) },
      { cue: '반대 사례', steps: [['x', 'fade', 0]] },
      { cue: '하이데거', steps: [['hd', 'rise', 0]] },
    ] });
  }

  // 맹자: 항산과 항심
  {
    const s = content({ kicker: '04  개념 03   ●●○ 빈출', page: pg('k0403'), full: true,
      notes: '맹자. 항산은 일정한 생업, 경제적 안정. 항심은 흔들리지 않는 도덕적인 마음. 백성은 항산이 없으면 항심도 없어. 배고프면 도덕도 지키기 어렵다는 거지.\n그래서 왕은 먼저 백성의 생업을 보장하고 나서 도덕적으로 이끌어야 해. 이게 왕도 정치.\n중요한 예외! 선비는 항산이 없어도 항심을 지킬 수 있어. "선비를 포함한 모든 사람은" 나오면 틀린 선지.\n그리고 맹자는 민본주의, 백성이 나라의 근본. 국민이 주권자인 민주주의랑은 달라.' });
    const fs = 1.7;
    mark(s, 'f'); face_(s, 'mencius', ML, 1.4, fs); tx(s, '맹자', ML, 1.4 + fs + 0.05, fs, 0.45, { size: 22, color: C.yellow, align: 'center' });
    mark(s, 'b'); bubble(s, '백성은 **일정한 생업(항산)**이 없으면\n**한결같은 마음(항심)**도 없다.', ML + fs + 0.4, 1.55, 8.0, 1.3, { size: 23, tail: 'l' });
    const T = [['항산(恒産)', '일정한 생업', '경제적 안정'], ['항심(恒心)', '흔들리지 않는 마음', '도덕적 삶']];
    T.forEach(([t, d, k], i) => {
      const x = ML + i * 4.6;
      mark(s, `c${i}`);
      card(s, x, 3.95, 3.9, 1.6, { active: true });
      tx(s, t, x + 0.3, 4.05, 3.3, 0.65, { size: 28, color: C.yellow });
      tx(s, [r(d, { breakLine: true }), r(`= ${k}`, { color: C.sub })], x + 0.3, 4.7, 3.4, 0.8, { size: 18, lsm: 1.1 });
      ct(s, '핵심 주장 1', x + 3.9 - 1.65, 4.12, 1.45, 'right');
    });
    mark(s, 'arr'); line(s, ML + 3.95, 4.75, ML + 4.55, 4.75, { color: C.white, w: 3, arrow: true });
    mark(s, 'king'); tx(s, '그래서 왕은 백성의 생업을 **먼저** 보장 → **왕도 정치**', ML, 5.85, FW, 0.5, { size: 22 }); ct(s, '핵심 주장 3', ML + FW - 1.7, 5.95, 1.7, 'right');
    mark(s, 'ex'); tx(s, '단, **선비**는\n항산이 없어도\n항심을 지킴!', ML + 8.85, 3.95, FW - 8.85, 1.6, { size: 24, valign: 'middle', lsm: 1.2 }); ct(s, '핵심 주장 2', ML + 8.85, 5.55);
    mark(s, 'min'); tx(s, '민본주의(백성이 나라의 근본) ≠ 민주주의(국민이 주권자)', ML, 6.6, FW, 0.5, { size: 19, color: C.sub }); ct(s, '핵심 주장 4', ML + FW - 1.7, 6.7, 1.7, 'right');
    plan(s, { auto: [['f', 'pop', 300]], clicks: [
      { cue: '맹자의 말', steps: [['b', 'slideL', 0]] },
      { cue: '항산 → 항심', steps: [['c0', 'slideL', 0], ['arr', 'wipe', 400, { dir: 'l', dur: 300 }], ['c1', 'slideL', 600]] },
      { cue: '왕도 정치', steps: [['king', 'rise', 0]] },
      { cue: '선비는 예외', steps: [['ex', 'pop', 0, { from: 2.0, over: 0.93 }], ['ex', 'teeter', 600]] },
      { cue: '민본주의', steps: [['min', 'fade', 0]] },
    ] });
  }

  sourceSlide(content, { kicker: '04  개념 03   맹자', page: pg('k0403'), face: 'mencius', name: '맹자',
    claim: '1·2', quote: '일정한 생업이 없어도 한결같은 마음을 지킬 수 있는 것은\n오직 선비만이 할 수 있다.\n백성은 일정한 생업이 없으면 한결같은 마음도 없다.',
    from: '『맹자』 양혜왕 상편을 바탕으로 새로 옮김', keys: ['오직 선비만', '일정한 생업이 없으면 한결같은 마음도 없다'], gist: '**항산**(생업)이 있어야 **항심**(도덕적 마음) → 생업 보장이 먼저임.',
    ox: [['일반 백성이 도덕적인 마음을 가지려면 경제적 안정이 먼저 필요하다.', 'O', ''],
      ['선비를 포함한 모든 사람은 항산이 없으면 항심도 잃는다.', 'X', '선비는 예외로 보았음.'],
      ['도덕적인 마음을 먼저 갖춘 뒤에 경제적 안정을 이루어야 한다.', 'X', '생업 보장이 먼저임.']],
    notes: '원전은 내가 읽어 줄게. 노란 말이 핵심어야. 그다음 O/X는 손으로 먼저 표시하고 같이 확인하자.\n원전 뒷부분: 그래서 현명한 군주는 백성의 생업을 마련해 부모를 섬기고 처자식을 기를 수 있게 한다(화면은 줄임).\n2번 "선비 예외"는 학평 단골 함정. 하나 더: "맹자는 민주주의의 발전이 행복의 조건이라고 주장했다" → X. 맹자는 민본주의(백성이 나라의 근본)이고 민주주의와 구별해.' });

  // 사회 보장 제도 + 기본 소득
  {
    const s = content({ kicker: '04  개념 03   경제적 안정', title: '국가가 돕는 방법', page: pg('k0403'), full: true,
      notes: '국가는 사회 보장 제도로 경제적 안정을 도와. 사회 보험은 보험료를 내고 필요할 때 받는 것, 가입 의무. 국민연금, 건강 보험, 고용 보험, 산재 보험.\n공공 부조는 생활이 어려운 사람에게 세금으로 최저 생활 보장. 국민 기초 생활 보장 제도.\n사회 서비스는 돌봄·상담 같은 비금전적 지원.\n함정: "국민연금은 공공 부조" → X. 보험료를 내니까 사회 보험.\n기본 소득은 찬반이 갈려. 찬성은 행정 비용 줄고 생활 보장, 반대는 고소득층도 받으니 불평등 완화 효과 작고, 근로 의욕 줄 수 있고, 돈이 많이 든다.' });
    const T = [['사회 보험', '보험료를 내고\n필요할 때 받음 · 가입 **의무**', '국민연금 · 건강 보험\n고용 보험'], ['공공 부조', '**세금**으로 최저 생활 보장\n본인 부담 없음', '국민 기초 생활 보장 제도'], ['사회 서비스', '돌봄 · 상담 · 재활\n돈이 아닌 지원', '노인 돌봄 · 장애인 활동 지원']];
    const bw = (FW - 0.6) / 3;
    T.forEach(([t, d, e], i) => {
      const x = ML + i * (bw + 0.3);
      mark(s, `c${i}`);
      card(s, x, 2.25, bw, 2.75, { active: true });
      tx(s, t, x + 0.3, 2.4, bw - 0.6, 0.65, { size: 28, color: C.yellow });
      tx(s, d, x + 0.3, 3.1, bw - 0.6, 0.95, { size: 18, lsm: 1.2 });
      tx(s, e, x + 0.3, 4.2, bw - 0.6, 0.6, { size: 16, color: C.sub, lsm: 1.15 });
    });
    mark(s, 'trap'); tx(s, '"국민연금은 공공 부조" → **X** (보험료를 냄 = 사회 보험)', ML, 5.25, FW, 0.5, { size: 21 });
    mark(s, 'bi');
    line(s, ML, 6.0, W - ML, 6.0, { color: C.white, w: 1, t: 60 });
    tx(s, '기본 소득제', ML, 6.15, 2.2, 1.1, { size: 22, valign: 'middle' });
    tx(s, [r('찬성  ', { color: C.yellow }), r('행정 비용 ↓ · 최소한의 생활 보장', { breakLine: true }), r('반대  ', { color: C.yellow }), r('고소득층도 받음 · 근로 의욕 ↓ · 막대한 재원')], ML + 2.3, 6.15, FW - 2.3, 1.1, { size: 19, lsm: 1.3, valign: 'middle' });
    plan(s, { clicks: [
      ...range('c', 3).map((g, i) => ({ cue: T[i][0], steps: [[g, 'rise', 0]] })),
      { cue: '함정', steps: [['trap', 'pop', 0]] },
      { cue: '기본 소득 찬반', steps: [['bi', 'slideL', 0]] },
    ] });
  }

  // 소득과 행복 — 그래프 선이 그려짐
  {
    const s = content({ kicker: '04  개념 04   ●●○ 빈출', title: '돈이 늘면 **계속** 행복해질까?', page: pg('k0404'), full: true,
      notes: '질문 하나. 용돈이 1만 원에서 2만 원이 될 때랑, 100만 원에서 101만 원이 될 때, 어느 쪽이 더 기뻐? 똑같이 1만 원 늘었는데 앞쪽이 훨씬 기쁘지?\n이스털린의 역설. 소득이 낮을 땐 소득이 늘면 행복도 커져. 그런데 일정 수준을 넘으면, 소득이 계속 늘어도 행복은 거의 그대로야.\n그래서 경제적 안정은 행복의 중요한 조건이지만, 충분조건은 아니야. "소득은 행복과 관계없다"도 틀리고 "소득이 늘면 행복은 끝없이 커진다"도 틀려. 둘 다 함정.' });
    const info = { aspect: 1100 / 640 };
    const cw = 7.6, ch = cw / info.aspect, cx = ML, cy = 2.1;
    mark(s, 'ax'); img(s, join(ART, 'chart-easterlin-axes.png'), cx, cy, cw, ch);
    mark(s, 's0'); img(s, join(ART, 'chart-easterlin-s0.png'), cx, cy, cw, ch);
    mark(s, 'l0'); tx(s, '1인당 소득', cx + cw * 0.72, cy + ch * 0.12, 2.0, 0.4, { size: 18 });
    mark(s, 's1'); img(s, join(ART, 'chart-easterlin-s1.png'), cx, cy, cw, ch);
    mark(s, 'l1'); tx(s, '행복', cx + cw * 0.86, cy + ch * 0.6, 1.2, 0.4, { size: 20, color: C.yellow });
    mark(s, 'cap'); tx(s, '이스털린의 역설(개념도)', cx, cy + ch + 0.05, cw, 0.35, { size: 14, color: C.dim });
    const rx = cx + cw + 0.4, rw = W - ML - rx;
    mark(s, 'q'); tx(s, '용돈 1만 → 2만 원\n100만 → 101만 원', rx, 2.2, rw, 1.0, { size: 20, lsm: 1.25 }); tx(s, '어느 쪽이 더 기쁠까?', rx, 3.2, rw, 0.45, { size: 17, color: C.sub });
    mark(s, 'pt'); tx(s, '일정 수준 이후\n소득 ↑ ≠ 행복 ↑', rx, 4.1, rw, 1.0, { size: 23, lsm: 1.2 });
    mark(s, 'nec'); tx(s, '경제적 안정 =\n중요 조건 O\n**충분조건 X**', rx, 5.35, rw, 1.4, { size: 21, lsm: 1.25 });
    plan(s, { auto: [['ax', 'fade', 400]], clicks: [
      { cue: '용돈 질문', steps: [['q', 'slideR', 0]] },
      { cue: '소득 선', steps: [['s0', 'wipe', 0, { dir: 'l', dur: 1200 }], ['l0', 'fade', 1100]] },
      { cue: '행복 선', steps: [['s1', 'wipe', 0, { dir: 'l', dur: 1200 }], ['l1', 'pop', 1100], ['cap', 'fade', 1300]] },
      { cue: '정리', steps: [['pt', 'rise', 0], ['nec', 'rise', 400]] },
    ] });
  }

  // 민주주의의 발전
  {
    const s = content({ kicker: '04  개념 05   ●●● 최다 빈출', title: '민주주의가 **행복의 조건**인 이유', page: pg('k0405'), full: true,
      notes: '민주주의는 기본권을 보장해서 각자 원하는 삶을 살게 해 주고, 정치에 참여하면서 성취감과 소속감을 느끼게 해.\n스위스 일부 주는 해마다 주민들이 광장에 모여 손을 들어 법안과 예산을 직접 정해. 란츠게마인데. 직접 참여 범위가 넓을수록 삶의 만족도가 높다는 연구도 있어.\n경제학자 아마르티아 센은 언론이 자유롭고 선거로 정권을 바꿀 수 있는 민주 국가에서는 큰 기근이 일어나지 않았다고 분석했어. 정부가 굶주림을 외면하면 비판받고 선거에서 심판받으니까.\n그래서 "기근의 원인은 식량 부족뿐" → X.' });
    const cw = (FW - 0.4) / 2;
    mark(s, 'a');
    card(s, ML, 2.25, cw, 2.75, { active: true });
    tx(s, '스위스 란츠게마인데', ML + 0.3, 2.4, cw - 0.6, 0.6, { size: 25, color: C.yellow });
    tx(s, '주민들이 광장에 모여 **손을 들어**\n법안과 예산을 직접 결정', ML + 0.3, 3.1, cw - 0.6, 0.95, { size: 20, lsm: 1.25 });
    tx(s, '→ 참여하는 과정 자체가 행복을 높임', ML + 0.3, 4.2, cw - 0.6, 0.5, { size: 17, color: C.sub });
    mark(s, 'b');
    card(s, ML + cw + 0.4, 2.25, cw, 2.75, { active: true });
    tx(s, '아마르티아 센의 기근 연구', ML + cw + 0.7, 2.4, cw - 0.6, 0.6, { size: 25, color: C.yellow });
    tx(s, '언론 자유 + 선거로 정권 교체 가능\n→ 민주 국가엔 **큰 기근이 없었음**', ML + cw + 0.7, 3.1, cw - 0.6, 0.95, { size: 20, lsm: 1.25 });
    tx(s, '→ 기근의 원인 = 식량 부족뿐? X', ML + cw + 0.7, 4.2, cw - 0.6, 0.5, { size: 17, color: C.sub });
    mark(s, 'why'); tx(s, '**기본권** 보장 · 참여의 **성취감과 소속감** · 시민은 참여의 **주체**', ML, 5.35, FW, 0.55, { size: 22, align: 'center' });
    mark(s, 'tb');
    const rows = [['나라', '노르웨이', '아이슬란드', '핀란드'], ['민주주의 지수', '1위', '3위', '5위'], ['세계 행복', '7위', '3위', '1위']];
    rows.forEach((row, ri) => row.forEach((v, ci) => tx(s, v, ML + ci * 1.95, 6.1 + ri * 0.42, 1.95, 0.4, { size: 16, align: ci ? 'center' : 'left', color: ri === 0 ? C.sub : ci === 0 ? C.sub : C.white })));
    tx(s, '민주주의 상위 나라는\n행복 순위도 **대체로** 높음\n(EIU·SDSN, 2023)', ML + 8.0, 6.05, FW - 8.0, 1.3, { size: 17, lsm: 1.2 });
    plan(s, { clicks: [
      { cue: '란츠게마인데', steps: [['a', 'slideL', 0]] },
      { cue: '센의 기근 연구', steps: [['b', 'slideR', 0]] },
      { cue: '이유 정리', steps: [['why', 'pop', 0]] },
      { cue: '지수와 행복', steps: [['tb', 'rise', 0]] },
    ] });
  }

  // 도덕적 실천과 사회적 자본 — 점이 선으로 이어짐
  {
    const s = content({ kicker: '04  개념 06·07   ●●○ 빈출', title: '남을 도우면 **나도** 행복', page: pg('k0406'), full: true,
      notes: '남을 위해 돈을 쓴 사람이 자기를 위해 쓴 사람보다 더 행복해졌다는 실험이 있어. 봉사할 때 느끼는 뿌듯함, 헬퍼스 하이.\n도덕적 실천이 쌓이면 사람들 사이에 신뢰와 서로 돕는 호혜성이 생겨. 이걸 사회적 자본이라고 해. 사회적 자본이 많으면 협력이 늘고 사회 전체가 행복해져.\n도덕적 성찰은 자기 말과 행동을 도덕 기준에 비춰 되돌아보는 거. 증자는 하루에 세 번 나를 돌아봤어. 남의 처지에서 생각하는 역지사지, 반대말은 자기한테만 이롭게 생각하는 아전인수.\n성찰은 한 번 깨닫고 끝나는 게 아니라 평생 계속하는 실천이야.' });
    const N = [[1.2, 2.6], [3.2, 2.3], [5.0, 3.0], [1.6, 4.4], [3.6, 4.1], [5.4, 4.8], [2.6, 5.7], [4.6, 6.0]];
    const E = [[0, 1], [1, 2], [0, 3], [1, 4], [2, 5], [3, 4], [4, 5], [3, 6], [4, 7], [6, 7], [5, 7], [1, 3]];
    mark(s, 'nodes'); N.forEach(([x, y]) => disc(s, ML + x, y, 0.42, C.white));
    mark(s, 'edges'); E.forEach(([a, b]) => line(s, ML + N[a][0], N[a][1], ML + N[b][0], N[b][1], { color: C.yellow, w: 2.5 }));
    mark(s, 'cap'); tx(s, '신뢰 · 호혜성 = **사회적 자본**', ML, 6.55, 6.8, 0.5, { size: 22, align: 'center' });
    const rx = ML + 7.2, rw = W - ML - rx;
    mark(s, 'h'); tx(s, '헬퍼스 하이', rx, 2.25, rw, 0.55, { size: 25, color: C.yellow }); tx(s, '남을 위해 돈을 쓴 사람이 더 행복해짐.\n금액 크기 · 고소득과는 관계없음.', rx, 2.85, rw, 0.9, { size: 18, lsm: 1.25 });
    mark(s, 'r'); tx(s, '도덕적 성찰', rx, 4.05, rw, 0.55, { size: 25, color: C.yellow }); tx(s, '증자: 하루 세 번 나를 돌아봄\n**역지사지** ↔ 아전인수', rx, 4.65, rw, 0.9, { size: 19, lsm: 1.25 });
    mark(s, 't'); tx(s, '성찰은 한 번 깨닫고 끝? **X**\n→ 평생 계속하는 실천', rx, 5.9, rw, 0.9, { size: 19, lsm: 1.2 });
    plan(s, { clicks: [
      { cue: '헬퍼스 하이', steps: [['h', 'slideR', 0]] },
      { cue: '사람들이 이어짐', steps: [['nodes', 'pop', 0], ['edges', 'wipe', 500, { dir: 'l', dur: 1200 }], ['cap', 'rise', 1500]] },
      { cue: '도덕적 성찰', steps: [['r', 'slideR', 0]] },
      { cue: '함정', steps: [['t', 'pop', 0]] },
    ] });
  }

  // 기출 선지 O/X (04)
  oxSlide(content, { kicker: '04  기출 선지 O/X', page: pg('s04'), items: [
    ['『택리지』가 꼽은 살기 좋은 곳의 조건에는 자연환경만 들어 있다.', 'X', '인심 같은 인문환경도 따졌음.'],
    ['국민연금과 고용 보험은 국가가 세금으로 최저 생활을 보장하는 공공 부조이다.', 'X', '보험료를 내는 사회 보험임.'],
    ['이스털린의 역설에 따르면 단기적으로는 소득과 행복이 같은 방향으로 움직인다.', 'O', ''],
    ['소득이 높은 나라라면 국민의 정치적 권리가 제한되어도 삶의 질은 떨어지지 않는다.', 'X', '정치적 권리가 침해되면 삶의 질이 떨어질 수 있음.'],
  ], notes: '04 기출 선지. 30초 주고 확인.' });

  // 04 한 장 정리
  {
    const s = content({ kicker: '04  정리', title: '한 장 정리', page: pg('s04'), full: true, notes: '⏱ 12:40 — 04 정리하고 바로 문제 풀이로.' });
    const L = [['정주 환경', '자연 + 기반 시설 + 인문 · 『택리지』 지리·**생리**·인심·산수'], ['공간적 불평등', '공공 주택 · 대중교통 · 시설 고르게 · 하이데거 거주 = 보살핌'], ['경제적 안정', '맹자 항산 → 항심(**선비 예외**) · 사회 보험 / 공공 부조 / 사회 서비스'], ['소득과 행복', '이스털린의 역설 · 경제적 안정은 **충분조건 아님**'], ['민주주의', '기본권 · 참여의 성취감 · 란츠게마인데 · **센의 기근 연구**'], ['도덕적 실천·성찰', '헬퍼스 하이 · **사회적 자본** · 증자 · 역지사지']];
    L.forEach(([t, d], i) => {
      const y = 2.2 + i * 0.83;
      mark(s, `l${i}`);
      tx(s, t, ML, y, 3.0, 0.72, { size: 21, valign: 'middle' });
      tx(s, d, ML + 3.1, y, FW - 3.1, 0.72, { size: 19, valign: 'middle', color: C.sub });
      line(s, ML, y + 0.78, ML + FW, y + 0.78, { color: C.white, w: 0.8, t: 70 });
    });
    plan(s, { auto: seqs(range('l', 6), 'slideL', 400, 140) });
  }

  // ════════════════════ 문제 풀이 (20분) ════════════════════
  section('문제 풀이 · 정리');
  {
    const s = newSlide();
    mark(s, 'a'); tx(s, 'MINIMAP 난이도별 기출 변형', 0, 2.5, W, 0.7, { size: 28, color: C.yellow, align: 'center' });
    mark(s, 'b'); tx(s, '오늘 배운 걸로 **풀어 보자!**', 0, 3.25, W, 1.2, { size: 60, align: 'center' });
    mark(s, 'c'); tx(s, 'Ⅰ단원 5번 · 8번   Ⅱ단원 3번 · 5번 · 13번 · 17번   (한 문제 2분)', 0, 4.75, W, 0.5, { size: 20, color: C.sub, align: 'center' });
    s.notes = '⏱ 12:40 문제 풀이 시작. 문제마다 2분 주고 같이 풀자. 나머지 번호는 숙제.';
    plan(s, { auto: [['a', 'fade', 0], ['b', 'pop', 300], ['c', 'fade', 800]] });
  }
  problemSlide(content, {
    kicker: 'Ⅰ단원  난이도별 기출 변형  5번   상', page: `MINIMAP ${PG.x01 + 1}쪽`,
    stem: '다음은 "고령화"를 주제로 학생들이 모은 자료 (가)~(라)이다. 이에 대한 설명으로 옳은 것만을 <보기>에서 고른 것은?',
    data: [{ t: 'rows', rows: [['(가)', '1990년 이후 우리나라 65세 이상 인구 비율이 해마다 어떻게 달라졌는지 보여 주는 그래프'], ['(나)', '도시와 농촌의 65세 이상 인구 비율을 비교한 지도'], ['(다)', '기초 연금 제도가 노인의 생활에 준 영향을 조사한 보고서'], ['(라)', '노부모 부양을 가족과 사회 중 누가 책임지는 것이 바람직한지 토론한 기록']], tags: ['시간적', '공간적', '사회적', '윤리적'] }],
    bogi: ['(가)는 현상의 시간적 변화에 주목한 자료이다.', '(나)를 통해 농촌의 고령화가 도시보다 심한 까닭이 부양 의식의 변화임을 알 수 있다.', '(다)는 사회 제도가 개인의 삶에 미치는 영향에 주목한 자료이다.', '(라)는 바람직한 부양 책임을 따지므로 윤리적 관점과 관련이 있다.'],
    bogiOX: ['O', 'X', 'O', 'O'],
    choices: ['ㄱ, ㄴ', 'ㄱ, ㄷ', 'ㄴ, ㄹ', 'ㄱ, ㄷ, ㄹ', 'ㄴ, ㄷ, ㄹ'], answer: 4,
    why: 'ㄴ. 분포 지도 한 장으로는 까닭을 알 수 없음. 농촌 고령화의 주된 까닭은 젊은 층이 도시로 떠난 이촌향도.',
    notes: '먼저 (가)~(라)가 각각 어떤 관점인지부터 붙여 봐. 시간적, 공간적, 사회적, 윤리적.\nㄴ이 함정이야. 지도는 어디가 더 심한지는 보여 주지만 "왜"는 못 보여 줘. 그리고 농촌 고령화는 부양 의식 때문이 아니라 젊은 사람들이 도시로 떠나서야. 정답 ④.',
  });
  problemSlide(content, {
    kicker: 'Ⅰ단원  난이도별 기출 변형  8번   중', page: `MINIMAP ${PG.x02}쪽`,
    stem: '다음 탐구 계획서의 (가)~(라)에 들어갈 탐구 질문으로 적절하지 않은 것은?',
    data: [{ t: 'rows', kw: 1.6, rows: [['주제', '지방 인구 감소 문제'], ['시간적 관점', '(가)'], ['공간적 관점', '(나)'], ['사회적 관점', '(다)'], ['윤리적 관점', '(라)']] }],
    choices: ['(가): 지방 인구가 줄어들기 시작한 시기와 그 배경은 무엇일까?', '(나): 지방 인구 감소를 막기 위해 국가가 져야 할 도덕적 책임은 무엇일까?', '(나): 지방을 떠나는 청년층은 주로 어느 지역으로 옮겨 갈까?', '(다): 지역 균형 발전 정책은 인구 유출을 줄이는 데 효과가 있었을까?', '(라): 수도권과 지방의 격차를 줄이는 것은 공정한 사회를 위해 왜 필요할까?'],
    hints: ['시간적 O', '도덕적 책임 → 윤리적 질문', '공간적 O', '사회적 O', '윤리적 O'], answer: 2,
    why: '(나)에는 공간적 관점의 질문이 들어가야 함. 국가가 져야 할 도덕적 책임은 윤리적 관점의 질문.',
    notes: '선지마다 "이 질문은 무슨 관점이야?"만 물으면 돼. ②는 (나) 자리, 공간적이어야 하는데 "도덕적 책임"을 묻고 있지? 윤리적 질문이야. 정답 ②.',
  });
  problemSlide(content, {
    kicker: 'Ⅱ단원  난이도별 기출 변형  3번   상', page: `MINIMAP ${PG.x03}쪽`,
    stem: '갑, 을 사상가들 중 적어도 한 사람이 긍정할 진술로 적절한 것만을 <보기>에서 있는 대로 고른 것은?',
    data: [{ t: 'rows', tags: ['스토아', '에피쿠로스'], rows: [['갑', '어떤 것은 우리에게 달려 있고 어떤 것은 그렇지 않다. 우리를 괴롭히는 것은 일 자체가 아니라 그 일에 대한 생각이다. 자연의 질서를 받아들이고 정념에 흔들리지 마라.'], ['을', '쾌락은 행복한 삶의 시작이자 끝이다. 그러나 우리가 말하는 쾌락은 방탕한 자의 쾌락이 아니라 몸에 고통이 없고 마음에 불안이 없는 상태이다.']] }],
    bogi: ['쾌락은 그 자체로 좋은 것이다.', '이성은 행복한 삶에 꼭 필요하다.', '부와 명예를 최대한 많이 쌓아야 행복할 수 있다.', '세상의 모든 일은 필연적인 법칙에 따라 일어난다.'],
    bogiOX: ['O', 'O', 'X', 'O'],
    choices: ['ㄱ, ㄴ', 'ㄷ, ㄹ', 'ㄱ, ㄴ, ㄷ', 'ㄱ, ㄴ, ㄹ', 'ㄴ, ㄷ, ㄹ'], answer: 4,
    why: 'ㄱ은 을, ㄴ은 갑과 을, ㄹ은 갑이 긍정함. ㄷ. 두 사상가 모두 부와 명예를 멀리함.',
    notes: '"우리에게 달린 것", "정념" 보이면 스토아. "고통이 없고 불안이 없는 상태"는 에피쿠로스.\n"적어도 한 사람"이니까 한 명만 긍정해도 답에 들어가. ㄱ 쾌락은 좋은 것 — 을 O. ㄴ 이성 — 둘 다 O. ㄷ 부와 명예 — 둘 다 X. ㄹ 필연적 법칙 — 스토아 O. 정답 ④.',
  });
  problemSlide(content, {
    kicker: 'Ⅱ단원  난이도별 기출 변형  5번   중', page: `MINIMAP ${PG.x03 + 1}쪽`,
    stem: '(가)의 갑, 을 사상가들의 입장을 (나) 그림으로 표현할 때, A~C에 해당하는 진술로 옳은 것만을 <보기>에서 고른 것은? (단, A는 갑만의 입장, B는 공통 입장, C는 을만의 입장이다.)',
    data: [{ t: 'rows', tags: ['벤담', '밀'], rows: [['갑', '쾌락은 양으로 계산할 수 있으며, 쾌락 사이의 차이는 양의 차이일 뿐이다.'], ['을', '만족한 돼지보다 불만족한 인간이 낫다. 쾌락에는 질의 차이가 있다.']] }, { t: 'venn', left: '갑', right: '을' }],
    bogi: ['A: 쾌락의 질적 차이를 고려해야 한다.', 'B: 최대 다수의 최대 행복을 도덕의 기준으로 삼아야 한다.', 'B: 행위의 옳고 그름은 그 결과로 생기는 쾌락과 고통으로 판단한다.', 'C: 감각적 쾌락이 정신적 쾌락보다 더 바람직하다.'],
    bogiOX: ['X', 'O', 'O', 'X'],
    choices: ['ㄱ, ㄴ', 'ㄱ, ㄷ', 'ㄴ, ㄷ', 'ㄴ, ㄹ', 'ㄷ, ㄹ'], answer: 3,
    why: 'ㄱ. 질적 차이는 밀(C). ㄹ. 밀은 정신적 쾌락이 질적으로 더 높다고 봄.',
    notes: '양 = 벤담, 질 + 돼지 = 밀. 벤 다이어그램은 A 갑만, B 공통, C 을만.\nㄱ 질적 차이는 밀이니까 A가 아니라 C. ㄴ, ㄷ 공통 O. ㄹ 밀은 정신적 쾌락이 더 높다고 봤으니 X. 정답 ③.',
  });
  problemSlide(content, {
    kicker: 'Ⅱ단원  난이도별 기출 변형  13번   상', page: `MINIMAP ${PG.x04}쪽`,
    stem: '그래프는 연간 소득에 따른 정서적 행복감과 삶의 만족도의 관계를 나타낸 개념도이다. 이에 대한 옳은 해석만을 <보기>에서 고른 것은?',
    data: [{ t: 'chart', name: 'income', h: 3.55, labels: ['정서적 행복감', '삶의 만족도'] }],
    bogi: ['7.5만 달러보다 소득이 낮은 구간에서는 소득과 정서적 행복감이 같은 방향으로 변한다.', '소득이 늘어날수록 삶의 만족도는 끝없이 높아진다.', '소득 증가가 행복에 미치는 효과에는 한계가 있다.', '소득은 행복과 아무런 관계가 없다.'],
    bogiOX: ['O', 'X', 'O', 'X'],
    choices: ['ㄱ, ㄴ', 'ㄱ, ㄷ', 'ㄴ, ㄷ', 'ㄴ, ㄹ', 'ㄷ, ㄹ'], answer: 2,
    why: 'ㄴ. 약 9.5만 달러 이후 더 높아지지 않음. ㄹ. 낮은 소득 구간에서는 소득과 행복이 함께 변함.',
    notes: '선이 그려지는 거 보면서 해석해 보자. 처음엔 둘 다 올라가지? 그러다 기준선 이후엔 더 안 올라가거나 살짝 내려가.\n"끝없이 높아진다" X, "아무 관계 없다" X. 아까 배운 함정 두 개 그대로야. 정답 ②.',
  });
  problemSlide(content, {
    kicker: 'Ⅱ단원  난이도별 기출 변형  17번   중', page: `MINIMAP ${PG.x04 + 1}쪽`,
    stem: '다음 사상가의 입장에 대해 옳게 말한 학생만을 고른 것은?',
    data: [{ t: 'quote', text: '백성에게 일정한 생업이 없으면 바른 마음도 지키기 어렵다. 그러므로 현명한 군주는 백성의 생업을 먼저 마련해 준다.' }, { t: 'rows', rows: [['갑', '경제적 안정이 도덕적 삶의 바탕이 된다고 보았어요.'], ['을', '선비를 포함한 모든 사람은 생업이 없으면 도덕심을 잃는다고 보았어요.'], ['병', '통치자가 백성의 생업을 보장하는 것을 중시하였어요.'], ['정', '도덕적인 마음을 먼저 갖춘 뒤에 경제적 안정을 이루어야 한다고 보았어요.']] }],
    choices: ['갑, 병', '갑, 정', '을, 병', '을, 정', '병, 정'], answer: 1,
    why: '맹자의 항산·항심. 을: 선비는 예외. 정: 생업을 먼저 보장한 뒤 도덕적으로 이끎.',
    notes: '맹자 항산·항심. 을은 "선비를 포함한" — 아까 흔들렸던 그 함정. 정은 순서가 거꾸로야. 정답 ①.',
  });

  // 오늘 정리 + 숙제 + 다음 주
  {
    const s = content({ kicker: '오늘 정리', title: '오늘 꼭 기억할 **네 줄**', full: true,
      notes: '오늘 배운 거 네 줄로. 이것만 확실히 가져가.' });
    const L = [['Ⅰ', '관점은 **소재가 아니라 초점**으로 구분 · 시간 · 공간 · 사회 · 윤리'], ['Ⅰ', '통합적 관점 = 네 관점의 **종합**, 질문은 **계획 수립** 단계'], ['Ⅱ', '에피쿠로스 **아타락시아** vs 스토아 **아파테이아**, 벤담 **양** vs 밀 **질**'], ['Ⅱ', '경제적 안정은 중요하지만 **충분조건은 아님** (이스털린의 역설)']];
    L.forEach(([u, t], i) => {
      const y = 2.35 + i * 1.08;
      mark(s, `l${i}`);
      card(s, ML, y, FW, 0.9, { active: true });
      tx(s, u, ML + 0.3, y, 0.7, 0.9, { size: 24, color: C.dim, valign: 'middle' });
      tx(s, t, ML + 1.1, y, FW - 1.4, 0.9, { size: 23, valign: 'middle' });
    });
    plan(s, { auto: seqs(range('l', 4), 'slideL', 400, 250) });
  }
  {
    const s = content({ kicker: '숙제', title: '이번 주 **할 일**', notes: '숙제 확인. MINT는 하루 30분씩, 몰아서 하지 말고 매일. 앱 오늘의 10문제도 매일. 다음 주 시작할 때 01~04 복습 테스트 본다.' });
    const T = [['MINT 01~04', '월~토 하루 30분씩 (몰아서 X)'], ['앱 오늘의 10문제', '매일 3분, 틀린 문제는 오답 노트'], ['MINIMAP 개념 확인', '01~04 중단원 끝 · 난이도별 기출 변형 나머지'], ['다음 주 복습 테스트', '범위 01~04 · 수업 시작하자마자']];
    T.forEach(([t, d], i) => {
      const y = 2.3 + i * 1.12;
      mark(s, `t${i}`);
      s.addShape('rect', { x: ML, y: y + 0.12, w: 0.42, h: 0.42, fill: { type: 'none' }, line: { color: C.white, width: 2 } });
      tx(s, t, ML + 0.7, y, LW - 0.7, 0.55, { size: 25 });
      tx(s, d, ML + 0.7, y + 0.55, LW - 0.7, 0.45, { size: 18, color: C.sub });
      mark(s, `c${i}`); line(s, ML + 0.06, y + 0.32, ML + 0.2, y + 0.48, { color: C.yellow, w: 4 }); line(s, ML + 0.2, y + 0.48, ML + 0.52, y + 0.02, { color: C.yellow, w: 4 });
    });
    plan(s, { auto: seqs(range('t', 4), 'slideL', 400, 180), clicks: [{ cue: '체크', steps: seqs(range('c', 4), 'wipe', 0, 200, { dir: 'l', dur: 250 }) }] });
  }
  {
    const s = newSlide();
    mark(s, 'a'); tx(s, '다음 주 2주차', 0, 2.3, W, 0.6, { size: 26, color: C.sub, align: 'center' });
    mark(s, 'b'); tx(s, 'Ⅲ **자연환경과 인간**', 0, 3.0, W, 1.2, { size: 60, align: 'center' });
    mark(s, 'c'); tx(s, '기후 · 지형 · 자연재해 · 자연관 — 지도랑 그래프가 많이 나옴', 0, 4.4, W, 0.5, { size: 21, color: C.sub, align: 'center' });
    s.notes = '오늘 수고했어. 다음 주는 Ⅲ 자연환경과 인간. 기후 그래프, 지도 많이 나오니까 오늘보다 더 재밌을 거야.';
    plan(s, { auto: [['a', 'fade', 0], ['b', 'pop', 300], ['c', 'fade', 800]] });
  }
  // 그림·사진 출처(수업 끝에 띄우지 않아도 됨 — 자료 출처 기록)
  {
    const s = content({ kicker: '자료 출처', title: '그림 · 사진 출처', full: true, notes: '수업 때 띄우지 않아도 되는 화면. 사진 저작권 표시용으로 맨 끝에 둠.' });
    const L = [
      ['코끼리 그림(02 생각 열기)', '하나부사 잇초, 「맹인들이 코끼리를 만지다」, 1888년 인쇄본 · 퍼블릭 도메인 · Wikimedia Commons'],
      ['두바이 초콜릿 사진(01 비교)', 'WiseWoman, "Dubai-Schokolade-Riegel-Angeschnitten" · CC BY 4.0 · Wikimedia Commons'],
      ['사상가 초상', 'MINIMAP 개념서와 같은 그림(강사 제작)'],
      ['교복 · 휴대폰 · 아이스크림 · 온도계 그림', '이 PPT를 위해 새로 그림'],
      ['지도', 'Natural Earth(퍼블릭 도메인) · 아이콘 Tabler Icons(MIT)'],
    ];
    L.forEach(([k, v], i) => {
      const y = 2.2 + i * 0.95;
      tx(s, k, ML, y, FW, 0.42, { size: 19, color: C.yellow });
      tx(s, v, ML, y + 0.42, FW, 0.4, { size: 15, color: C.sub });
    });
  }
}
