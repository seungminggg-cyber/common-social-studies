// 수능 MINIMAP 통합사회2 Ⅳ. 세계화와 평화 — 수능판 내용 (2028 수능 예시문항 39개 분석으로 줄이고 다시 씀)
// 설계: textbook/수능/분석/목차안.json, 개념지도-t*.json, 카드/*.json / 기준: textbook/수능/본문기준.md, 출제기준.md
// 문제는 _sn-t2-4/uNN-q.js(patterns = 이렇게 나온다 O/X), 문항 싣는 순서는 _sn-t2-4/order.json(node build.mjs sn-t2-4 h order)
import u11 from './_sn-t2-4/u11.js';
import { patterns as p11 } from './_sn-t2-4/u11-q.js';
import u12 from './_sn-t2-4/u12.js';
import { patterns as p12 } from './_sn-t2-4/u12-q.js';
import u13 from './_sn-t2-4/u13.js';
import { patterns as p13 } from './_sn-t2-4/u13-q.js';
import { withCC } from './_cc/apply.js';
import { snPatterns } from './_cc/sn-apply.js';
import cc from './_cc/sn-t2-4.js';

const book = {
  edition: 'sn',
  subject: '통합사회2',
  chapter: { no: 'Ⅳ', title: '세계화와 평화' },
  units: [u11, u12, u13],
};

export default withCC(book, snPatterns(cc, { '11': p11, '12': p12, '13': p13 }));
