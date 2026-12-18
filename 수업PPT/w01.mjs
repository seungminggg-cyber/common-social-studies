// 1주차(2026-12-20) — MINIMAP 통합사회1 Ⅰ 통합적 관점(01·02) + Ⅱ 인간, 사회, 환경과 행복(03·04)
// 수업 3시간(10:00~13:00, 강사 확정 2026-12-18):
//   안내 10분 → Ⅰ단원 40분 → 쉬는 시간 10분 → 03 행복의 기준과 의미 50분 → 쉬는 시간 10분
//   → 04 행복한 삶을 실현하기 위한 조건 40분 → 문제 풀이·정리·숙제 20분
// 디자인 2차(강사 2026-12-18): 흰 굵은 글씨 + 노란 굵은 글씨 두 가지로 간단하게, 애니메이션은 더 역동적으로.
//   레퍼런스 = 강사가 보낸 윤성훈T PPT 강의 영상(이름표 + 가는 선, 큰 굵은 제목, 번호 목록에서 지금 항목만 밝게, 말풍선 비교).
// 내용 출처: textbook/content/t1-1.js, t1-2.js, _cc/t1-1.js, _cc/t1-2.js(개념서 내신판 최종본).
//   쪽 번호는 textbook/out/MINIMAP-통합사회1-쪽.json(251쪽 판), 문제 번호는 content/_book/order-r-t1.json 순서.
// 화면 문장은 '~함/~임', 강사가 하는 말은 '~자!'. 노트는 강사가 학생에게 하는 말(반말).
import { join } from 'node:path';
import { C, W, H, ML, LW, FW, ART, tx, r, rich, box, card, line, icon, disc, face_, img, bubble, oxMark, ring, under, mark, plan, seqs, range, mapInfo, sizeOf } from './lib.mjs';

export const TITLE = '승민T 통합사회 겨울 특강 1주차';
export const FILE = '승민T-통합사회-겨울특강-1주차';

// 쪽 번호(MINIMAP 통합사회1 내신판 251쪽)
const PG = { u01: 6, k0101: 6, k0102: 6, k0103: 7, k0104: 7, k0105: 8, k0106: 8, s01: 11, x01: 13,
  u02: 15, k0201: 15, k0202: 15, k0203: 16, k0204: 17, s02: 19, x02: 21,
  u03: 26, k0302: 27, k0303: 30, s03: 47, x03: 50, u04: 53, s04: 64, x04: 66 };
const pg = (k) => `MINIMAP ${PG[k]}쪽`;
const fx = (x) => +(x / W).toFixed(4), fy = (y) => +(y / H).toFixed(4); // 이동 경로용(화면 비율)

export default function build(pres, { section, newSlide, content }) {
  // ════════════════════ 시작 ════════════════════
  section('시작');
  // 1. 표지 — 레퍼런스 첫 화면처럼 가운데 큰 글씨
  {
    const s = newSlide();
    mark(s, 'a'); tx(s, '통합사회 겨울 특강', 0, 1.55, W, 0.6, { size: 26, color: C.sub, align: 'center', cs: 2 });
    mark(s, 'ln'); line(s, W / 2 - 3.2, 2.35, W / 2 + 3.2, 2.35, { color: C.white, w: 1.2, t: 50 });
    mark(s, 'b'); tx(s, '1주차', 0, 2.55, W, 1.6, { size: 100, align: 'center' });
    mark(s, 'c'); tx(s, '**통합적 관점**과 **행복**', 0, 4.3, W, 0.9, { size: 44, align: 'center' });
    mark(s, 'd'); tx(s, 'MINIMAP 통합사회1  Ⅰ단원 01~02 · Ⅱ단원 03~04', 0, 5.3, W, 0.5, { size: 20, color: C.sub, align: 'center' });
    mark(s, 'e'); tx(s, '2026. 12. 20 (일)   통합사회 이승민   너를위한메이트학원', 0, 7.2, W, 0.45, { size: 17, color: C.dim, align: 'center' });
    s.notes = '자, 반가워. 오늘부터 10주 동안 통합사회1·2를 한 바퀴 돌 거야.\n오늘은 첫 시간이니까 통합사회의 출발점인 "관점"과, 모든 사람이 바라는 "행복"을 배운다.';
    plan(s, { auto: [['a', 'fade', 0], ['ln', 'wipe', 200, { dir: 'l', dur: 600 }], ['b', 'pop', 450], ['c', 'rise', 900], ['d', 'fade', 1300], ['e', 'fade', 1500]] });
  }

  // 2. 오늘의 3시간 — 번호 목록(레퍼런스 메뉴 짜임)
  {
    const s = content({ kicker: '오늘 수업', title: '오늘의 **3시간**',
      notes: '오늘 3시간은 이렇게 가.\n처음 10분은 교재랑 공부법 안내, 그다음 Ⅰ단원 통합적 관점 40분.\n쉬고 나서 03 행복의 기준과 의미 50분, 여기가 사상가가 많아서 오늘 제일 중요해.\n한 번 더 쉬고 04 행복한 삶의 조건 40분, 마지막 20분은 기출 변형 문제 풀고 정리해.' });
    const L = [['10:00', '안내 · 공부 방법', '10분'], ['10:10', 'Ⅰ 통합적 관점', '40분'], ['10:50', '쉬는 시간', '10분'], ['11:00', 'Ⅱ-03 행복의 기준과 의미', '50분'], ['11:50', '쉬는 시간', '10분'], ['12:00', 'Ⅱ-04 행복한 삶을 실현하기 위한 조건', '40분'], ['12:40', '문제 풀이 · 정리', '20분']];
    L.forEach(([t, n, m], i) => {
      const y = 2.3 + i * 0.75, brk = n === '쉬는 시간';
      mark(s, `l${i}`);
      if (i === 3) card(s, ML - 0.15, y - 0.06, LW + 0.3, 0.66, { active: true });
      tx(s, t, ML, y, 1.3, 0.55, { size: 20, color: brk ? C.dim : C.yellow, valign: 'middle' });
      tx(s, n, ML + 1.45, y, 5.6, 0.55, { size: brk ? 19 : 23, color: brk ? C.dim : C.white, valign: 'middle' });
      tx(s, m, ML + LW - 1.1, y, 1.1, 0.55, { size: 18, color: C.sub, align: 'right', valign: 'middle' });
    });
    mark(s, 'tag'); tx(s, '오늘의 승부처', ML + LW - 3.2, 2.3 + 3 * 0.75, 2.0, 0.55, { size: 18, color: C.yellow, align: 'right', valign: 'middle' });
    plan(s, { auto: seqs(range('l', 7), 'slideL', 500, 110), clicks: [{ cue: '오늘의 승부처', steps: [['tag', 'pop', 0], ['l3', 'pulse', 350]] }] });
  }

  // 3. 10주 진도
  {
    const s = content({ kicker: '10주 진도', title: '10주 동안 가는 길', full: true,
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
    const st = [['01', '일요일 수업', 'MINIMAP으로\n개념 이해'], ['02', '월~토 매일', '주간지 MINT\n하루 30분'], ['03', '매일 3분', '앱\n오늘의 10문제'], ['04', '다음 수업 시작', '복습 테스트\n오답 확인']];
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
    const items = [['개념 번호', '중단원을 개념 01, 02 …로 나눔'], ['출제 빈도', '●○○ 기본  ●●○ 빈출  ●●● 최다 빈출'], ['기출 선지 O/X', '실제 시험 선지 모양 그대로'], ['한 장 정리', '중단원 끝, 개념을 한 쪽에'], ['난이도별 기출 변형', '하 · 중 · 상 문제로 마무리']];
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
    const s = content({ kicker: '01  생각 열기', title: '같은 시장, **네 가지 질문**', page: pg('k0106'),
      notes: '○○시 전통 시장 손님이 계속 줄고 있대. 학생 네 명이 이 문제를 탐구하겠다고 질문을 만들었어.\n하나씩 읽어 볼게. 갑은 언제부터 어떻게 변해 왔는지, 을은 어디로 옮겨 갔는지, 병은 제도가 어떤 영향을 줬는지, 정은 공정한지.\n같은 시장인데 질문이 다 다르지? 이게 오늘 배울 "관점"이야. 마지막 클릭에서 이름 붙여 볼게.' });
    mark(s, 'topic'); tx(s, '○○시 전통 시장의 손님이 해마다 줄고 있음.', ML, 2.2, LW, 0.45, { size: 21, color: C.sub });
    const Q = [['갑', '대형 마트가 생긴 뒤 손님 수는 **언제부터, 어떻게** 변해 왔을까?', '시간적'], ['을', '상권은 **어디로** 옮겨 갔을까? 지도에 그려 보자.', '공간적'], ['병', '대형 마트 영업시간 **제한 제도**는 매출에 어떤 영향을 주었을까?', '사회적'], ['정', '대형 마트 영업 제한은 소비자의 선택권을 생각할 때 **공정할까?**', '윤리적']];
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
    mark(s, 'u'); under(s, ML + 4.4, 3.0, 3.45);
    const T3 = [['객관적 사고', '선입견과 편견에서 벗어나 **사실과 논리**로 판단'], ['창의적 사고', '새로운 방법으로 보아 **처음 겪는 문제**에 대처'], ['개방적 사고', '나와 다른 생각을 이해하고 **문화의 다양성** 수용']];
    T3.forEach(([t, d], i) => {
      const y = 3.45 + i * 1.02;
      mark(s, `t${i}`);
      card(s, ML, y, LW, 0.86);
      tx(s, t, ML + 0.3, y, 2.4, 0.86, { size: 23, valign: 'middle' });
      tx(s, d, ML + 2.75, y, LW - 3.0, 0.86, { size: 19, valign: 'middle', color: C.sub });
    });
    mark(s, 'trap'); tx(s, '"편견에서 벗어나 사실과 논리로" = **객관적 사고** (개방적 사고 아님!)', ML, 6.75, LW, 0.5, { size: 19 });
    plan(s, { auto: [['def', 'rise', 500], ['u', 'wipe', 1000, { dir: 'l', dur: 500 }]], clicks: [
      { cue: '세 가지 사고', steps: seqs(range('t', 3), 'slideL', 0, 250) },
      { cue: '자주 나오는 함정', steps: [['t1', 'dim', 0, { to: 0.3 }], ['t2', 'dim', 0, { to: 0.3 }], ['trap', 'rise', 200], ['t0', 'pulse', 600]] },
    ] });
  }

  // 개념 02 시간적 관점 — 점이 과거에서 미래로 이동
  {
    const s = content({ kicker: '01  개념 02   ●●○ 빈출', title: '시간적 관점', page: pg('k0102'),
      notes: '첫 번째, 시간적 관점. "언제부터, 어떻게 변해 왔을까?"를 묻는 관점이야.\n현상이 나타난 시대적 배경, 역사적 맥락에 초점을 둬. 자료는 사료, 옛 신문, 과거 통계.\n과거를 보는 이유는 현재를 이해하고 미래를 예측하기 위해서야. 선지에 "미래의 변화 방향 예측"이 나오면 시간적 관점.' });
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
      tx(s, v, ML + 1.0, y, LW - 1.0, 0.6, { size: 19, valign: 'middle' });
    });
    const d = (ax1 - ax0) * 0.42;
    plan(s, { auto: [['q', 'pop', 500]], clicks: [
      { cue: '과거에서 미래로', steps: [['axis', 'wipe', 0, { dir: 'l', dur: 600 }], ['p0', 'fade', 200], ['mv', 'pop', 350], ['p1', 'fade', 900], ['mv', 'move', 900, { dx: fx(d), dur: 800 }], ['p2', 'fade', 1800], ['mv', 'move', 1800, { dx: fx(d), dur: 800 }], ['pred', 'fade', 2600]] },
      { cue: '초점·자료·예시', steps: seqs(range('r', 3), 'slideL', 0, 220) },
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
      notes: '세 번째, 사회적 관점. 사회 구조와 제도가 개인의 생각과 행동에 어떤 영향을 주는지 봐.\n예를 들어 선거권 나이가 18세로 낮아진 뒤 청소년 정치 참여가 어떻게 달라졌는지 분석하는 거.\n자료는 설문, 통계, 면담, 참여 관찰. 그리고 이거 꼭 기억해. 정치, 경제도 사회적 관점에 들어가. "경제 문제라서 사회적 관점과 관계없다" 이러면 틀린 거야.' });
    mark(s, 'q'); bubble(s, '어떤 **구조와 제도**가 영향을 주었을까?', ML, 2.2, LW, 0.95, { size: 27, tail: 'b', tx: 0.6 });
    mark(s, 'sys'); card(s, ML + 1.6, 3.55, LW - 3.2, 0.75, { active: true });
    tx(s, '사회 구조 · 사회 제도', ML + 1.6, 3.55, LW - 3.2, 0.75, { size: 24, color: C.yellow, align: 'center', valign: 'middle' });
    mark(s, 'arr'); [0.27, 0.5, 0.73].forEach((f) => { const x = ML + LW * f; line(s, x, 4.35, x, 4.8, { color: C.white, w: 2.5, arrow: true }); });
    mark(s, 'ppl'); [0.27, 0.5, 0.73].forEach((f) => icon(s, 'users', 'white', ML + LW * f - 0.3, 4.85, 0.6));
    tx(s, '개인의 생각과 행동', ML, 5.45, LW, 0.4, { size: 18, color: C.sub, align: 'center' });
    mark(s, 'ex');
    tx(s, [r('예시  ', { color: C.yellow }), r('선거권 나이가 18세로 낮아진 뒤 청소년 정치 참여의 변화')], ML, 6.0, LW, 0.45, { size: 19 });
    tx(s, [r('자료  ', { color: C.yellow }), r('설문 조사 · 통계 분석 · 면담 · 참여 관찰')], ML, 6.5, LW, 0.45, { size: 19 });
    mark(s, 'stamp'); tx(s, '정치·경제도 **사회적 관점!**', ML + LW - 4.2, 7.05, 4.2, 0.55, { size: 24, align: 'right' });
    plan(s, { auto: [['q', 'pop', 500]], clicks: [
      { cue: '구조·제도 → 개인', steps: [['sys', 'drop', 0, { by: 0.08 }], ['arr', 'wipe', 400, { dir: 't', dur: 400 }], ['ppl', 'pop', 750]] },
      { cue: '예시·자료', steps: [['ex', 'slideL', 0]] },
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
      tx(s, e, x + 0.3, 4.85, w - 0.6, 0.65, { size: 20 });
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
    const P4 = [['시간적', '언제부터, 어떻게\n변해 왔을까?', '변화 · 추이 · 역사\n배경 · 기원'], ['공간적', '어디에서,\n왜 그곳일까?', '위치 · 분포 · 지역 차이\n이동 · 교류'], ['사회적', '어떤 제도가\n영향을 주었을까?', '제도 · 법 · 정책\n구조 · 통계 · 설문'], ['윤리적', '이것은\n바람직한가?', '바람직한가 · 옳은가\n공정 · 책임']];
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
      notes: '가장 많이 틀리는 이유: 소재만 보고 고르는 거야. "고령화"라는 같은 소재로 네 관점이 다 나와.\n연도별 추이면 시간적, 도시와 농촌 차이면 공간적, 연금 제도면 사회적, 부양은 누구 책임이어야 하나면 윤리적.\n그리고 "제도"라는 말이 보인다고 무조건 사회적 아니야. 제도의 효과를 분석하면 사회적, 제도가 공정한지 평가하면 윤리적.' });
    mark(s, 'c'); card(s, ML, 2.3, 2.1, 3.65, { active: true });
    tx(s, '고령화', ML, 2.3, 2.1, 3.65, { size: 32, align: 'center', valign: 'middle' });
    const L = [['고령 인구의 연도별 추이', '시간적'], ['도시와 농촌의 고령화 차이', '공간적'], ['노인 복지·연금 제도의 효과', '사회적'], ['노부모 부양은 누구의 책임?', '윤리적']];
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
    plan(s, { auto: [['c', 'pop', 500]], clicks: [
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
      notes: '앞을 못 보는 사람 넷이 어떤 동물을 만지고 말해. (클릭하며 하나씩)\n"벽 같아!" "기둥 같아!" "밧줄 같아!" "커다란 부채 같아!"\n정답은? 코끼리야. 다들 일부만 만지고 전체를 안다고 한 거지. 이걸 군맹무상이라고 해.\n사회현상도 마찬가지야. 한 관점으로만 보면 코끼리 다리만 만지는 거야.' });
    const B = [['배를 만진 사람', '"벽 같아!"'], ['다리를 만진 사람', '"기둥 같아!"'], ['꼬리를 만진 사람', '"밧줄 같아!"'], ['귀를 만진 사람', '"커다란 부채 같아!"']];
    B.forEach(([w, t], i) => {
      const x = ML + (i % 2) * (LW / 2 + 0.1), y = 2.3 + Math.floor(i / 2) * 1.55, bw = LW / 2 - 0.1;
      mark(s, `b${i}`);
      tx(s, w, x, y, bw, 0.4, { size: 16, color: C.sub });
      bubble(s, t, x, y + 0.45, bw, 0.85, { size: 25, tail: 'b', align: 'center', lt: 40 });
    });
    mark(s, 'ans'); tx(s, '정답은 **코끼리**', ML, 5.55, LW, 0.75, { size: 38 });
    mark(s, 'idiom'); tx(s, [r('군맹무상(群盲撫象)  ', { color: C.yellow }), r('부분만 보고 전체를 판단하면 잘못 이해하게 됨.', { color: C.sub })], ML, 6.45, LW, 0.8, { size: 20 });
    plan(s, { clicks: [
      ...range('b', 4).map((g, i) => ({ cue: ['벽', '기둥', '밧줄', '부채'][i], steps: [[g, 'pop', 0]] })),
      { cue: '정답 코끼리', steps: [['ans', 'pop', 0, { from: 0.4 }], ['idiom', 'slideL', 500]] },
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
    mark(s, 'trap'); tx(s, '학문을 더 잘게 나누면 통합적 관점이 생김 → **X**', rx, 6.35, rw, 0.9, { size: 20, color: C.sub, lsm: 1.2 });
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
    const ST = [['01', '탐구 주제 및\n목적 선정', '통합적 관점이 필요한\n사회현상을 주제로'], ['02', '탐구 계획\n수립', '관점별 탐구 질문을\n만들고 자료 계획'], ['03', '자료 수집 및\n분석', '자료를 비교·분석하고\n연관성을 찾아 종합'], ['04', '해결 방안\n모색 및 선정', '적합성 + 실현 가능성\n→ 보고서']];
    const bw = (FW - 3 * 0.45) / 4;
    ST.forEach(([n, t, d], i) => {
      const x = ML + i * (bw + 0.45);
      mark(s, `s${i}`);
      card(s, x, 2.35, bw, 3.1, { active: i === 1 });
      tx(s, n, x + 0.3, 2.5, bw, 0.8, { size: 40, color: i === 1 ? C.yellow : C.dim });
      tx(s, t, x + 0.3, 3.3, bw - 0.5, 0.95, { size: 22, lsm: 1.1 });
      tx(s, d, x + 0.3, 4.35, bw - 0.45, 0.9, { size: 16, color: C.sub, lsm: 1.25 });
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
      notes: '실제로 해 보자. 주제는 여름철 폭염 피해.\n시간적: 폭염 일수가 어떻게 변해 왔나. 공간적: 피해는 어느 지역에 몰리나, 열섬이 심한 곳은. 사회적: 무더위 쉼터, 야외 노동자 휴식 제도는 충분한가. 윤리적: 냉방이 어려운 취약 계층에 사회는 어떤 책임을 져야 하나.\n이걸 종합하면 쉼터 확대, 노동 보호 강화, 에너지 복지 지원처럼 여러 측면을 담은 해결책이 나와. 이게 통합적 탐구야.' });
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

  breakSlide(newSlide, '10:50', 'Ⅱ단원  03 행복의 기준과 의미');

  // ════════════════════ (견본) Ⅱ-03 사상가 ════════════════════
  section('Ⅱ-03 행복의 기준과 의미 (견본)');
  // 소크라테스와 아리스토텔레스 — 레퍼런스의 노직·롤스 화면 짜임(초상 + 말풍선 → 아래 두 칸)
  {
    const s = content({ kicker: '03  개념 02   ●●● 최다 빈출', page: pg('k0302'), full: true,
      notes: '고대 그리스 두 사람. 소크라테스는 "검토하지 않는 삶은 살 가치가 없다." 참된 앎이 있으면 덕을 실천하고, 덕이 있으면 행복해. 앎, 덕, 행복이 하나야. 지덕복합일.\n아리스토텔레스는 행복을 최고선, 궁극적 목적이라고 했어. 인간만의 기능인 이성을 덕에 따라 평생 탁월하게 발휘하는 활동이 행복이야.\n차이점! 소크라테스는 알면 실천한다고 봤지만, 아리스토텔레스는 알기만 해선 부족하고 반복된 실천, 습관이 있어야 한다고 봤어.\n2028 수능 예시문항 1번이 아리스토텔레스였어.' });
    const fs = 1.55;
    mark(s, 'f0'); face_(s, 'socrates', ML, 1.35, fs); tx(s, '소크라테스', ML - 0.2, 1.35 + fs + 0.05, fs + 0.4, 0.45, { size: 20, color: C.yellow, align: 'center' });
    mark(s, 'b0'); bubble(s, '날마다 덕을 이야기하고 나를 검토하는 것이 가장 큰 좋음이다.\n**검토하지 않는 삶은 살 가치가 없다.**', ML + fs + 0.4, 1.45, 7.6, 1.2, { size: 19, tail: 'l' });
    mark(s, 'f1'); face_(s, 'aristotle', W - ML - fs, 2.95, fs); tx(s, '아리스토텔레스', W - ML - fs - 0.45, 2.95 + fs + 0.05, fs + 0.9, 0.45, { size: 20, color: C.yellow, align: 'center' });
    mark(s, 'b1'); bubble(s, '행복은 이성을 덕에 따라 발휘하는 활동이다.\n**제비 한 마리가 봄을 만들지 못한다.**', W - ML - fs - 0.4 - 7.6, 3.05, 7.6, 1.2, { size: 19, tail: 'r' });
    const cw = (FW - 0.3) / 2, cy = 5.2, ch = 2.2;
    const K2 = [['소크라테스', ['지덕복합일: 앎 → 덕 → 행복', '무지의 자각, 성찰하는 삶', '부와 명예보다 영혼을 돌봄']], ['아리스토텔레스', ['행복 = 최고선(궁극적 목적)', '이성을 덕에 따라 평생 발휘', '품성적 덕은 습관 · 중용']]];
    K2.forEach(([n, ks], i) => {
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
  // 아리스토텔레스의 중용 — 점이 비겁 → 만용 → 용기로 미끄러짐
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
    mark(s, 'note'); tx(s, '산술적 한가운데가 아니라, 상황에 **마땅한** 때·대상·방식', ML, 4.55, LW, 0.5, { size: 21, align: 'center' });
    const D = [['품성적 덕', '용기·절제', '← **습관**(반복된 실천)'], ['지성적 덕', '지혜', '← **교육**과 오랜 경험']];
    D.forEach(([t, e, how], i) => {
      const x = ML + i * (LW / 2 + 0.1), w = LW / 2 - 0.1;
      mark(s, `d${i}`);
      card(s, x, 5.35, w, 1.75, { active: true });
      tx(s, [r(t), r(`  ${e}`, { fontSize: 18, color: C.sub })], x + 0.3, 5.5, w - 0.6, 0.55, { size: 25 });
      tx(s, how, x + 0.3, 6.2, w - 0.6, 0.6, { size: 22 });
    });
    plan(s, { auto: [['axis', 'wipe', 400, { dir: 'l', dur: 600 }], ['p0', 'fade', 700], ['p2', 'fade', 700]], clicks: [
      { cue: '모자람 → 지나침', steps: [['mv', 'pop', 0], ['mv', 'move', 500, { dx: fx(span), dur: 1000 }]] },
      { cue: '알맞은 곳 = 용기', steps: [['mv', 'move', 0, { dx: fx(-span / 2), dur: 700 }], ['p1', 'pop', 650, { from: 0.3 }], ['note', 'rise', 1100]] },
      { cue: '덕 두 가지', steps: [['d0', 'rise', 0], ['d1', 'rise', 300]] },
    ] });
  }

  // ════════════════════ (견본) 문제 풀이 ════════════════════
  section('문제 풀이 (견본)');
  problemSlide(content, {
    kicker: 'Ⅰ단원  난이도별 기출 변형  5번   상', page: `MINIMAP ${PG.x01 + 1}쪽`,
    stem: '다음은 "고령화"를 주제로 학생들이 모은 자료 (가)~(라)이다. 이에 대한 설명으로 옳은 것만을 <보기>에서 고른 것은?',
    rows: [['(가)', '1990년 이후 우리나라 65세 이상 인구 비율이 해마다 어떻게 달라졌는지 보여 주는 그래프'], ['(나)', '도시와 농촌의 65세 이상 인구 비율을 비교한 지도'], ['(다)', '기초 연금 제도가 노인의 생활에 준 영향을 조사한 보고서'], ['(라)', '노부모 부양을 가족과 사회 중 누가 책임지는 것이 바람직한지 토론한 기록']],
    tags: ['시간적', '공간적', '사회적', '윤리적'],
    bogi: ['(가)는 현상의 시간적 변화에 주목한 자료이다.', '(나)를 통해 농촌의 고령화가 도시보다 심한 까닭이 부양 의식의 변화임을 알 수 있다.', '(다)는 사회 제도가 개인의 삶에 미치는 영향에 주목한 자료이다.', '(라)는 바람직한 부양 책임을 따지므로 윤리적 관점과 관련이 있다.'],
    bogiOX: ['O', 'X', 'O', 'O'],
    choices: ['ㄱ, ㄴ', 'ㄱ, ㄷ', 'ㄴ, ㄹ', 'ㄱ, ㄷ, ㄹ', 'ㄴ, ㄷ, ㄹ'], answer: 4,
    why: 'ㄴ. 분포 지도 한 장으로는 까닭을 알 수 없음. 농촌 고령화의 주된 까닭은 젊은 층이 도시로 떠난 이촌향도.',
    notes: '오늘 배운 거 그대로야. 먼저 (가)~(라)가 각각 어떤 관점인지부터 붙여 봐.\n시간적, 공간적, 사회적, 윤리적. 그다음 보기 하나씩.\nㄴ이 함정이야. 지도는 어디가 더 심한지는 보여 주지만 "왜"는 못 보여 줘. 그리고 농촌 고령화는 부양 의식 때문이 아니라 젊은 사람들이 도시로 떠나서야. 정답 ④.',
  });
}

// ── 대단원 구분 화면: 가운데 큰 글씨 ──
function divider(newSlide, no, title, pages, notes) {
  const s = newSlide();
  mark(s, 'no'); tx(s, `대단원 ${no}`, 0, 2.3, W, 0.7, { size: 30, color: C.yellow, align: 'center', cs: 2 });
  mark(s, 'ti'); tx(s, title, 0, 3.05, W, 1.4, { size: 72, align: 'center' });
  mark(s, 'ln'); line(s, W / 2 - 2.6, 4.75, W / 2 + 2.6, 4.75, { color: C.white, w: 1.5, t: 45 });
  mark(s, 'pg'); tx(s, pages, 0, 5.0, W, 0.45, { size: 18, color: C.sub, align: 'center' });
  s.notes = notes || '';
  plan(s, { auto: [['no', 'drop', 0, { by: 0.05 }], ['ti', 'pop', 300, { from: 0.5, over: 1.06 }], ['ln', 'wipe', 800, { dir: 'l', dur: 600 }], ['pg', 'fade', 1200]] });
}

// ── 미리보기 목록(레퍼런스 '…미리보기' 화면): 큰 번호 + 제목 + 작은 설명, 지금 항목만 밝게 ──
function menu(content, kicker, items, cur, notes) {
  const s = content({ kicker, notes, full: true });
  items.forEach(([n, t, d], i) => {
    const y = 1.75 + i * 1.75, on = i === cur, done = i < cur;
    mark(s, `m${i}`);
    card(s, ML + 0.3, y, FW - 0.6, 1.5, { active: true });
    tx(s, n, ML + 0.75, y, 1.5, 1.5, { size: 60, valign: 'middle', color: C.dim });
    tx(s, t, ML + 2.35, y + 0.22, FW - 4.0, 0.65, { size: 32, color: on ? C.yellow : C.white });
    tx(s, d, ML + 2.35, y + 0.88, FW - 4.0, 0.45, { size: 18, color: C.sub });
    if (done) tx(s, '완료', ML + FW - 1.9, y, 1.2, 1.5, { size: 20, color: C.sub, valign: 'middle', align: 'right' });
    mark(s, `x${i}`);
    if (on) { s.addShape('ellipse', { x: ML + FW - 1.45, y: y + 0.4, w: 0.7, h: 0.7, fill: { type: 'none' }, line: { color: C.white, width: 2.5 } }); s.addShape('triangle', { x: ML + FW - 1.2, y: y + 0.58, w: 0.3, h: 0.34, rotate: 90, fill: { color: C.white }, line: { type: 'none' } }); }
  });
  const dimmed = items.map((_, i) => i).filter((i) => i !== cur);
  plan(s, { auto: [...seqs(range('m', items.length), 'slideL', 450, 180), ...dimmed.map((i) => [`m${i}`, 'dim', 1000, { to: 0.32 }]), [`x${cur}`, 'pop', 1100]] });
}

// ── 쉬는 시간 ──
function breakSlide(newSlide, at, next) {
  const s = newSlide();
  mark(s, 'b'); tx(s, '10분 **쉬자!**', 0, 2.6, W, 1.4, { size: 80, align: 'center' });
  mark(s, 'c'); tx(s, [r(at, { color: C.yellow }), r('에 다시 시작')], 0, 4.3, W, 0.7, { size: 30, align: 'center' });
  mark(s, 'd'); tx(s, `다음  ${next}`, 0, 5.3, W, 0.5, { size: 20, color: C.sub, align: 'center' });
  s.notes = '쉬는 시간. 화장실 다녀오고, 물 마시고.';
  plan(s, { auto: [['b', 'pop', 0], ['c', 'rise', 500], ['d', 'fade', 800]] });
}

// ── 기출 선지 O/X: 문장 넷, 클릭마다 하나씩 O/X와 이유 ──
function oxSlide(content, { kicker, page, items, notes }) {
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

// ── 문제 한 문항: 클릭 — 자료에 관점 붙이기 → 보기 하나씩 O/X(틀린 보기에는 줄 긋기) → 정답 동그라미 → 해설 ──
function problemSlide(content, P) {
  const s = content({ kicker: P.kicker, page: P.page, full: true, notes: P.notes });
  mark(s, 'stem'); tx(s, P.stem, ML, 1.25, FW, 0.85, { size: 21, lsm: 1.15 });
  const lw = 6.2;
  mark(s, 'data');
  P.rows.forEach(([k, v], i) => {
    const y = 2.3 + i * 0.9;
    tx(s, k, ML, y, 0.7, 0.8, { size: 18, color: C.sub });
    tx(s, v, ML + 0.7, y, lw - 1.75, 0.85, { size: 17, lsm: 1.12 });
  });
  P.rows.forEach((_, i) => { mark(s, `g${i}`); tx(s, P.tags[i], ML + lw - 1.0, 2.3 + i * 0.9, 1.0, 0.5, { size: 20, color: C.yellow, align: 'right' }); });
  const bx = ML + lw + 0.3, bw = W - ML - bx, ga = 'ㄱㄴㄷㄹ';
  mark(s, 'bogi');
  card(s, bx, 2.2, bw, 3.75);
  tx(s, '< 보 기 >', bx, 2.28, bw, 0.36, { size: 15, color: C.sub, align: 'center' });
  P.bogi.forEach((b, i) => {
    const y = 2.7 + i * 0.8;
    tx(s, `${ga[i]}.`, bx + 0.18, y, 0.4, 0.4, { size: 17 });
    tx(s, b, bx + 0.55, y, bw - 1.25, 0.78, { size: 16, lsm: 1.12 });
  });
  P.bogi.forEach((_, i) => {
    const y = 2.7 + i * 0.8;
    mark(s, `o${i}`); oxMark(s, P.bogiOX[i], bx + bw - 0.38, y + 0.3, 0.44);
    if (P.bogiOX[i] === 'X') { mark(s, `st${i}`); line(s, bx + 0.5, y + 0.36, bx + bw - 0.75, y + 0.36, { color: C.yellow, w: 3 }); }
  });
  const cw = FW / 5, cy = 6.25;
  mark(s, 'ch');
  P.choices.forEach((c, i) => tx(s, `${'①②③④⑤'[i]} ${c}`, ML + i * cw, cy, cw, 0.5, { size: 21 }));
  mark(s, 'ans'); ring(s, ML + (P.answer - 1) * cw - 0.14, cy - 0.12, 0.66, 0.66, C.yellow, 4.5);
  mark(s, 'why'); tx(s, [r(`정답 ${'①②③④⑤'[P.answer - 1]}   `, { color: C.yellow }), r(P.why, { color: C.sub })], ML, 7.0, FW, 0.8, { size: 18, lsm: 1.15 });
  plan(s, { auto: [['stem', 'fade', 400], ['data', 'slideL', 600], ['bogi', 'slideR', 800], ['ch', 'rise', 1000]], clicks: [
    { cue: '자료의 관점', steps: seqs(range('g', P.rows.length), 'pop', 0, 220) },
    ...P.bogi.map((_, i) => ({ cue: `보기 ${ga[i]}`, steps: [[`o${i}`, P.bogiOX[i] === 'O' ? 'wheel' : 'pop', 0], ...(P.bogiOX[i] === 'X' ? [[`st${i}`, 'wipe', 300, { dir: 'l', dur: 400 }]] : [])] })),
    { cue: '정답', steps: [['ans', 'wheel', 0], ['ans', 'pulse', 650], ['why', 'slideL', 700]] },
  ] });
}
