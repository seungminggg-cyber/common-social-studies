// 수능 MINIMAP 통합사회1 Ⅲ. 자연환경과 인간 — 수능판 내용 (2028 수능 예시문항 39개 분석으로 줄이고 다시 씀)
// 설계: textbook/수능/분석/목차안.json, 개념지도-t*.json, 카드/*.json / 기준: textbook/수능/본문기준.md, 출제기준.md
// 문제는 _sn-t1-3/uNN-q.js(patterns = 이렇게 나온다 O/X), 문항 싣는 순서는 _sn-t1-3/order.json(node build.mjs sn-t1-3 h order)
import u05 from './_sn-t1-3/u05.js';
import { patterns as p05 } from './_sn-t1-3/u05-q.js';
import u06 from './_sn-t1-3/u06.js';
import { patterns as p06 } from './_sn-t1-3/u06-q.js';
import u07 from './_sn-t1-3/u07.js';
import { patterns as p07 } from './_sn-t1-3/u07-q.js';
import { withCC } from './_cc/apply.js';
import { snPatterns } from './_cc/sn-apply.js';
import cc from './_cc/sn-t1-3.js';

const book = {
  edition: 'sn',
  subject: '통합사회1',
  chapter: { no: 'Ⅲ', title: '자연환경과 인간' },
  units: [u05, u06, u07],
};

export default withCC(book, snPatterns(cc, { '05': p05, '06': p06, '07': p07 }));
