// 시안 P(깔끔형)·Q(디자인형) 꾸밈 그림 만들기 (2026-12-14)
//   node tools/deco-paper.mjs → assets/deco/ 에 저장
//   - contour-1~5.svg : 시안 P 단원 첫머리의 등고선(MINIMAP = 지도). 대단원 색(시안 H 색)으로 따로 만든다.
//   - globe-1~5.svg   : 시안 Q 단원 번호 뒤 지구본 선 그림(경선·위선), 대단원 색
//   - ic-*.svg        : 시안 Q 상자 이름표 안의 흰 아이콘(Tabler Icons, MIT — node_modules/@tabler/icons)
// 기준 교재(무지개 띠·나침반)를 따라 하지 않고 우리 책 이름(작은 지도)에 맞춘 무늬를 쓴다.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'assets/deco');
mkdirSync(OUT, { recursive: true });

// 시안 H 대단원 색(themes/h.css) — Ⅰ~Ⅴ
const C1 = ['#1d6c74', '#7d3566', '#3c7a37', '#b5651d', '#234e8a'];

// 고정 난수(같은 그림이 늘 나오게)
let seed = 20261214;
const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);

// 닫힌 곡선(점들) → 부드러운 path (Catmull-Rom → 3차 베지어)
function smooth(pts) {
  const n = pts.length; const f = (v) => v.toFixed(1);
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + 'Z';
}
// 봉우리 하나의 등고선 묶음
function peak(cx, cy, levels, r0, dr, sx = 1, sy = 1) {
  const harm = [2, 3, 4, 5].map((k) => ({ k, a: (rnd() * .16 + .04) / (k * .55), p: rnd() * Math.PI * 2 }));
  const out = [];
  for (let l = 0; l < levels; l++) {
    const r = r0 + l * dr; const pts = [];
    for (let i = 0; i < 72; i++) {
      const t = (i / 72) * Math.PI * 2;
      const w = 1 + harm.reduce((s, h) => s + h.a * Math.cos(h.k * t + h.p + l * .18), 0);
      pts.push([cx + Math.cos(t) * r * w * sx, cy + Math.sin(t) * r * w * sy]);
    }
    out.push(smooth(pts));
  }
  return out;
}

// 단원 첫머리 띠(가로 840 × 세로 240, 쪽 폭 210mm 기준)의 왼쪽 위·오른쪽 끝에 봉우리
seed = 20261214;
const peaks = [
  ...peak(70, 40, 9, 16, 15, 1.25, .9),
  ...peak(790, 150, 8, 14, 15, 1.1, 1),
  ...peak(610, -30, 5, 30, 16, 1.4, .8),
];
C1.forEach((c, i) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 240" preserveAspectRatio="xMidYMid slice"><g fill="none" stroke="${c}" stroke-width="1.3" stroke-opacity=".38">${peaks
    .map((d, k) => `<path d="${d}"${k % 4 === 0 ? ' stroke-width="1.9" stroke-opacity=".55"' : ''}/>`).join('')}</g></svg>`;
  writeFileSync(join(OUT, `contour-${i + 1}.svg`), svg);
});

// 지구본 선 그림(시안 Q): 원 + 경선 6개 + 위선 5개, 23.5° 기울임
C1.forEach((c, i) => {
  const R = 90, cx = 100, cy = 100;
  const mer = [15, 40, 62, 80].map((rx) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx * R / 90}" ry="${R}"/>`).join('');
  const par = [-60, -30, 0, 30, 60].map((lat) => {
    const y = cy + Math.sin((lat * Math.PI) / 180) * R; const hw = Math.cos((lat * Math.PI) / 180) * R;
    return `<line x1="${(cx - hw).toFixed(1)}" y1="${y.toFixed(1)}" x2="${(cx + hw).toFixed(1)}" y2="${y.toFixed(1)}"/>`;
  }).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><g transform="rotate(-23.5 100 100)" fill="none" stroke="${c}" stroke-width="1.6" stroke-opacity=".32"><circle cx="${cx}" cy="${cy}" r="${R}" stroke-width="2.4" stroke-opacity=".45"/>${mer}<line x1="${cx}" y1="${cy - R}" x2="${cx}" y2="${cy + R}"/>${par}<line x1="${cx}" y1="${cy - R - 8}" x2="${cx}" y2="${cy - R}" stroke-width="2.4"/></g></svg>`;
  writeFileSync(join(OUT, `globe-${i + 1}.svg`), svg);
});

// 흰 아이콘(Tabler)
const TAB = join(ROOT, 'node_modules/@tabler/icons/icons/outline');
const ICONS = { source: 'photo-search', pattern: 'bulb', summary: 'notebook', check: 'list-check', exam: 'pencil', thinker: 'user-circle', example: 'chart-dots', note: 'bookmark', key: 'map-pin' };
for (const [k, name] of Object.entries(ICONS)) {
  const svg = readFileSync(join(TAB, `${name}.svg`), 'utf8')
    .replace(/<path stroke="none" d="M0 0h24v24H0z" fill="none"\s*\/>/, '')
    .replace(/stroke="currentColor"/, 'stroke="#ffffff"').replace(/stroke-width="2"/, 'stroke-width="2.1"')
    .replace(/class="[^"]*"/, '').replace(/width="24"/, '').replace(/height="24"/, '');
  writeFileSync(join(OUT, `ic-${k}.svg`), svg);
}
console.log('저장:', OUT);
