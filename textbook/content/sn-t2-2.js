// 수능 MINIMAP 통합사회2 Ⅱ. 사회 정의와 불평등 — 수능판 내용 (2028 수능 예시문항 39개 분석으로 줄이고 다시 씀)
// 설계: textbook/수능/분석/목차안.json, 개념지도-t*.json, 카드/*.json / 기준: textbook/수능/본문기준.md, 출제기준.md
// 문제는 _sn-t2-2/uNN-q.js(patterns = 이렇게 나온다 O/X), 문항 싣는 순서는 _sn-t2-2/order.json(node build.mjs sn-t2-2 h order)
import u04 from './_sn-t2-2/u04.js';
import { patterns as p04 } from './_sn-t2-2/u04-q.js';
import u05 from './_sn-t2-2/u05.js';
import { patterns as p05 } from './_sn-t2-2/u05-q.js';
import u06 from './_sn-t2-2/u06.js';
import { patterns as p06 } from './_sn-t2-2/u06-q.js';
import { withCC } from './_cc/apply.js';
import { snPatterns } from './_cc/sn-apply.js';
import cc from './_cc/sn-t2-2.js';

const book = {
  edition: 'sn',
  subject: '통합사회2',
  chapter: { no: 'Ⅱ', title: '사회 정의와 불평등' },
  units: [u04, u05, u06],
};

export default withCC(book, snPatterns(cc, { '04': p04, '05': p05, '06': p06 }));
