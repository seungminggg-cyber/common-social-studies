// 차분한 그림 색(시안 R, 2026-12-14 강사: "지도 이미지가 쪽과 따로 논다" → 책 색에 맞춘 차분한 지도)
// 지도·그래프·도식 SVG 안의 색을 바꾼다. 내용 파일(content)의 색 지정은 그대로 두고 그릴 때만 바꾼다.
//   - 바다·육지·경계·해안선·강 같은 바탕 색: 정해 둔 차분한 색으로(아래 BASE)
//   - 그 밖의 진한 색(종교·문화권 같은 구분 색, 단계 구분 색): 채도를 낮추고 조금 밝게 → 쨍하지 않게
//   - 회색·흰색·검정은 그대로
const BASE = {
  '#d7eaf7': '#e8edf1', '#d3e8f6': '#e8edf1', // 바다
  '#bad6ec': '#d5dde4',                        // 경위선
  '#f4f0e6': '#fbf8f1', '#efe9dc': '#f6f1e6', '#f6f2e8': '#f8f4ec', // 육지
  '#79a5c9': '#a3b1bd', '#9fb6c8': '#b8c1c9',  // 해안선·지구 테두리
  '#8796a5': '#b1b8bf',                        // 지도 테두리
  '#b6d8f2': '#d6e1e9', '#4f93d2': '#9db1c1',  // 호수
  '#2f7fcf': '#7c9bb4', '#1864ab': '#5b7d9a',  // 강
};
const hex2rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const rgb2hex = (r) => '#' + r.map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0')).join('');
function rgb2hsl([r, g, b]) {
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  if (mx === mn) return [0, 0, l];
  const d = mx - mn, s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  const h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h / 6, s, l];
}
function hsl2rgb([h, s, l]) {
  if (!s) return [l, l, l];
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  const f = (t) => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
  return [f(h + 1 / 3), f(h), f(h - 1 / 3)];
}
export function calmColor(hex) {
  const k = hex.toLowerCase();
  if (BASE[k]) return BASE[k];
  if (!/^#[0-9a-f]{6}$/.test(k)) return hex;
  const [h, s, l] = rgb2hsl(hex2rgb(k));
  if (s < 0.14 || l > 0.96 || l < 0.08) return hex;         // 회색·흰색·검정
  const s2 = Math.min(s * 0.62, 0.5);                         // 채도 낮추기
  const l2 = l < 0.35 ? l + 0.06 : l + (0.94 - l) * 0.1;      // 아주 진한 색은 조금만, 나머지는 살짝 밝게
  return rgb2hex(hsl2rgb([h, s2, l2]));
}
// 그림 HTML 안의 fill·stroke·stop-color 색(#rrggbb)을 바꾼다. 지형 바탕 사진은 채도만 낮춘다.
export function calmFigure(html) {
  return html
    .replace(/(fill|stroke|stop-color)="(#[0-9a-fA-F]{6})"/g, (m, a, c) => `${a}="${calmColor(c)}"`)
    .replace(/(fill|stroke|background|color):\s*(#[0-9a-fA-F]{6})/g, (m, a, c) => `${a}:${calmColor(c)}`)
    .replace(/<image (?![^>]*style=)/g, '<image style="filter:saturate(.72) brightness(1.03)" ');
}
