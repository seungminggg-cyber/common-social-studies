// 색·아이콘·초상·지도 목록 (art.mjs와 build가 같이 쓴다)
// 초록 칠판에 빔으로 쏘는 화면: 검정(#000) = 빛을 안 쏘는 곳 = 칠판 색 그대로.
// 그래서 바탕은 검정, 글자·선은 밝은 색만 쓴다. 빨강·진한 파랑·보라는 칠판 위에서 탁해진다.
// 칠판 위에서는 흰색과 하늘색이 비슷하게 보이므로 강조는 노랑이 맡는다(겨울특강 OT 칠판 시험 결과).
export const COLORS = {
  bg: '000000',
  text: 'FFFFFF',
  sub: 'B9CAD6', // 보조 글자
  dim: '6F8796', // 흐린 글자·선
  line: '3A6A86', // 가는 테두리
  neon: '2BE4FF', // 하늘(통합사회1 색) — 주 색
  mint: '7CFFB2', // 민트 — 맞음(O)·좋은 쪽
  yellow: 'FFE066', // 분필 노랑 — 강조·핵심어
  pink: 'FF7AD9', // 분홍 — 틀림(X)·함정
  orange: 'FFB443', // 주황 — 둘째 비교 대상
  panel: '0E2230', // 아주 어두운 칸 바탕(칠판 위에서는 거의 칠판 색)
  land: '173B4C', coast: 'A8DCEE', landHot: '1C5C45', // 지도
};
const ALL = ['cyan', 'mint', 'yellow', 'pink', 'white', 'orange'];
export const ICONS = Object.fromEntries([
  'hourglass', 'map-pin', 'building-community', 'scale', 'bulb', 'users', 'world', 'sun', 'droplet', 'home-heart', 'coin',
  'checkbox', 'heart-handshake', 'brain', 'book-2', 'notebook', 'device-mobile', 'clock', 'clipboard-text', 'school', 'target',
  'list-details', 'chart-dots', 'flag', 'mood-smile', 'leaf', 'alert-triangle', 'pencil', 'square-check', 'file-text', 'route',
  'map-2', 'gavel', 'heart', 'repeat', 'eye', 'stethoscope', 'building-skyscraper', 'bus', 'quote', 'chalkboard', 'zoom-question',
  'news', 'chart-bar', 'message-circle', 'arrows-split', 'puzzle', 'search', 'coffee', 'player-play', 'calendar-week', 'car',
  'ban', 'check', 'x', 'arrow-right', 'question-mark', 'speakerphone', 'wind',
].map((n) => [n, ALL]));
// 사상가 초상(그림 파일 이름 pt-<id>.jpg) → 테두리 색
export const PORTRAITS = {
  socrates: 'yellow', aristotle: 'yellow', epicurus: 'cyan', zeno: 'orange', aquinas: 'cyan', kant: 'yellow',
  bentham: 'cyan', mill: 'orange', confucius: 'yellow', buddha: 'yellow', laozi: 'yellow', jeongyakyong: 'yellow', mencius: 'yellow',
};
// 지도: bbox [서경, 남위, 동경, 북위], size = 그림 비율(px), points = 화면 위치를 알고 싶은 곳
export const MAPS = {
  dust: { bbox: [74, 22, 148, 52], size: [1000, 560], hot: ['KOR'], points: {
    taklamakan: [83, 39], gobi: [105, 43], beijing: [116.4, 39.9], seoul: [127, 37.5], tokyo: [139.7, 35.7], yellowsea: [123.5, 35.5],
  } },
};
