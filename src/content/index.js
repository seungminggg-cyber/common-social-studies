// 앱에 함께 들어 있는 문제 팩 목록
// 이 문제들은 Firebase에서 읽지 않고 앱 안에서 바로 불러옵니다. (무료 사용량 절약)
// Firebase에는 강사님이 직접 만든 문제(custom)와 고친 문제(edited)만 저장됩니다.
// 2026-12-18: MINIMAP 내신판 개념서 대단원 한 권 = 팩 하나 (예전 팩 t1-u12 등은 지움)
import t11 from './t1-1.js';
import t12 from './t1-2.js';
import t13 from './t1-3.js';
import t14 from './t1-4.js';
import t15 from './t1-5.js';
import t21 from './t2-1.js';
import t22 from './t2-2.js';
import t23 from './t2-3.js';
import t24 from './t2-4.js';
import t25 from './t2-5.js';

export const PACKS = [t11, t12, t13, t14, t15, t21, t22, t23, t24, t25];

// 순서: 팩 순서대로, 팩 안에서는 작성 순서대로 (createdAt 값을 작게 줘서 직접 만든 문제보다 앞에 오게)
function build(kind) {
  const out = [];
  PACKS.forEach((pack, p) => {
    pack[kind].forEach(({ key, ...data }, i) => {
      out.push({ ...data, id: `${pack.id}-${key}`, pack: pack.id, createdAt: p * 100000 + i });
    });
  });
  return out;
}

export const PACK_QUIZZES = build('quizzes');
export const PACK_CARDS = build('cards');
export const PACK_BY_ID = new Map([...PACK_QUIZZES, ...PACK_CARDS].map((x) => [x.id, x]));
