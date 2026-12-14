// 정답 가린 문제지(글자본) 만들기 — 정답 가리고 풀기용. 정답·해설·함정·난이도·예상 오답률을 뺀다.
//   node 기출변형/MINT/tools/blind.mjs 수능반 t1-03 <출력.txt>   → <출력.txt>(문제) + <출력.txt>.key(정답)
//   책에 찍히는 순서(order.json)와 번호를 따른다.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';

const MINT = join(dirname(fileURLToPath(import.meta.url)), '..');
const [cls, key, outFile] = process.argv.slice(2);
if (!cls || !key || !outFile) { console.error('예: node blind.mjs 수능반 t1-03 /tmp/x.txt'); process.exit(1); }
const d = (await import(pathToFileURL(join(MINT, cls, 'content', `${key}.js`)).href)).default;
const of = join(MINT, cls, 'order.json');
const ord = existsSync(of) ? JSON.parse(readFileSync(of, 'utf8'))[key] : null;
const ex = ord ? [...d.exam].sort((a, b) => ord.indexOf(a.id) - ord.indexOf(b.id)) : d.exam;
const txt = (b) => {
  if (b.t === 'p') return b.text;
  if (b.t === 'dialog') return b.rows.map(([w, s]) => `${w}: ${s}`).join('\n');
  if (b.t === 'ul' || b.t === 'ol') return b.items.map((x) => `- ${typeof x === 'string' ? x : JSON.stringify(x)}`).join('\n');
  if (b.t === 'table') return [b.title ? `[표] ${b.title}` : '[표]', (b.head || []).join(' | '), ...(b.rows || []).map((r) => r.join(' | ')), b.note ? `(${b.note})` : ''].join('\n');
  return `[${b.t} 그림 — 쪽 그림 참고] ${JSON.stringify(b).slice(0, 600)}`;
};
const out = [`MINT ${cls} ${key} — 정답 가린 문제 ${ex.length}개`, ''];
ex.forEach((q, i) => {
  out.push(`### ${String(i + 1).padStart(2, '0')}번`, q.stem);
  for (const b of q.data || []) out.push(txt(b));
  if (q.bogi) out.push('<보기>', ...q.bogi.map((x, j) => `${'ㄱㄴㄷㄹㅁ'[j]}. ${x}`));
  q.choices.forEach((c, j) => out.push(`${'①②③④⑤'[j]} ${c}`));
  out.push('');
});
writeFileSync(outFile, out.join('\n').replace(/\*\*|__/g, ''));
writeFileSync(`${outFile}.key`, ex.map((q, i) => `${String(i + 1).padStart(2, '0')} ${q.id} ${'①②③④⑤'[q.answer - 1]} ${q.level} 예상${q.est ?? '-'}%`).join('\n') + '\n');
console.log(`${outFile} (${ex.length}문항), 정답 ${outFile}.key`);
