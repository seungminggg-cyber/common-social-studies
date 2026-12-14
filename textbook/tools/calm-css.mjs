// 시안 R의 차분한 그림 색 CSS 만들기(2026-12-14): themes/base.css에서 그림(.fig-svg·.dg-·.fig) 색 규칙을 모아
// lib/calm.js의 calmColor로 바꾼 색을 .theme-r 아래에 다시 적는다 → themes/r-fig.css (손으로 고치지 말고 이 도구로 다시 만든다)
//   node tools/calm-css.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { calmColor } from '../lib/calm.js';

const src = readFileSync(new URL('../themes/base.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const out = [];
for (const m of src.matchAll(/([^{}@]+)\{([^{}]*)\}/g)) {
  const sel = m[1].trim();
  if (!/\.fig-svg|\.dg-|\.fig\b|\.fig-/.test(sel)) continue;
  const decls = m[2].split(';').map((d) => d.trim()).filter((d) => /#[0-9a-fA-F]{3,6}\b/.test(d) && /^(fill|stroke|color|background|background-color|border[a-z-]*|stop-color|outline[a-z-]*|box-shadow)\s*:/.test(d));
  if (!decls.length) continue;
  const fixed = decls.map((d) => d.replace(/#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g, (h, x) => calmColor(x.length === 3 ? '#' + [...x].map((c) => c + c).join('') : h)));
  if (fixed.join() === decls.join()) continue;
  out.push(`${sel.split(',').map((s) => `.theme-r ${s.trim()}`).join(', ')} { ${fixed.join('; ')}; }`);
}
writeFileSync(new URL('../themes/r-fig.css', import.meta.url), `/* 자동 생성: node tools/calm-css.mjs — 시안 R 그림 색(차분하게). base.css의 그림 색을 lib/calm.js로 바꾼 것 */\n${out.join('\n')}\n`);
console.log(`r-fig.css: ${out.length}개 규칙`);
