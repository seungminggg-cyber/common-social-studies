// 수능반·내신반 MINT 사이 겹침 찾기(같은 단원 번호끼리)
//   node 기출변형/MINT/tools/xclass.mjs [단원키…] [--min 0.3]
// 방법: 띄어쓰기·문장 부호를 뺀 글자 3개 조각으로 문항 자료(발문+자료+보기) 유사도를 재어, 기준 이상인 짝을 적는다.
//   글자 그대로 같은 것만 잡히므로, 걸린 짝은 사람이(또는 검토 도우미가) 사례·판단까지 읽어 본다.
import { readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const min = args.includes('--min') ? +args[args.indexOf('--min') + 1] : 0.3;
const keys = args.filter((a, i) => /^t[12]-\d\d$/.test(a));

const norm = (s) => String(s ?? '').replace(/\*\*|__|==/g, '').replace(/[^\p{L}\p{N}]/gu, '');
const text = (x) => (typeof x === 'string' ? x : Array.isArray(x) ? x.map(text).join(' ') : x && typeof x === 'object' ? Object.entries(x).filter(([k]) => !['t', 'style', 'source', 'w', 'h', 'cols', 'align'].includes(k)).map(([, v]) => text(v)).join(' ') : '');
const sh = (s, n = 3) => { const t = norm(s); const o = new Set(); for (let i = 0; i + n <= t.length; i++) o.add(t.slice(i, i + n)); return o; };
const sim = (a, b) => { if (!a.size || !b.size) return 0; let k = 0; for (const x of a) if (b.has(x)) k++; return k / Math.min(a.size, b.size); };

async function load(cls, key) {
  const f = join(ROOT, cls, 'content', `${key}.js`);
  if (!existsSync(f)) return null;
  const m = await import(pathToFileURL(f).href + `?t=${Date.now()}`);
  return (m.default.exam || []).map((q) => ({ id: q.id, body: sh(`${q.stem} ${text(q.data)} ${text(q.bogi)}`), ch: (q.choices || []).every((c) => /^[ㄱ-ㅎ,\s]+$/.test(c)) ? new Set() : sh(text(q.choices)), stem: String(q.stem || '').slice(0, 40) }));
}

const all = keys.length ? keys : readdirSync(join(ROOT, '수능반', 'content')).filter((f) => /^t[12]-\d\d\.js$/.test(f)).map((f) => f.slice(0, -3)).sort();
let hits = 0;
for (const k of all) {
  const a = await load('수능반', k), b = await load('내신반', k);
  if (!a || !b) continue;
  const rows = [];
  for (const x of a) for (const y of b) {
    const s1 = sim(x.body, y.body), s2 = sim(x.ch, y.ch);
    if (s1 >= min || s2 >= min + 0.1) rows.push([Math.max(s1, s2), s1, s2, x, y]);
  }
  rows.sort((p, q) => q[0] - p[0]);
  for (const [, s1, s2, x, y] of rows.slice(0, 6)) {
    hits++;
    console.log(`${k}  ${x.id} ↔ ${y.id}  자료 ${s1.toFixed(2)} 선지 ${s2.toFixed(2)}  | ${x.stem} / ${y.stem}`);
  }
}
console.log(`걸린 짝 ${hits}개 (기준 자료 ${min}, 선지 ${min + 0.1})`);
