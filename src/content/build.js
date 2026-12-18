// 문제 팩을 만드는 공통 틀
// 단원 표 + O/X·빈칸·개념·암기 목록을 넣으면 앱이 쓰는 형식으로 바꿔 줍니다.
const pad = (n) => String(n + 1).padStart(3, '0');

export function makePack({ id, version, title, subject, units, ox = [], blank = [], concept = [], flash = [] }) {
  const u = (key) => {
    if (!units[key]) throw new Error(`${id}: 단원 ${key} 없음`);
    return units[key];
  };
  return {
    id,
    version,
    title,
    quizzes: [
      ...ox.map(([k, question, answer, explanation], i) => ({
        key: `ox${pad(i)}`, type: 'ox', subject, ...u(k), question, answer, explanation,
      })),
      ...blank.map(([k, question, answer, hint], i) => ({
        key: `bl${pad(i)}`, type: 'blank', subject, ...u(k), question, answer, hint,
      })),
    ],
    cards: [
      ...concept.map(([k, cardTitle, tag, body], i) => ({
        key: `cc${pad(i)}`, type: 'concept', subject, ...u(k), title: cardTitle, tag, body,
      })),
      ...flash.map(([k, front, back], i) => ({
        key: `fc${pad(i)}`, type: 'flash', subject, ...u(k), front, back,
      })),
    ],
  };
}

// 개념서(MINIMAP 내신판) 한 권 = 팩 하나. 문제 ID는 '책-중단원-종류번호' (예: t1-2-03-ox005)
// 중단원마다 따로 번호를 매기므로, 한 중단원에 문제를 더해도 다른 중단원 문제 ID는 그대로입니다.
// 새 문제는 그 중단원 목록의 끝에 추가하세요.
export function makeBookPack({ id, version, title, subject, chapter, units }) {
  const quizzes = [];
  const cards = [];
  units.forEach(({ no, unit, ox = [], blank = [], concept = [], flash = [] }) => {
    const base = { subject, chapter, unit };
    ox.forEach(([question, answer, explanation], i) => quizzes.push({ key: `${no}-ox${pad(i)}`, type: 'ox', ...base, question, answer, explanation }));
    blank.forEach(([question, answer, hint], i) => quizzes.push({ key: `${no}-bl${pad(i)}`, type: 'blank', ...base, question, answer, hint }));
    concept.forEach(([cardTitle, tag, body], i) => cards.push({ key: `${no}-cc${pad(i)}`, type: 'concept', ...base, title: cardTitle, tag, body }));
    flash.forEach(([front, back], i) => cards.push({ key: `${no}-fc${pad(i)}`, type: 'flash', ...base, front, back }));
  });
  return { id, version, title, quizzes, cards };
}
