// 여러 주차가 같이 쓰는 슬라이드 틀: 대단원 화면, 미리보기 목록, 쉬는 시간, 기출 선지 O/X, 문제 풀이
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { C, W, ML, LW, FW, ART, tx, r, rich, card, line, img, oxMark, ring, disc, mark, plan, seqs, range } from './lib.mjs';

// ── 대단원 구분 화면: 가운데 큰 글씨 ──
export function divider(newSlide, no, title, pages, notes) {
  const s = newSlide();
  mark(s, 'no'); tx(s, `대단원 ${no}`, 0, 2.3, W, 0.7, { size: 30, color: C.yellow, align: 'center', cs: 2 });
  mark(s, 'ti'); tx(s, title, 0, 3.05, W, 1.4, { size: 72, align: 'center' });
  mark(s, 'ln'); line(s, W / 2 - 2.6, 4.75, W / 2 + 2.6, 4.75, { color: C.white, w: 1.5, t: 45 });
  mark(s, 'pg'); tx(s, pages, 0, 5.0, W, 0.45, { size: 18, color: C.sub, align: 'center' });
  s.notes = notes || '';
  plan(s, { auto: [['no', 'drop', 0, { by: 0.05 }], ['ti', 'pop', 300, { from: 0.5, over: 1.06 }], ['ln', 'wipe', 800, { dir: 'l', dur: 600 }], ['pg', 'fade', 1200]] });
}

// ── 미리보기 목록(레퍼런스 '…미리보기' 화면): 큰 번호 + 제목 + 작은 설명, 지금 항목만 밝게 ──
export function menu(content, kicker, items, cur, notes) {
  const s = content({ kicker, notes, full: true });
  items.forEach(([n, t, d], i) => {
    const y = 1.75 + i * 1.75, on = i === cur, done = i < cur;
    mark(s, `m${i}`);
    card(s, ML + 0.3, y, FW - 0.6, 1.5, { active: true });
    tx(s, n, ML + 0.75, y, 1.5, 1.5, { size: 60, valign: 'middle', color: C.dim });
    tx(s, t, ML + 2.35, y + 0.22, FW - 3.6, 0.65, { size: 30, color: on ? C.yellow : C.white });
    tx(s, d, ML + 2.35, y + 0.88, FW - 4.0, 0.45, { size: 18, color: C.sub });
    if (done) tx(s, '완료', ML + FW - 1.9, y, 1.2, 1.5, { size: 20, color: C.sub, valign: 'middle', align: 'right' });
    mark(s, `x${i}`);
    if (on) { s.addShape('ellipse', { x: ML + FW - 1.45, y: y + 0.4, w: 0.7, h: 0.7, fill: { type: 'none' }, line: { color: C.white, width: 2.5 } }); s.addShape('triangle', { x: ML + FW - 1.2, y: y + 0.58, w: 0.3, h: 0.34, rotate: 90, fill: { color: C.white }, line: { type: 'none' } }); }
  });
  const dimmed = items.map((_, i) => i).filter((i) => i !== cur);
  plan(s, { auto: [...seqs(range('m', items.length), 'slideL', 450, 180), ...dimmed.map((i) => [`m${i}`, 'dim', 1000, { to: 0.32 }]), [`x${cur}`, 'pop', 1100]] });
}

// ── 쉬는 시간 ──
export function breakSlide(newSlide, at, next) {
  const s = newSlide();
  mark(s, 'b'); tx(s, '10분 **쉬자!**', 0, 2.6, W, 1.4, { size: 80, align: 'center' });
  mark(s, 'd'); tx(s, `다음  ${next}`, 0, 5.3, W, 0.5, { size: 20, color: C.sub, align: 'center' });
  s.notes = '쉬는 시간. 화장실 다녀오고, 물 마시고.';
  plan(s, { auto: [['b', 'pop', 0], ['d', 'fade', 600]] });
}

// ── 기출 선지 O/X: 문장 넷, 클릭마다 하나씩 O/X와 이유 ──
export function oxSlide(content, { kicker, page, items, notes }) {
  const s = content({ kicker, page, title: '기출 선지, **O**일까 **X**일까?', notes });
  items.forEach(([t, v, why], i) => {
    const y = 2.3 + i * 1.3;
    mark(s, `t${i}`);
    tx(s, `${i + 1}`, ML, y, 0.45, 0.5, { size: 26, color: C.yellow });
    tx(s, t, ML + 0.55, y, LW - 1.6, 0.8, { size: 20, lsm: 1.15 });
    mark(s, `m${i}`); oxMark(s, v, ML + LW - 0.45, y + 0.38, 0.62);
    if (why) tx(s, `→ ${why}`, ML + 0.55, y + 0.82, LW - 1.6, 0.4, { size: 17, color: C.yellow });
  });
  plan(s, { auto: seqs(range('t', items.length), 'slideL', 450, 130), clicks: items.map((_, i) => ({ cue: `${i + 1}번 ${items[i][1]}`, steps: [[`m${i}`, items[i][1] === 'O' ? 'wheel' : 'pop', 0, items[i][1] === 'O' ? {} : { from: 2.2, over: 0.9 }]] })) });
}

// ── 문제 한 문항 ──
// P = { kicker, page, stem, notes, data: [블록…], bogi?, bogiOX?, choices[5], answer, hints?[5], why }
//   블록: { t: 'rows', rows: [[머리, 글]…], tags?: [관점 이름…] } · { t: 'quote', text } · { t: 'chart', name, labels } · { t: 'venn', left, right }
//   클릭: (자료 이름표) → <보기> 하나씩 O/X(틀린 보기엔 노란 줄) 또는 선지 풀이 → 정답 동그라미 + 해설
const estLines = (text, w, size) => Math.max(1, Math.ceil((String(text).length * size * 0.0142) / w));
export function problemSlide(content, P) {
  const s = content({ kicker: P.kicker, page: P.page, full: true, notes: P.notes });
  mark(s, 'stem'); tx(s, P.stem, ML, 1.22, FW, 0.85, { size: 20, lsm: 1.15 });
  const hasBogi = !!P.bogi, long = !hasBogi && P.choices.some((c) => c.length > 12);
  const dw = hasBogi || long ? 6.15 : FW; // 자료 칸 너비
  let y = 2.2;
  const clicks = [];
  (P.data || []).forEach((d, bi) => {
    mark(s, `d${bi}`);
    if (d.t === 'rows') {
      const kw = d.kw ?? 0.75, tw = dw - kw - (d.tags ? 1.6 : 0);
      d.rows.forEach(([k, v], i) => {
        const h = estLines(v, tw, 16) * 0.29 + 0.12;
        tx(s, k, ML, y, kw, 0.4, { size: 16, color: C.sub });
        tx(s, v, ML + kw, y, tw, h, { size: 16, lsm: 1.12 });
        if (d.tags) { mark(s, `g${bi}_${i}`); tx(s, d.tags[i], ML + dw - 1.55, y, 1.55, 0.45, { size: 19, color: C.yellow, align: 'right' }); mark(s, `d${bi}`); }
        y += h + 0.1;
      });
      if (d.tags) clicks.push({ cue: '자료 풀이', steps: d.tags.map((_, i) => [`g${bi}_${i}`, 'pop', i * 220]) });
    } else if (d.t === 'quote') {
      const h = estLines(d.text, dw - 0.5, 16) * 0.29 + 0.35;
      card(s, ML, y, dw, h);
      tx(s, d.text, ML + 0.25, y + 0.12, dw - 0.5, h - 0.24, { size: 16, lsm: 1.15, valign: 'middle' });
      y += h + 0.15;
    } else if (d.t === 'chart') {
      const info = JSON.parse(readFileSync(join(ART, `chart-${d.name}.json`), 'utf8'));
      const cw = Math.min(dw, (d.h || 3.2) * info.aspect), ch = cw / info.aspect;
      img(s, join(ART, `chart-${d.name}-axes.png`), ML, y, cw, ch);
      info.ends.forEach((_, i) => { mark(s, `cs${bi}_${i}`); img(s, join(ART, `chart-${d.name}-s${i}.png`), ML, y, cw, ch); });
      info.ends.forEach(([ex, ey], i) => { mark(s, `cl${bi}_${i}`); tx(s, d.labels[i], ML + ex * cw - 2.2, y + ey * ch + (i ? -0.45 : 0.1), 2.2, 0.36, { size: 14, align: 'right', color: i ? C.yellow : C.white }); });
      mark(s, `d${bi}`);
      s.head.push(...info.ends.flatMap((_, i) => [[`cs${bi}_${i}`, 'wipe', 900 + i * 700, { dir: 'l', dur: 900 }], [`cl${bi}_${i}`, 'fade', 1600 + i * 700]]));
      y += ch + 0.15;
    } else if (d.t === 'venn') {
      const r0 = 0.95, cx = ML + dw / 2, cy = y + r0;
      s.addShape('ellipse', { x: cx - 1.55 - r0 + 0.3, y, w: 2 * r0 + 0.6, h: 2 * r0, fill: { type: 'none' }, line: { color: C.white, width: 2 } });
      s.addShape('ellipse', { x: cx + 1.55 - r0 - 0.9, y, w: 2 * r0 + 0.6, h: 2 * r0, fill: { type: 'none' }, line: { color: C.white, width: 2 } });
      tx(s, d.left, cx - 2.9, y - 0.05, 0.8, 0.4, { size: 16, color: C.sub });
      tx(s, d.right, cx + 2.1, y - 0.05, 0.8, 0.4, { size: 16, color: C.sub, align: 'right' });
      [['A', -1.25], ['B', 0], ['C', 1.25]].forEach(([t, dx]) => tx(s, t, cx + dx - 0.3, cy - 0.25, 0.6, 0.5, { size: 22, align: 'center', color: C.yellow }));
      y += 2 * r0 + 0.15;
    }
  });
  const ga = 'ㄱㄴㄷㄹ', bx = ML + dw + 0.3, bw = W - ML - bx;
  if (hasBogi) {
    mark(s, 'bogi');
    const lines = P.bogi.map((b) => estLines(b, bw - 1.3, 15));
    const bh = 0.6 + lines.reduce((a, n) => a + Math.max(0.5, n * 0.28 + 0.1) + 0.12, 0);
    card(s, bx, 2.15, bw, bh);
    tx(s, '< 보 기 >', bx, 2.22, bw, 0.36, { size: 15, color: C.sub, align: 'center' });
    let by = 2.65;
    P.bogi.forEach((b, i) => {
      const h = Math.max(0.5, lines[i] * 0.28 + 0.1);
      tx(s, `${ga[i]}.`, bx + 0.18, by, 0.4, 0.4, { size: 16 });
      tx(s, b, bx + 0.55, by, bw - 1.3, h, { size: 15, lsm: 1.12 });
      mark(s, `o${i}`); oxMark(s, P.bogiOX[i], bx + bw - 0.38, by + 0.22, 0.42);
      if (P.bogiOX[i] === 'X') { mark(s, `st${i}`); line(s, bx + 0.5, by + 0.17, bx + bw - 0.75, by + 0.17, { color: C.yellow, w: 3 }); }
      mark(s, 'bogi');
      by += h + 0.12;
    });
    P.bogi.forEach((_, i) => clicks.push({ cue: `보기 ${ga[i]}`, steps: [[`o${i}`, P.bogiOX[i] === 'O' ? 'wheel' : 'pop', 0], ...(P.bogiOX[i] === 'X' ? [[`st${i}`, 'wipe', 300, { dir: 'l', dur: 400 }]] : [])] }));
  }
  let ansRing;
  if (long) {
    mark(s, 'ch');
    let cy = 2.2;
    const pos = [];
    P.choices.forEach((c, i) => {
      const h = estLines(c, bw - 0.55, 16) * 0.29 + 0.12 + (P.hints?.[i] ? 0.3 : 0);
      tx(s, '①②③④⑤'[i], bx, cy, 0.45, 0.4, { size: 18 });
      tx(s, c, bx + 0.45, cy, bw - 0.5, h, { size: 16, lsm: 1.12 });
      pos.push([cy, h]);
      cy += h + 0.14;
    });
    if (P.hints) P.hints.forEach((t, i) => { if (!t) return; mark(s, `h${i}`); tx(s, t, bx + 0.45, pos[i][0] + pos[i][1] - 0.34, bw - 0.5, 0.32, { size: 14, color: C.yellow }); });
    if (P.hints) clicks.push({ cue: '선지 풀이', steps: P.hints.map((t, i) => t && [`h${i}`, 'slideL', i * 250]).filter(Boolean) });
    mark(s, 'ans'); ring(s, bx - 0.13, pos[P.answer - 1][0] - 0.1, 0.62, 0.6, C.yellow, 4.5);
  } else {
    const cw = FW / 5, cy = 6.3;
    mark(s, 'ch');
    P.choices.forEach((c, i) => tx(s, `${'①②③④⑤'[i]} ${c}`, ML + i * cw, cy, cw, 0.5, { size: 20 }));
    mark(s, 'ans'); ring(s, ML + (P.answer - 1) * cw - 0.14, cy - 0.12, 0.66, 0.66, C.yellow, 4.5);
  }
  // 해설: 선지·보기가 오른쪽 단에 있으면 왼쪽 단(자료 아래)에 둬서 겹치지 않게(강사 2026-12-19: 79쪽 겹침)
  mark(s, 'why');
  const whyT = [r(`정답 ${'①②③④⑤'[P.answer - 1]}   `, { color: C.yellow }), r(P.why, { color: C.sub })];
  if (long) tx(s, whyT, ML, Math.max(y + 0.35, 4.3), dw, 8.0 - Math.max(y + 0.35, 4.3), { size: 17, lsm: 1.2 });
  else tx(s, whyT, ML, 7.05, FW, 0.8, { size: 17, lsm: 1.15 });
  const dataG = (P.data || []).map((_, i) => [`d${i}`, 'fade', 500 + i * 150]);
  plan(s, { auto: [['stem', 'fade', 300], ...dataG, ...(hasBogi ? [['bogi', 'slideR', 700]] : []), ['ch', 'rise', 900]], clicks: [
    ...clicks,
    { cue: '정답', steps: [['ans', 'wheel', 0], ['ans', 'pulse', 650], ['why', 'slideL', 700]] },
  ] });
}
