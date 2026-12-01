// 시안 I(시중 교재형) 견본 — 통합사회2 Ⅱ단원의 04 중단원 하나만 (내용은 개념서와 같음)
//   node build.mjs z-sample-i i both png
import book from './t2-2.js';

export default { ...book, units: [book.units[0]] };
