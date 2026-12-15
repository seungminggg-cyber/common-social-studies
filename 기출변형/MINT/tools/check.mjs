// MINT 문항 검사: 형식, 난이도 수(중 5 · 상 5), 정답 분포(①~⑤ 2번씩·연달아 같은 번호 없음), 예상 오답률 평균, 개념 번호가 개념서에 있는지
//   node 기출변형/MINT/tools/check.mjs 수능반 t1-03     (반만 주면 그 반 전체)
import { readdirSync, existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { unitInfo } from '../lib/units.mjs';

const MINT = join(dirname(fileURLToPath(import.meta.url)), '..');
const [cls, key] = process.argv.slice(2);
if (!['수능반', '내신반'].includes(cls)) { console.error('예: node check.mjs 수능반 t1-03'); process.exit(1); }
const dir = join(MINT, cls, 'content');
const keys = key ? [key] : readdirSync(dir).filter((f) => /^t[12]-\d\d\.js$/.test(f)).map((f) => f.replace('.js', '')).sort();
let bad = 0;
const ids = new Set();
for (const k of keys) {
  const f = join(dir, `${k}.js`);
  if (!existsSync(f)) { console.log(`${k}: 파일 없음`); bad++; continue; }
  const d = (await import(pathToFileURL(f).href)).default;
  const info = await unitInfo(cls, k);
  const errs = [], warns = [];
  const ex = d.exam || [];
  if (ex.length !== 10) errs.push(`문항 수 ${ex.length}(10이어야 함)`);
  const lv = { 중: 0, 상: 0 };
  const dist = [0, 0, 0, 0, 0, 0];
  let prev = 0, est = 0, nEst = 0;
  ex.forEach((q, i) => {
    const tag = `${i + 1}번(${q.id})`;
    if (!q.id || !q.id.startsWith(`${cls === '수능반' ? 'ms' : 'mn'}-${k}-`)) errs.push(`${tag} id 모양`);
    if (ids.has(q.id)) errs.push(`${tag} id 겹침`); ids.add(q.id);
    if (!(q.level in lv)) errs.push(`${tag} 난이도 '${q.level}'(중·상만)`); else lv[q.level]++;
    if (!Array.isArray(q.choices) || q.choices.length !== 5) errs.push(`${tag} 선지 5개가 아님`);
    if (!(q.answer >= 1 && q.answer <= 5)) errs.push(`${tag} 정답 없음`); else { dist[q.answer]++; if (q.answer === prev) errs.push(`${tag} 앞 문항과 정답 번호 같음(${q.answer})`); prev = q.answer; }
    if (!q.stem) errs.push(`${tag} 발문 없음`);
    if (!q.explain || q.explain.length < 80) errs.push(`${tag} 해설이 짧음`);
    if (q.concept && !info.concepts.has(String(q.concept))) errs.push(`${tag} 개념 ${q.concept}이 개념서에 없음`);
    if (!q.concept) errs.push(`${tag} 개념 번호 없음`);
    if (typeof q.est === 'number') { est += q.est; nEst++; }
    if (q.bogi && !/<보기>/.test(q.stem)) errs.push(`${tag} 보기가 있는데 발문에 <보기> 없음`);
    if (JSON.stringify(q).includes('<br')) errs.push(`${tag} <br> 사용`);
  });
  if (lv.중 !== 5 || lv.상 !== 5) errs.push(`난이도 중 ${lv.중} · 상 ${lv.상}(중 5 · 상 5여야 함)`);
  if (dist.slice(1).some((n) => n !== 2)) errs.push(`정답 분포 ${dist.slice(1).map((n, i) => `${'①②③④⑤'[i]}${n}`).join(' ')}(2번씩이어야 함)`);
  const core = d.core || {};
  if (!core.concepts?.length) errs.push('핵심 개념(core.concepts) 없음');
  for (const c of core.concepts || []) {
    if (!info.concepts.has(c.no)) errs.push(`핵심 개념 ${c.no}이 개념서에 없음`);
    for (const l of c.lines || []) if (/(한다|이다|있다|없다|된다|않다)\.?$/.test(l.replace(/\*\*/g, '').trim())) errs.push(`핵심 개념 ${c.no} 줄이 '~다'로 끝남: ${l.slice(0, 30)}…`);
  }
  for (const [a, b] of core.traps || []) if (/(한다|이다|있다|없다|된다|않다)\.?$/.test(String(b).replace(/\*\*/g, '').trim())) errs.push(`헷갈리는 짝 '${a}'이 '~다'로 끝남`);
  // 문체(개조식, 강사 2026-12-14 — textbook/참고/문체.md): 해설·보충 설명·함정 설명은 '~함/~임/~음.' 또는 단어 끝.
  //   따옴표 안(선지·제시문 인용)은 빼고 '~다.'로 끝나는 문장을 센다. 지금은 알림만(--style이면 오류로 셈)
  const unq = (t) => String(t || '').replace(/“[^”]*”|"[^"]*"|‘[^’]*’|'[^']*'|「[^」]*」|『[^』]*』/g, '');
  const daN = ex.reduce((n, q) => n + ['explain', 'note', 'trap'].reduce((m, f) => m + (unq(q[f]).match(/[가-힣]다[.)]/g) || []).length, 0), 0);
  if (daN) (process.argv.includes('--style') ? errs : warns).push(`문체: 해설·보충 설명·함정 설명에 '~다.'로 끝나는 문장 ${daN}개(개조식 '~함/~임.'으로)`);
  const avg = nEst ? (est / nEst).toFixed(1) : '-';
  console.log(`${cls} ${k} ${d.title || ''}: ${ex.length}문항 · 중 ${lv.중} · 상 ${lv.상} · 정답 ${ex.map((q) => '①②③④⑤'[q.answer - 1] || '?').join('')} · 예상 오답률 평균 ${avg}% ${errs.length ? '' : '· 통과'}`);
  errs.forEach((e) => console.log(`  - ${e}`));
  warns.forEach((e) => console.log(`  · (알림) ${e}`));
  bad += errs.length;
}
process.exit(bad ? 1 : 0);
