// 수능 MINIMAP 통합사회2 Ⅱ. 사회 정의와 불평등 — 수능판 내용 (2028 수능 예시문항 39개 분석으로 줄이고 다시 씀)
// 설계: textbook/수능/분석/목차안.json, 개념지도-t2.json, 카드/*.json
// 표시법은 내신판(content/t1-1.js 위쪽)과 같다. 문제는 _sn-t2-2/uNN-q.js 에 따로 둔다.
import u05 from './_sn-t2-2/u05.js';
import { withCC } from './_cc/apply.js';
import cc from './_cc/sn-t2-2.js';

const book = {
  edition: 'sn', // 수능판 표시(출제 빈도 기준 문구 등)
  subject: '통합사회2',
  chapter: { no: 'Ⅱ', title: '사회 정의와 불평등' },
  units: [u05], // 견본: 05만 (나머지 04·06은 견본 확인 뒤)
};

export default withCC(book, cc);
