// 1주차(2026-12-20) — MINIMAP 통합사회1 Ⅰ 통합적 관점(01·02) + Ⅱ 인간, 사회, 환경과 행복(03·04)
// 수업 3시간(10:00~13:00, 강사 확정 2026-12-18):
//   안내 10분 → Ⅰ단원 40분 → 쉬는 시간 10분 → 03 행복의 기준과 의미 50분 → 쉬는 시간 10분
//   → 04 행복한 삶을 실현하기 위한 조건 40분 → 문제 풀이·정리·숙제 20분
// 내용 출처: textbook/content/t1-1.js, t1-2.js, _cc/t1-1.js, _cc/t1-2.js(개념서 내신판 최종본).
//   쪽 번호는 textbook/out/MINIMAP-통합사회1-쪽.json(251쪽 판), 문제 번호는 content/_book/order-r-t1.json 순서.
// 화면 문장은 '~함/~임', 강사가 하는 말은 '~자!'. 노트는 강사가 학생에게 하는 말(반말).
import { join } from 'node:path';
import { C, F, K, W, H, ML, LW, FW, ART, tx, r, rich, box, line, icon, dot, face_, img, bubble, oxMark, ring, under, mark, plan, seqs, range, mapInfo, sizeOf } from './lib.mjs';

export const TITLE = '승민T 통합사회 겨울 특강 1주차';
export const FILE = '승민T-통합사회-겨울특강-1주차';

// 쪽 번호(MINIMAP 통합사회1 내신판 251쪽)
const PG = { u01: 6, k0101: 6, k0102: 6, k0103: 7, k0104: 7, k0105: 8, k0106: 8, s01: 11, x01: 13,
  u02: 15, k0201: 15, k0202: 15, k0203: 16, k0204: 17, s02: 19, x02: 21,
  u03: 26, k0302: 27, k0303: 30, s03: 47, x03: 50, u04: 53, s04: 64, x04: 66 };
const pg = (k) => `MINIMAP ${PG[k]}쪽`;

export default function build(pres, { section, newSlide, content }) {
  // ════════════════════ 시작 ════════════════════
  section('시작');
  // 1. 표지
  {
    const s = newSlide({});
    mark(s, 'a'); tx(s, '통합사회 겨울 특강', ML, 1.35, 8, 0.5, { size: 24, color: C.neon, font: F.semi, cs: 1 });
    mark(s, 'b'); tx(s, '1주차', ML, 1.95, 8, 1.3, { size: 80, font: F.head });
    mark(s, 'c'); tx(s, [r('통합적 관점', { color: C.yellow, font: F.head }), r('  ·  '), r('행복', { color: C.yellow, font: F.head })], ML, 3.45, 8, 0.7, { size: 36 });
    mark(s, 'd'); tx(s, 'MINIMAP 통합사회1  Ⅰ단원 01~02 · Ⅱ단원 03~04', ML, 4.3, 8, 0.45, { size: 20, color: C.sub, font: F.med });
    mark(s, 'e');
    line(s, ML, 6.55, ML + 6.6, 6.55, { color: C.line, w: 1.5 });
    tx(s, '2026. 12. 20 (일)  10:00 ~ 13:00', ML, 6.75, 7, 0.4, { size: 18, color: C.sub });
    tx(s, '통합사회 이승민  ·  너를위한메이트학원', ML, 7.2, 7, 0.4, { size: 18, color: C.sub });
    // 오른쪽: 네 관점 아이콘
    const ic = [['hourglass', 'cyan'], ['map-pin', 'mint'], ['building-community', 'yellow'], ['scale', 'orange']];
    ic.forEach(([n, c], i) => {
      mark(s, `i${i}`);
      const cx = 9.55 + (i % 2) * 1.75, cy = 2.25 + Math.floor(i / 2) * 1.75;
      s.addShape('ellipse', { x: cx - 0.72, y: cy - 0.72, w: 1.44, h: 1.44, fill: { type: 'none' }, line: { color: C.line, width: 1.5 } });
      icon(s, n, c, cx - 0.42, cy - 0.42, 0.84);
    });
    s.notes = '자, 반가워. 오늘부터 10주 동안 통합사회1·2를 한 바퀴 돌 거야.\n오늘은 첫 시간이니까 통합사회의 출발점인 "관점"과, 모든 사람이 바라는 "행복"을 배운다.';
    plan(s, { auto: [['a', 'fade', 0], ['b', 'float', 150], ['c', 'float', 350], ['d', 'fade', 550], ['e', 'fade', 700], ...seqs(range('i', 4), 'zoom', 800, 150)] });
  }

  // 2. 오늘의 3시간
  {
    const s = content({ part: 0, kicker: '오늘 수업', title: '오늘의 3시간', full: true,
      notes: '오늘 3시간은 이렇게 가.\n처음 10분은 교재랑 공부법 안내, 그다음 Ⅰ단원 통합적 관점 40분.\n쉬고 나서 03 행복의 기준과 의미 50분, 여기가 사상가가 많아서 오늘 제일 중요해.\n한 번 더 쉬고 04 행복한 삶의 조건 40분, 마지막 20분은 기출 변형 문제 풀고 정리해.' });
    const SEG = [
      [10, '안내', '10:00', 'dim'], [40, 'Ⅰ 통합적 관점', '10:10', 'neon'], [10, '쉬기', '10:50', 'dim'],
      [50, 'Ⅱ-03 행복의 기준과 의미', '11:00', 'yellow'], [10, '쉬기', '11:50', 'dim'], [40, 'Ⅱ-04 행복한 삶의 조건', '12:00', 'mint'], [20, '문제 · 정리', '12:40', 'orange'],
    ];
    const x0 = ML, ww = FW, y = 3.0, h = 1.15, g = 0.06, unit = (ww - g * (SEG.length - 1)) / 180;
    let x = x0;
    SEG.forEach(([m, name, t, c], i) => {
      const w = m * unit;
      mark(s, `g${i}`);
      box(s, x, y, w, h, { fill: c === 'dim' ? K.panel : C[c], line: c === 'dim' ? C.line : false, lw: 1 });
      if (m >= 20) tx(s, `${m}분`, x, y, w, h, { size: 20, font: F.head, color: C.black, align: 'center', valign: 'middle' });
      tx(s, t, x, y - 0.42, 1.2, 0.34, { size: 14, color: C.dim, font: F.semi });
      if (m >= 20) tx(s, name, x, y + h + 0.15, Math.max(w, 2.2), 0.8, { size: 18, font: F.semi, color: C[c] === undefined ? C.sub : C[c], lsm: 1.1 });
      else tx(s, '쉬기', x - 0.2, y + h + 0.15, w + 0.4, 0.4, { size: 14, color: C.dim, align: 'center' });
      x += w + g;
    });
    mark(s, 'end'); tx(s, '13:00', x0 + ww - 1.2, y - 0.42, 1.2, 0.34, { size: 14, color: C.dim, font: F.semi, align: 'right' });
    mark(s, 'msg'); tx(s, '사상가가 가장 많은 곳은 **Ⅱ-03**. 오늘의 승부처임.', ML, 6.2, FW, 0.5, { size: 22, font: F.semi });
    plan(s, { auto: [...seqs(range('g', 7), 'wipe', 0, 230, { dir: 'l', dur: 380 }), ['end', 'fade', 1650]], clicks: [{ cue: '오늘의 승부처', steps: [['msg', 'float', 0]] }] });
  }

  // 3. 10주 진도
  {
    const s = content({ part: 0, kicker: '10주 진도', title: '10주 동안 가는 길', full: true,
      notes: '10주 전체 그림이야. 1~4주는 통합사회1 다섯 단원, 5~10주는 통합사회2.\n오늘이 1주차, 통합사회1 Ⅰ단원이랑 Ⅱ단원을 한 번에 나가.' });
    const x0 = 3.0, x1 = W - ML - 0.6, step = (x1 - x0) / 5;
    const row = (label, sub, col, cc, ly, items, wk0, slots, p, hot) => {
      mark(s, `${p}lab`);
      tx(s, [r(label, { breakLine: true }), r(sub, { font: F.semi, size: 16, color: C.sub })], ML, ly - 0.5, 2.1, 1.0, { font: F.head, size: 24, color: cc, valign: 'middle', lsm: 1.1 });
      const xs = slots.map((k) => x0 + k * step);
      mark(s, `${p}line`); line(s, xs[0], ly, xs[xs.length - 1], ly, { color: cc, w: 3 });
      items.forEach((t, i) => {
        mark(s, `${p}s${i}`);
        tx(s, `${wk0 + i}주`, xs[i] - 0.9, ly - 0.88, 1.8, 0.42, { font: F.head, size: 20, color: cc, align: 'center' });
        dot(s, col, xs[i], ly, 0.5);
        tx(s, t, xs[i] - 1.0, ly + 0.36, 2.0, 0.85, { font: F.semi, size: 16, align: 'center', lsm: 1.1 });
      });
      if (hot != null) {
        mark(s, 'now');
        s.addShape('ellipse', { x: xs[hot] - 0.4, y: ly - 0.4, w: 0.8, h: 0.8, fill: { type: 'none' }, line: { color: C.yellow, width: 3.5 } });
        tx(s, '오늘', xs[hot] - 0.6, ly - 1.32, 1.2, 0.4, { size: 18, font: F.head, color: C.yellow, align: 'center' });
      }
    };
    row('통합사회1', '1~4주', 'cyan', C.neon, 3.25, ['Ⅰ 통합적 관점\nⅡ 행복', 'Ⅲ 자연환경과\n인간', 'Ⅳ 문화와\n다양성', 'Ⅴ 생활공간과\n사회'], 1, [0, 1.6667, 3.3333, 5], 'r1', 0);
    row('통합사회2', '5~10주', 'pink', C.pink, 5.85, ['Ⅰ 인권 보장과\n헌법', 'Ⅱ 사회 정의와\n불평등', 'Ⅲ 시장경제 (1)', 'Ⅲ 시장경제 (2)', 'Ⅳ 세계화와\n평화', 'Ⅴ 미래와\n지속가능한 삶'], 5, [0, 1, 2, 3, 4, 5], 'r2');
    plan(s, {
      auto: [['r1lab', 'fade', 0], ['r1line', 'wipe', 150, { dir: 'l', dur: 700 }], ...seqs(range('r1s', 4), 'fade', 250, 180),
        ['r2lab', 'fade', 900], ['r2line', 'wipe', 1000, { dir: 'l', dur: 700 }], ...seqs(range('r2s', 6), 'fade', 1100, 130)],
      clicks: [{ cue: '오늘 위치', steps: [['now', 'wheel', 0]] }],
    });
  }

  // 4. 공부 순서
  {
    const s = content({ part: 0, kicker: '공부 방법', title: '이렇게 공부하자!',
      notes: '한 주는 이렇게 돌아가.\n일요일 수업에서 MINIMAP으로 개념을 배우고, 월요일부터 토요일까지는 MINT를 하루 30분씩 풀어.\n앱 오늘의 10문제도 매일 풀고, 다음 주 수업 시작할 때 지난주 범위 복습 테스트를 봐.\n틀린 건 내가 하나하나 확인할 거야.' });
    const st = [
      ['chalkboard', 'cyan', '일요일 수업', 'MINIMAP으로 개념 이해'],
      ['notebook', 'mint', '월~토 매일 30분', '주간지 MINT 풀기'],
      ['device-mobile', 'yellow', '매일 3분', '앱 오늘의 10문제'],
      ['clipboard-text', 'orange', '다음 수업 시작', '복습 테스트 · 오답 확인'],
    ];
    st.forEach(([ic, c, t, d], i) => {
      const y = 2.15 + i * 1.32;
      mark(s, `s${i}`);
      s.addShape('ellipse', { x: ML, y, w: 1.0, h: 1.0, fill: { type: 'none' }, line: { color: C[c === 'cyan' ? 'neon' : c], width: 2 } });
      icon(s, ic, c, ML + 0.2, y + 0.2, 0.6);
      tx(s, t, ML + 1.3, y + 0.04, 6, 0.48, { size: 24, font: F.head, color: C[c === 'cyan' ? 'neon' : c] });
      tx(s, d, ML + 1.3, y + 0.52, 6, 0.42, { size: 20, color: C.sub, font: F.med });
      if (i < 3) { mark(s, `a${i}`); line(s, ML + 0.5, y + 1.04, ML + 0.5, y + 1.3, { color: C.dim, w: 2, arrow: true }); }
    });
    plan(s, { auto: [['s0', 'fade', 0]], clicks: [1, 2, 3].map((i) => ({ cue: ['MINT', '앱', '복습 테스트'][i - 1], steps: [[`a${i - 1}`, 'wipe', 0, { dir: 't', dur: 300 }], [`s${i}`, 'float', 250]] })) });
  }

  // 5. MINIMAP 보는 법(쪽 그림 + 설명)
  {
    const s = content({ part: 0, kicker: '교재', title: 'MINIMAP 보는 법', page: pg('u01'),
      notes: 'MINIMAP 한 쪽을 보면, 개념마다 번호가 있어. 오른쪽 위 점 개수가 출제 빈도야. 점 세 개 최다 빈출이 나오면 긴장해.\n개념 밑에는 기출 선지 O/X가 있어. 실제 시험 선지를 바꿔 쓴 거라, 개념 읽고 바로 풀어 봐.\n중단원 끝에는 한 장 정리, 개념 확인, 그리고 난이도별 기출 변형 문제가 있어.' });
    const p = join(ART, 'pages/p6-006.png'), z = sizeOf(p), ph = 5.55, pw = ph * z.w / z.h;
    mark(s, 'pg'); img(s, p, ML, 1.95, pw, ph);
    const items = [
      ['개념 번호', '중단원을 개념 01, 02 …로 나눔'],
      ['출제 빈도', '●○○ 기본 개념 · ●●○ 빈출 · ●●● 최다 빈출'],
      ['기출 선지 O/X', '실제 시험 선지 모양 그대로 확인'],
      ['한 장 정리', '중단원 끝, 개념을 한 쪽에'],
      ['난이도별 기출 변형', '하 · 중 · 상 문제로 마무리'],
    ];
    items.forEach(([t, d], i) => {
      mark(s, `t${i}`);
      const y = 2.0 + i * 1.08;
      tx(s, t, ML + pw + 0.35, y, 8.4 - pw, 0.42, { size: 21, font: F.head, color: i === 1 ? C.yellow : C.white });
      tx(s, d, ML + pw + 0.35, y + 0.42, 8.4 - pw, 0.6, { size: 16, color: C.sub, lsm: 1.1 });
    });
    plan(s, { auto: [['pg', 'fade', 0]], clicks: [{ cue: '구성 다섯 가지', steps: seqs(range('t', 5), 'float', 0, 220) }] });
  }

  // ════════════════════ Ⅰ 통합적 관점 ════════════════════
  section('Ⅰ 통합적 관점');
  divider(newSlide, 1, 'Ⅰ', '통합적 관점', ['01 인간, 사회, 환경을 바라보는 다양한 관점', '02 인간, 사회, 환경의 통합적 탐구'], 'MINIMAP 6~23쪽',
    '자, Ⅰ단원 들어가자. 통합사회 첫 단원이고, 학평 1번이 거의 늘 여기서 나와. 한 주제를 네 관점으로 나눈 탐구 활동 주고 "이건 어떤 관점?" 묻는 문제.');

  // 생각 열기: 전통 시장
  {
    const s = content({ part: 1, kicker: '생각 열기', title: '같은 시장, 네 가지 질문', page: pg('k0106'),
      notes: '○○시 전통 시장 손님이 계속 줄고 있대. 학생 네 명이 이 문제를 탐구하겠다고 질문을 만들었어.\n하나씩 읽어 볼게. (클릭) 갑은 언제부터 어떻게 변해 왔는지, 을은 어디로 옮겨 갔는지, 병은 제도가 어떤 영향을 줬는지, 정은 공정한지.\n같은 시장인데 질문이 다 다르지? 이게 오늘 배울 "관점"이야. 마지막 클릭에서 이름 붙여 볼게.' });
    mark(s, 'topic'); tx(s, '○○시 전통 시장의 손님이 해마다 줄고 있음.', ML, 1.85, LW, 0.5, { size: 22, color: C.sub, font: F.med });
    const Q = [
      ['갑', '전통 시장은 언제 처음 열렸고, 대형 마트가 생긴 뒤 손님 수는 어떻게 변해 왔을까?', '시간적', C.neon],
      ['을', '시장 주변 도로망과 대형 마트 위치를 지도에 그려 보면, 상권은 어디로 옮겨 갔을까?', '공간적', C.mint],
      ['병', '대형 마트 영업시간 제한 제도는 전통 시장 매출에 어떤 영향을 주었을까?', '사회적', C.yellow],
      ['정', '대형 마트 영업을 제한하는 것은 소비자의 선택권을 생각할 때 공정할까?', '윤리적', C.orange],
    ];
    Q.forEach(([who, q, v, c], i) => {
      const y = 2.55 + i * 1.3;
      mark(s, `q${i}`);
      tx(s, who, ML, y + 0.12, 0.6, 0.6, { size: 26, font: F.head, color: C.white, align: 'center', valign: 'middle' });
      bubble(s, q, ML + 0.85, y, LW - 2.25, 1.08, { color: C.line, size: 18, tail: 'l' });
      mark(s, `v${i}`);
      tx(s, v, ML + LW - 1.25, y + 0.25, 1.3, 0.6, { size: 24, font: F.head, color: c, valign: 'middle' });
    });
    plan(s, { auto: [['topic', 'fade', 0]], clicks: [
      { cue: '네 질문', steps: seqs(range('q', 4), 'float', 0, 350) },
      { cue: '관점 이름', steps: seqs(range('v', 4), 'zoom', 0, 250) },
    ] });
  }

  // 개념 01 관점의 의미와 바람직한 사고 태도
  {
    const s = content({ part: 1, kicker: '01  개념 01  ·  ●○○ 기본 개념', title: '관점의 의미와 바람직한 사고 태도', page: pg('k0101'),
      notes: '관점은 사물이나 현상을 바라보고 생각하는 태도나 방향이야. 같은 현상도 어떤 관점으로 보느냐에 따라 눈에 띄는 게 달라져.\n그리고 사회현상을 올바르게 보려면 세 가지 사고가 필요해. 객관적, 창의적, 개방적.\n시험에서는 이 셋을 섞어 놔. 특히 "편견에서 벗어나 사실과 논리로" 이건 객관적 사고야. 개방적 사고랑 바꿔치기 자주 나와.' });
    mark(s, 'def');
    box(s, ML, 1.95, LW, 1.0, { line: C.neon, lw: 2 });
    tx(s, '**관점**  사물이나 현상을 바라보고 생각하는 태도나 방향', ML + 0.3, 1.95, LW - 0.6, 1.0, { size: 22, font: F.semi, valign: 'middle' });
    const T3 = [
      ['객관적 사고', '선입견과 편견에서 벗어나 **사실과 논리**로 판단', 'search'],
      ['창의적 사고', '새로운 방법으로 보아 **처음 겪는 문제**에 대처', 'bulb'],
      ['개방적 사고', '나와 다른 생각을 이해하고 **문화의 다양성**을 받아들임', 'users'],
    ];
    T3.forEach(([t, d, ic], i) => {
      const y = 3.3 + i * 1.12;
      mark(s, `t${i}`);
      icon(s, ic, 'cyan', ML, y + 0.12, 0.62);
      tx(s, t, ML + 0.85, y, 2.3, 0.9, { size: 23, font: F.head, valign: 'middle' });
      tx(s, d, ML + 3.05, y, LW - 3.05, 0.9, { size: 19, color: C.sub, valign: 'middle', lsm: 1.15 });
    });
    mark(s, 'side');
    line(s, ML, 6.75, ML + LW, 6.75, { color: C.line, w: 1.2 });
    tx(s, [r('선입견 ', { font: F.head, color: C.neon }), r('겪어 보지 않고 미리 품은 생각    '), r('편견 ', { font: F.head, color: C.neon }), r('한쪽으로 치우친 생각')], ML, 6.88, LW, 0.45, { size: 16, color: C.sub });
    plan(s, { auto: [['def', 'fade', 0]], clicks: [
      { cue: '세 가지 사고', steps: seqs(range('t', 3), 'float', 0, 300) },
      { cue: '선입견·편견', steps: [['side', 'fade', 0]] },
    ] });
  }

  // 네 관점 한 장씩 (공통 틀)
  const PERSP = [
    { k: 'k0102', no: '02', name: '시간적 관점', freq: '●●○ 빈출', icon: 'hourglass', col: 'cyan', c: C.neon,
      q: '언제부터, 어떻게 변해 왔을까?', focus: '시대적 배경과 역사적 맥락', data: '사료 — 유물·유적, 역사서, 옛 신문 기사, 과거 통계',
      ex: '우리나라 교복의 모양이 시대에 따라 어떻게 달라져 왔는지 조사함.', plus: '과거를 분석해 현재를 이해하고 **미래의 변화 방향을 예측**함.',
      notes: '첫 번째, 시간적 관점. "언제부터, 어떻게 변해 왔을까?"를 묻는 관점이야.\n현상이 나타난 시대적 배경, 역사적 맥락에 초점을 둬. 자료는 사료, 옛 신문, 과거 통계.\n과거를 보는 이유는 현재를 이해하고 미래를 예측하기 위해서야. 선지에 "미래의 변화 방향 예측"이 나오면 시간적 관점.' },
  ];
  for (const P of PERSP) {
    const s = content({ part: 1, kicker: `01  개념 ${P.no}  ·  ${P.freq}`, title: P.name, page: pg(P.k), notes: P.notes });
    mark(s, 'q'); icon(s, P.icon, P.col, ML, 1.95, 0.8);
    bubble(s, P.q, ML + 1.15, 1.9, LW - 1.15, 0.9, { color: P.c, size: 24, font: F.head, tail: 'l' });
    // 시간 화살표
    mark(s, 'axis');
    line(s, ML + 0.1, 3.65, ML + LW - 0.1, 3.65, { color: C.dim, w: 2.5, arrow: true });
    const tl = [['과거', 0.18], ['현재', 0.55], ['미래', 0.92]];
    tl.forEach(([t, f], i) => {
      mark(s, `p${i}`);
      const cx = ML + LW * f;
      dot(s, i === 2 ? 'yellow' : 'cyan', cx, 3.65, 0.42);
      tx(s, t, cx - 0.8, 3.95, 1.6, 0.4, { size: 20, font: F.head, align: 'center', color: i === 2 ? C.yellow : C.white });
    });
    mark(s, 'arc'); tx(s, '분석 → 이해 → **예측**', ML, 3.05, LW, 0.4, { size: 18, color: C.sub, align: 'center' });
    const rows = [['초점', P.focus], ['자료', P.data], ['예시', P.ex]];
    rows.forEach(([k, v], i) => {
      mark(s, `r${i}`);
      const y = 4.7 + i * 0.78;
      tx(s, k, ML, y, 1.0, 0.65, { size: 20, font: F.head, color: P.c, valign: 'middle' });
      tx(s, v, ML + 1.1, y, LW - 1.1, 0.65, { size: 19, valign: 'middle', lsm: 1.1 });
    });
    plan(s, { auto: [['q', 'fade', 0]], clicks: [
      { cue: '과거·현재·미래', steps: [['axis', 'wipe', 0, { dir: 'l', dur: 700 }], ...seqs(range('p', 3), 'zoom', 300, 280), ['arc', 'fade', 1200]] },
      { cue: '초점·자료·예시', steps: seqs(range('r', 3), 'float', 0, 250) },
    ] });
  }

  // 개념 03 공간적 관점(지도)
  {
    const s = content({ part: 1, kicker: '01  개념 03  ·  ●●● 최다 빈출', title: '공간적 관점', page: pg('k0103'), full: true,
      notes: '두 번째, 공간적 관점. "어디에서, 왜 그곳에서?"\n봄마다 오는 황사를 예로 들어 볼게. (클릭) 황사는 타클라마칸 사막, 고비 사막에서 생겨서 (클릭) 바람을 타고 베이징을 지나 우리나라까지 와.\n이렇게 위치, 분포, 이동 경로를 지도로 분석하는 게 공간적 관점이야. 지역과 지역이 영향을 주고받는 걸 공간적 상호 작용이라고 해.\n공간적 관점은 학평 1번에 가장 많이 나온 관점이야. 최다 빈출.' });
    const M = mapInfo('dust'), mw = 7.6, mh = mw / M.aspect, mx = ML, my = 2.05;
    mark(s, 'map'); img(s, join(ART, 'map-dust.png'), mx, my, mw, mh);
    const P = (k) => [mx + M.points[k][0] * mw, my + M.points[k][1] * mh];
    const lab = (k, t, dx, dy, o = {}) => { const [x, y] = P(k); tx(s, t, x + dx, y + dy, 2.2, 0.4, { size: 16, font: F.semi, color: C.white, ...o }); };
    mark(s, 'src');
    for (const k of ['taklamakan', 'gobi']) { const [x, y] = P(k); dot(s, 'yellow', x, y, 0.38); }
    lab('taklamakan', '타클라마칸 사막', -0.9, 0.22, { color: C.yellow });
    lab('gobi', '고비 사막', -0.55, -0.5, { color: C.yellow });
    mark(s, 'path');
    { const [x0, y0] = P('taklamakan'), [x1, y1] = P('gobi'), [x2, y2] = P('beijing'), [x3, y3] = P('seoul');
      line(s, x0 + 0.2, y0 - 0.05, x1 - 0.15, y1 + 0.05, { color: C.yellow, w: 3.5, dash: 'dash' });
      line(s, x1 + 0.15, y1 + 0.05, x2 - 0.05, y2 - 0.08, { color: C.yellow, w: 3.5, dash: 'dash' });
      line(s, x2 + 0.1, y2 + 0.02, x3 - 0.15, y3 - 0.02, { color: C.yellow, w: 3.5, arrow: true }); }
    mark(s, 'labs');
    lab('beijing', '베이징', -0.3, -0.48);
    lab('seoul', '서울', 0.12, -0.12, { color: C.mint });
    lab('yellowsea', '황해', -0.25, 0.2, { color: C.sub, size: 14 });
    // 오른쪽 아래(지도 밖): 핵심 질문과 자료
    const rx = mx + mw + 0.35, rw = W - ML - rx;
    mark(s, 'k0');
    tx(s, '핵심 질문', rx, 2.1, rw, 0.4, { size: 16, color: C.mint, font: F.semi });
    tx(s, '어디에서,\n왜 그곳에서?', rx, 2.5, rw, 1.1, { size: 26, font: F.head, lsm: 1.1 });
    mark(s, 'k1');
    tx(s, '초점', rx, 3.85, rw, 0.4, { size: 16, color: C.mint, font: F.semi });
    tx(s, '위치 · 장소 · 분포\n**공간적 상호 작용**', rx, 4.25, rw, 0.9, { size: 19, lsm: 1.15 });
    mark(s, 'k2');
    tx(s, '자료', rx, 5.35, rw, 0.4, { size: 16, color: C.mint, font: F.semi });
    tx(s, '지도 · 지역 통계\n지리 정보 시스템(GIS)', rx, 5.75, rw, 0.9, { size: 19, lsm: 1.15 });
    plan(s, { auto: [['map', 'fade', 0]], clicks: [
      { cue: '황사 발원지', steps: [['src', 'zoom', 0]] },
      { cue: '이동 경로', steps: [['path', 'wipe', 0, { dir: 'l', dur: 1400 }], ['labs', 'fade', 900]] },
      { cue: '핵심 질문·초점·자료', steps: seqs(range('k', 3), 'float', 0, 280) },
    ] });
  }

  // 장소와 지역, 인문환경
  {
    const s = content({ part: 1, kicker: '01  개념 03  ·  더 알아보기', title: '장소와 지역', page: pg('k0103'),
      notes: '공간적 관점에서 꼭 구별할 말 두 개. 장소는 사람들의 경험과 감정이 담긴 공간이라 사람마다 의미가 달라. 지역은 공통된 특성을 가진 장소들이 모인 더 넓은 공간이야.\n그리고 공간적 관점은 산·강 같은 자연환경만 보는 게 아니야. 언어, 종교, 산업, 교통 같은 인문환경도 같이 봐. "자연환경만 탐구한다" 나오면 틀린 선지.' });
    const cols = [
      ['장소', '경험과 감정이 담겨 **의미가 부여된** 공간', '같은 곳도 사람마다 다르게 느낌', 'home-heart'],
      ['지역', '공통된 특성을 지닌 **여러 장소가 모인** 공간', '다른 지역과 구별되는 특성', 'map-2'],
    ];
    cols.forEach(([t, d, e, ic], i) => {
      const x = ML + i * (LW / 2 + 0.1), w = LW / 2 - 0.1;
      mark(s, `c${i}`);
      box(s, x, 2.0, w, 2.9, { line: C.mint, lw: 1.8 });
      icon(s, ic, 'mint', x + 0.3, 2.25, 0.7);
      tx(s, t, x + 1.15, 2.25, w - 1.3, 0.7, { size: 28, font: F.head, color: C.mint, valign: 'middle' });
      tx(s, d, x + 0.3, 3.15, w - 0.6, 0.95, { size: 19, lsm: 1.15 });
      tx(s, e, x + 0.3, 4.15, w - 0.6, 0.6, { size: 16, color: C.sub });
    });
    mark(s, 'hum');
    tx(s, '공간적 관점이 살피는 환경', ML, 5.3, LW, 0.45, { size: 18, color: C.sub, font: F.semi });
    tx(s, [r('자연환경', { font: F.head }), r('  +  '), r('인문환경', { font: F.head, color: C.yellow }), r('(언어·종교·산업·교통)', { size: 18, color: C.sub })], ML, 5.8, LW, 0.6, { size: 26 });
    mark(s, 'trap');
    tx(s, '"자연환경만 탐구한다" → 틀린 선지', ML, 6.65, LW, 0.5, { size: 20, color: C.pink, font: F.semi });
    plan(s, { clicks: [
      { cue: '장소', steps: [['c0', 'float', 0]] }, { cue: '지역', steps: [['c1', 'float', 0]] },
      { cue: '자연 + 인문환경', steps: [['hum', 'fade', 0], ['trap', 'float', 500]] },
    ] });
  }

  // 개념 04 사회적 관점
  {
    const s = content({ part: 1, kicker: '01  개념 04  ·  ●●● 최다 빈출', title: '사회적 관점', page: pg('k0104'),
      notes: '세 번째, 사회적 관점. 사회 구조와 제도가 개인의 생각과 행동에 어떤 영향을 주는지 봐.\n예를 들어 선거권 나이가 18세로 낮아진 뒤 청소년 정치 참여가 어떻게 달라졌는지 분석하는 거.\n자료는 설문, 통계, 면담, 참여 관찰. 그리고 이거 꼭 기억해. 정치, 경제도 사회적 관점에 들어가. "경제 문제라서 사회적 관점과 관계없다" 이러면 틀린 거야.' });
    mark(s, 'q'); icon(s, 'building-community', 'yellow', ML, 1.95, 0.8);
    bubble(s, '어떤 구조와 제도가 영향을 주었을까?', ML + 1.15, 1.9, LW - 1.15, 0.9, { color: C.yellow, size: 24, font: F.head, tail: 'l' });
    mark(s, 'sys');
    box(s, ML + 1.2, 3.15, LW - 2.4, 0.75, { line: C.yellow, lw: 2 });
    tx(s, '사회 구조 · 사회 제도', ML + 1.2, 3.15, LW - 2.4, 0.75, { size: 22, font: F.head, align: 'center', valign: 'middle', color: C.yellow });
    mark(s, 'arr');
    [0.25, 0.5, 0.75].forEach((f) => { const x = ML + LW * f; line(s, x, 3.95, x, 4.45, { color: C.yellow, w: 2.5, arrow: true }); });
    mark(s, 'ppl');
    [0.25, 0.5, 0.75].forEach((f) => icon(s, 'users', 'white', ML + LW * f - 0.32, 4.5, 0.64));
    tx(s, '개인의 생각과 행동, 사회현상', ML, 5.15, LW, 0.4, { size: 18, color: C.sub, align: 'center' });
    mark(s, 'ex');
    tx(s, [r('예시  ', { font: F.head, color: C.yellow }), r('선거권 나이가 18세로 낮아진 뒤 청소년의 정치 참여 변화 분석')], ML, 5.75, LW, 0.5, { size: 18 });
    tx(s, [r('자료  ', { font: F.head, color: C.yellow }), r('설문 조사 · 통계 분석 · 면담 · 참여 관찰')], ML, 6.25, LW, 0.5, { size: 18 });
    mark(s, 'stamp');
    box(s, ML + LW - 3.6, 6.85, 3.6, 0.6, { line: C.pink, lw: 2.5, rotate: -3 });
    tx(s, '정치·경제도 사회적 관점!', ML + LW - 3.6, 6.85, 3.6, 0.6, { size: 19, font: F.head, color: C.pink, align: 'center', valign: 'middle', rotate: -3 });
    plan(s, { auto: [['q', 'fade', 0]], clicks: [
      { cue: '구조·제도 → 개인', steps: [['sys', 'fade', 0], ['arr', 'wipe', 300, { dir: 't', dur: 400 }], ['ppl', 'fade', 650]] },
      { cue: '예시·자료', steps: [['ex', 'float', 0]] },
      { cue: '정치·경제', steps: [['stamp', 'zoom', 0, { from: 1.6 }], ['stamp', 'teeter', 500]] },
    ] });
  }

  // 개념 05 윤리적 관점
  {
    const s = content({ part: 1, kicker: '01  개념 05  ·  ●●● 최다 빈출', title: '윤리적 관점', page: pg('k0105'),
      notes: '네 번째, 윤리적 관점. "이것은 바람직한가?"\n앞의 세 관점이 주로 사실을 파악한다면, 윤리적 관점은 가치를 판단해. 출생률이 낮아졌다, 이건 사실 판단. 출생률 정책은 공정해야 한다, 이건 가치 판단.\n자율 주행 자동차가 사고 순간에 누구를 보호해야 하는가, 이런 질문이 윤리적 관점이야.' });
    mark(s, 'q'); icon(s, 'scale', 'orange', ML, 1.95, 0.8);
    bubble(s, '이것은 바람직한가?', ML + 1.15, 1.9, LW - 1.15, 0.9, { color: C.orange, size: 24, font: F.head, tail: 'l' });
    const cols = [['사실 판단', '참·거짓을 확인할 수 있음', '"출생률이 낮아졌음."', C.sub], ['가치 판단', '옳고 그름, 바람직함을 따짐', '"출생률 정책은 공정해야 함."', C.orange]];
    cols.forEach(([t, d, e, c], i) => {
      const x = ML + i * (LW / 2 + 0.1), w = LW / 2 - 0.1;
      mark(s, `c${i}`);
      box(s, x, 3.15, w, 2.15, { line: c, lw: i ? 2.5 : 1.5 });
      tx(s, t, x + 0.3, 3.3, w - 0.6, 0.55, { size: 26, font: F.head, color: c });
      tx(s, d, x + 0.3, 3.9, w - 0.6, 0.5, { size: 17, color: C.sub });
      tx(s, e, x + 0.3, 4.45, w - 0.6, 0.7, { size: 19, font: F.semi });
    });
    mark(s, 'arrow'); tx(s, '윤리적 관점 = **가치 판단**', ML + LW / 2 + 0.1, 5.4, LW / 2 - 0.1, 0.5, { size: 20, font: F.semi, align: 'center' });
    mark(s, 'ex');
    tx(s, [r('예시  ', { font: F.head, color: C.orange }), r('자율 주행 자동차가 사고 순간에 누구를 보호하도록 설계해야 할까?')], ML, 6.1, LW, 0.8, { size: 19, lsm: 1.15 });
    tx(s, [r('자료  ', { font: F.head, color: C.orange }), r('윤리 이론 · 도덕적 원칙')], ML, 6.9, LW, 0.45, { size: 19 });
    plan(s, { auto: [['q', 'fade', 0]], clicks: [
      { cue: '사실 판단', steps: [['c0', 'float', 0]] },
      { cue: '가치 판단', steps: [['c1', 'float', 0], ['arrow', 'fade', 400]] },
      { cue: '예시·자료', steps: [['ex', 'float', 0]] },
    ] });
  }

  // 개념 06 관점 구분하기(네 관점 한눈에)
  {
    const s = content({ part: 1, kicker: '01  개념 06  ·  ●●● 최다 빈출', title: '관점 구분하기', page: pg('k0106'), full: true,
      notes: '네 관점을 한 장에 모아 보자. 시험에서는 질문이나 탐구 활동을 주고 어떤 관점인지 고르게 해.\n이 단서어 표를 기억해. 변화·추이·역사 나오면 시간적, 분포·이동·지역 차이면 공간적, 제도·정책·통계면 사회적, 바람직한가·공정·책임이면 윤리적.' });
    const P4 = [
      ['시간적', 'hourglass', 'cyan', C.neon, '언제부터, 어떻게\n변해 왔을까?', '변화 · 추이 · 역사 · 배경 · 기원'],
      ['공간적', 'map-pin', 'mint', C.mint, '어디에서,\n왜 그곳일까?', '위치 · 분포 · 지역 차이 · 이동 · 교류'],
      ['사회적', 'building-community', 'yellow', C.yellow, '어떤 제도가\n영향을 주었을까?', '제도 · 법 · 정책 · 구조 · 통계 · 설문'],
      ['윤리적', 'scale', 'orange', C.orange, '이것은\n바람직한가?', '바람직한가 · 옳은가 · 공정 · 책임'],
    ];
    const cw = (FW - 0.45) / 4;
    P4.forEach(([t, ic, cn, c, q, kw], i) => {
      const x = ML + i * (cw + 0.15);
      mark(s, `p${i}`);
      box(s, x, 1.95, cw, 3.15, { line: c, lw: 2 });
      icon(s, ic, cn, x + cw / 2 - 0.4, 2.15, 0.8);
      tx(s, `${t} 관점`, x, 3.05, cw, 0.5, { size: 24, font: F.head, color: c, align: 'center' });
      tx(s, q, x + 0.15, 3.65, cw - 0.3, 1.2, { size: 19, font: F.med, align: 'center', lsm: 1.15 });
      mark(s, `k${i}`);
      tx(s, '단서어', x, 5.35, cw, 0.4, { size: 15, color: C.dim, align: 'center', font: F.semi });
      tx(s, kw, x + 0.1, 5.75, cw - 0.2, 1.1, { size: 18, align: 'center', lsm: 1.2, font: F.semi });
    });
    plan(s, { auto: seqs(range('p', 4), 'float', 0, 200), clicks: [{ cue: '단서어', steps: seqs(range('k', 4), 'fade', 0, 250) }] });
  }

  // 함정: 소재가 아니라 초점
  {
    const s = content({ part: 1, kicker: '01  개념 06  ·  비교', title: '소재가 아니라 초점을 보자!', page: pg('s01'),
      notes: '가장 많이 틀리는 이유: 소재만 보고 고르는 거야. "고령화"라는 같은 소재로 네 관점이 다 나와.\n연도별 추이면 시간적, 도시와 농촌 차이면 공간적, 연금 제도면 사회적, 부양은 누구 책임이어야 하나면 윤리적.\n그리고 "제도"라는 말이 보인다고 무조건 사회적 아니야. 제도의 효과를 분석하면 사회적, 제도가 공정한지 평가하면 윤리적.' });
    mark(s, 'c'); box(s, ML, 2.0, 2.2, 3.7, { line: C.white, lw: 2 });
    tx(s, '고령화', ML, 2.0, 2.2, 3.7, { size: 30, font: F.head, align: 'center', valign: 'middle' });
    const L = [['고령 인구의 연도별 추이', '시간적', C.neon], ['도시와 농촌의 고령화 차이', '공간적', C.mint], ['노인 복지·연금 제도의 효과', '사회적', C.yellow], ['노부모 부양은 누구의 책임?', '윤리적', C.orange]];
    L.forEach(([t, v, c], i) => {
      const y = 2.05 + i * 0.92;
      mark(s, `l${i}`);
      line(s, ML + 2.25, y + 0.32, ML + 2.75, y + 0.32, { color: c, w: 2.5, arrow: true });
      tx(s, t, ML + 2.85, y, 3.6, 0.64, { size: 19, valign: 'middle', font: F.med });
      tx(s, v, ML + 6.45, y, 1.3, 0.64, { size: 21, font: F.head, color: c, valign: 'middle' });
    });
    mark(s, 'trap');
    tx(s, '"제도"가 보이면 무조건 사회적?', ML, 6.0, LW, 0.5, { size: 21, font: F.head, color: C.pink });
    tx(s, '제도의 효과를 **분석** → 사회적  /  제도가 옳은지 **평가** → 윤리적', ML, 6.55, LW, 0.5, { size: 19 });
    plan(s, { auto: [['c', 'fade', 0]], clicks: [
      { cue: '네 가지 질문', steps: seqs(range('l', 4), 'wipe', 0, 350, { dir: 'l', dur: 400 }) },
      { cue: '제도 함정', steps: [['trap', 'float', 0]] },
    ] });
  }

  // 기출 선지 O/X (01)
  oxSlide(content, { part: 1, kicker: '01  기출 선지 O/X', page: pg('k0106'), items: [
    ['개방적 사고는 선입견과 편견에서 벗어나 사실과 논리에 따라 판단하는 사고이다.', 'X', '객관적 사고에 대한 설명임.'],
    ['도시와 농촌의 고령 인구 비율 차이를 지도로 비교하는 것은 시간적 관점의 탐구이다.', 'X', '지역 사이의 차이 → 공간적 관점'],
    ['물가 상승에 대응하는 정부 정책을 조사하는 것은 사회적 관점과 관계없다.', 'X', '정치·경제도 사회적 관점에 포함됨.'],
    ['일회용품 사용을 줄여야 할 개인의 책임을 묻는 것은 윤리적 관점의 질문이다.', 'O', ''],
  ], notes: '기출 선지를 바꿔 쓴 문장이야. 먼저 O인지 X인지 손으로 표시해 봐. 30초 줄게.' });

  // 자료 해석 연습: 질문 분류표
  {
    const s = content({ part: 1, kicker: '01  자료 해석 연습', title: '질문으로 관점 구분하기', page: pg('k0106'),
      notes: '학평에서 자주 나오는 표 문제야. A~C는 공간적, 사회적, 윤리적 관점 중 하나.\n요령: "예"가 하나뿐인 질문부터 봐. 첫 질문에서 "예"인 A가 사회적. 두 번째 질문에서 "예"인 C가 공간적. 남은 B가 윤리적.\n그러면 "B는 도덕적 가치 판단을 중시한다"는 옳은 선지가 되는 거지.' });
    mark(s, 'stem'); tx(s, 'A~C는 공간적, 사회적, 윤리적 관점 중 하나임.', ML, 1.85, LW, 0.45, { size: 19, color: C.sub });
    const rowsT = [['질문', 'A', 'B', 'C'], ['사회 제도가 개인에게 미치는 영향에 주목하는가?', '예', '아니요', '아니요'], ['현상이 나타나는 장소와 분포에 주목하는가?', '아니요', '아니요', '예']];
    const cw = [4.6, 1.05, 1.05, 1.05], x0 = ML, y0 = 2.45, rh = 0.8;
    mark(s, 'tbl');
    rowsT.forEach((row, ri) => {
      let x = x0;
      row.forEach((v, ci) => {
        box(s, x, y0 + ri * rh, cw[ci], rh, { line: C.line, lw: 1.2 });
        tx(s, v, x + 0.12, y0 + ri * rh, cw[ci] - 0.24, rh, { size: ri === 0 ? 18 : 17, font: ri === 0 ? F.head : F.med, align: ci ? 'center' : 'left', valign: 'middle', color: ri === 0 ? C.neon : C.white, lsm: 1.05 });
        x += cw[ci];
      });
    });
    const colX = (ci) => x0 + cw.slice(0, ci).reduce((a, b) => a + b, 0);
    mark(s, 'o1'); s.addShape('ellipse', { x: colX(1) + 0.15, y: y0 + rh + 0.1, w: cw[1] - 0.3, h: rh - 0.2, fill: { type: 'none' }, line: { color: C.yellow, width: 3 } });
    mark(s, 'o2'); s.addShape('ellipse', { x: colX(3) + 0.15, y: y0 + 2 * rh + 0.1, w: cw[3] - 0.3, h: rh - 0.2, fill: { type: 'none' }, line: { color: C.yellow, width: 3 } });
    const st = [['A = 사회적 관점', '첫 질문에만 "예"', C.yellow], ['C = 공간적 관점', '둘째 질문에만 "예"', C.mint], ['B = 윤리적 관점', '남은 하나 → 가치 판단 중시', C.orange]];
    st.forEach(([t, d, c], i) => {
      mark(s, `s${i}`);
      tx(s, [r(t, { font: F.head, color: c }), r(`   ${d}`, { color: C.sub, size: 18 })], ML, 5.15 + i * 0.62, LW, 0.55, { size: 23 });
    });
    plan(s, { auto: [['stem', 'fade', 0], ['tbl', 'fade', 150]], clicks: [
      { cue: 'A 찾기', steps: [['o1', 'wheel', 0], ['s0', 'float', 450]] },
      { cue: 'C 찾기', steps: [['o2', 'wheel', 0], ['s1', 'float', 450]] },
      { cue: 'B는 남은 것', steps: [['s2', 'float', 0]] },
    ] });
  }

  // 02 생각 열기: 코끼리 만지기
  {
    const s = content({ part: 1, kicker: '02  생각 열기', title: '이것은 무엇일까?', page: pg('k0202'),
      notes: '앞을 못 보는 사람 넷이 어떤 동물을 만지고 말해. (클릭하며 하나씩)\n"벽 같아!" "기둥 같아!" "밧줄 같아!" "커다란 부채 같아!"\n정답은? (클릭) 코끼리야. 다들 일부만 만지고 전체를 안다고 한 거지. 이걸 군맹무상이라고 해.\n사회현상도 마찬가지야. 한 관점으로만 보면 코끼리 다리만 만지는 거야.' });
    const B = [['배를 만진 사람', '"벽 같아!"'], ['다리를 만진 사람', '"기둥 같아!"'], ['꼬리를 만진 사람', '"밧줄 같아!"'], ['귀를 만진 사람', '"커다란 부채 같아!"']];
    B.forEach(([w, t], i) => {
      const x = ML + (i % 2) * (LW / 2 + 0.1), y = 2.0 + Math.floor(i / 2) * 1.55, bw = LW / 2 - 0.1;
      mark(s, `b${i}`);
      tx(s, w, x, y, bw, 0.4, { size: 16, color: C.sub, font: F.semi });
      bubble(s, t, x, y + 0.45, bw, 0.85, { color: C.line, size: 24, font: F.head, tail: 'b', align: 'center' });
    });
    mark(s, 'ans');
    tx(s, [r('정답은 '), r('코끼리', { font: F.head, color: C.yellow })], ML, 5.25, LW, 0.6, { size: 30 });
    tx(s, [r('군맹무상(群盲撫象)', { font: F.head, color: C.neon }), r('  부분만 보고 전체를 판단하면 잘못 이해하게 됨.')], ML, 6.0, LW, 0.8, { size: 19, lsm: 1.15 });
    plan(s, { clicks: [
      ...range('b', 4).map((g, i) => ({ cue: ['벽', '기둥', '밧줄', '부채'][i], steps: [[g, 'zoom', 0]] })),
      { cue: '정답 코끼리', steps: [['ans', 'float', 0]] },
    ] });
  }

  // 02 개념 01·02 통합적 관점의 의미와 필요성
  {
    const s = content({ part: 1, kicker: '02  개념 01·02  ·  ●●○ 빈출', title: '통합적 관점의 의미와 필요성', page: pg('k0201'), full: true,
      notes: '그래서 필요한 게 통합적 관점이야. 시간적, 공간적, 사회적, 윤리적 관점을 종합해서 균형 있게 보는 것.\n왜 필요할까? 오늘날 사회현상에는 사실의 문제랑 가치의 문제가 섞여 있고, 여러 요인이 복잡하게 얽혀 있거든.\n그래서 통합적 관점으로 봐야 정확하게 이해하고, 근본적인 해결책을 찾을 수 있어.\n함정 하나: 학문을 더 잘게 나누고 전문화하면 통합적 관점이 생길까? 아니야. 오히려 경계를 넘어 여러 학문을 같이 써야 해.' });
    const cx = ML + 2.6, cy = 4.35;
    const P4 = [['시간적', C.neon, -1, -1], ['공간적', C.mint, 1, -1], ['사회적', C.yellow, -1, 1], ['윤리적', C.orange, 1, 1]];
    P4.forEach(([t, c, sx, sy], i) => {
      mark(s, `p${i}`);
      const x = cx + sx * 1.65 - 0.85, y = cy + sy * 1.25 - 0.4;
      box(s, x, y, 1.7, 0.8, { line: c, lw: 2 });
      tx(s, t, x, y, 1.7, 0.8, { size: 21, font: F.head, color: c, align: 'center', valign: 'middle' });
      mark(s, `a${i}`); line(s, cx + sx * 0.9, cy + sy * 0.78, cx + sx * 0.55, cy + sy * 0.45, { color: c, w: 2.5, arrow: true });
    });
    mark(s, 'core');
    s.addShape('ellipse', { x: cx - 0.95, y: cy - 0.6, w: 1.9, h: 1.2, fill: { type: 'none' }, line: { color: C.white, width: 2.5 } });
    tx(s, '통합적\n관점', cx - 0.95, cy - 0.6, 1.9, 1.2, { size: 20, font: F.head, align: 'center', valign: 'middle', lsm: 1.05 });
    const rx = ML + 5.9, rw = W - ML - rx;
    mark(s, 'w');
    tx(s, '왜 필요할까?', rx, 2.0, rw, 0.5, { size: 20, color: C.sub, font: F.semi });
    tx(s, '사회현상 = **사실의 문제 + 가치의 문제**\n여러 요인이 복잡하게 얽혀 있음.', rx, 2.5, rw, 1.0, { size: 20, lsm: 1.2 });
    const N = ['복잡한 현상을 **정확하고 깊이** 이해', '**근본적이고 다각적인** 해결 방안', '인간과 세상을 보는 **통찰력**'];
    N.forEach((t, i) => { mark(s, `n${i}`); tx(s, [r(`${i + 1}  `, { font: F.head, color: C.neon }), ...rich(t)], rx, 3.85 + i * 0.62, rw, 0.55, { size: 20 }); });
    mark(s, 'trap');
    tx(s, '학문을 더 잘게 나누면 통합적 관점이 생김 → **X**', rx, 6.0, rw, 0.9, { size: 19, color: C.pink, font: F.semi, hl: C.pink, lsm: 1.15 });
    plan(s, { auto: [...seqs(range('p', 4), 'fade', 0, 150)], clicks: [
      { cue: '네 관점을 종합', steps: [...seqs(range('a', 4), 'fade', 0, 100), ['core', 'zoom', 450, { from: 0.4 }]] },
      { cue: '필요한 이유', steps: [['w', 'fade', 0], ...seqs(range('n', 3), 'float', 400, 300)] },
      { cue: '함정', steps: [['trap', 'float', 0]] },
    ] });
  }

  // 02 개념 03 통합적 탐구의 과정
  {
    const s = content({ part: 1, kicker: '02  개념 03  ·  ●○○ 기본 개념', title: '통합적 탐구의 과정', page: pg('k0203'), full: true,
      notes: '통합적 탐구는 네 단계야. 주제 선정, 계획 수립, 자료 수집 및 분석, 해결 방안 모색 및 선정.\n시험 포인트 두 개. 관점별 탐구 질문은 언제 만들어? 계획 수립 단계! 자료 단계 아니야.\n그리고 방안 고를 때는 적합성이랑 실현 가능성을 같이 따져.' });
    const ST = [['target', '탐구 주제 및\n목적 선정', '통합적 관점이 필요한\n사회현상을 주제로'], ['list-details', '탐구 계획 수립', '**관점별 탐구 질문**을\n만들고 자료 계획'], ['chart-dots', '자료 수집 및\n분석', '관점별 자료를 비교·분석\n→ 연관성을 찾아 종합'], ['bulb', '해결 방안\n모색 및 선정', '적합성 + **실현 가능성**\n→ 보고서']];
    const bw = (FW - 3 * 0.5) / 4;
    ST.forEach(([ic, t, d], i) => {
      const x = ML + i * (bw + 0.5);
      mark(s, `s${i}`);
      tx(s, `${i + 1}단계`, x, 2.0, bw, 0.4, { size: 16, color: C.dim, font: F.semi, align: 'center' });
      box(s, x, 2.45, bw, 1.6, { line: i === 1 ? C.yellow : C.neon, lw: i === 1 ? 3 : 2 });
      icon(s, ic, i === 1 ? 'yellow' : 'cyan', x + bw / 2 - 0.3, 2.6, 0.6);
      tx(s, t, x, 3.25, bw, 0.75, { size: 19, font: F.head, align: 'center', valign: 'middle', lsm: 1.05 });
      tx(s, d, x + 0.05, 4.25, bw - 0.1, 1.0, { size: 16, color: C.sub, align: 'center', lsm: 1.2 });
      if (i < 3) { mark(s, `a${i}`); line(s, x + bw + 0.07, 3.25, x + bw + 0.43, 3.25, { color: C.dim, w: 2.5, arrow: true }); }
    });
    mark(s, 'pt');
    box(s, ML, 5.65, LW, 1.35, { line: C.yellow, lw: 2 });
    tx(s, '관점별 질문은 **"탐구 계획 수립"** 단계에서 만듦.\n모은 자료를 비교·분석하면 "자료 수집 및 분석" 단계.', ML + 0.3, 5.65, LW - 0.6, 1.35, { size: 19, valign: 'middle', lsm: 1.25 });
    plan(s, { auto: [['s0', 'fade', 0]], clicks: [
      { cue: '네 단계', steps: [['a0', 'wipe', 0, { dir: 'l', dur: 300 }], ['s1', 'fade', 250], ['a1', 'wipe', 700, { dir: 'l', dur: 300 }], ['s2', 'fade', 950], ['a2', 'wipe', 1400, { dir: 'l', dur: 300 }], ['s3', 'fade', 1650]] },
      { cue: '질문 만드는 단계', steps: [['pt', 'float', 0]] },
    ] });
  }

  // 02 개념 04 통합적 탐구의 실제: 폭염
  {
    const s = content({ part: 1, kicker: '02  개념 04  ·  ●●● 최다 빈출', title: '여름철 폭염 피해, 네 관점으로', page: pg('k0204'),
      notes: '실제로 해 보자. 주제는 여름철 폭염 피해.\n시간적: 폭염 일수가 어떻게 변해 왔나. 공간적: 피해는 어느 지역에 몰리나, 열섬이 심한 곳은. 사회적: 무더위 쉼터, 야외 노동자 휴식 제도는 충분한가. 윤리적: 냉방이 어려운 취약 계층에 사회는 어떤 책임을 져야 하나.\n이걸 종합하면 쉼터 확대, 노동 보호 강화, 에너지 복지 지원처럼 여러 측면을 담은 해결책이 나와. 이게 통합적 탐구야.' });
    const R = [['시간적', C.neon, '최근 수십 년 동안 폭염 일수는 어떻게 변해 왔을까?'], ['공간적', C.mint, '폭염 피해는 어느 지역에 집중될까? 도시 열섬이 심한 곳은?'], ['사회적', C.yellow, '무더위 쉼터, 야외 노동자 휴식 보장 제도는 충분할까?'], ['윤리적', C.orange, '냉방이 어려운 취약 계층을 위해 사회는 어떤 책임을 져야 할까?']];
    R.forEach(([t, c, q], i) => {
      const y = 1.95 + i * 0.98;
      mark(s, `r${i}`);
      tx(s, t, ML, y, 1.25, 0.85, { size: 21, font: F.head, color: c, valign: 'middle' });
      line(s, ML + 1.3, y + 0.1, ML + 1.3, y + 0.75, { color: c, w: 3 });
      tx(s, q, ML + 1.5, y, LW - 1.5, 0.85, { size: 19, valign: 'middle', lsm: 1.15 });
    });
    mark(s, 'sum');
    line(s, ML, 6.0, ML + LW, 6.0, { color: C.line, w: 1.2 });
    tx(s, '종합하면', ML, 6.15, 1.6, 0.5, { size: 18, color: C.sub, font: F.semi });
    tx(s, '쉼터 확대 + 노동 보호 강화 + 에너지 복지 지원', ML + 1.6, 6.1, LW - 1.6, 0.6, { size: 21, font: F.head, color: C.yellow });
    plan(s, { clicks: [...range('r', 4).map((g, i) => ({ cue: ['시간적', '공간적', '사회적', '윤리적'][i], steps: [[g, 'float', 0]] })), { cue: '종합', steps: [['sum', 'wipe', 0, { dir: 'l', dur: 600 }]] }] });
  }

  // Ⅰ 한 장 정리
  {
    const s = content({ part: 1, kicker: 'Ⅰ단원 정리', title: '한 장 정리', page: `MINIMAP ${PG.s01}쪽 · ${PG.s02}쪽`, full: true,
      notes: 'Ⅰ단원 정리. 네 관점의 질문과 자료, 통합적 관점의 뜻, 탐구 4단계.\n이건 MINIMAP 11쪽, 19쪽 한 장 정리에 그대로 있어. 쉬는 시간 끝나고 Ⅱ단원 간다.' });
    const L = [
      ['시간적 관점', '시대적 배경·역사적 맥락 / 사료 → 미래 예측', C.neon],
      ['공간적 관점', '위치·분포·공간적 상호 작용 / 지도·GIS', C.mint],
      ['사회적 관점', '사회 구조·제도의 영향 / 설문·통계·면담 (정치·경제 포함)', C.yellow],
      ['윤리적 관점', '도덕적 가치로 평가하는 가치 판단 / "바람직한가?"', C.orange],
      ['통합적 관점', '네 관점을 종합 → 근본적·다각적 해결 방안', C.white],
      ['탐구 과정', '주제 선정 → 계획 수립(질문) → 자료 수집·분석 → 방안 선정', C.white],
    ];
    L.forEach(([t, d, c], i) => {
      const y = 1.95 + i * 0.85;
      mark(s, `l${i}`);
      tx(s, t, ML, y, 2.4, 0.7, { size: 22, font: F.head, color: c, valign: 'middle' });
      tx(s, d, ML + 2.5, y, FW - 2.5, 0.7, { size: 20, valign: 'middle' });
      line(s, ML, y + 0.78, ML + FW, y + 0.78, { color: C.line, w: 0.8 });
    });
    plan(s, { auto: seqs(range('l', 6), 'fade', 0, 160) });
  }

  // 쉬는 시간
  breakSlide(newSlide, 1, '10:50', '다음은 Ⅱ단원  03 행복의 기준과 의미');

  // ════════════════════ (견본) Ⅱ-03 사상가 한 장 ════════════════════
  section('Ⅱ-03 행복의 기준과 의미 (견본)');
  // 소크라테스와 아리스토텔레스
  {
    const s = content({ part: 2, kicker: '03  개념 02  ·  ●●● 최다 빈출', title: '소크라테스와 아리스토텔레스', page: pg('k0302'), full: true,
      notes: '고대 그리스 두 사람. 소크라테스는 "검토하지 않는 삶은 살 가치가 없다." 참된 앎이 있으면 덕을 실천하고, 덕이 있으면 행복해. 앎, 덕, 행복이 하나야. 지덕복합일.\n아리스토텔레스는 행복을 최고선, 궁극적 목적이라고 했어. 인간만의 기능인 이성을 덕에 따라 평생 탁월하게 발휘하는 활동이 행복이야.\n차이점! 소크라테스는 알면 실천한다고 봤지만, 아리스토텔레스는 알기만 해선 부족하고 반복된 실천, 습관이 있어야 한다고 봤어.\n2028 수능 예시문항 1번이 아리스토텔레스였어.' });
    const half = FW / 2 - 0.15;
    const T2 = [
      { id: 'socrates', name: '소크라테스', c: C.yellow, q: '검토하지 않는 삶은\n살 가치가 없다.', kw: ['지덕복합일: 앎 → 덕 → 행복', '무지의 자각, 성찰하는 삶', '부와 명예보다 영혼을 돌봄'] },
      { id: 'aristotle', name: '아리스토텔레스', c: C.neon, q: '제비 한 마리가\n봄을 만들지 못한다.', kw: ['행복 = 최고선(궁극적 목적)', '이성을 덕에 따라 발휘하는 활동', '품성적 덕은 습관으로 · 중용'] },
    ];
    T2.forEach((t, i) => {
      const x = ML + i * (half + 0.3);
      mark(s, `f${i}`); face_(s, t.id, x, 1.95, 1.75);
      tx(s, t.name, x + 1.95, 1.95, half - 1.95, 0.5, { size: 24, font: F.head, color: t.c });
      mark(s, `q${i}`); bubble(s, t.q, x + 1.95, 2.5, half - 1.95, 1.2, { color: t.c, size: 19, font: F.semi, tail: 'l' });
      mark(s, `k${i}`);
      t.kw.forEach((k, j) => { dot(s, i ? 'cyan' : 'yellow', x + 0.15, 4.35 + j * 0.62, 0.22); tx(s, k, x + 0.4, 4.15 + j * 0.62, half - 0.4, 0.42, { size: 19, font: F.med }); });
    });
    mark(s, 'vs');
    box(s, ML, 6.25, FW, 0.95, { line: C.white, lw: 1.5 });
    tx(s, [r('차이  ', { font: F.head, color: C.yellow }), r('소크라테스: '), r('알면', { font: F.head }), r(' 덕을 실천함.    아리스토텔레스: 알기만으로는 부족, '), r('반복된 실천(습관)', { font: F.head, color: C.neon }), r('이 필요함.')], ML + 0.25, 6.25, FW - 0.5, 0.95, { size: 19, valign: 'middle' });
    plan(s, { auto: [['f0', 'fade', 0], ['f1', 'fade', 150]], clicks: [
      { cue: '소크라테스', steps: [['q0', 'zoom', 0], ['k0', 'float', 400]] },
      { cue: '아리스토텔레스', steps: [['q1', 'zoom', 0], ['k1', 'float', 400]] },
      { cue: '차이', steps: [['vs', 'wipe', 0, { dir: 'l', dur: 600 }]] },
    ] });
  }
  // 아리스토텔레스의 중용
  {
    const s = content({ part: 2, kicker: '03  개념 02  ·  아리스토텔레스', title: '아리스토텔레스의 중용', page: pg('k0302'),
      notes: '아리스토텔레스의 중용. 용기를 예로 들면, 모자라면 비겁, 지나치면 만용이야. 그 사이 알맞은 게 용기.\n주의! 중용은 산술적인 한가운데가 아니야. 상황에 맞는 마땅한 때, 마땅한 방식이야.\n그리고 이런 품성적인 덕은 좋은 행동을 되풀이하는 습관으로 길러져. 지성적인 덕(지혜)은 교육으로 길러지고. 이 구분 시험에 나와.' });
    mark(s, 'axis'); line(s, ML + 0.2, 3.3, ML + LW - 0.2, 3.3, { color: C.dim, w: 3 });
    const pts = [['비겁', '모자람', 0.1, C.pink], ['용기', '중용', 0.5, C.yellow], ['만용', '지나침', 0.9, C.pink]];
    pts.forEach(([t, d, f, c], i) => {
      mark(s, `p${i}`);
      const cx = ML + LW * f;
      dot(s, i === 1 ? 'yellow' : 'pink', cx, 3.3, i === 1 ? 0.55 : 0.4);
      tx(s, t, cx - 1.0, 2.35, 2.0, 0.6, { size: i === 1 ? 32 : 26, font: F.head, color: c, align: 'center' });
      tx(s, d, cx - 1.0, 3.65, 2.0, 0.45, { size: 18, color: C.sub, align: 'center' });
    });
    mark(s, 'note'); tx(s, '산술적인 한가운데가 아니라, 상황에 **마땅한** 때·대상·방식', ML, 4.4, LW, 0.5, { size: 19, align: 'center' });
    const D = [['품성적 덕', '용기·절제', '**습관**(반복된 실천)', C.yellow], ['지성적 덕', '지혜', '**교육**과 오랜 경험', C.neon]];
    D.forEach(([t, e, how, c], i) => {
      const x = ML + i * (LW / 2 + 0.1), w = LW / 2 - 0.1;
      mark(s, `d${i}`);
      box(s, x, 5.2, w, 1.75, { line: c, lw: 2 });
      tx(s, [r(t, { font: F.head, color: c }), r(`  ${e}`, { size: 17, color: C.sub })], x + 0.25, 5.35, w - 0.5, 0.5, { size: 22 });
      tx(s, [r('← ', { color: c, font: F.head }), ...rich(how)], x + 0.25, 6.0, w - 0.5, 0.6, { size: 21 });
    });
    plan(s, { auto: [['axis', 'wipe', 0, { dir: 'l', dur: 600 }]], clicks: [
      { cue: '모자람·지나침', steps: [['p0', 'zoom', 0], ['p2', 'zoom', 250]] },
      { cue: '중용', steps: [['p1', 'drop', 0, { by: 0.2 }], ['note', 'fade', 500]] },
      { cue: '덕 두 가지', steps: [['d0', 'float', 0], ['d1', 'float', 300]] },
    ] });
  }

  // ════════════════════ (견본) 문제 풀이 한 문항 ════════════════════
  section('문제 풀이 (견본)');
  problemSlide(content, {
    part: 4, kicker: 'Ⅰ단원  난이도별 기출 변형  5번  ·  상', page: `MINIMAP ${PG.x01 + 1}쪽`,
    stem: '다음은 "고령화"를 주제로 학생들이 모은 자료 (가)~(라)이다. 이에 대한 설명으로 옳은 것만을 <보기>에서 고른 것은?',
    rows: [['(가)', '1990년 이후 우리나라 65세 이상 인구 비율이 해마다 어떻게 달라졌는지 보여 주는 그래프'], ['(나)', '도시와 농촌의 65세 이상 인구 비율을 비교한 지도'], ['(다)', '기초 연금 제도가 노인의 생활에 준 영향을 조사한 보고서'], ['(라)', '노부모 부양을 가족과 사회 중 누가 책임지는 것이 바람직한지 토론한 기록']],
    tags: ['시간적', '공간적', '사회적', '윤리적'],
    bogi: ['(가)는 현상의 시간적 변화에 주목한 자료이다.', '(나)를 통해 농촌의 고령화가 도시보다 심한 까닭이 부양 의식의 변화임을 알 수 있다.', '(다)는 사회 제도가 개인의 삶에 미치는 영향에 주목한 자료이다.', '(라)는 바람직한 부양 책임을 따지므로 윤리적 관점과 관련이 있다.'],
    bogiOX: ['O', 'X', 'O', 'O'],
    choices: ['ㄱ, ㄴ', 'ㄱ, ㄷ', 'ㄴ, ㄹ', 'ㄱ, ㄷ, ㄹ', 'ㄴ, ㄷ, ㄹ'], answer: 4,
    why: 'ㄴ. 분포 지도 한 장으로는 까닭을 알 수 없음. 농촌 고령화의 주된 까닭은 젊은 층이 도시로 떠난 이촌향도.',
    notes: '오늘 배운 거 그대로야. 먼저 (가)~(라)가 각각 어떤 관점인지부터 붙여 봐.\n(클릭) 시간적, 공간적, 사회적, 윤리적. 그다음 보기 하나씩.\nㄴ이 함정이야. 지도는 어디가 더 심한지는 보여 주지만 "왜"는 못 보여 줘. 그리고 농촌 고령화는 부양 의식 때문이 아니라 젊은 사람들이 도시로 떠나서야. 정답 ④.',
  });
}

// ── 대단원 구분 화면 ──
function divider(newSlide, part, no, title, units, pages, notes) {
  const s = newSlide({ part });
  mark(s, 'no'); tx(s, `대단원 ${no}`, ML, 1.6, 8, 0.6, { size: 26, color: C.neon, font: F.semi, cs: 1 });
  mark(s, 'ti'); tx(s, title, ML, 2.25, 11, 1.3, { size: 60, font: F.head });
  mark(s, 'ln'); line(s, ML, 3.75, ML + 6.5, 3.75, { color: C.neon, w: 2 });
  units.forEach((u, i) => { mark(s, `u${i}`); tx(s, u, ML, 4.1 + i * 0.62, 11, 0.5, { size: 24, font: F.med, color: C.sub }); });
  mark(s, 'pg'); tx(s, pages, ML, 4.25 + units.length * 0.62, 6, 0.4, { size: 16, color: C.dim });
  s.notes = notes || '';
  plan(s, { auto: [['no', 'fade', 0], ['ti', 'float', 150], ['ln', 'wipe', 450, { dir: 'l', dur: 600 }], ...seqs(range('u', units.length), 'fade', 700, 200), ['pg', 'fade', 1100]] });
}

// ── 쉬는 시간 ──
function breakSlide(newSlide, part, at, next) {
  const s = newSlide({ part });
  mark(s, 'a'); icon(s, 'coffee', 'mint', W / 2 - 0.6, 2.0, 1.2);
  mark(s, 'b'); tx(s, '10분 쉬자!', 0, 3.4, W, 1.0, { size: 54, font: F.head, align: 'center' });
  mark(s, 'c'); tx(s, [r(at, { font: F.head, color: C.yellow }), r('에 다시 시작')], 0, 4.55, W, 0.6, { size: 26, align: 'center' });
  mark(s, 'd'); tx(s, next, 0, 5.4, W, 0.5, { size: 20, color: C.sub, align: 'center' });
  s.notes = '쉬는 시간. 화장실 다녀오고, 물 마시고.';
  plan(s, { auto: [['a', 'zoom', 0], ['b', 'float', 200], ['c', 'fade', 500], ['d', 'fade', 700]] });
}

// ── 기출 선지 O/X: 문장 넷, 클릭마다 하나씩 O/X와 이유 ──
function oxSlide(content, { part, kicker, page, items, notes }) {
  const s = content({ part, kicker, page, title: '기출 선지, O일까 X일까?', notes });
  items.forEach(([t, v, why], i) => {
    const y = 1.95 + i * 1.33;
    mark(s, `t${i}`);
    tx(s, `${i + 1}`, ML, y, 0.45, 0.5, { size: 22, font: F.head, color: C.neon });
    tx(s, t, ML + 0.5, y, LW - 1.5, 0.82, { size: 20, lsm: 1.15, font: F.med });
    mark(s, `m${i}`); oxMark(s, v, ML + LW - 0.45, y + 0.38, 0.6);
    if (why) tx(s, why, ML + 0.5, y + 0.82, LW - 1.5, 0.42, { size: 17, color: C.pink, font: F.semi });
  });
  plan(s, { auto: seqs(range('t', items.length), 'fade', 0, 120), clicks: items.map((_, i) => ({ cue: `${i + 1}번 ${items[i][1]}`, steps: [[`m${i}`, items[i][1] === 'O' ? 'wheel' : 'zoom', 0, items[i][1] === 'O' ? {} : { from: 1.6 }]] })) });
}

// ── 문제 한 문항: 발문 + 자료 + <보기> + 선지. 클릭: 자료에 관점 붙이기 → 보기 O/X → 정답 동그라미 → 해설 ──
function problemSlide(content, P) {
  const s = content({ part: P.part, kicker: P.kicker, page: P.page, full: true, notes: P.notes });
  tx(s, P.stem, ML, 0.85, FW, 0.85, { size: 20, font: F.semi, lsm: 1.15 });
  // 자료(왼쪽)
  const lw = 6.15;
  P.rows.forEach(([k, v], i) => {
    const y = 1.95 + i * 0.92;
    tx(s, k, ML, y, 0.7, 0.8, { size: 17, font: F.head, color: C.neon });
    tx(s, v, ML + 0.7, y, lw - 0.7 - 1.0, 0.85, { size: 16, lsm: 1.12 });
    mark(s, `g${i}`); tx(s, P.tags[i], ML + lw - 1.0, y, 1.0, 0.5, { size: 18, font: F.head, color: C.yellow, align: 'right' });
    mark(s, null);
  });
  // <보기>(오른쪽)
  const bx = ML + lw + 0.3, bw = W - ML - bx;
  box(s, bx, 1.9, bw, 3.75, { line: C.line, lw: 1.2 });
  tx(s, '< 보 기 >', bx, 1.98, bw, 0.36, { size: 15, color: C.sub, align: 'center' });
  const ga = 'ㄱㄴㄷㄹ';
  P.bogi.forEach((b, i) => {
    const y = 2.38 + i * 0.8;
    tx(s, `${ga[i]}.`, bx + 0.15, y, 0.4, 0.4, { size: 16, font: F.head });
    tx(s, b, bx + 0.5, y, bw - 1.2, 0.78, { size: 15, lsm: 1.12 });
    mark(s, `o${i}`); oxMark(s, P.bogiOX[i], bx + bw - 0.38, y + 0.3, 0.42); mark(s, null);
  });
  // 선지
  const cw = FW / 5, cy = 5.95;
  P.choices.forEach((c, i) => tx(s, `${'①②③④⑤'[i]} ${c}`, ML + i * cw, cy, cw, 0.5, { size: 20, font: F.semi }));
  mark(s, 'ans'); s.addShape('ellipse', { x: ML + (P.answer - 1) * cw - 0.12, y: cy - 0.1, w: 0.62, h: 0.62, fill: { type: 'none' }, line: { color: C.yellow, width: 4 } });
  mark(s, 'why'); tx(s, [r(`정답 ${'①②③④⑤'[P.answer - 1]}   `, { font: F.head, color: C.yellow }), r(P.why)], ML, 6.7, FW, 0.8, { size: 18, lsm: 1.15 });
  plan(s, { clicks: [
    { cue: '자료의 관점', steps: seqs(range('g', P.rows.length), 'zoom', 0, 250) },
    ...P.bogi.map((_, i) => ({ cue: `보기 ${ga[i]}`, steps: [[`o${i}`, P.bogiOX[i] === 'O' ? 'wheel' : 'zoom', 0]] })),
    { cue: '정답', steps: [['ans', 'wheel', 0], ['why', 'fade', 500]] },
  ] });
}
