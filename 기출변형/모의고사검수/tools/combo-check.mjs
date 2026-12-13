// 조합형 선지 점검(교재 검수 채팅 공용): node combo-check.mjs <내용 파일.js …>
// 'ㄱ, ㄴ'·'갑, 을'·'(가), (나)' 꼴 선지만 본다. 파일 안 어디에 있든 문항(stem·choices·answer)을 찾는다.
// 걸리는 것: ① 다수결 일치(k개 이상 선지에 나온 보기 모음 = 정답 → 많이 나온 보기만 골라도 맞힘)
//           ② 모든 선지에 든 보기(판단할 필요 없음) ③ 한 선지에도 없는 보기
import path from 'path';
import { pathToFileURL } from 'url';
const SYM = /^\s*(\([가-마]\)|[ㄱ-ㅂ]|갑|을|병|정|무|[A-E])(\s*[,·]\s*(\([가-마]\)|[ㄱ-ㅂ]|갑|을|병|정|무|[A-E]))*\s*$/;
const isQ = (o) => o && typeof o === 'object' && !Array.isArray(o) && typeof o.stem === 'string' && Array.isArray(o.choices) && o.answer != null;
const found = [];
const seen = new WeakSet();
const walk = (o, p) => { if (!o || typeof o !== 'object' || seen.has(o)) return; seen.add(o); if (isQ(o)) { found.push([o, p]); return; } for (const [k, v] of Object.entries(o)) if (!['explain', 'trap'].includes(k)) walk(v, Array.isArray(o) ? `${p}[${k}]` : p.endsWith(':') ? p + k : `${p}.${k}`); };
for (const f of process.argv.slice(2)) { const m = await import(pathToFileURL(path.resolve(f)).href); walk({ ...m }, path.basename(f).replace(/\.m?js$/, '') + ':'); }
let hit = 0, all = 0;
for (const [q, p] of found) {
  if (!q.choices.every((c) => typeof c === 'string' && SYM.test(c))) continue;
  all++;
  const sets = q.choices.map((c) => c.split(/[,·]/).map((s) => s.trim()).filter(Boolean));
  const letters = [...new Set(sets.flat())].sort();
  const ans = new Set(sets[q.answer - 1]);
  const ansStr = [...ans].sort().join('');
  const cnt = Object.fromEntries(letters.map((l) => [l, sets.filter((s) => s.includes(l)).length]));
  const maj = (k) => letters.filter((l) => cnt[l] >= k).sort().join('');
  const bad = [2, 3, 4].filter((k) => maj(k) === ansStr);
  const every = letters.filter((l) => cnt[l] === q.choices.length);
  const bogiN = (q.bogi || []).length;
  const none = bogiN ? 'ㄱㄴㄷㄹㅁㅂ'.slice(0, bogiN).split('').filter((l) => !letters.includes(l)) : [];
  const flag = bad.length || every.length || none.length;
  if (flag) hit++;
  console.log(`${flag ? '✗' : '·'} ${q.id || p} 정답 ${q.answer}(${ansStr}) | 등장 ${letters.map((l) => l + cnt[l]).join(' ')}${bad.length ? ` | 다수결=정답 k=${bad.join(',')}` : ''}${every.length ? ` | 모든 선지: ${every.join('')}` : ''}${none.length ? ` | 없는 보기: ${none.join('')}` : ''}`);
}
console.log(`조합형 ${all}문항 중 걸림 ${hit}`);
