// 이미 있는 문항 모아 보기 — MINT 문항이 기존 문항과 자료·사례·숫자·문장이 겹치지 않게 출제 전에 읽는다.
//   node 기출변형/MINT/tools/dump-existing.mjs t1-03 [출력.txt]
//   모으는 곳: 내신 MINIMAP·수능 MINIMAP 수능형(개념 확인 O/X 포함), MINIMAX(content/1·2), MAXIMIN·1차 모의고사(content/1·2/mock),
//             예시문항 특강(특강/content), 이미 쓴 MINT 두 반(같은 중단원)
import { readdirSync, existsSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../../..');
const key = process.argv[2];
if (!/^t[12]-\d\d$/.test(key || '')) { console.error('예: node dump-existing.mjs t1-03'); process.exit(1); }
const [bk, no] = key.split('-');
const out = [];
const txt = (x) => {
  if (x == null) return '';
  if (typeof x === 'string') return x;
  if (Array.isArray(x)) return x.map(txt).join(' / ');
  if (typeof x === 'object') return Object.entries(x).filter(([k]) => !['t', 'w', 'h', 'width', 'view', 'at', 'fill', 'fills', 'color', 'colors', 'style'].includes(k)).map(([, v]) => txt(v)).join(' ');
  return String(x);
};
const qline = (q, tag) => {
  out.push(`### [${tag}] ${q.id || ''} ${q.level || ''} ${q.type || ''}`);
  out.push(`발문: ${q.stem}`);
  if (q.data?.length) out.push(`자료: ${txt(q.data).replace(/\s+/g, ' ').slice(0, 1500)}`);
  if (q.bogi) out.push(`보기: ${q.bogi.map((b, i) => `${'ㄱㄴㄷㄹㅁ'[i]}. ${b}`).join(' | ')}`);
  out.push(`선지: ${q.choices.map((c, i) => `${'①②③④⑤'[i]} ${c}`).join(' | ')}  (정답 ${q.answer})`);
  out.push('');
};
const imp = async (p) => (await import(pathToFileURL(p).href)).default;

// 1) 개념서 두 판
const chap = { t1: { '01': 1, '02': 1, '03': 2, '04': 2, '05': 3, '06': 3, '07': 3, '08': 4, '09': 4, '10': 4, '11': 4, '12': 5, '13': 5, '14': 5 },
  t2: { '01': 1, '02': 1, '03': 1, '04': 2, '05': 2, '06': 2, '07': 3, '08': 3, '09': 3, '10': 3, '11': 4, '12': 4, '13': 4, '14': 5, '15': 5, '16': 5 } }[bk][no];
for (const [lab, file] of [['내신 MINIMAP', `textbook/content/${bk}-${chap}.js`], ['수능 MINIMAP', `textbook/content/sn-${bk}-${chap}.js`]]) {
  const b = await imp(join(ROOT, file));
  const u = b.units.find((x) => x.no === no);
  if (!u) continue;
  out.push(`\n======== ${lab} ${no} ${u.title} — 수능형 ${u.exam?.length || 0}문항 ========\n`);
  (u.exam || []).forEach((q, i) => qline(q, `${lab} ${i + 1}`));
  if (u.check?.ox) out.push(`개념 확인 O/X: ${u.check.ox.map(([s, a]) => `${s}(${a})`).join(' | ')}\n`);
}
// 2) MINIMAX 1·2차
for (const ed of ['1', '2']) {
  const f = join(ROOT, `기출변형/content/${ed}/${key}.js`);
  if (!existsSync(f)) continue;
  const d = await imp(f); const qs = d.questions || d;
  out.push(`\n======== MINIMAX ${ed}차 ${key} — ${qs.length}문항 ========\n`);
  qs.forEach((q) => qline(q, `MINIMAX ${ed}차`));
}
// 3) 모의고사(1차 m1~m4, MAXIMIN 2차 m1~m10)
for (const ed of ['1', '2']) {
  const dir = join(ROOT, `기출변형/content/${ed}/mock`);
  if (!existsSync(dir)) continue;
  for (const f of readdirSync(dir).filter((x) => /^m\d+\.js$/.test(x))) {
    const d = await imp(join(dir, f));
    for (const q of d.questions || []) if (q.unit === key) qline(q, `${ed === '2' ? 'MAXIMIN' : '1차 모의'} ${f.replace('.js', '')}`);
  }
}
// 4) 예시문항 특강
const sp = join(ROOT, '기출변형/특강/content');
if (existsSync(sp)) for (const f of readdirSync(sp).filter((x) => /\.js$/.test(x) && x !== 'analysis.js')) {
  const d = await imp(join(sp, f));
  for (const q of d.questions || d.items || []) if (q.unit === key && q.choices) qline(q, `예시문항 특강 ${f}`);
}
// 5) MINT 두 반(이미 쓴 것)
for (const cls of ['수능반', '내신반']) {
  const f = join(ROOT, `기출변형/MINT/${cls}/content/${key}.js`);
  if (!existsSync(f)) continue;
  const d = await imp(f);
  out.push(`\n======== MINT ${cls} ${key} ========\n`);
  (d.exam || []).forEach((q) => qline(q, `MINT ${cls}`));
}
const res = out.join('\n');
if (process.argv[3]) { writeFileSync(process.argv[3], res); console.log(`${process.argv[3]} (${res.length}자)`); } else console.log(res);
