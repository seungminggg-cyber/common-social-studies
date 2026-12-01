// 수능 MINIMAP 통합사회1 Ⅱ. 인간, 사회, 환경과 행복 — 수능판 내용 (2028 수능 예시문항 39개 분석으로 줄이고 다시 씀)
// 설계: textbook/수능/분석/목차안.json, 개념지도-t*.json, 카드/*.json / 기준: textbook/수능/본문기준.md, 출제기준.md
// 문제는 _sn-t1-2/uNN-q.js(patterns = 이렇게 나온다 O/X), 문항 싣는 순서는 _sn-t1-2/order.json(node build.mjs sn-t1-2 h order)
import u03 from './_sn-t1-2/u03.js';
import { patterns as p03 } from './_sn-t1-2/u03-q.js';
import u04 from './_sn-t1-2/u04.js';
import { patterns as p04 } from './_sn-t1-2/u04-q.js';
import { withCC } from './_cc/apply.js';
import { snPatterns } from './_cc/sn-apply.js';
import cc from './_cc/sn-t1-2.js';

const book = {
  edition: 'sn',
  subject: '통합사회1',
  chapter: { no: 'Ⅱ', title: '인간, 사회, 환경과 행복' },
  units: [u03, u04],
};

export default withCC(book, snPatterns(cc, { '03': p03, '04': p04 }));
