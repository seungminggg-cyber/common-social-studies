// 수능 MINIMAP 통합사회2 Ⅴ. 미래와 지속가능한 삶 — 수능판 내용 (2028 수능 예시문항 39개 분석으로 줄이고 다시 씀)
// 설계: textbook/수능/분석/목차안.json, 개념지도-t*.json, 카드/*.json / 기준: textbook/수능/본문기준.md, 출제기준.md
// 문제는 _sn-t2-5/uNN-q.js(patterns = 이렇게 나온다 O/X), 문항 싣는 순서는 _sn-t2-5/order.json(node build.mjs sn-t2-5 h order)
import u14 from './_sn-t2-5/u14.js';
import { patterns as p14 } from './_sn-t2-5/u14-q.js';
import u15 from './_sn-t2-5/u15.js';
import { patterns as p15 } from './_sn-t2-5/u15-q.js';
import u16 from './_sn-t2-5/u16.js';
import { patterns as p16 } from './_sn-t2-5/u16-q.js';
import { withCC } from './_cc/apply.js';
import { snPatterns } from './_cc/sn-apply.js';
import cc from './_cc/sn-t2-5.js';

const book = {
  edition: 'sn',
  subject: '통합사회2',
  chapter: { no: 'Ⅴ', title: '미래와 지속가능한 삶' },
  units: [u14, u15, u16],
};

export default withCC(book, snPatterns(cc, { '14': p14, '15': p15, '16': p16 }));
