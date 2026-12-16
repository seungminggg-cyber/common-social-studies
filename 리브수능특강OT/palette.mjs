// 색과 아이콘 목록 (art.mjs와 build.mjs가 같이 쓴다)
// 리브 아카데미 화이트보드에 빔으로 쏘는 화면(현장 발표).
//   - 화이트보드는 흰 바탕이므로 밝은 바탕 + 아주 진한 글자 + 선명한 색 덩어리로 만든다.
//   - 빔은 연한 색·가는 글자를 날려 버리므로, 연회색 글자는 쓰지 않고 색은 진하고 채도가 높은 것만 쓴다.
export const COLORS = {
  bg: 'F7F8FA', // 바탕(아주 옅은 회백색 — 순백보다 반짝이는 화이트보드에서 덜 눈부심)
  white: 'FFFFFF',
  text: '0A0F1E', // 본문(거의 검정)
  sub: '2B3547', // 보조 글자(진한 회청색 — 빔에서도 읽힘)
  dim: '5E6A7E', // 아주 작은 표시만
  line: 'C3CBD8', // 가는 테두리
  blue: '1E50FF', // 주 색 · 통합사회(통합사회1)
  purple: '7A2BF5', // 통합사회2
  green: '00A35C', // 통합과학 · 좋은 쪽
  red: 'EE1846', // 경고 · 강조
  orange: 'FF7A00', // 보조 강조
  yellow: 'FFD21F', // 형광펜 띠 · 어두운 칸 위 강조
  navy: '0B1B3F', // 어두운 칸(표지 카드 등)
};
const ALL = ['blue', 'purple', 'green', 'red', 'orange', 'yellow', 'text', 'white'];
export const ICONS = Object.fromEntries([
  'school', 'books', 'target', 'calendar', 'calendar-event', 'alert-triangle', 'trophy', 'chart-bar', 'chart-line', 'users',
  'users-group', 'map-pin', 'clock', 'flask', 'world', 'scale', 'calculator', 'book-2', 'notebook', 'device-mobile',
  'circle-check', 'x', 'ban', 'brain', 'robot', 'pizza', 'building-bank', 'stairs-up', 'run', 'flag', 'bulb', 'pencil',
  'clipboard-check', 'list-check', 'checklist', 'repeat', 'arrows-exchange', 'zoom-question', 'atom', 'microscope', 'leaf',
  'trending-down', 'trending-up', 'percentage', 'hand-stop', 'user-check', 'lifebuoy', 'compass', 'route', 'speakerphone',
  'flame', 'bolt', 'sparkles', 'medal', 'certificate', 'arrow-big-down-lines', 'message-question', 'file-text', 'news',
  'writing', 'chart-histogram', 'building-community', 'map-2', 'target-arrow', 'puzzle', 'eye', 'hourglass-high', 'sum',
  'question-mark', 'mood-smile', 'heart-handshake', 'key', 'lock-open',
].map((n) => [n, ALL]));
