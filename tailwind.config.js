/** @type {import('tailwindcss').Config} */
// 색: 강사 교재 표지에서 가져옴 (2026-12)
//  - MINIMAP 개념서 '유성우': 밤하늘 남색(night) + 금빛 별(gold)
//  - MINT 주간지 '크리스털 잎': 민트 보석(mint) + 짙은 청록 바탕(deep)
// 화면 곳곳의 indigo(주 색)·violet(보조 색) 이름은 그대로 두고 값만 바꿔서, 앱 전체 색이 한 번에 바뀐다.
const night = {
  50: '#EEF2FC', 100: '#DCE3F7', 200: '#BAC7EE', 300: '#8FA3E0', 400: '#6680CF',
  500: '#4865BE', 600: '#3450A6', 700: '#2A418A', 800: '#22346E', 900: '#1D2F63', 950: '#0B1B3A',
};
const mint = {
  50: '#EAFBF4', 100: '#CCF5E5', 200: '#9DEBCF', 300: '#5FE0B4', 400: '#2FC796',
  500: '#1FA982', 600: '#158C6C', 700: '#0F7A60', 800: '#0E5F4C', 900: '#0C4C3E', 950: '#04201C',
};
const gold = {
  50: '#FFF9EC', 100: '#FFF1D2', 200: '#FFE7B0', 300: '#FFD98A', 400: '#F7C463',
  500: '#E3A843', 600: '#BF8728', 700: '#95661C', 800: '#6E4B17', 900: '#4D3512',
};
export default {
  content: ['./index.html', './src/**/*.js'],
  theme: {
    extend: {
      colors: {
        indigo: night,
        violet: mint,
        night,
        mint,
        gold,
        deep: { DEFAULT: '#123F5E', dark: '#0A1A33', light: '#1D7E92' },
        paper: '#F4F6FB',
      },
      fontFamily: {
        sans: ['"Pretendard Variable"', 'Pretendard', '-apple-system', 'BlinkMacSystemFont', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
