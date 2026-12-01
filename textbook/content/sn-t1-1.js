// 수능 MINIMAP 통합사회1 Ⅰ. 통합적 관점 — 수능판 내용 (2028 수능 예시문항 39개 분석으로 줄이고 다시 씀)
// 설계: textbook/수능/분석/목차안.json, 개념지도-t*.json, 카드/*.json / 기준: textbook/수능/본문기준.md, 출제기준.md
// 문제는 _sn-t1-1/uNN-q.js(patterns = 이렇게 나온다 O/X), 문항 싣는 순서는 _sn-t1-1/order.json(node build.mjs sn-t1-1 h order)
import u01 from './_sn-t1-1/u01.js';
import { patterns as p01 } from './_sn-t1-1/u01-q.js';
import u02 from './_sn-t1-1/u02.js';
import { patterns as p02 } from './_sn-t1-1/u02-q.js';
import { withCC } from './_cc/apply.js';
import { snPatterns } from './_cc/sn-apply.js';
import cc from './_cc/sn-t1-1.js';

const book = {
  edition: 'sn',
  subject: '통합사회1',
  chapter: { no: 'Ⅰ', title: '통합적 관점' },
  units: [u01, u02],
};

export default withCC(book, snPatterns(cc, { '01': p01, '02': p02 }));
