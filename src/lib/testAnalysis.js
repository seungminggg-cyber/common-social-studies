// 주간 테스트(종이 시험) 분석: 채점, 문항별 정답률, 단원·유형·난이도별 분석, 학생별 강점·보완점
// 화면과 상관없는 계산만 모아 두어서 node 로도 검사할 수 있어요.

export const LEVELS = ['하', '중', '상'];

// 통합사회 문항 유형 (2028 예시문항 특강의 7유형 + 기본 유형)
export const TYPES = [
  '개념 확인', '사례 적용', '사상가', '사상가 비교', '지도·기후', '통계·그래프',
  '계산', '사료·문서', '수업 장면', '서술형',
];

// 유형별로 약할 때 권하는 공부 방법 (학부모 리포트·학생 화면에 그대로 나가요)
export const TYPE_TIPS = {
  '개념 확인': '핵심 용어의 뜻을 백지에 써 보고 교재와 비교하는 복습이 효과적입니다.',
  '사례 적용': '개념을 배운 뒤 교재의 사례를 자기 말로 바꿔 설명해 보는 연습이 필요합니다.',
  사상가: '사상가별 핵심 주장 3줄 요약과 대표 키워드를 함께 외우는 연습이 필요합니다.',
  '사상가 비교': '두 사상가의 공통점·차이점을 표로 정리하고 O/X 문제로 점검하는 연습이 필요합니다.',
  '지도·기후': '지도에서 위치를 먼저 찾고, 기후 그래프는 기온과 강수의 모양을 순서대로 읽는 연습이 필요합니다.',
  '통계·그래프': '그래프의 축·단위·기준을 먼저 확인한 뒤 선지와 하나씩 대조하는 습관이 필요합니다.',
  계산: '비율·증감률 같은 계산 공식을 정리하고 같은 유형을 반복해서 풀어 보는 것이 좋습니다.',
  '사료·문서': '제시문 속 단서(시대, 핵심 단어)에 표시하며 읽는 연습이 필요합니다.',
  '수업 장면': '학생 발언마다 맞고 틀림을 표시하며 끝까지 읽는 연습이 필요합니다.',
  서술형: '핵심 용어를 넣어 2~3문장으로 답을 써 보는 연습이 필요합니다.',
};

const CIRCLED = { '①': '1', '②': '2', '③': '3', '④': '4', '⑤': '5' };

// 답 표기 통일: ①→1, o/ㅇ→O, x→X, 세모→△
export function normAnswer(v) {
  let s = String(v ?? '').trim();
  if (!s) return '';
  s = s.replace(/[①②③④⑤]/g, (c) => CIRCLED[c]);
  if (/^[oOㅇ○◯]$/.test(s) || s === '맞음') return 'O';
  if (/^[xXㅌ×✕]$/.test(s) || s === '틀림') return 'X';
  if (/^(△|▲|세모|부분)$/.test(s)) return '△';
  if (/^[-?.·_]$/.test(s)) return '';
  return s;
}

// 정답 모양으로 문항 종류 정하기: 1~5(복수 정답은 2/4) → 객관식, O/X → OX, 나머지 → 서술·단답(강사가 O/△/X로 채점)
export function itemKind(answer) {
  const a = normAnswer(answer);
  if (/^[1-5](\/[1-5])*$/.test(a)) return 'choice';
  if (a === 'O' || a === 'X') return 'ox';
  return 'short';
}

// 학생 답 한 줄 → 배열. '13524' 처럼 붙여 써도 되고, '1 3 5 2 4' 처럼 띄어 써도 돼요.
function answerTokens(text) {
  const t = String(text ?? '').trim();
  // '32415 O4O' 처럼 다섯 개씩 띄어 써도 한 글자씩 나눠요. (서술형 점수 '10' 같은 숫자는 그대로)
  const single = /^[1-5OoXx△①②③④⑤?-]+$/;
  return t ? t.split(/[\s,/]+/).flatMap((tok) => (tok.length > 1 && single.test(tok) ? Array.from(tok) : [tok])) : [];
}

// 입력한 답 개수 (빈 답 '-' 포함)
export function answerCount(text) {
  return answerTokens(text).length;
}

export function parseStudentAnswers(text, n) {
  const out = answerTokens(text).map(normAnswer);
  while (out.length < n) out.push('');
  return out.slice(0, n);
}

export function answersToText(arr) {
  const list = (arr || []).map((a) => a || '-');
  return list.every((a) => a.length === 1) ? list.join('') : list.join(' ');
}

// 한 문항 채점 → 0~1 (서술형 △는 절반, 숫자를 쓰면 그 점수)
export function itemCredit(item, ans) {
  const a = normAnswer(ans);
  if (!a) return 0;
  const kind = item.kind || itemKind(item.answer);
  if (kind === 'choice') return String(normAnswer(item.answer)).split('/').includes(a) ? 1 : 0;
  if (kind === 'ox') return a === normAnswer(item.answer) ? 1 : 0;
  if (a === 'O') return 1;
  if (a === '△') return 0.5;
  if (/^\d+(\.\d+)?$/.test(a)) {
    const pts = Number(item.points) || 1;
    return Math.max(0, Math.min(1, Number(a) / pts));
  }
  return 0;
}

export function totalPoints(test) {
  return (test.items || []).reduce((sum, it) => sum + (Number(it.points) || 0), 0);
}

const round1 = (v) => Math.round(v * 10) / 10;
const pct = (num, den) => (den > 0 ? Math.round((num / den) * 100) : null);

export function hasAnswers(arr) {
  return Array.isArray(arr) && arr.some((a) => a);
}

export function gradeStudent(test, answers) {
  const items = test.items || [];
  const total = totalPoints(test);
  let earned = 0;
  const rows = items.map((item, i) => {
    const ans = normAnswer(answers?.[i]);
    const credit = itemCredit(item, ans);
    earned += credit * (Number(item.points) || 0);
    return { no: item.no ?? i + 1, ans, credit };
  });
  return { earned: round1(earned), total, pct: pct(earned, total) ?? 0, rows };
}

// 단원 이름 줄이기: 'Ⅰ-1. 인간, 사회, …' → 'Ⅰ-1. 인간, 사회, 환경을…' (통합사회2 앞말 정리)
export function shortUnit(unit, max = 16) {
  const s = String(unit || '').replace(/^통합사회2\s*/, '통사2 ');
  return s.length > max ? `${s.slice(0, max)}…` : s;
}

// 문장 속 단원 이름: 'Ⅰ-1. 인간, 사회, …' → '인간, 사회, 환경을 바라보는 다양한 관점' (자르지 않음)
export function unitTitle(unit) {
  return String(unit || '').replace(/^통합사회2\s*/, '').replace(/^[ⅠⅡⅢⅣⅤ]-\d+\.\s*/, '');
}

// 문항을 기준(단원·유형·난이도)으로 묶어 정답률 계산
function groupRates(items, credits, keyOf, order) {
  const map = new Map();
  items.forEach((item, i) => {
    const key = keyOf(item) || '미분류';
    const pts = Number(item.points) || 0;
    if (!map.has(key)) map.set(key, { key, count: 0, possible: 0, earned: 0 });
    const g = map.get(key);
    g.count += 1;
    credits.forEach((list) => {
      g.possible += pts;
      g.earned += (list[i] || 0) * pts;
    });
  });
  const rows = [...map.values()].map((g) => ({ key: g.key, count: g.count, rate: pct(g.earned, g.possible) }));
  if (order) rows.sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key));
  else rows.sort((a, b) => String(a.key).localeCompare(String(b.key), 'ko'));
  return rows;
}

// 반 전체 분석. roster: [{ id, name }]
export function analyzeTest(test, roster) {
  const items = test.items || [];
  const answers = test.answers || {};
  const students = roster
    .filter((u) => hasAnswers(answers[u.id]))
    .map((u) => ({ uid: u.id, name: u.name, ...gradeStudent(test, answers[u.id]) }));
  const sorted = [...students].sort((a, b) => b.earned - a.earned);
  students.forEach((s) => { s.rank = sorted.findIndex((x) => x.earned === s.earned) + 1; });
  const n = students.length;
  const credits = students.map((s) => s.rows.map((r) => r.credit));
  const avgPct = n ? Math.round(students.reduce((a, s) => a + s.pct, 0) / n) : null;
  const avgEarned = n ? round1(students.reduce((a, s) => a + s.earned, 0) / n) : null;

  const itemRows = items.map((item, i) => {
    const got = students.reduce((a, s) => a + s.rows[i].credit, 0);
    const rate = n ? Math.round((got / n) * 100) : null;
    const dist = {};
    students.forEach((s) => {
      const r = s.rows[i];
      if (r.credit < 1) {
        const k = r.ans || '무응답';
        dist[k] = (dist[k] || 0) + 1;
      }
    });
    const actual = rate === null ? '' : rate >= 80 ? '쉬움' : rate >= 50 ? '보통' : '어려움';
    let flag = '';
    if (rate !== null && n >= 2) {
      if (item.level === '하' && rate < 50) flag = '쉬운 문항인데 많이 틀림 — 개념 구멍 의심';
      else if (item.level === '상' && rate >= 80) flag = '어려운 문항인데 잘 맞힘';
      else if (rate < 50) flag = '수업에서 다시 짚기';
    }
    return {
      ...item, no: item.no ?? i + 1, kind: item.kind || itemKind(item.answer), rate, wrongCount: students.filter((s) => s.rows[i].credit < 1).length, dist, actual, flag,
    };
  });

  return {
    n,
    total: totalPoints(test),
    avgPct,
    avgEarned,
    maxPct: n ? Math.max(...students.map((s) => s.pct)) : null,
    minPct: n ? Math.min(...students.map((s) => s.pct)) : null,
    students,
    items: itemRows,
    byUnit: groupRates(items, credits, (it) => it.unit),
    byType: groupRates(items, credits, (it) => it.type, TYPES),
    byLevel: groupRates(items, credits, (it) => it.level, LEVELS),
  };
}

// 학생 한 명 분석 → 학부모 리포트·학생 화면에 쓰는 요약
// activity: 앱 학습 기록 { quizDays, answered, rate, pomo, weak } (없으면 생략)
export function studentReport(test, analysis, uid, { activity = null, homeworkRate = null } = {}) {
  const me = analysis.students.find((s) => s.uid === uid);
  if (!me) return null;
  const items = test.items || [];
  const myCredits = [me.rows.map((r) => r.credit)];
  const classRate = (rows, key) => rows.find((r) => r.key === key)?.rate ?? null;
  const withClass = (mine, cls) => mine.map((r) => ({ ...r, classRate: classRate(cls, r.key) }));
  const units = withClass(groupRates(items, myCredits, (it) => it.unit), analysis.byUnit);
  const types = withClass(groupRates(items, myCredits, (it) => it.type, TYPES), analysis.byType);
  const levels = withClass(groupRates(items, myCredits, (it) => it.level, LEVELS), analysis.byLevel);

  const wrong = analysis.items
    .map((it, i) => ({ it, r: me.rows[i] }))
    .filter(({ r }) => r.credit < 1)
    .map(({ it, r }) => ({
      no: it.no, unit: it.unit || '', type: it.type || '', level: it.level || '', concept: it.concept || '',
      my: r.ans || '무응답', answer: it.kind === 'short' ? '서술' : String(it.answer || ''), classRate: it.rate, partial: r.credit > 0,
    }));

  const real = (rows) => rows.filter((r) => r.key !== '미분류' && r.rate !== null);
  const strongUnits = real(units).filter((r) => r.rate >= 85 && r.count >= 2 && (r.classRate === null || r.rate >= r.classRate));
  const byRate = (a, b) => a.rate - b.rate;
  let weakUnits = real(units).filter((r) => r.rate < 60 || (r.classRate !== null && r.classRate - r.rate >= 25)).sort(byRate).slice(0, 2);
  let softWeak = false; // 크게 약한 단원은 없지만 상대적으로 낮은 단원
  if (!weakUnits.length && wrong.length) {
    const lowest = [...real(units)].sort((a, b) => a.rate - b.rate)[0];
    if (lowest && lowest.rate < 100) {
      weakUnits = [lowest];
      softWeak = true;
    }
  }
  const strongTypes = real(types).filter((r) => r.rate >= 85 && r.count >= 2);
  const weakTypes = real(types).filter((r) => r.rate < 60 || (r.classRate !== null && r.classRate - r.rate >= 25)).sort(byRate).slice(0, 2);

  const lv = (k) => levels.find((r) => r.key === k);
  const easyWrong = wrong.filter((w) => w.level === '하' && !w.partial);
  const hardWrong = wrong.filter((w) => w.level === '상');
  const personalGap = wrong.filter((w) => (w.classRate ?? 0) >= 75 && analysis.n >= 3);
  const commonHard = wrong.filter((w) => w.classRate !== null && w.classRate < 50);

  const strengths = [];
  const weaknesses = [];
  const allUnits = real(units);
  if (strongUnits.length >= 3 && strongUnits.length === allUnits.length) strengths.push(`시험 범위 ${allUnits.length}개 단원 모두 정답률 85% 이상으로 고르게 잘 이해하고 있습니다.`);
  else if (strongUnits.length >= 3) strengths.push(`시험 범위 ${allUnits.length}개 단원 중 ${strongUnits.length}개 단원(${strongUnits.map((r) => `「${unitTitle(r.key)}」`).join(', ')})을 잘 이해하고 있습니다.`);
  else if (strongUnits.length) strengths.push(`${strongUnits.map((r) => `「${unitTitle(r.key)}」`).join(', ')} 단원은 정답률 ${strongUnits.map((r) => `${r.rate}%`).join('·')}로 잘 이해하고 있습니다.`);
  if (strongTypes.length) strengths.push(`${strongTypes.map((r) => r.key).join(', ')} 유형 문항에 강합니다.`);
  if (lv('상')?.rate === 100) strengths.push('고난도(상) 문항까지 모두 해결했습니다.');
  if (!wrong.length) strengths.push('모든 문항을 맞혔습니다. 지금처럼 꾸준히 복습하면 됩니다.');

  if (weakUnits.length && softWeak) weaknesses.push(`시험 범위 중 「${unitTitle(weakUnits[0].key)}」 단원의 정답률(${weakUnits[0].rate}%)이 상대적으로 낮아 한 번 더 복습하면 좋겠습니다.`);
  else if (weakUnits.length) weaknesses.push(`${weakUnits.map((r) => `「${unitTitle(r.key)}」`).join(', ')} 단원의 정답률이 ${weakUnits.map((r) => `${r.rate}%`).join('·')}로 보완이 필요합니다.`);
  if (weakTypes.length) weaknesses.push(`${weakTypes.map((r) => r.key).join(', ')} 유형에서 실점이 많았습니다.`);
  if (easyWrong.length) {
    weaknesses.push(`기본(하) 문항 ${easyWrong.length}개를 놓쳤습니다(${easyWrong.map((w) => `${w.no}번`).join(', ')}). 개념을 정확히 외우지 못했거나 선지를 끝까지 읽지 않은 실수일 수 있습니다.`);
  } else if (hardWrong.length && wrong.length === hardWrong.length) {
    weaknesses.push(`기본·응용 문항은 모두 맞혔고, 고난도(상) 문항에서만 ${hardWrong.length}개를 놓쳤습니다. 개념은 탄탄하니 자료 해석·복합 문항 연습이 다음 단계입니다.`);
  }
  if (personalGap.length) weaknesses.push(`반 친구들은 대부분 맞힌 문항 ${personalGap.length}개(${personalGap.map((w) => `${w.no}번`).join(', ')})를 틀려 개별 보완이 필요합니다.`);

  const plan = [];
  if (weakUnits.length) plan.push(`앱 퀴즈의 '단원별로 전부 풀기'에서 「${unitTitle(weakUnits[0].key)}」 O/X·빈칸 문제를 다시 풀기`);
  weakTypes.slice(0, 1).forEach((r) => TYPE_TIPS[r.key] && plan.push(`${r.key}: ${TYPE_TIPS[r.key]}`));
  const concepts = [...new Set(wrong.map((w) => w.concept).filter(Boolean))].slice(0, 4);
  if (concepts.length) plan.push(`틀린 문항의 핵심 개념(${concepts.join(', ')})을 백지에 써 보며 다시 정리하기`);
  if (activity && activity.quizDays < 4) plan.push(`앱 '오늘의 10문제'를 매일 3분씩 풀기 (최근 7일 중 ${activity.quizDays}일 참여)`);
  if (!plan.length) plan.push('지금 공부 방법을 유지하면서 앱 오늘의 10문제로 매일 누적 복습하기');

  const diff = analysis.avgPct === null ? null : me.pct - analysis.avgPct;
  const summaryLine = `${me.pct}점(100점 환산)${diff === null || analysis.n < 2 ? '' : `, 반 평균 ${analysis.avgPct}점보다 ${diff === 0 ? '같은 점수' : `${Math.abs(diff)}점 ${diff > 0 ? '높음' : '낮음'}`}`}`;

  // 강사 코멘트 초안 (강사님이 고쳐 쓰는 출발점)
  const parts = [];
  if (strengths[0]) parts.push(strengths[0]);
  if (weaknesses[0]) parts.push(strengths.length ? `다만 ${weaknesses[0]}` : weaknesses[0]);
  parts.push(weaknesses.length ? '다음 수업에서 틀린 개념을 함께 다시 짚고, 집에서는 아래 학습 방법으로 보완하도록 지도하겠습니다.' : '지금의 공부 습관을 칭찬해 주세요.');
  const autoComment = parts.join(' ');

  return {
    uid,
    name: me.name,
    earned: me.earned,
    total: me.total,
    pct: me.pct,
    rank: me.rank,
    n: analysis.n,
    avgPct: analysis.avgPct,
    units,
    types,
    levels,
    wrong,
    strengths,
    weaknesses,
    plan: plan.slice(0, 4),
    summaryLine,
    autoComment,
    activity,
    homeworkRate,
  };
}

// 붙여넣은 문항 정보 한 줄씩 → items
// 형식: 번호 | 정답 | 배점 | 단원 | 난이도 | 유형 | 핵심 개념  (| 대신 탭도 돼요)
export function parseItemLines(text, units = []) {
  const items = [];
  const errors = [];
  String(text || '').split('\n').forEach((line, idx) => {
    const raw = line.trim().replace(/^```.*$/, '');
    if (!raw || /^번호\s*[|\t]/.test(raw)) return;
    const cols = raw.split(/\s*[|\t]\s*/).map((c) => c.trim());
    if (cols.length < 2) {
      errors.push(`${idx + 1}번째 줄: 칸이 부족해요`);
      return;
    }
    const [no, answer, points, unit = '', level = '', type = '', concept = ''] = cols;
    const ans = /^(서술|단답|서술형|단답형)$/.test(answer) ? '서술' : normAnswer(answer);
    if (!ans) {
      errors.push(`${idx + 1}번째 줄: 정답이 비어 있어요`);
      return;
    }
    items.push({
      no: Number(String(no).replace(/[^\d]/g, '')) || items.length + 1,
      answer: ans,
      kind: itemKind(ans),
      points: Number(String(points).replace(/[^\d.]/g, '')) || 0,
      unit: matchUnit(unit, units),
      level: LEVELS.includes(level) ? level : '',
      type: matchType(type),
      concept: concept.slice(0, 40),
    });
  });
  return { items, errors };
}

export function matchUnit(text, units) {
  const t = String(text || '').trim();
  if (!t) return '';
  if (units.includes(t)) return t;
  const code = t.replace(/^통합사회2\s*/, '').match(/^([ⅠⅡⅢⅣⅤ]-\d)/);
  const is2 = /통합사회2|통사2/.test(t);
  if (code) {
    const hit = units.find((u) => u.replace(/^통합사회2\s*/, '').startsWith(code[1]) && /^통합사회2/.test(u) === is2);
    if (hit) return hit;
  }
  const hit = units.find((u) => u.includes(t) || t.includes(u.replace(/^통합사회2\s*/, '').replace(/^[ⅠⅡⅢⅣⅤ]-\d\.\s*/, '')));
  return hit || t.slice(0, 60);
}

export function matchType(text) {
  const t = String(text || '').replace(/\s/g, '');
  if (!t) return '';
  const exact = TYPES.find((x) => x.replace(/\s/g, '') === t);
  if (exact) return exact;
  if (/비교/.test(t) && /사상/.test(t)) return '사상가 비교';
  if (/사상/.test(t)) return '사상가';
  if (/지도|기후/.test(t)) return '지도·기후';
  if (/그래프|통계|표/.test(t)) return '통계·그래프';
  if (/계산/.test(t)) return '계산';
  if (/사료|문서|제시문/.test(t)) return '사료·문서';
  if (/수업|대화|장면/.test(t)) return '수업 장면';
  if (/서술|논술/.test(t)) return '서술형';
  if (/사례|적용/.test(t)) return '사례 적용';
  if (/개념/.test(t)) return '개념 확인';
  return String(text).slice(0, 12);
}
