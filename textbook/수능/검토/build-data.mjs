// 검토 페이지 데이터 만들기: node textbook/수능/검토/build-data.mjs <내보낼 폴더>
// 분석 카드 39개, 개념 지도(통합사회1·2), 목차안, 성취기준, 검증·재판정 메모를 한데 모은다.
import { fileURLToPath } from 'node:url';
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs';
const A = fileURLToPath(new URL('../분석/', import.meta.url));
const out = process.argv[2];
mkdirSync(out, { recursive: true });
const rj = (f) => JSON.parse(readFileSync(A + f, 'utf8'));
const cards = readdirSync(A + '카드').filter((f) => f.endsWith('.json')).sort().map((f) => rj('카드/' + f));
const std = Object.fromEntries(rj('성취기준.json').map((s) => [s.code, s.text]));
const units = [];
for (const f of ['개념지도-t1.json', '개념지도-t2.json']) {
  if (!existsSync(A + f)) continue;
  for (const [key, u] of Object.entries(rj(f))) units.push({ key, ...u });
}
const toc = existsSync(A + '목차안.json') ? rj('목차안.json') : null;
const md = (f) => (existsSync(A + f) ? readFileSync(A + f, 'utf8') : '');
const data = { cards, std, units, toc, check: md('검증.md'), rejudge: md('재판정.md'), built: new Date().toISOString() };
writeFileSync(out + '/data.json', JSON.stringify(data));
console.log(`카드 ${cards.length}, 중단원 ${units.length}, 목차안 ${toc ? '있음' : '없음'}, ${(JSON.stringify(data).length / 1024) | 0}KB`);
