// 색·아이콘·초상·지도 목록 (art.mjs와 build가 같이 쓴다)
// 초록 칠판에 빔으로 쏘는 화면: 검정(#000) = 빛을 안 쏘는 곳 = 칠판 색 그대로.
// 그래서 바탕은 검정, 글자·선은 밝은 색만 쓴다. 빨강·진한 파랑·보라는 칠판 위에서 탁해진다.
// 칠판 위에서는 흰색과 하늘색이 비슷하게 보이므로 강조는 노랑이 맡는다(겨울특강 OT 칠판 시험 결과).
export const COLORS = {
  // 2026-12-18 강사: "흰색 진한 글씨 + 노란색 진한 글씨로 포인트, 두 색 위주로 간단하게"(윤성훈T 강의 화면처럼)
  bg: '000000',
  text: 'FFFFFF', // 흰 글씨(기본)
  yellow: 'FFE14D', // 노란 글씨(포인트) — 초록 칠판 위에서는 연두빛 노랑으로 보인다
  sub: 'C9C9C9', // 보조 글씨(옅은 흰색)
  dim: '6E6E6E', // 흐린 글씨(지나간 항목·아직 안 한 항목)
  line: '8A8A8A', // 가는 선
  card: '1B1B1B', // 칸 바탕(칠판 위에서 살짝 밝은 판처럼 보임)
  card2: '2B2B2B', // 지금 보는 칸 바탕
  land: '2A2A2A', coast: 'E8E8E8', landHot: '5A5218', // 지도
};
const ALL = ['white', 'yellow', 'dim'];
export const ICONS = Object.fromEntries([
  'hourglass', 'map-pin', 'building-community', 'scale', 'bulb', 'users', 'world', 'sun', 'droplet', 'home-heart', 'coin',
  'checkbox', 'heart-handshake', 'brain', 'book-2', 'notebook', 'device-mobile', 'clock', 'clipboard-text', 'school', 'target',
  'list-details', 'chart-dots', 'flag', 'mood-smile', 'leaf', 'alert-triangle', 'pencil', 'square-check', 'file-text', 'route',
  'map-2', 'gavel', 'heart', 'repeat', 'eye', 'stethoscope', 'building-skyscraper', 'bus', 'quote', 'chalkboard', 'zoom-question',
  'news', 'chart-bar', 'message-circle', 'arrows-split', 'puzzle', 'search', 'coffee', 'player-play', 'calendar-week', 'car',
  'ban', 'check', 'x', 'arrow-right', 'question-mark', 'speakerphone', 'wind', 'user', 'temperature-sun', 'crown', 'building-bank', 'coin', 'trees', 'book', 'leaf', 'ice-cream', 'device-gamepad-2', 'brand-instagram', 'brand-youtube',
].map((n) => [n, ALL]));
// 사상가 초상(그림 파일 이름 pt-<id>.jpg) → 테두리 색
export const PORTRAITS = {
  socrates: 'white', aristotle: 'white', epicurus: 'white', zeno: 'white', aquinas: 'white', kant: 'white',
  bentham: 'white', mill: 'white', confucius: 'white', buddha: 'white', laozi: 'white', jeongyakyong: 'white', mencius: 'white',
};
// 지도: bbox [서경, 남위, 동경, 북위], size = 그림 비율(px), points = 화면 위치를 알고 싶은 곳
export const MAPS = {
  dust: { bbox: [74, 22, 148, 52], size: [1000, 560], hot: ['KOR'], points: {
    taklamakan: [83, 39], gobi: [105, 43], beijing: [116.4, 39.9], seoul: [127, 37.5], tokyo: [139.7, 35.7], yellowsea: [123.5, 35.5],
  } },
  world: { bbox: [-20, -5, 105, 70], size: [1100, 720], coast: 1.3, border: 0.7, points: {
    sweden: [16, 63], sahara: [5, 23], turkiye: [36, 38.5], kashmir: [75.5, 34.6],
  } },
};
// 꺾은선 그래프(개념도): 개념서 t1-2.js의 EASTERLIN·INCOME_CURVE와 같은 점
export const CHARTS = {
  easterlin: { size: [1100, 640], xmax: 10, ymax: 10, xlabel: '시간(경제 성장)', ylabel: '높음', series: [
    { pts: [[0, 1.8], [2.5, 3.5], [5, 5.3], [7.5, 7.2], [10, 9.1]], color: 'text' },
    { pts: [[0, 1.8], [2.5, 2.25], [5, 2.45], [7.5, 2.55], [10, 2.6]], color: 'yellow' },
  ] },
  income: { size: [1100, 640], xmax: 160, ymax: 10, xlabel: '연간 소득', ylabel: '높음', vlines: [[75, '7.5만 달러'], [95, '9.5만 달러']], series: [
    { pts: [[0, 1], [25, 4.8], [50, 6.6], [75, 7.3], [110, 7.0], [160, 6.3]], color: 'text' },
    { pts: [[0, 0.6], [30, 4], [60, 6.4], [95, 7.9], [130, 7.7], [160, 7.4]], color: 'yellow' },
  ] },
};
