// 수업 PPT 만들기
//   node art.mjs          (그림 — 처음 한 번, 또는 그림 목록을 바꿀 때)
//   node build.mjs 1      → out/승민T-통합사회-겨울특강-1주차.pptx
// 주차별 내용은 w01.mjs, w02.mjs …에 있다.
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, makeDeck, deckTools, finishNotes, plan, TEXTS, lineWidth } from './lib.mjs';
import { applyAnimations } from './anim.mjs';

const wk = String(process.argv[2] || '1').padStart(2, '0');
const mod = await import(`./w${wk}.mjs`);
const pres = makeDeck({ title: mod.TITLE });
const T = deckTools(pres);
mod.default(pres, T);
for (const s of T.ALL) if (!s.spec && s.head) plan(s, {});
const clicks = finishNotes(T.ALL);
// 줄 넘침 검사(맑은 고딕 기준 어림): 칸 너비보다 긴 줄을 모두 알려 준다
const over = [];
for (const t of TEXTS) {
  const no = T.ALL.indexOf(t.s) + 1;
  const lines = t.text.split('\n');
  for (const ln of lines) { const need = lineWidth(ln, t.size); if (need > t.w + 0.02) over.push(`${no}쪽 [너비 ${t.size}pt, 칸 ${t.w.toFixed(2)} < ${need.toFixed(2)}] ${ln}`); }
  const hh = (lines.length * t.size * t.lsm * 1.2) / 72;
  if (lines.length > 1 && hh > t.h + 0.12) over.push(`${no}쪽 [높이 ${lines.length}줄, 칸 ${t.h.toFixed(2)} < ${hh.toFixed(2)}] ${t.text.replace(/\n/g, ' / ')}`);
}
writeFileSync(join(ROOT, 'out', 'line-check.txt'), over.join('\n'));
writeFileSync(join(ROOT, 'out', 'auto-wrap.txt'), TEXTS.filter((t) => t.auto).map((t) => `${T.ALL.indexOf(t.s) + 1}쪽 | ${t.text.replace(/\n/g, ' ⏎ ')}`).join('\n'));
console.log(`줄 넘침 ${over.length}곳 → out/line-check.txt`);
mkdirSync(join(ROOT, 'out'), { recursive: true });
const FILE = join(ROOT, 'out', `${mod.FILE}.pptx`);
await pres.writeFile({ fileName: FILE });
const res = await applyAnimations(FILE, T.ALL.map((s) => s.spec));
console.log(`${FILE} (${T.ALL.length}장, 애니메이션 ${res.slides}장, 클릭 ${clicks}번, 같은 그림 ${res.dedup}개 합침)`);
writeFileSync(join(ROOT, 'out', `${mod.FILE}.txt`), T.ALL.map((s, i) => `── ${i + 1}쪽\n${s.notes}`).join('\n\n'));
