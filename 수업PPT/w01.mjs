// 1주차(2026-12-20) — MINIMAP 통합사회1 Ⅰ 통합적 관점(01·02) + Ⅱ 인간, 사회, 환경과 행복(03·04)
// 수업 3시간(10:00~13:00, 강사 확정 2026-12-18):
//   안내 10분 → Ⅰ단원 35분 → 쉬는 시간 10분 → 03 행복의 기준과 의미 55분 → 쉬는 시간 10분
//   (사상가 썰을 넣으며 Ⅰ단원 5분을 03으로 옮김, 2026-12-18)
//   → 04 행복한 삶을 실현하기 위한 조건 40분 → 문제 풀이·정리·숙제 20분
// 디자인 2차(강사 2026-12-18): 흰 굵은 글씨 + 노란 굵은 글씨 두 가지로 간단하게, 애니메이션은 더 역동적으로.
//   레퍼런스 = 강사가 보낸 윤성훈T PPT 강의 영상(이름표 + 가는 선, 큰 굵은 제목, 번호 목록에서 지금 항목만 밝게, 말풍선 비교).
// 내용 출처: textbook/content/t1-1.js, t1-2.js, _cc/t1-1.js, _cc/t1-2.js(개념서 내신판 최종본).
//   쪽 번호는 textbook/out/MINIMAP-통합사회1-쪽.json(251쪽 판), 문제 번호는 content/_book/order-r-t1.json 순서.
// 화면 문장은 '~함/~임', 강사가 하는 말은 '~자!'. 노트는 강사가 학생에게 하는 말(반말).
import { join } from 'node:path';
import { divider, menu, breakSlide, oxSlide, problemSlide } from './parts.mjs';
import partII from './w01b.mjs';
import { C, W, H, ML, LW, FW, ART, tx, r, rich, box, card, line, icon, disc, face_, img, bubble, oxMark, ring, under, mark, plan, seqs, range, mapInfo, sizeOf } from './lib.mjs';

export const TITLE = '승민T 통합사회 겨울 특강 1주차';
export const FILE = '승민T-통합사회-겨울특강-1주차';

// 쪽 번호(MINIMAP 통합사회1 내신판 251쪽)
const PG = { u01: 6, k0101: 6, k0102: 6, k0103: 7, k0104: 7, k0105: 8, k0106: 8, s01: 11, x01: 13,
  u02: 15, k0201: 15, k0202: 15, k0203: 16, k0204: 17, s02: 19, x02: 21,
  u03: 26, k0302: 27, k0303: 30, s03: 47, x03: 50, u04: 53, s04: 64, x04: 66 };
const pg = (k) => `MINIMAP ${PG[k]}쪽`;
const fx = (x) => +(x / W).toFixed(4), fy = (y) => +(y / H).toFixed(4); // 이동 경로용(화면 비율)
const RX0 = ML + LW + 0.3; // 오른쪽 빈자리(강사 자리)에 그림을 둘 때 왼쪽 끝

export default function build(pres, T) {
  const { section, newSlide, content } = T;
  // ════════════════════ 시작 ════════════════════
  section('시작');
  // 1. 표지 — MINIMAP 앞표지(유성우) + 밤하늘 별 + 별똥별(강사 2026-12-18: 교재 표지로 더 화려하게)
  {
    const s = newSlide();
    // 별: 자리를 정해 두고(난수 고정) 작은 점을 흩뿌림, 몇 개는 계속 반짝임
    let seed = 7; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    const stars = Array.from({ length: 90 }, () => [rnd() * W, rnd() * H, 0.025 + rnd() * 0.05, rnd() < 0.18])
      .filter(([x, y]) => !(x < 7.3 && y > 1.2 && y < 7.9)); // 글자 자리는 비움
    mark(s, 'st');
    stars.filter((x) => !x[3]).forEach(([x, y, d]) => s.addShape('ellipse', { x, y, w: d, h: d, fill: { color: C.white, transparency: 35 }, line: { type: 'none' } }));
    mark(s, 'tw');
    stars.filter((x) => x[3]).forEach(([x, y, d]) => s.addShape('ellipse', { x, y, w: d * 1.6, h: d * 1.6, fill: { color: C.yellow }, line: { type: 'none' } }));
    // 별똥별 세 줄(오른쪽 위 → 왼쪽 아래)
    const meteors = [[5.6, 0.1, 3.2, 1.1], [7.3, 0.15, 6.3, 0.95], [13.25, 7.0, 12.7, 8.1]];
    meteors.forEach(([x1, y1, x2, y2], i) => { mark(s, `m${i}`); line(s, x1, y1, x2, y2, { color: C.white, w: 1.5, t: 25 }); });
    // 표지 + 뒤의 빛
    const ch = 7.25, cw = ch * 1100 / 1554, cx = W - 0.75 - cw, cy = (H - ch) / 2;
    mark(s, 'gl'); img(s, join(ART, 'glow-blue.png'), cx - 1.6, cy - 1.0, cw + 3.2, ch + 2.0);
    mark(s, 'gl2'); img(s, join(ART, 'glow-gold.png'), cx - 0.6, cy + ch * 0.25, cw + 1.2, cw + 1.2);
    mark(s, 'cv'); img(s, join(ART, 'cover-t1.jpg'), cx, cy, cw, ch);
    box(s, cx, cy, cw, ch, { line: C.white, lw: 1.2, lt: 60 });
    // 왼쪽 글
    mark(s, 'a'); tx(s, '통합사회 겨울 특강', ML, 1.55, 6.5, 0.55, { size: 24, color: C.sub, cs: 2 });
    mark(s, 'ln'); line(s, ML, 2.25, ML + 4.6, 2.25, { color: C.yellow, w: 2.5 });
    mark(s, 'b'); tx(s, '1주차', ML, 2.45, 6.5, 1.6, { size: 100, nowrap: true });
    mark(s, 'c'); tx(s, '**통합적 관점**과\n**행복**', ML, 4.15, 6.5, 1.6, { size: 44, lsm: 1.1 });
    mark(s, 'd'); tx(s, 'MINIMAP 통합사회1  Ⅰ단원 01~02 · Ⅱ단원 03~04', ML, 5.95, 6.6, 0.45, { size: 17, color: C.sub });
    mark(s, 'e'); tx(s, '2026. 12. 20 (일)   통합사회 이승민   너를위한메이트학원', ML, 7.3, 6.6, 0.4, { size: 14, color: C.dim });
    s.notes = '자, 반가워. 오늘부터 10주 동안 통합사회1·2를 한 바퀴 돌 거야. 교재는 이 MINIMAP.\n오늘은 첫 시간이니까 통합사회의 출발점인 "관점"과, 모든 사람이 바라는 "행복"을 배운다.';
    plan(s, { auto: [
      ['st', 'fade', 0, { dur: 900 }],
      ['gl', 'fade', 300, { dur: 1200 }], ['cv', 'rise', 400, { by: 0.06, dur: 900 }], ['gl2', 'fade', 900, { dur: 900 }],
      ...meteors.map((_, i) => [`m${i}`, 'wipe', 1100 + i * 350, { dir: 'r', dur: 500 }]),
      ['a', 'fade', 700], ['ln', 'wipe', 900, { dir: 'l', dur: 600 }], ['b', 'pop', 1100], ['c', 'slideL', 1500], ['d', 'fade', 1900], ['e', 'fade', 2100],
      ['tw', 'breathe', 200, { dur: 1300 }],
    ] });
  }

  // 2. 오늘의 3시간 — 번호 목록(레퍼런스 메뉴 짜임)
  {
    const s = content({ kicker: '오늘 수업', title: '수업구성',
      notes: '오늘 3시간은 이렇게 가.\n처음 10분은 교재랑 공부법 안내, 그다음 Ⅰ단원 통합적 관점 35분.\n쉬고 나서 03 행복의 기준과 의미 55분, 여기가 사상가가 많아서 오늘 제일 중요해.\n한 번 더 쉬고 04 행복한 삶의 조건 40분, 마지막 20분은 기출 변형 문제 풀고 정리해.' });
    const L = [['10:00', '안내 · 공부 방법', '10분'], ['10:10', 'Ⅰ 통합적 관점', '35분'], ['10:45', '쉬는 시간', '10분'], ['10:55', 'Ⅱ-03 행복의 기준과 의미', '55분'], ['11:50', '쉬는 시간', '10분'], ['12:00', 'Ⅱ-04 행복한 삶을 실현하기 위한 조건', '40분'], ['12:40', '문제 풀이 · 정리', '20분']];
    L.forEach(([t, n, m], i) => {
      const y = 2.3 + i * 0.75, brk = n === '쉬는 시간';
      mark(s, `l${i}`);
      if (i === 3) card(s, ML - 0.15, y - 0.06, LW + 0.3, 0.66, { active: true });
      tx(s, t, ML, y, 1.3, 0.55, { size: 20, color: brk ? C.dim : C.yellow, valign: 'middle' });
      tx(s, n, ML + 1.45, y, 5.6, 0.55, { size: brk ? 19 : 23, color: brk ? C.dim : C.white, valign: 'middle' });
      tx(s, m, ML + LW - 1.1, y, 1.1, 0.55, { size: 18, color: C.sub, align: 'right', valign: 'middle' });
    });
    plan(s, { auto: seqs(range('l', 7), 'slideL', 500, 110) });
  }

  // 3. 10주 진도
  {
    const s = content({ kicker: '10주 진도', title: '10주 커리큘럼', full: true,
      notes: '10주 전체 그림이야. 1~4주는 통합사회1 다섯 단원, 5~10주는 통합사회2.\n오늘이 1주차, 통합사회1 Ⅰ단원이랑 Ⅱ단원을 한 번에 나가.' });
    const x0 = 3.15, x1 = W - ML - 0.75, step = (x1 - x0) / 5;
    const row = (label, sub, ly, items, wk0, slots, p) => {
      mark(s, `${p}lab`);
      tx(s, [r(label, { breakLine: true }), r(sub, { fontSize: 17, color: C.sub })], ML, ly - 0.5, 2.2, 1.0, { size: 26, valign: 'middle', lsm: 1.1 });
      const xs = slots.map((k) => x0 + k * step);
      mark(s, `${p}line`); line(s, xs[0], ly, xs[xs.length - 1], ly, { color: C.white, w: 2.5, t: 40 });
      items.forEach((t, i) => {
        mark(s, `${p}s${i}`);
        tx(s, `${wk0 + i}주`, xs[i] - 0.9, ly - 0.85, 1.8, 0.42, { size: 21, align: 'center', color: wk0 + i === 1 ? C.yellow : C.white });
        disc(s, xs[i], ly, 0.26, wk0 + i === 1 ? C.yellow : C.white);
        tx(s, t, xs[i] - 1.0, ly + 0.3, 2.0, 0.85, { size: 16, align: 'center', lsm: 1.1, color: C.sub });
      });
      return xs;
    };
    const xs1 = row('통합사회1', '1~4주', 3.35, ['Ⅰ 통합적 관점\nⅡ 행복', 'Ⅲ 자연환경과\n인간', 'Ⅳ 문화와\n다양성', 'Ⅴ 생활공간과\n사회'], 1, [0, 1.6667, 3.3333, 5], 'r1');
    row('통합사회2', '5~10주', 5.95, ['Ⅰ 인권 보장과\n헌법', 'Ⅱ 사회 정의와\n불평등', 'Ⅲ 시장경제 (1)', 'Ⅲ 시장경제 (2)', 'Ⅳ 세계화와\n평화', 'Ⅴ 미래와\n지속가능한 삶'], 5, [0, 1, 2, 3, 4, 5], 'r2');
    mark(s, 'now'); ring(s, xs1[0] - 0.36, 3.35 - 0.36, 0.72, 0.72, C.yellow, 4);
    tx(s, '오늘', xs1[0] + 0.42, 3.35 - 0.62, 1.0, 0.42, { size: 20, color: C.yellow, align: 'center' });
    plan(s, {
      auto: [['r1lab', 'slideL', 300], ['r1line', 'wipe', 450, { dir: 'l', dur: 700 }], ...seqs(range('r1s', 4), 'pop', 550, 180),
        ['r2lab', 'slideL', 1300], ['r2line', 'wipe', 1450, { dir: 'l', dur: 700 }], ...seqs(range('r2s', 6), 'pop', 1550, 120)],
      clicks: [{ cue: '오늘 위치', steps: [['now', 'wheel', 0]] }],
    });
  }

  // 4. 공부 순서 — 큰 번호 네 칸
  {
    const s = content({ kicker: '공부 방법', title: '이렇게 **공부하자!**', full: true,
      notes: '한 주는 이렇게 돌아가.\n일요일 수업에서 MINIMAP으로 개념을 배우고, 월요일부터 토요일까지는 MINT를 하루 30분씩 풀어.\n앱 오늘의 10문제도 매일 풀고, 다음 주 수업 시작할 때 지난주 범위 복습 테스트를 봐.\n틀린 건 내가 하나하나 확인할 거야.' });
    const st = [['01', '일요일 수업', 'MINIMAP으로\n개념 이해'], ['02', '월~토 매일', '주간지 MINT\n하루 30분'], ['03', '매일 3분', '앱\n오늘의 10문제'], ['04', '다음 수업', '복습 테스트\n오답 확인']];
    const bw = (FW - 3 * 0.3) / 4;
    st.forEach(([n, t, d], i) => {
      const x = ML + i * (bw + 0.3);
      mark(s, `s${i}`);
      card(s, x, 2.4, bw, 3.6, { active: i === 0 });
      tx(s, n, x + 0.3, 2.6, bw - 0.6, 0.95, { size: 52, color: i === 0 ? C.yellow : C.dim });
      tx(s, t, x + 0.3, 3.75, bw - 0.6, 0.55, { size: 23 });
      tx(s, d, x + 0.3, 4.45, bw - 0.6, 1.2, { size: 20, color: C.sub, lsm: 1.25 });
    });
    mark(s, 'msg'); tx(s, '수업은 일주일에 한 번, 공부는 **매일** 하자!', ML, 6.5, FW, 0.6, { size: 26, align: 'center' });
    plan(s, { auto: [['s0', 'rise', 500]], clicks: [...[1, 2, 3].map((i) => ({ cue: ['MINT', '앱', '복습 테스트'][i - 1], steps: [[`s${i}`, 'rise', 0]] })), { cue: '매일', steps: [['msg', 'pop', 0]] }] });
  }

  // 5. MINIMAP 보는 법 — 쪽 그림 위에 노란 테두리가 하나씩 그려짐
  {
    const s = content({ kicker: '교재', title: 'MINIMAP 보는 법', page: pg('u01'),
      notes: 'MINIMAP 한 쪽을 보면, 개념마다 번호가 있어. 오른쪽 점 개수가 출제 빈도야. 점 세 개 최다 빈출이 나오면 긴장해.\n개념 밑에는 기출 선지 O/X가 있어. 실제 시험 선지를 바꿔 쓴 거라, 개념 읽고 바로 풀어 봐.\n중단원 끝에는 한 장 정리, 그리고 난이도별 기출 변형 문제가 있어.' });
    const p = join(ART, 'pages/p6-006.png'), z = sizeOf(p), ph = 5.75, pw = ph * z.w / z.h, px = ML, py = 2.25;
    mark(s, 'pg'); img(s, p, px, py, pw, ph);
    // 쪽 안 위치(쪽 크기 비율): 개념 머리 줄, 출제 빈도 점, 기출 선지 O/X 칸
    const zones = [[0.03, 0.205, 0.66, 0.035], [0.79, 0.205, 0.18, 0.035], [0.03, 0.555, 0.94, 0.14]];
    zones.forEach(([zx, zy, zw, zh], i) => { mark(s, `z${i}`); box(s, px + zx * pw, py + zy * ph, zw * pw, zh * ph, { line: C.yellow, lw: 3 }); });
    const items = [['개념 번호', '중단원을 개념 01, 02 …로 나눔'], ['출제 빈도', '●○○ 기본  ●●○ 빈출\n●●● 최다 빈출'], ['기출 선지 O/X', '실제 시험 선지 모양 그대로'], ['한 장 정리', '중단원 끝, 개념을 한 쪽에'], ['난이도별 기출 변형', '하 · 중 · 상 문제로 마무리']];
    const tx0 = px + pw + 0.4, tw = ML + LW - tx0;
    items.forEach(([t, d], i) => {
      mark(s, `t${i}`);
      const y = 2.3 + i * 1.08;
      tx(s, [r(`${i + 1}  `, { color: C.yellow }), r(t)], tx0, y, tw, 0.45, { size: 22 });
      tx(s, d, tx0 + 0.38, y + 0.46, tw - 0.38, 0.5, { size: 16, color: C.sub });
    });
    plan(s, { auto: [['pg', 'rise', 400]], clicks: [
      { cue: '개념 번호', steps: [['z0', 'wipe', 0, { dir: 'l' }], ['t0', 'slideL', 200]] },
      { cue: '출제 빈도', steps: [['z1', 'wipe', 0, { dir: 'l' }], ['t1', 'slideL', 200]] },
      { cue: '기출 선지 O/X', steps: [['z2', 'wipe', 0, { dir: 'l' }], ['t2', 'slideL', 200]] },
      { cue: '한 장 정리·기출 변형', steps: [['t3', 'slideL', 0], ['t4', 'slideL', 250]] },
    ] });
  }

  // ════════════════════ Ⅰ 통합적 관점 ════════════════════
  section('Ⅰ 통합적 관점');
  divider(newSlide, 'Ⅰ', '통합적 관점', 'MINIMAP 6~23쪽',
    '자, Ⅰ단원 들어가자. 통합사회 첫 단원이고, 학평 1번이 거의 늘 여기서 나와. 한 주제를 네 관점으로 나눈 탐구 활동 주고 "이건 어떤 관점?" 묻는 문제.');
  const MENU = [['01', '인간, 사회, 환경을 바라보는 다양한 관점', '관점의 의미 · 시간적 · 공간적 · 사회적 · 윤리적 관점'], ['02', '인간, 사회, 환경의 통합적 탐구', '통합적 관점의 의미와 필요성 · 통합적 탐구의 과정']];
  menu(content, 'Ⅰ단원 미리보기', MENU, 0, '01 중단원부터. 사회현상을 바라보는 네 가지 관점을 배워.');

  // 생각 열기: 전통 시장
  {
    const s = content({ kicker: '01  생각 열기', title: '같은 시장을 주제로 **네 가지 질문**', page: pg('k0106'),
      notes: '○○시 전통 시장 손님이 계속 줄고 있대. 학생 네 명이 이 문제를 탐구하겠다고 질문을 만들었어.\n하나씩 읽어 볼게. 갑은 언제부터 어떻게 변해 왔는지, 을은 어디로 옮겨 갔는지, 병은 제도가 어떤 영향을 줬는지, 정은 공정한지.\n같은 시장인데 질문이 다 다르지? 이게 오늘 배울 "관점"이야. 마지막 클릭에서 이름 붙여 볼게.' });
    mark(s, 'topic'); tx(s, '○○시 전통 시장의 손님이 해마다 줄고 있음.', ML, 2.2, LW, 0.45, { size: 21, color: C.sub });
    const Q = [['갑', '대형 마트가 생긴 뒤 손님 수는\n**언제부터, 어떻게** 변해 왔을까?', '시간적'], ['을', '상권은 **어디로** 옮겨 갔을까?\n지도에 그려 보자.', '공간적'], ['병', '대형 마트 영업시간 **제한 제도**는\n매출에 어떤 영향을 주었을까?', '사회적'], ['정', '대형 마트 영업 제한은 소비자의 선택권을\n생각할 때 **공정할까?**', '윤리적']];
    Q.forEach(([who, q, v], i) => {
      const y = 2.9 + i * 1.22;
      mark(s, `q${i}`);
      tx(s, who, ML, y, 0.6, 1.0, { size: 28, align: 'center', valign: 'middle' });
      bubble(s, q, ML + 0.9, y, LW - 2.6, 1.0, { size: 19, tail: 'l', lt: 45 });
      mark(s, `v${i}`);
      tx(s, v, ML + LW - 1.45, y, 1.5, 1.0, { size: 27, color: C.yellow, valign: 'middle' });
    });
    plan(s, { auto: [['topic', 'fade', 500]], clicks: [
      { cue: '네 질문', steps: seqs(range('q', 4), 'slideL', 0, 300) },
      { cue: '관점 이름', steps: seqs(range('v', 4), 'pop', 0, 220) },
    ] });
  }

  // 개념 01 관점의 의미와 바람직한 사고 태도
  {
    const s = content({ kicker: '01  개념 01   ●○○ 기본 개념', title: '관점의 의미와 바람직한 사고', page: pg('k0101'),
      notes: '관점은 사물이나 현상을 바라보고 생각하는 태도나 방향이야. 같은 현상도 어떤 관점으로 보느냐에 따라 눈에 띄는 게 달라져.\n그리고 사회현상을 올바르게 보려면 세 가지 사고가 필요해. 객관적, 창의적, 개방적.\n시험에서는 이 셋을 섞어 놔. 특히 "편견에서 벗어나 사실과 논리로" 이건 객관적 사고야. 개방적 사고랑 바꿔치기 자주 나와.' });
    mark(s, 'def'); tx(s, '관점 = 바라보고 생각하는 **태도나 방향**', ML, 2.25, LW, 0.75, { size: 30 });
    const T3 = [['객관적 사고', '선입견과 편견에서 벗어나 **사실과 논리**로 판단'], ['창의적 사고', '새로운 방법으로 보아 **처음 겪는 문제**에 대처'], ['개방적 사고', '다른 생각을 이해하고 **문화의 다양성** 수용']];
    T3.forEach(([t, d], i) => {
      const y = 3.45 + i * 1.02;
      mark(s, `t${i}`);
      card(s, ML, y, LW, 0.86);
      tx(s, t, ML + 0.3, y, 2.4, 0.86, { size: 23, valign: 'middle' });
      tx(s, d, ML + 2.75, y, LW - 3.0, 0.86, { size: 19, valign: 'middle', color: C.sub });
    });
    mark(s, 'trap'); tx(s, '"편견에서 벗어나 사실과 논리로" = **객관적 사고** (개방적 사고 아님!)', ML, 6.75, LW, 0.5, { size: 19 });
    plan(s, { auto: [['def', 'rise', 500]], clicks: [
      { cue: '세 가지 사고', steps: seqs(range('t', 3), 'slideL', 0, 250) },
      { cue: '자주 나오는 함정', steps: [['t1', 'dim', 0, { to: 0.3 }], ['t2', 'dim', 0, { to: 0.3 }], ['trap', 'rise', 200], ['t0', 'pulse', 600]] },
    ] });
  }

  // 개념 02 시간적 관점 — 점이 과거에서 미래로 이동
  {
    const s = content({ kicker: '01  개념 02   ●●○ 빈출', title: '시간적 관점', page: pg('k0102'),
      notes: '첫 번째, 시간적 관점. "언제부터, 어떻게 변해 왔을까?"를 묻는 관점이야.\n현상이 나타난 시대적 배경, 역사적 맥락에 초점을 둬.\n(교복 그림) 1970년대엔 검정 교복에 모자, 1983년엔 교복 자율화로 사복, 몇 년 뒤 학교마다 교복이 다시 생겨 블레이저, 요즘은 편한 생활복까지. 왜 이렇게 바뀌었을까? 그 시대 배경을 찾는 게 시간적 관점이야. 자료는 사료, 옛 신문, 과거 통계.\n과거를 보는 이유는 현재를 이해하고 미래를 예측하기 위해서야. 선지에 "미래의 변화 방향 예측"이 나오면 시간적 관점.' });
    mark(s, 'q'); bubble(s, '**언제부터, 어떻게** 변해 왔을까?', ML, 2.2, LW, 0.95, { size: 27, tail: 'b', tx: 0.6 });
    const ay = 4.1, ax0 = ML + 0.3, ax1 = ML + LW - 0.3;
    mark(s, 'axis'); line(s, ax0, ay, ax1, ay, { color: C.white, w: 2.5, t: 30, arrow: true });
    const tl = [['과거', 0.08], ['현재', 0.5], ['미래', 0.92]];
    tl.forEach(([t, f], i) => { mark(s, `p${i}`); const cx = ax0 + (ax1 - ax0) * f; tx(s, t, cx - 0.8, ay + 0.25, 1.6, 0.45, { size: 22, align: 'center', color: i === 2 ? C.yellow : C.white }); });
    mark(s, 'mv'); disc(s, ax0 + (ax1 - ax0) * 0.08, ay, 0.34, C.yellow);
    mark(s, 'pred'); tx(s, '분석 → 이해 → **예측**', ML, ay - 0.75, LW, 0.45, { size: 20, align: 'center', color: C.sub });
    const rows = [['초점', '시대적 배경과 역사적 맥락'], ['자료', '사료 — 유물·유적, 역사서, 옛 신문 기사, 과거 통계'], ['예시', '우리나라 교복의 모양이 시대에 따라 어떻게 달라져 왔는지 조사함.']];
    rows.forEach(([k, v], i) => {
      mark(s, `r${i}`);
      const y = 5.15 + i * 0.68;
      tx(s, k, ML, y, 0.9, 0.6, { size: 21, color: C.yellow, valign: 'middle' });
      tx(s, v, ML + 1.0, y, LW - 1.0, 0.6, { size: 18, valign: 'middle' });
    });
    // 오른쪽: 시대별 교복 그림(손그림)
    const UNI = [['1970년대', '검정 교복'], ['1983년', '교복 자율화'], ['1990년대', '블레이저'], ['요즘', '생활복']];
    UNI.forEach(([yr, t], i) => {
      const x = RX0 + (i % 2) * 1.55, y = 2.05 + Math.floor(i / 2) * 2.6;
      mark(s, `u${i}`); img(s, join(ART, `draw-uni${i + 1}.png`), x + 0.1, y, 1.3, 1.7);
      mark(s, `ul${i}`); tx(s, `**${yr}**\n${t}`, x - 0.05, y + 1.75, 1.6, 0.7, { size: 15, align: 'center', lsm: 1.1 });
    });
    const d = (ax1 - ax0) * 0.42;
    plan(s, { auto: [['q', 'pop', 500]], clicks: [
      { cue: '과거에서 미래로', steps: [['axis', 'wipe', 0, { dir: 'l', dur: 600 }], ['p0', 'fade', 200], ['mv', 'pop', 350], ['p1', 'fade', 900], ['mv', 'move', 900, { dx: fx(d), dur: 800 }], ['p2', 'fade', 1800], ['mv', 'move', 1800, { dx: fx(d), dur: 800 }], ['pred', 'fade', 2600]] },
      { cue: '초점·자료·예시', steps: seqs(range('r', 3), 'slideL', 0, 220) },
      { cue: '교복 네 시대', steps: [...[0, 1, 2, 3].flatMap((i) => [[`u${i}`, 'pop', i * 450], [`ul${i}`, 'fade', i * 450 + 250]])] },
    ] });
  }

  // 개념 03 공간적 관점 — 황사가 지도 위를 날아옴
  {
    const s = content({ kicker: '01  개념 03   ●●● 최다 빈출', title: '공간적 관점', page: pg('k0103'), full: true,
      notes: '두 번째, 공간적 관점. "어디에서, 왜 그곳에서?"\n봄마다 오는 황사를 예로 들어 볼게. 황사는 타클라마칸 사막, 고비 사막에서 생겨서 바람을 타고 베이징을 지나 우리나라까지 와.\n이렇게 위치, 분포, 이동 경로를 지도로 분석하는 게 공간적 관점이야. 지역과 지역이 영향을 주고받는 걸 공간적 상호 작용이라고 해.\n공간적 관점은 학평 1번에 가장 많이 나온 관점이야. 최다 빈출.' });
    const M = mapInfo('dust'), mw = 7.9, mh = mw / M.aspect, mx = ML, my = 2.2;
    mark(s, 'map'); img(s, join(ART, 'map-dust.png'), mx, my, mw, mh);
    const P = (k) => [mx + M.points[k][0] * mw, my + M.points[k][1] * mh];
    const lab = (k, t, dx, dy, o = {}) => { const [x, y] = P(k); tx(s, t, x + dx, y + dy, 2.4, 0.4, { size: 17, ...o }); };
    mark(s, 'src');
    for (const k of ['taklamakan', 'gobi']) { const [x, y] = P(k); disc(s, x, y, 0.22, C.yellow); }
    lab('taklamakan', '타클라마칸 사막', -0.95, 0.22, { color: C.yellow });
    lab('gobi', '고비 사막', -0.55, -0.52, { color: C.yellow });
    mark(s, 'path');
    { const [x0, y0] = P('taklamakan'), [x1, y1] = P('gobi'), [x2, y2] = P('beijing'), [x3, y3] = P('seoul');
      line(s, x0 + 0.15, y0 - 0.04, x1 - 0.12, y1 + 0.04, { color: C.yellow, w: 3, dash: 'dash' });
      line(s, x1 + 0.12, y1 + 0.04, x2 - 0.05, y2 - 0.06, { color: C.yellow, w: 3, dash: 'dash' });
      line(s, x2 + 0.08, y2 + 0.02, x3 - 0.12, y3 - 0.02, { color: C.yellow, w: 3, arrow: true }); }
    mark(s, 'dust'); { const [x, y] = P('gobi'); disc(s, x, y, 0.36, C.white); }
    mark(s, 'labs'); lab('beijing', '베이징', -0.35, -0.5); lab('seoul', '서울', 0.14, -0.1, { color: C.yellow }); lab('yellowsea', '황해', -0.3, 0.2, { color: C.sub, size: 15 });
    const rx = mx + mw + 0.4, rw = W - ML - rx;
    mark(s, 'k0'); tx(s, '핵심 질문', rx, 2.25, rw, 0.4, { size: 17, color: C.sub }); tx(s, '**어디에서,**\n**왜 그곳에서?**', rx, 2.65, rw, 1.1, { size: 28, lsm: 1.1 });
    mark(s, 'k1'); tx(s, '초점', rx, 4.0, rw, 0.4, { size: 17, color: C.sub }); tx(s, '위치 · 장소 · 분포\n공간적 상호 작용', rx, 4.4, rw, 0.9, { size: 20, lsm: 1.2 });
    mark(s, 'k2'); tx(s, '자료', rx, 5.5, rw, 0.4, { size: 17, color: C.sub }); tx(s, '지도 · 지역 통계\nGIS', rx, 5.9, rw, 0.9, { size: 20, lsm: 1.2 });
    const [gx, gy] = P('gobi'), [bx, by] = P('beijing'), [sx, sy] = P('seoul');
    plan(s, { auto: [['map', 'fade', 400]], clicks: [
      { cue: '황사 발원지', steps: [['src', 'pop', 0]] },
      { cue: '황사가 날아옴', steps: [['path', 'wipe', 0, { dir: 'l', dur: 1300 }], ['dust', 'pop', 200], ['dust', 'move', 700, { dx: fx(bx - gx), dy: fy(by - gy), dur: 700 }], ['dust', 'move', 1400, { dx: fx(sx - bx), dy: fy(sy - by), dur: 700 }], ['labs', 'fade', 1000], ['dust', 'out', 2200]] },
      { cue: '핵심 질문·초점·자료', steps: seqs(range('k', 3), 'slideL', 0, 250) },
    ] });
  }

  // 장소와 지역, 인문환경
  {
    const s = content({ kicker: '01  개념 03   더 알아보기', title: '**장소**와 **지역**', page: pg('k0103'),
      notes: '공간적 관점에서 꼭 구별할 말 두 개. 장소는 사람들의 경험과 감정이 담긴 공간이라 사람마다 의미가 달라. 지역은 공통된 특성을 가진 장소들이 모인 더 넓은 공간이야.\n그리고 공간적 관점은 산·강 같은 자연환경만 보는 게 아니야. 언어, 종교, 산업, 교통 같은 인문환경도 같이 봐. "자연환경만 탐구한다" 나오면 틀린 선지.' });
    const cols = [['장소', '경험과 감정이 담겨\n**의미가 부여된** 공간', '같은 곳도 사람마다 다르게 느낌'], ['지역', '공통된 특성을 지닌\n**여러 장소가 모인** 공간', '다른 지역과 구별되는 특성']];
    cols.forEach(([t, d, e], i) => {
      const x = ML + i * (LW / 2 + 0.1), w = LW / 2 - 0.1;
      mark(s, `c${i}`);
      card(s, x, 2.3, w, 2.75, { active: true });
      tx(s, t, x + 0.35, 2.45, w - 0.7, 0.75, { size: 34, color: C.yellow });
      tx(s, d, x + 0.35, 3.25, w - 0.7, 0.95, { size: 21, lsm: 1.2 });
      tx(s, e, x + 0.35, 4.35, w - 0.7, 0.5, { size: 16, color: C.sub });
    });
    mark(s, 'hum');
    tx(s, '공간적 관점이 살피는 환경', ML, 5.45, LW, 0.45, { size: 18, color: C.sub });
    tx(s, [r('자연환경'), r('  +  ', { color: C.sub }), r('인문환경', { color: C.yellow }), r('  언어·종교·산업·교통', { fontSize: 18, color: C.sub })], ML, 5.9, LW, 0.6, { size: 28 });
    mark(s, 'trap'); tx(s, '"자연환경만 탐구한다" → **틀린 선지**', ML, 6.75, LW, 0.5, { size: 21 });
    plan(s, { clicks: [
      { cue: '장소', steps: [['c0', 'rise', 0]] }, { cue: '지역', steps: [['c1', 'rise', 0]] },
      { cue: '자연 + 인문환경', steps: [['hum', 'slideL', 0], ['trap', 'pop', 600], ['trap', 'teeter', 1200]] },
    ] });
  }

  // 개념 04 사회적 관점
  {
    const s = content({ kicker: '01  개념 04   ●●● 최다 빈출', title: '사회적 관점', page: pg('k0104'),
      notes: '세 번째, 사회적 관점. 사회 구조와 제도가 개인의 생각과 행동에 어떤 영향을 주는지 봐.\n예를 들어 볼게. 너희 고등학교 들어가는 2026년 3월부터 법으로 수업 시간에 스마트폰 사용이 제한돼(초·중등교육법 개정, 교육·긴급 상황은 예외). 이 법 때문에 쉬는 시간 모습, 친구 관계, 수업 집중이 어떻게 바뀌었는지 조사하는 게 사회적 관점이야. 제도가 개인의 행동을 바꾸니까.\n(더) 호주는 16세 미만 SNS 계정을 막는 법을 만들어서 화제가 됐지. 이런 것도 다 사회적 관점의 탐구 주제야.\n자료는 설문, 통계, 면담, 참여 관찰. 그리고 이거 꼭 기억해. 정치, 경제도 사회적 관점에 들어가. "경제 문제라서 사회적 관점과 관계없다" 이러면 틀린 거야.' });
    mark(s, 'q'); bubble(s, '어떤 **구조와 제도**가 영향을 주었을까?', ML, 2.2, LW, 0.95, { size: 27, tail: 'b', tx: 0.6 });
    mark(s, 'sys'); card(s, ML + 1.6, 3.55, LW - 3.2, 0.75, { active: true });
    tx(s, '사회 구조 · 사회 제도', ML + 1.6, 3.55, LW - 3.2, 0.75, { size: 24, color: C.yellow, align: 'center', valign: 'middle' });
    mark(s, 'arr'); [0.27, 0.5, 0.73].forEach((f) => { const x = ML + LW * f; line(s, x, 4.35, x, 4.8, { color: C.white, w: 2.5, arrow: true }); });
    mark(s, 'ppl'); [0.27, 0.5, 0.73].forEach((f) => icon(s, 'users', 'white', ML + LW * f - 0.3, 4.85, 0.6));
    tx(s, '개인의 생각과 행동', ML, 5.45, LW, 0.4, { size: 18, color: C.sub, align: 'center' });
    mark(s, 'ex');
    tx(s, [r('예시  ', { color: C.yellow }), r('수업 중 스마트폰 사용을 제한하는 법이 생긴 뒤 학교생활의 변화')], ML, 6.0, LW, 0.45, { size: 19 });
    tx(s, [r('자료  ', { color: C.yellow }), r('설문 조사 · 통계 분석 · 면담 · 참여 관찰')], ML, 6.5, LW, 0.45, { size: 19 });
    mark(s, 'stamp'); tx(s, '정치·경제도 **사회적 관점!**', ML + LW - 4.2, 7.05, 4.2, 0.55, { size: 24, align: 'right' });
    // 오른쪽: 휴대폰 화면에 알림이 뜨다가 '사용 제한' 표시가 덮음
    const RX = ML + LW + 0.45, px = RX + 0.55, py = 2.25, pw = 1.85, ph = 3.4;
    mark(s, 'ph'); box(s, px, py, pw, ph, { round: true, radius: 0.22, fill: C.card, line: C.white, lw: 3 });
    box(s, px + pw / 2 - 0.3, py + 0.14, 0.6, 0.07, { round: true, radius: 0.03, fill: C.white, line: false });
    const NOTI = [['brand-instagram', 'SNS 알림'], ['brand-youtube', '숏폼'], ['device-gamepad-2', '게임'], ['message-circle', '단톡방']];
    NOTI.forEach(([ic, t], i) => {
      mark(s, `n${i}`);
      const y = py + 0.45 + i * 0.68;
      box(s, px + 0.15, y, pw - 0.3, 0.55, { round: true, radius: 0.12, fill: C.card2, line: C.white, lt: 50 });
      icon(s, ic, 'white', px + 0.25, y + 0.1, 0.35);
      tx(s, t, px + 0.7, y, pw - 0.85, 0.55, { size: 14, valign: 'middle' });
    });
    mark(s, 'ban');
    s.addShape('ellipse', { x: px - 0.25, y: py + ph / 2 - 1.17, w: pw + 0.5, h: pw + 0.5, fill: { type: 'none' }, line: { color: C.yellow, width: 9 } });
    line(s, px + 0.1, py + ph / 2 - 0.85, px + pw - 0.1, py + ph / 2 + 0.95, { color: C.yellow, w: 9 });
    mark(s, 'law'); tx(s, '수업 중 사용 제한\n**2026년 3월 시행**', RX, py + ph + 0.2, W - ML - RX, 0.85, { size: 17, align: 'center', lsm: 1.15 });
    plan(s, { auto: [['q', 'pop', 500]], clicks: [
      { cue: '구조·제도 → 개인', steps: [['sys', 'drop', 0, { by: 0.08 }], ['arr', 'wipe', 400, { dir: 't', dur: 400 }], ['ppl', 'pop', 750]] },
      { cue: '예시: 휴대폰 법', steps: [['ph', 'rise', 0], ...seqs(range('n', 4), 'pop', 400, 230), ['ban', 'pop', 1500, { from: 2.0, over: 0.92 }], ['ban', 'teeter', 2050], ['law', 'fade', 2100], ['ex', 'slideL', 2300]] },
      { cue: '정치·경제', steps: [['stamp', 'pop', 0, { from: 2.2, over: 0.92 }], ['stamp', 'teeter', 600]] },
    ] });
  }

  // 개념 05 윤리적 관점 — 사실 판단은 흐려지고 가치 판단이 남음
  {
    const s = content({ kicker: '01  개념 05   ●●● 최다 빈출', title: '윤리적 관점', page: pg('k0105'),
      notes: '네 번째, 윤리적 관점. "이것은 바람직한가?"\n앞의 세 관점이 주로 사실을 파악한다면, 윤리적 관점은 가치를 판단해. 출생률이 낮아졌다, 이건 사실 판단. 출생률 정책은 공정해야 한다, 이건 가치 판단.\n자율 주행 자동차가 사고 순간에 누구를 보호해야 하는가, 이런 질문이 윤리적 관점이야.' });
    mark(s, 'q'); bubble(s, '이것은 **바람직한가?**', ML, 2.2, LW, 0.95, { size: 27, tail: 'b', tx: 0.6 });
    const cols = [['사실 판단', '참·거짓을 확인할 수 있음', '"출생률이 낮아졌음."'], ['가치 판단', '옳고 그름, 바람직함을 따짐', '"출생률 정책은 공정해야 함."']];
    cols.forEach(([t, d, e], i) => {
      const x = ML + i * (LW / 2 + 0.1), w = LW / 2 - 0.1;
      mark(s, `c${i}`);
      card(s, x, 3.5, w, 2.15, { active: i === 1 });
      tx(s, t, x + 0.3, 3.65, w - 0.6, 0.6, { size: 28, color: i ? C.yellow : C.white });
      tx(s, d, x + 0.3, 4.3, w - 0.6, 0.45, { size: 17, color: C.sub });
      tx(s, e, x + 0.3, 4.85, w - 0.6, 0.65, { size: 19 });
    });
    mark(s, 'eq'); tx(s, '윤리적 관점 = **가치 판단**', ML, 5.85, LW, 0.55, { size: 25, align: 'center' });
    mark(s, 'ex'); tx(s, [r('예시  ', { color: C.yellow }), r('자율 주행 자동차는 사고 순간 누구를 보호하도록 설계해야 할까?')], ML, 6.65, LW, 0.8, { size: 19 });
    plan(s, { auto: [['q', 'pop', 500]], clicks: [
      { cue: '사실 판단', steps: [['c0', 'slideL', 0]] },
      { cue: '가치 판단', steps: [['c1', 'slideR', 0], ['c0', 'dim', 500, { to: 0.35 }], ['eq', 'pop', 700]] },
      { cue: '예시', steps: [['ex', 'slideL', 0]] },
    ] });
  }

  // 개념 06 관점 구분하기 — 네 칸 + 단서어
  {
    const s = content({ kicker: '01  개념 06   ●●● 최다 빈출', title: '관점 구분하기', page: pg('k0106'), full: true,
      notes: '네 관점을 한 장에 모아 보자. 시험에서는 질문이나 탐구 활동을 주고 어떤 관점인지 고르게 해.\n이 단서어를 기억해. 변화·추이·역사 나오면 시간적, 분포·이동·지역 차이면 공간적, 제도·정책·통계면 사회적, 바람직한가·공정·책임이면 윤리적.' });
    const P4 = [['시간적', '언제부터, 어떻게\n변해 왔을까?', '변화 · 추이 · 역사\n배경 · 기원'], ['공간적', '어디에서,\n왜 그곳일까?', '위치 · 분포\n지역 차이 · 이동'], ['사회적', '어떤 제도가\n영향을 주었을까?', '제도 · 법 · 정책\n구조 · 통계 · 설문'], ['윤리적', '이것은\n바람직한가?', '바람직한가 · 옳은가\n공정 · 책임']];
    const cw = (FW - 0.6) / 4;
    P4.forEach(([t, q, kw], i) => {
      const x = ML + i * (cw + 0.2);
      mark(s, `p${i}`);
      card(s, x, 2.3, cw, 2.5, { active: true });
      tx(s, `${t} 관점`, x, 2.5, cw, 0.6, { size: 26, color: C.yellow, align: 'center' });
      tx(s, q, x + 0.15, 3.25, cw - 0.3, 1.2, { size: 20, align: 'center', lsm: 1.2 });
      mark(s, `k${i}`);
      tx(s, '단서어', x, 5.05, cw, 0.4, { size: 15, color: C.dim, align: 'center' });
      tx(s, kw, x + 0.1, 5.45, cw - 0.2, 1.0, { size: 19, align: 'center', lsm: 1.25, color: C.sub });
    });
    plan(s, { auto: seqs(range('p', 4), 'rise', 500, 180), clicks: [{ cue: '단서어', steps: seqs(range('k', 4), 'drop', 0, 200) }] });
  }

  // 비교: 소재가 아니라 초점
  {
    const s = content({ kicker: '01  비교', title: '**소재**가 아니라 **초점**을 보자!', page: pg('s01'),
      notes: '가장 많이 틀리는 이유: 소재만 보고 고르는 거야. 같은 소재로 네 관점이 다 나와. 너희가 다 아는 두바이 초콜릿으로 해 보자.\n유행이 언제 시작해서 어떻게 번졌나 → 시간적. 두바이에서 어떤 길로 우리나라까지 왔나 → 공간적. 숏폼과 알고리즘이 사람들 소비를 어떻게 바꿨나 → 사회적. 품귀일 때 웃돈 얹어 되파는 건 공정한가 → 윤리적.\n그리고 "제도"라는 말이 보인다고 무조건 사회적 아니야. 제도의 효과를 분석하면 사회적, 제도가 공정한지 평가하면 윤리적.' });
    mark(s, 'c'); card(s, ML, 2.3, 2.1, 3.65, { active: true });
    tx(s, '두바이\n초콜릿', ML, 2.3, 2.1, 3.65, { size: 30, align: 'center', valign: 'middle', lsm: 1.1 });
    mark(s, 'ph'); img(s, join(ART, 'ph-dubai.jpg'), RX0, 2.3, 2.95, 2.95 * 970 / 1400);
    tx(s, '사진: WiseWoman, CC BY 4.0', RX0, 2.3 + 2.95 * 970 / 1400 + 0.05, 2.95, 0.3, { size: 9, color: C.sub, nowrap: true });
    const L = [['유행은 언제부터 어떻게 번졌나', '시간적'], ['두바이 → 우리나라 전파 경로', '공간적'], ['숏폼 알고리즘이 소비에 준 영향', '사회적'], ['웃돈 붙인 되팔기는 공정한가', '윤리적']];
    L.forEach(([t, v], i) => {
      const y = 2.35 + i * 0.92;
      mark(s, `l${i}`);
      line(s, ML + 2.15, y + 0.3, ML + 2.65, y + 0.3, { color: C.white, w: 2.5, arrow: true });
      tx(s, t, ML + 2.8, y, 4.3, 0.6, { size: 20, valign: 'middle' });
      mark(s, `v${i}`); tx(s, v, ML + LW - 1.3, y, 1.3, 0.6, { size: 23, color: C.yellow, valign: 'middle', align: 'right' });
    });
    mark(s, 'trap');
    tx(s, '"제도"가 보이면 무조건 사회적?', ML, 6.15, LW, 0.5, { size: 23 });
    tx(s, '효과를 **분석** → 사회적    옳은지 **평가** → 윤리적', ML, 6.7, LW, 0.5, { size: 21 });
    plan(s, { auto: [['c', 'pop', 500], ['ph', 'rise', 800]], clicks: [
      { cue: '네 가지 초점', steps: range('l', 4).flatMap((g, i) => [[g, 'slideL', i * 450], [`v${i}`, 'pop', i * 450 + 250]]) },
      { cue: '제도 함정', steps: [['trap', 'rise', 0]] },
    ] });
  }

  // 기출 선지 O/X (01)
  oxSlide(content, { kicker: '01  기출 선지 O/X', page: pg('k0106'), items: [
    ['개방적 사고는 선입견과 편견에서 벗어나 사실과 논리에 따라 판단하는 사고이다.', 'X', '객관적 사고에 대한 설명임.'],
    ['도시와 농촌의 고령 인구 비율 차이를 지도로 비교하는 것은 시간적 관점의 탐구이다.', 'X', '지역 사이의 차이 → 공간적 관점'],
    ['물가 상승에 대응하는 정부 정책을 조사하는 것은 사회적 관점과 관계없다.', 'X', '정치·경제도 사회적 관점에 포함됨.'],
    ['일회용품 사용을 줄여야 할 개인의 책임을 묻는 것은 윤리적 관점의 질문이다.', 'O', ''],
  ], notes: '기출 선지를 바꿔 쓴 문장이야. 먼저 O인지 X인지 손으로 표시해 봐. 30초 줄게.' });

  // 자료 해석 연습: 질문 분류표
  {
    const s = content({ kicker: '01  자료 해석 연습', title: '질문으로 관점 구분하기', page: pg('k0106'),
      notes: '학평에서 자주 나오는 표 문제야. A~C는 공간적, 사회적, 윤리적 관점 중 하나.\n요령: "예"가 하나뿐인 질문부터 봐. 첫 질문에서 "예"인 A가 사회적. 두 번째 질문에서 "예"인 C가 공간적. 남은 B가 윤리적.\n그러면 "B는 도덕적 가치 판단을 중시한다"는 옳은 선지가 되는 거지.' });
    mark(s, 'stem'); tx(s, 'A~C는 공간적, 사회적, 윤리적 관점 중 하나임.', ML, 2.2, LW, 0.45, { size: 20, color: C.sub });
    const rowsT = [['질문', 'A', 'B', 'C'], ['사회 제도가 개인에게 미치는 영향에 주목하는가?', '예', '아니요', '아니요'], ['현상이 나타나는 장소와 분포에 주목하는가?', '아니요', '아니요', '예']];
    const cw = [5.1, 1.15, 1.15, 1.15], x0 = ML, y0 = 2.8, rh = 0.85;
    mark(s, 'tbl');
    rowsT.forEach((row, ri) => {
      let x = x0;
      row.forEach((v, ci) => {
        box(s, x, y0 + ri * rh, cw[ci], rh, { line: C.white, lw: 1.2, lt: 55, fill: ri === 0 ? C.card2 : undefined });
        tx(s, v, x + 0.15, y0 + ri * rh, cw[ci] - 0.3, rh, { size: ri === 0 ? 20 : 18, align: ci ? 'center' : 'left', valign: 'middle', lsm: 1.05, color: ri === 0 ? C.yellow : C.white });
        x += cw[ci];
      });
    });
    const colX = (ci) => x0 + cw.slice(0, ci).reduce((a, b) => a + b, 0);
    mark(s, 'o1'); ring(s, colX(1) + 0.18, y0 + rh + 0.12, cw[1] - 0.36, rh - 0.24);
    mark(s, 'o2'); ring(s, colX(3) + 0.18, y0 + 2 * rh + 0.12, cw[3] - 0.36, rh - 0.24);
    const st = [['A = **사회적**', '첫 질문에만 "예"'], ['C = **공간적**', '둘째 질문에만 "예"'], ['B = **윤리적**', '남은 하나 → 가치 판단 중시']];
    st.forEach(([t, d], i) => { mark(s, `s${i}`); tx(s, [...rich(t), r(`    ${d}`, { color: C.sub, fontSize: 18 })], ML, 5.6 + i * 0.6, LW, 0.55, { size: 25 }); });
    plan(s, { auto: [['stem', 'fade', 400], ['tbl', 'rise', 500]], clicks: [
      { cue: 'A 찾기', steps: [['o1', 'wheel', 0], ['s0', 'slideL', 450]] },
      { cue: 'C 찾기', steps: [['o2', 'wheel', 0], ['s1', 'slideL', 450]] },
      { cue: 'B는 남은 것', steps: [['s2', 'pop', 0]] },
    ] });
  }

  menu(content, 'Ⅰ단원 미리보기', MENU, 1, '이제 02 중단원. 네 관점을 하나로 묶는 통합적 관점이야.');

  // 02 생각 열기: 코끼리 만지기
  {
    const s = content({ kicker: '02  생각 열기', title: '이것은 **무엇일까?**', page: pg('k0202'),
      notes: '앞을 못 보는 사람 넷이 어떤 동물을 만지고 말해. (클릭하며 하나씩)\n"벽 같아!" "기둥 같아!" "밧줄 같아!" "커다란 부채 같아!"\n정답은? 코끼리야. 다들 일부만 만지고 전체를 안다고 한 거지. 이걸 군맹무상이라고 해.\n사회현상도 마찬가지야. 한 관점으로만 보면 코끼리 다리만 만지는 거야.\n(오른쪽 그림) 일본 에도 시대 화가 하나부사 잇초의 그림이야. 다들 코끼리 한 부분씩 붙잡고 있지? 원래 인도 불교 경전에 나오는 이야기야.' });
    const B = [['배를 만진 사람', '"벽 같아!"'], ['다리를 만진 사람', '"기둥 같아!"'], ['꼬리를 만진 사람', '"밧줄 같아!"'], ['귀를 만진 사람', '"커다란 부채 같아!"']];
    B.forEach(([w, t], i) => {
      const x = ML + (i % 2) * (LW / 2 + 0.1), y = 2.3 + Math.floor(i / 2) * 1.55, bw = LW / 2 - 0.1;
      mark(s, `b${i}`);
      tx(s, w, x, y, bw, 0.4, { size: 16, color: C.sub });
      bubble(s, t, x, y + 0.45, bw, 0.85, { size: 25, tail: 'b', align: 'center', lt: 40 });
    });
    mark(s, 'ans'); tx(s, '정답은 **코끼리**', ML, 5.55, LW, 0.75, { size: 38 });
    mark(s, 'el'); const eh = 2.95 * 1014 / 1400; img(s, join(ART, 'ph-elephant.jpg'), RX0, 2.3, 2.95, eh);
    tx(s, '하나부사 잇초 그림(1888 인쇄본)\n퍼블릭 도메인', RX0, 2.3 + eh + 0.05, 2.95, 0.45, { size: 9, color: C.sub, lsm: 1.05 });
    mark(s, 'idiom'); tx(s, [r('군맹무상(群盲撫象)', { color: C.yellow, breakLine: true }), r('부분만 보고 전체를 판단하면 잘못 이해하게 됨.', { color: C.sub })], ML, 6.45, LW, 0.8, { size: 20 });
    plan(s, { clicks: [
      ...range('b', 4).map((g, i) => ({ cue: ['벽', '기둥', '밧줄', '부채'][i], steps: [[g, 'pop', 0]] })),
      { cue: '정답 코끼리', steps: [['ans', 'pop', 0, { from: 0.4 }], ['el', 'zoom', 300], ['idiom', 'slideL', 700]] },
    ] });
  }

  // 02 개념 01·02 통합적 관점 — 네 관점이 가운데로 모여 합쳐짐
  {
    const s = content({ kicker: '02  개념 01·02   ●●○ 빈출', title: '**통합적 관점**의 의미와 필요성', page: pg('k0201'), full: true,
      notes: '그래서 필요한 게 통합적 관점이야. 시간적, 공간적, 사회적, 윤리적 관점을 종합해서 균형 있게 보는 것.\n왜 필요할까? 오늘날 사회현상에는 사실의 문제랑 가치의 문제가 섞여 있고, 여러 요인이 복잡하게 얽혀 있거든.\n그래서 통합적 관점으로 봐야 정확하게 이해하고, 근본적인 해결책을 찾을 수 있어.\n함정 하나: 학문을 더 잘게 나누고 전문화하면 통합적 관점이 생길까? 아니야. 오히려 경계를 넘어 여러 학문을 같이 써야 해.' });
    const cx = ML + 2.7, cy = 4.55, bw = 1.75, bh = 0.78;
    const P4 = [['시간적', -1, -1], ['공간적', 1, -1], ['사회적', -1, 1], ['윤리적', 1, 1]];
    P4.forEach(([t, sx, sy], i) => {
      mark(s, `p${i}`);
      const x = cx + sx * 1.75 - bw / 2, y = cy + sy * 1.35 - bh / 2;
      card(s, x, y, bw, bh, { active: true });
      tx(s, t, x, y, bw, bh, { size: 22, align: 'center', valign: 'middle' });
    });
    mark(s, 'core'); s.addShape('ellipse', { x: cx - 1.25, y: cy - 0.8, w: 2.5, h: 1.6, fill: { color: C.card2 }, line: { color: C.yellow, width: 3 } });
    tx(s, '통합적\n관점', cx - 1.25, cy - 0.8, 2.5, 1.6, { size: 26, align: 'center', valign: 'middle', lsm: 1.05, color: C.yellow });
    const rx = ML + 5.9, rw = W - ML - rx;
    mark(s, 'w'); tx(s, '왜 필요할까?', rx, 2.3, rw, 0.5, { size: 20, color: C.sub });
    tx(s, '사회현상 = **사실 + 가치**\n여러 요인이 복잡하게 얽힘', rx, 2.8, rw, 1.0, { size: 22, lsm: 1.25 });
    const N = ['복잡한 현상을 **정확하고 깊이** 이해', '**근본적·다각적** 해결 방안', '인간과 세상을 보는 **통찰력**'];
    N.forEach((t, i) => { mark(s, `n${i}`); tx(s, [r(`${i + 1}  `, { color: C.yellow }), ...rich(t)], rx, 4.15 + i * 0.66, rw, 0.55, { size: 21 }); });
    mark(s, 'trap'); tx(s, '학문을 더 잘게 나누면\n통합적 관점이 생김 → **X**', rx, 6.35, rw, 0.9, { size: 20, color: C.sub, lsm: 1.2 });
    const mv = P4.map(([, sx, sy], i) => [`p${i}`, 'move', 0, { dx: fx(-sx * 0.95), dy: fy(-sy * 0.72), dur: 700 }]);
    plan(s, { auto: seqs(range('p', 4), 'pop', 500, 150), clicks: [
      { cue: '네 관점을 종합', steps: [...mv, ...range('p', 4).map((g) => [g, 'out', 650, { dur: 250 }]), ['core', 'pop', 750, { from: 0.3, over: 1.18 }]] },
      { cue: '필요한 이유', steps: [['w', 'slideL', 0], ...seqs(range('n', 3), 'slideL', 400, 280)] },
      { cue: '함정', steps: [['trap', 'rise', 0]] },
    ] });
  }

  // 02 개념 03 통합적 탐구의 과정
  {
    const s = content({ kicker: '02  개념 03   ●○○ 기본 개념', title: '통합적 탐구의 과정', page: pg('k0203'), full: true,
      notes: '통합적 탐구는 네 단계야. 주제 선정, 계획 수립, 자료 수집 및 분석, 해결 방안 모색 및 선정.\n시험 포인트 두 개. 관점별 탐구 질문은 언제 만들어? 계획 수립 단계! 자료 단계 아니야.\n그리고 방안 고를 때는 적합성이랑 실현 가능성을 같이 따져.' });
    const ST = [['01', '탐구 주제 및\n목적 선정', '통합적 관점이 필요한\n사회현상을 주제로'], ['02', '탐구 계획\n수립', '관점별 탐구 질문을\n만들고 자료 계획'], ['03', '자료 수집 및\n분석', '자료를 비교·분석하고\n연관성을 찾아 종합'], ['04', '해결 방안\n모색 및 선정', '적합성 + 실현 가능성\n따져 방안 선정']];
    const bw = (FW - 3 * 0.45) / 4;
    ST.forEach(([n, t, d], i) => {
      const x = ML + i * (bw + 0.45);
      mark(s, `s${i}`);
      card(s, x, 2.35, bw, 3.1, { active: i === 1 });
      tx(s, n, x + 0.3, 2.5, bw, 0.8, { size: 40, color: i === 1 ? C.yellow : C.dim });
      tx(s, t, x + 0.3, 3.3, bw - 0.5, 0.95, { size: 22, lsm: 1.1 });
      tx(s, d, x + 0.3, 4.35, bw - 0.45, 0.9, { size: 15, color: C.sub, lsm: 1.25 });
      if (i < 3) { mark(s, `a${i}`); line(s, x + bw + 0.08, 3.9, x + bw + 0.37, 3.9, { color: C.white, w: 2.5, arrow: true }); }
    });
    mark(s, 'pt'); tx(s, '관점별 질문은 **"탐구 계획 수립"** 단계에서 만듦.', ML, 5.85, FW, 0.55, { size: 25 });
    mark(s, 'pt2'); tx(s, '모은 자료를 비교·분석하면 → "자료 수집 및 분석" 단계', ML, 6.5, FW, 0.5, { size: 20, color: C.sub });
    plan(s, { auto: [['s0', 'rise', 500]], clicks: [
      { cue: '네 단계', steps: [['a0', 'wipe', 0, { dir: 'l', dur: 250 }], ['s1', 'rise', 200], ['a1', 'wipe', 650, { dir: 'l', dur: 250 }], ['s2', 'rise', 850], ['a2', 'wipe', 1300, { dir: 'l', dur: 250 }], ['s3', 'rise', 1500]] },
      { cue: '질문 만드는 단계', steps: [['s0', 'dim', 0, { to: 0.35 }], ['s2', 'dim', 0, { to: 0.35 }], ['s3', 'dim', 0, { to: 0.35 }], ['s1', 'pulse', 300], ['pt', 'pop', 500], ['pt2', 'fade', 900]] },
    ] });
  }

  // 02 개념 04 통합적 탐구의 실제: 폭염
  {
    const s = content({ kicker: '02  개념 04   ●●● 최다 빈출', title: '여름철 폭염 피해를 네 관점으로', page: pg('k0204'),
      notes: '실제로 해 보자. 주제는 여름철 폭염 피해. (온도계가 쭉 올라가고 아이스크림이 녹아내림) 작년 여름 기억나지? 밖에 5분만 있어도 아이스크림 다 녹던 날.\n시간적: 폭염 일수가 어떻게 변해 왔나. 공간적: 피해는 어느 지역에 몰리나, 열섬이 심한 곳은. 사회적: 무더위 쉼터, 야외 노동자 휴식 제도는 충분한가. 윤리적: 냉방이 어려운 취약 계층에 사회는 어떤 책임을 져야 하나.\n이걸 종합하면 쉼터 확대, 노동 보호 강화, 에너지 복지 지원처럼 여러 측면을 담은 해결책이 나와. 이게 통합적 탐구야.' });
    const R = [['시간적', '최근 수십 년 동안 폭염 일수는 어떻게 변해 왔을까?'], ['공간적', '폭염 피해는 어느 지역에 집중될까? 도시 열섬이 심한 곳은?'], ['사회적', '무더위 쉼터, 야외 노동자 휴식 보장 제도는 충분할까?'], ['윤리적', '냉방이 어려운 취약 계층을 위해 사회는 어떤 책임을 져야 할까?']];
    R.forEach(([t, q], i) => {
      const y = 2.3 + i * 0.95;
      mark(s, `r${i}`);
      card(s, ML, y, LW, 0.8);
      tx(s, t, ML + 0.3, y, 1.3, 0.8, { size: 22, color: C.yellow, valign: 'middle' });
      tx(s, q, ML + 1.65, y, LW - 1.85, 0.8, { size: 19, valign: 'middle' });
    });
    mark(s, 'sum');
    tx(s, '종합하면', ML, 6.25, 1.6, 0.6, { size: 20, color: C.sub, valign: 'middle' });
    tx(s, '쉼터 확대 + 노동 보호 + **에너지 복지**', ML + 1.6, 6.25, LW - 1.6, 0.6, { size: 25, valign: 'middle' });
    mark(s, 'th'); img(s, join(ART, 'draw-thermo.png'), RX0 + 0.1, 2.4, 0.75, 2.8);
    mark(s, 'hg'); img(s, join(ART, 'draw-merc.png'), RX0 + 0.1, 2.4, 0.75, 2.8);
    mark(s, 'deg'); tx(s, '**38℃**', RX0 - 0.2, 5.3, 1.4, 0.5, { size: 22, align: 'center' });
    mark(s, 'ice'); img(s, join(ART, 'draw-ice.png'), RX0 + 1.15, 2.6, 1.75, 2.62);
    mark(s, 'drp'); img(s, join(ART, 'draw-drip.png'), RX0 + 1.15, 2.6, 1.75, 2.62);
    mark(s, 'melt'); tx(s, '녹는 중…', RX0 + 1.15, 5.3, 1.75, 0.5, { size: 18, align: 'center', color: C.sub });
    s.head.push(['th', 'fade', 300], ['hg', 'wipe', 500, { dir: 'b', dur: 1600 }], ['deg', 'pop', 2000], ['ice', 'pop', 600], ['drp', 'wipe', 1400, { dir: 't', dur: 1500 }], ['melt', 'fade', 2600]);
    plan(s, { clicks: [...range('r', 4).map((g, i) => ({ cue: ['시간적', '공간적', '사회적', '윤리적'][i], steps: [[g, 'slideL', 0]] })), { cue: '종합', steps: [['sum', 'pop', 0]] }] });
  }

  // Ⅰ 한 장 정리
  {
    const s = content({ kicker: 'Ⅰ단원 정리', title: '한 장 정리', page: `MINIMAP ${PG.s01}쪽 · ${PG.s02}쪽`, full: true,
      notes: 'Ⅰ단원 정리. 네 관점의 질문과 자료, 통합적 관점의 뜻, 탐구 4단계.\n이건 MINIMAP 11쪽, 19쪽 한 장 정리에 그대로 있어. 쉬는 시간 끝나고 Ⅱ단원 간다.' });
    const L = [['시간적 관점', '시대적 배경·역사적 맥락 / 사료 → **미래 예측**'], ['공간적 관점', '위치·분포·**공간적 상호 작용** / 지도·GIS'], ['사회적 관점', '사회 구조·제도의 영향 / 설문·통계·면담 (**정치·경제 포함**)'], ['윤리적 관점', '도덕적 가치로 평가하는 **가치 판단** / "바람직한가?"'], ['통합적 관점', '네 관점을 **종합** → 근본적·다각적 해결 방안'], ['탐구 과정', '주제 선정 → **계획 수립(질문)** → 자료 수집·분석 → 방안 선정']];
    L.forEach(([t, d], i) => {
      const y = 2.3 + i * 0.83;
      mark(s, `l${i}`);
      tx(s, t, ML, y, 2.5, 0.7, { size: 23, valign: 'middle' });
      tx(s, d, ML + 2.6, y, FW - 2.6, 0.7, { size: 20, valign: 'middle', color: C.sub });
      line(s, ML, y + 0.77, ML + FW, y + 0.77, { color: C.white, w: 0.8, t: 70 });
    });
    plan(s, { auto: seqs(range('l', 6), 'slideL', 500, 150) });
  }

  breakSlide(newSlide, '10:55', 'Ⅱ단원  03 행복의 기준과 의미');
  partII(T);
}
