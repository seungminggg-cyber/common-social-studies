// 처음 시작할 때 쓰는 기본값과, 예전 샘플 데이터를 알아보는 데 쓰는 목록
// (2026-12: 예전 인천 학교 5곳 샘플은 더 이상 넣지 않아요. 강사가 '첫 반 만들기'로 시작합니다.)
import { doc, setDoc, addDoc, collection } from 'firebase/firestore';
import { db } from './firebase.js';

// 예전 샘플 학교 (정리용). id 또는 이름이 같으면 '처음부터 다시 시작' 카드에서 지울 대상으로 보여 줘요.
export const LEGACY_SCHOOLS = [
  { id: 'gyeyang', name: '계양고' },
  { id: 'jakjeon', name: '작전고' },
  { id: 'icintl', name: '인천국제고' },
  { id: 'seoun', name: '서운고' },
  { id: 'gyesan', name: '계산여고' },
];

// 예전 샘플이 넣은 앱 설정 문구 (그대로 남아 있으면 정리할 때 비워요)
export const LEGACY_CONFIG = {
  appSubtitle: '작전고 · 계양고 · 인천국제고 · 서운고 · 계산여고',
  noticeHeadline: '이번 주는 2학기 기말 대비 핵심 선지 정복 주간!',
  noticeSubtext: '등하교 시간 3분만 투자해서 O/X와 빈칸 퀴즈를 풀어보세요. 틀린 문제는 오답 노트에 자동으로 모입니다.',
};

export const DEFAULT_CLASS_NAME = '예비고1 통합사회 특강 1반';

// 첫 반 만들기: 반 하나 + 비어 있는 앱 이름·강사 호칭만 기본값으로 채움 (이미 있으면 그대로)
export async function createFirstClass({ name, schedule = '', config = {} }) {
  const fill = {};
  if (!config.appTitle) fill.appTitle = '승민T 통합사회';
  if (!config.teacherName) fill.teacherName = '승민T';
  if (Object.keys(fill).length) await setDoc(doc(db, 'config', 'app'), fill, { merge: true });
  return addDoc(collection(db, 'schools'), { name, schedule, order: 1, createdAt: Date.now() });
}

// 예전 샘플 문제 (이전 교육과정 단원명). 지금은 새로 넣지 않고,
// 문제 팩이 처음 들어갈 때 이미 들어 있던 샘플만 골라서 지우는 데 사용합니다.
const QUIZZES = [
  {
    type: 'ox', unit: 'Ⅵ. 사회 정의와 불평등',
    question: '롤스는 천부적 재능의 분포 그 자체를 정의롭다거나 부정의하다고 보지 않으며, 이를 공동의 자산으로 간주한다.',
    answer: 'O',
    explanation: '롤스는 천부적 재능 자체는 우연적 사실로 보고, 그로 인한 이익은 최소 수혜자에게 최대 이익이 되도록(차등의 원칙) 공동의 자산으로 활용해야 한다고 보았습니다.',
  },
  {
    type: 'ox', unit: 'Ⅵ. 사회 정의와 불평등',
    question: '노직은 결과적 평등을 실현하기 위해 국가가 과세를 통해 부를 재분배하는 것을 정당하다고 본다.',
    answer: 'X',
    explanation: '노직은 소유 권리론 입장에서 근로 소득에 대한 재분배 과세는 강제 노동과 같다고 비판하며 최소 국가론을 주장했습니다.',
  },
  {
    type: 'ox', unit: 'Ⅴ. 시장 경제와 금융',
    question: '합리적 선택을 할 때는 이미 지출하여 회수할 수 없는 매몰 비용까지 모두 고려해야 한다.',
    answer: 'X',
    explanation: '매몰 비용은 이미 발생하여 회수할 수 없는 비용이므로 합리적 선택 시 고려하지 않습니다.',
  },
  {
    type: 'ox', unit: 'Ⅶ. 문화와 다양성',
    question: '극단적 문화 상대주의는 인류의 보편적 가치를 부정하는 윤리적 회의주의에 빠질 우려가 있다.',
    answer: 'O',
    explanation: '모든 문화를 무조건 인정하는 극단적 문화 상대주의는 인권 침해 문화까지 용인할 수 있어 보편 윤리 차원의 성찰이 필요합니다.',
  },
  {
    type: 'blank', unit: 'Ⅵ. 사회 정의와 불평등',
    question: '롤스는 정의의 원칙을 도출하기 위해 당사자들이 자신의 사회적 지위나 능력을 모르는 가상 상황인 [    ]의 베일을 쓴 원초적 입장을 가정한다.',
    answer: '무지', hint: 'ㅁㅈ (2글자)',
  },
  {
    type: 'blank', unit: 'Ⅴ. 시장 경제와 금융',
    question: '어떤 대안을 선택함으로써 포기하게 되는 대안들 중 가장 가치가 큰 것의 가치를 [    ](이)라고 한다.',
    answer: '기회비용/기회 비용', hint: 'ㄱㅎㅂㅇ (4글자)',
  },
  {
    type: 'blank', unit: 'Ⅳ. 인권 보장과 헌법',
    question: '국민의 기본권은 국가 안전보장·질서유지·[    ]을(를) 위하여 필요한 경우에 한하여 법률로써 제한할 수 있다.',
    answer: '공공복리', hint: 'ㄱㄱㅂㄹ (4글자)',
  },
];

const CARDS = [
  {
    type: 'concept', title: '롤스 (공정으로서의 정의)', tag: '복지 자본주의',
    body: '원초적 입장에서 [무지의 베일]을 쓰고 합의 → 제1원칙 평등한 자유, 제2원칙 기회균등 및 [차등의 원칙](최소 수혜자 최대 이익)',
  },
  {
    type: 'concept', title: '노직 (소유 권리로서의 정의)', tag: '자유 지상주의',
    body: '취득·양도·교정의 과정이 정당하면 그 결과는 정의로움 → 국가의 재분배 반대 및 [최소 국가론] 주장',
  },
  { type: 'flash', unit: '사회 정의', front: '롤스가 말한 천부적 재능의 성격은?', back: '천부적 재능의 분포는 우연적이며, 그로 인한 이익은 [공동의 자산]으로 보아 최소 수혜자에게 유리해야 한다.' },
  { type: 'flash', unit: '시장 경제', front: '기회비용 = ?', back: '[명시적 비용](실제 지출한 돈) + [암묵적 비용](포기한 대안의 가치)' },
  { type: 'flash', unit: '인권과 헌법', front: '바이마르 헌법(1919)에서 처음 명시된 기본권은?', back: '인간다운 생활을 할 권리인 [사회권]' },
];

// 예전 샘플인지 확인하는 데 쓰는 문장 목록
export const LEGACY_SAMPLE_TEXTS = new Set([
  ...QUIZZES.map((q) => q.question),
  ...CARDS.map((c) => c.body || c.front),
]);
