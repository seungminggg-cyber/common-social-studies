// 오늘의 문제 고르기: 날짜마다 정해진 순서로 돌아가며 골라서
// 모든 학생이 같은 날 같은 문제를 풀고, 며칠에 걸쳐 전체 문제를 골고루 풀게 됩니다.

export const DAILY_OX = 7;
export const DAILY_BLANK = 3;

export function dayNumber(d = new Date()) {
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
}

// 문제 ID로 정해지는 섞인 순서 (문제가 추가돼도 기존 순서가 크게 흔들리지 않음)
function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  // 마지막 글자만 다른 ID들도 골고루 섞이도록 한 번 더 뒤섞기
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}

function rotate(items, count, salt = '') {
  const pool = [...items].sort((a, b) => hash(salt + a.id) - hash(salt + b.id));
  if (pool.length <= count) return pool;
  const start = (dayNumber() * count) % pool.length;
  return Array.from({ length: count }, (_, i) => pool[(start + i) % pool.length]);
}

const inSubject = (subject) => (x) => !subject || !x.subject || x.subject === subject;

// ---------- 진도 맞춤 출제 ----------
// 강사님이 '배운 대단원'과 '이번 주 대단원'을 정해 두면 (config/app.progress)
// 오늘의 문제는 이번 주 단원에서 6개, 지난 단원 누적 복습에서 4개를 냅니다.
const ROMAN = ['Ⅰ', 'Ⅱ', 'Ⅲ', 'Ⅳ', 'Ⅴ', 'Ⅵ', 'Ⅶ', 'Ⅷ', 'Ⅸ', 'Ⅹ'];

// 문제·카드의 대단원 열쇠: '통합사회1|Ⅱ' 처럼 과목과 대단원 번호
export function chapterKey(x) {
  const text = String(x.chapter || x.unit || '');
  const subject = x.subject || (text.startsWith('통합사회2') ? '통합사회2' : '');
  const m = text.replace(/^통합사회[12]\s*/, '').match(/^([ⅠⅡⅢⅣⅤⅥⅦⅧⅨⅩ])/);
  if (!m) return '';
  return `${subject || '통합사회1'}|${m[1]}`;
}

// 앱에 있는 대단원 목록 [{ key, subject, roman, name }] (통합사회1 Ⅰ → 통합사회2 Ⅴ 순서)
export function chapterList(...lists) {
  const map = new Map();
  lists.flat().forEach((x) => {
    const key = chapterKey(x);
    if (!key || map.has(key)) return;
    const [subject, roman] = key.split('|');
    const name = String(x.chapter || '').replace(/^통합사회[12]\s*/, '').replace(/^[ⅠⅡⅢⅣⅤⅥⅦⅧⅨⅩ]\.\s*/, '');
    map.set(key, { key, subject, roman, name });
  });
  return [...map.values()].sort((a, b) => a.subject.localeCompare(b.subject, 'ko') || ROMAN.indexOf(a.roman) - ROMAN.indexOf(b.roman));
}

// 겨울방학 10주 특강 진도표 (통합사회1 4주 + 통합사회2 6주)
export const WEEK_PLAN = [
  ['통합사회1|Ⅰ', '통합사회1|Ⅱ'],
  ['통합사회1|Ⅲ'],
  ['통합사회1|Ⅳ'],
  ['통합사회1|Ⅴ'],
  ['통합사회2|Ⅰ'],
  ['통합사회2|Ⅱ'],
  ['통합사회2|Ⅲ'],
  ['통합사회2|Ⅲ'],
  ['통합사회2|Ⅳ'],
  ['통합사회2|Ⅴ'],
];

export function weekPreset(week) {
  const focus = WEEK_PLAN[week - 1] || [];
  const taught = [...new Set(WEEK_PLAN.slice(0, week).flat())];
  return { week, focus, taught };
}

export function chapterLabel(key) {
  const [subject, roman] = String(key).split('|');
  return `${subject === '통합사회2' ? '통사2' : '통사1'} ${roman}`;
}

// 진도 설정이 켜져 있으면 { focus:Set, taught:Set }, 아니면 null
export function progressOf(config) {
  const p = config && typeof config === 'object' ? config.progress : null;
  if (!p) return null;
  const focus = new Set(Array.isArray(p.focus) ? p.focus : []);
  const taught = new Set([...(Array.isArray(p.taught) ? p.taught : []), ...focus]);
  if (taught.size === 0) return null;
  return { focus, taught, week: p.week || 0 };
}

// '통사1 Ⅰ·Ⅱ 중심 + 복습' 같은 짧은 설명
export function progressLabel(config) {
  const p = progressOf(config);
  if (!p) return config?.dailySubject || '';
  const focus = [...p.focus];
  const review = [...p.taught].filter((k) => !p.focus.has(k));
  const head = focus.length ? `${chapterLabel(focus[0]).split(' ')[0]} ${focus.map((k) => k.split('|')[1]).join('·')}` : '';
  if (!head) return '배운 단원 복습';
  return review.length ? `${head} 중심 + 복습` : `${head} 중심`;
}

// 이번 주 단원에서 want개, 나머지는 복습 단원에서. 한쪽이 모자라면 다른 쪽으로 채움
function mix(focus, review, total, want, salt) {
  if (!review.length) return rotate(focus, total, salt);
  if (!focus.length) return rotate(review, total, salt);
  const nF = Math.min(focus.length, Math.max(want, total - review.length));
  const nR = Math.min(review.length, total - nF);
  return [...rotate(focus, nF, salt + 'f'), ...rotate(review, nR, salt + 'r')];
}

function splitByProgress(items, p) {
  const focus = [];
  const review = [];
  items.forEach((x) => {
    const k = chapterKey(x);
    if (p.focus.has(k)) focus.push(x);
    else if (p.taught.has(k)) review.push(x);
  });
  return { focus, review };
}

// 두 번째 값은 config 객체(진도 설정 포함) 또는 예전처럼 과목 이름
export function todaysQuizzes(allQuizzes, config = '') {
  const p = progressOf(config);
  if (p) {
    const pick = (type, total, want, salt) => {
      const { focus, review } = splitByProgress(allQuizzes.filter((q) => q.type === type), p);
      return mix(focus, review, total, want, salt);
    };
    return [...pick('ox', DAILY_OX, 4, 'ox'), ...pick('blank', DAILY_BLANK, 2, 'bl')];
  }
  const subject = typeof config === 'string' ? config : config?.dailySubject || '';
  const quizzes = allQuizzes.filter(inSubject(subject));
  return [
    ...rotate(quizzes.filter((q) => q.type === 'ox'), DAILY_OX, 'ox'),
    ...rotate(quizzes.filter((q) => q.type === 'blank'), DAILY_BLANK, 'bl'),
  ];
}

export function todaysCards(cards, count, config = '') {
  const p = progressOf(config);
  if (p) {
    const { focus, review } = splitByProgress(cards, p);
    return mix(focus, review, count, Math.ceil(count / 2), 'card');
  }
  const subject = typeof config === 'string' ? config : config?.dailySubject || '';
  return rotate(cards.filter(inSubject(subject)), count, 'card');
}

// 암기 카드 '오늘' 묶음: 진도 설정이 있으면 배운 단원만 (이번 주 단원 먼저)
export function progressDeck(cards, config) {
  const p = progressOf(config);
  if (!p) {
    const subject = typeof config === 'string' ? config : config?.dailySubject || '';
    return cards.filter(inSubject(subject));
  }
  const { focus, review } = splitByProgress(cards, p);
  return [...focus, ...review];
}

// 단원을 과목별로 묶기: [['통합사회1', [단원...]], ['통합사회2', [...]], ['기타', [...]]]
export function unitGroups(...lists) {
  const groups = new Map();
  lists.flat().forEach((x) => {
    if (!x.unit) return;
    const g = x.subject || '직접 추가한 문제';
    if (!groups.has(g)) groups.set(g, new Set());
    groups.get(g).add(x.unit);
  });
  return [...groups.entries()]
    .sort((a, b) => a[0].localeCompare(b[0], 'ko'))
    .map(([g, set]) => [g, [...set].sort((a, b) => a.localeCompare(b, 'ko'))]);
}

// 등록된 문제·카드에 있는 단원 이름 목록 (Ⅰ-1, Ⅰ-2, Ⅱ-1 … 순서)
export function unitList(...lists) {
  const set = new Set();
  lists.flat().forEach((x) => x.unit && set.add(x.unit));
  // 통합사회1 단원(Ⅰ-1 …)을 먼저, 그다음 통합사회2 단원
  const t2 = (u) => (u.startsWith('통합사회2') ? 1 : 0);
  return [...set].sort((a, b) => t2(a) - t2(b) || a.localeCompare(b, 'ko'));
}
