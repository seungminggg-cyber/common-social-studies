// 표지 그림을 앱에 옮긴 장식 (결과는 SVG 문자열 → html 안에서는 raw()로 넣는다)
//  - 별 지구: MINIMAP 개념서 표지 '유성우' — 밤하늘, 해안선을 이은 별, 금빛 한반도
//  - 크리스털 잎: MINT 주간지 표지 '어둠 속 크리스털 잎' — 민트 보석 면, 무지개 프리즘 빛
//  - 밤하늘 층: 별과 별똥별
// id: 한 화면에 같은 그림이 여러 개일 때 그라데이션·빛 번짐 이름이 겹치지 않게 (화면마다 고정된 값)
import { GLOBE, LEAF } from './art-data.js';

export const GOLD = '#FFD98A';
export const GOLD2 = '#FFE7B0';
const STAR = '#FFF3D2';
const PRISM = ['#FF8FB8', '#FFC86B', '#FFF27A', '#86F0A8', '#7FD0FF', '#B49CFF'];

const f = (v) => Math.round(v * 10) / 10;
function rng(seed) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}
// 네 갈래 반짝임 별
function sparkle(x, y, r, col = '#fff') {
  const q = r * 0.12;
  return `<path d="M${f(x)} ${f(y - r)}Q${f(x + q)} ${f(y - q)} ${f(x + r)} ${f(y)}Q${f(x + q)} ${f(y + q)} ${f(x)} ${f(y + r)}Q${f(x - q)} ${f(y + q)} ${f(x - r)} ${f(y)}Q${f(x - q)} ${f(y - q)} ${f(x)} ${f(y - r)}Z" fill="${col}"/>`;
}

// 별 지구. small: 로고처럼 작을 때(점 대신 가는 선, 한반도는 금빛 점으로 크게)
export function starGlobe({ id = 'g', small = false, cls = '' } = {}) {
  const g = GLOBE;
  const [sx, sy] = g.seoul;
  const defs = `<defs>
    <filter id="${id}-b" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${small ? 3 : 1.6}"/></filter>
    <radialGradient id="${id}-h" cx="100" cy="100" r="99" gradientUnits="userSpaceOnUse"><stop offset=".72" stop-color="#9FB8FF" stop-opacity=".28"/><stop offset="1" stop-color="#9FB8FF" stop-opacity="0"/></radialGradient>
    <radialGradient id="${id}-f" cx="78" cy="70" r="118" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#2E4588"/><stop offset="1" stop-color="#0D1838"/></radialGradient>
  </defs>`;
  const body = `<circle cx="100" cy="100" r="99" fill="url(#${id}-h)"/>
    <circle cx="100" cy="100" r="80" fill="url(#${id}-f)"/>
    <circle cx="100" cy="100" r="80" fill="none" stroke="#CFE0FF" stroke-width="${small ? 3 : 0.7}" opacity=".6"/>`;
  if (small) {
    return `<svg class="${cls}" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${defs}${body}
      <path d="${g.coast}" fill="${STAR}" fill-opacity=".14" stroke="${STAR}" stroke-width="3" stroke-linejoin="round" opacity=".85"/>
      <circle cx="${sx}" cy="${sy}" r="20" fill="${GOLD}" opacity=".55" filter="url(#${id}-b)"/><circle cx="${sx}" cy="${sy}" r="10" fill="${GOLD2}"/>
    </svg>`;
  }
  return `<svg class="${cls}" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${defs}${body}
    <path d="${g.grat}" fill="none" stroke="#9FB8FF" stroke-width=".35" opacity=".3"/>
    <path d="${g.coast}" fill="none" stroke="${STAR}" stroke-width=".35" opacity=".35"/>
    <path d="${g.coast}" fill="none" stroke="${GOLD}" stroke-width="2.4" stroke-dasharray="0 2.8" stroke-linecap="round" opacity=".45" filter="url(#${id}-b)"/>
    <path d="${g.coast}" fill="none" stroke="${STAR}" stroke-width="1.25" stroke-dasharray="0 2.8" stroke-linecap="round" opacity=".95"/>
    <path d="${g.kor}" fill="${GOLD}" opacity=".22"/>
    <path d="${g.kor}" fill="none" stroke="${GOLD}" stroke-width="2" filter="url(#${id}-b)"/>
    <path d="${g.kor}" fill="none" stroke="${GOLD2}" stroke-width=".9"/>
    <circle cx="${sx}" cy="${sy}" r="7" fill="#fff" opacity=".25" filter="url(#${id}-b)"/>${sparkle(sx, sy, 5.5, GOLD2)}
  </svg>`;
}

// 밤하늘 층(별 + 별똥별): 판 전체를 덮는 그림. w·h는 보기 상자 비율, 넘치는 부분은 잘린다
export function nightSky({ id = 's', w = 400, h = 220, stars = 70, meteors = 5, seed = 127, cls = '' } = {}) {
  const r = rng(seed);
  let st = '';
  for (let i = 0; i < stars; i++) {
    const big = r() > 0.93;
    st += `<circle cx="${f(r() * w)}" cy="${f(r() * h)}" r="${f(big ? 1 + r() * 0.6 : 0.35 + r() ** 2 * 0.7)}" fill="${big ? GOLD2 : '#fff'}" opacity="${f(0.3 + r() * 0.6)}"/>`;
  }
  let met = '';
  const a = (215 * Math.PI) / 180;
  for (let i = 0; i < meteors; i++) {
    const x = w * (0.15 + r() * 0.85), y = h * (0.1 + r() * 0.8), l = 26 + r() * 46;
    const x2 = x + l * Math.cos(a), y2 = y - l * Math.sin(a);
    met += `<line x1="${f(x2)}" y1="${f(y2)}" x2="${f(x)}" y2="${f(y)}" stroke="url(#${id}-m)" stroke-width="${f(0.6 + r() * 0.6)}" stroke-linecap="round"/><circle cx="${f(x)}" cy="${f(y)}" r="1.1" fill="#fff"/>`;
  }
  return `<svg class="${cls}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
    <defs><linearGradient id="${id}-m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#FFF6DC" stop-opacity=".95"/></linearGradient></defs>
    ${st}${met}
  </svg>`;
}

// 크리스털 잎 (prism: 잎 뒤로 지나가는 무지개 빛)
export function crystalLeaf({ id = 'l', prism = true, cls = '' } = {}) {
  const L = LEAF;
  const [tx, ty] = L.tip;
  const beams = prism
    ? PRISM.map((c, i) => `<path d="M${f(tx - 10)} ${f(ty + 40)}L${f(L.w + 60)} ${f(L.h * 0.45 + i * 9)}L${f(L.w + 60)} ${f(L.h * 0.45 + i * 9 + 7)}Z" fill="${c}" opacity=".22"/>`).join('')
    : '';
  return `<svg class="${cls}" viewBox="0 0 ${L.w} ${L.h}" overflow="visible" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
    <defs><filter id="${id}-b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter><filter id="${id}-s" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.2"/></filter></defs>
    ${prism ? `<g filter="url(#${id}-s)">${beams}</g>` : ''}
    <path d="${L.outline}" fill="#5FE0B4" opacity=".55" filter="url(#${id}-b)"/>
    ${L.facets.map(([d, c, o]) => `<path d="${d}" fill="${c}" opacity="${o}" stroke="#fff" stroke-width=".3" stroke-opacity=".8"/>`).join('')}
    <path d="${L.outline}" fill="none" stroke="#fff" stroke-width=".5" opacity=".7"/>
    <line x1="${L.stem[0]}" y1="${L.stem[1]}" x2="${L.stem[2]}" y2="${L.stem[3]}" stroke="#BFFBE4" stroke-width="1.8" stroke-linecap="round"/>
    <circle cx="${tx}" cy="${ty}" r="7" fill="#fff" opacity=".3" filter="url(#${id}-s)"/>${sparkle(tx, ty, 7)}
  </svg>`;
}
