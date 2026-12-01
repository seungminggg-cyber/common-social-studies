// 수능 MINIMAP 통합사회1 Ⅴ. 생활공간과 사회 — 수능판 내용 (2028 수능 예시문항 39개 분석으로 줄이고 다시 씀)
// 설계: textbook/수능/분석/목차안.json, 개념지도-t*.json, 카드/*.json / 기준: textbook/수능/본문기준.md, 출제기준.md
// 문제는 _sn-t1-5/uNN-q.js(patterns = 이렇게 나온다 O/X), 문항 싣는 순서는 _sn-t1-5/order.json(node build.mjs sn-t1-5 h order)
import u12 from './_sn-t1-5/u12.js';
import { patterns as p12 } from './_sn-t1-5/u12-q.js';
import u13 from './_sn-t1-5/u13.js';
import { patterns as p13 } from './_sn-t1-5/u13-q.js';
import u14 from './_sn-t1-5/u14.js';
import { patterns as p14 } from './_sn-t1-5/u14-q.js';
import { withCC } from './_cc/apply.js';
import { snPatterns } from './_cc/sn-apply.js';
import cc from './_cc/sn-t1-5.js';

const book = {
  edition: 'sn',
  subject: '통합사회1',
  chapter: { no: 'Ⅴ', title: '생활공간과 사회' },
  units: [u12, u13, u14],
};

export default withCC(book, snPatterns(cc, { '12': p12, '13': p13, '14': p14 }));
