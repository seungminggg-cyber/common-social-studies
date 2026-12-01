// 수능 MINIMAP 통합사회1 Ⅳ. 문화와 다양성 — 수능판 내용 (2028 수능 예시문항 39개 분석으로 줄이고 다시 씀)
// 설계: textbook/수능/분석/목차안.json, 개념지도-t*.json, 카드/*.json / 기준: textbook/수능/본문기준.md, 출제기준.md
// 문제는 _sn-t1-4/uNN-q.js(patterns = 이렇게 나온다 O/X), 문항 싣는 순서는 _sn-t1-4/order.json(node build.mjs sn-t1-4 h order)
import u08 from './_sn-t1-4/u08.js';
import { patterns as p08 } from './_sn-t1-4/u08-q.js';
import u09 from './_sn-t1-4/u09.js';
import { patterns as p09 } from './_sn-t1-4/u09-q.js';
import u10 from './_sn-t1-4/u10.js';
import { patterns as p10 } from './_sn-t1-4/u10-q.js';
import u11 from './_sn-t1-4/u11.js';
import { patterns as p11 } from './_sn-t1-4/u11-q.js';
import { withCC } from './_cc/apply.js';
import { snPatterns } from './_cc/sn-apply.js';
import cc from './_cc/sn-t1-4.js';

const book = {
  edition: 'sn',
  subject: '통합사회1',
  chapter: { no: 'Ⅳ', title: '문화와 다양성' },
  units: [u08, u09, u10, u11],
};

export default withCC(book, snPatterns(cc, { '08': p08, '09': p09, '10': p10, '11': p11 }));
