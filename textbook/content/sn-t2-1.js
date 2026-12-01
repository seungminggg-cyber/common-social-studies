// 수능 MINIMAP 통합사회2 Ⅰ. 인권 보장과 헌법 — 수능판 내용 (2028 수능 예시문항 39개 분석으로 줄이고 다시 씀)
// 설계: textbook/수능/분석/목차안.json, 개념지도-t*.json, 카드/*.json / 기준: textbook/수능/본문기준.md, 출제기준.md
// 문제는 _sn-t2-1/uNN-q.js(patterns = 이렇게 나온다 O/X), 문항 싣는 순서는 _sn-t2-1/order.json(node build.mjs sn-t2-1 h order)
import u01 from './_sn-t2-1/u01.js';
import { patterns as p01 } from './_sn-t2-1/u01-q.js';
import u02 from './_sn-t2-1/u02.js';
import { patterns as p02 } from './_sn-t2-1/u02-q.js';
import u03 from './_sn-t2-1/u03.js';
import { patterns as p03 } from './_sn-t2-1/u03-q.js';
import { withCC } from './_cc/apply.js';
import { snPatterns } from './_cc/sn-apply.js';
import cc from './_cc/sn-t2-1.js';

const book = {
  edition: 'sn',
  subject: '통합사회2',
  chapter: { no: 'Ⅰ', title: '인권 보장과 헌법' },
  units: [u01, u02, u03],
};

export default withCC(book, snPatterns(cc, { '01': p01, '02': p02, '03': p03 }));
