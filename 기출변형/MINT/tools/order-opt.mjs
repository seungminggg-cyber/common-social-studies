// MINT 문항 순서 최적화(2026-12-14, 내신반 채팅): 단 수 최소 → 정답 번호 연달아 같지 않음 → 원래 순서와 가깝게.
// build.mjs order는 단마다 욕심껏 채우다 정답 번호 조건을 못 맞추는 일이 있어, 순서를 전부 따져 본다(10문항이면 몇 초).
// 사용(기출변형/MINT에서): node tools/order-opt.mjs <반> t1-01 t1-02 ...  → <반>/order.json에 씀. 문항 높이는 build.mjs measure(ORDER_DEBUG)로 잼.
import { execSync } from 'node:child_process'; import { readFileSync, writeFileSync, existsSync } from 'node:fs'; import { pathToFileURL } from 'node:url'; import { join } from 'node:path';
const CLS = process.argv[2]; if (CLS !== '수능반' && CLS !== '내신반') { console.error('예: node tools/order-opt.mjs 내신반 t1-01 t1-02'); process.exit(1); }
const OF = join(process.cwd(), `${CLS}/order.json`);
const ORDER = existsSync(OF) ? JSON.parse(readFileSync(OF, 'utf8')) : {};
for (const key of process.argv.slice(3)) {
  const out = execSync(`ORDER_DEBUG=1 node build.mjs ${CLS} ${key} student measure`, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  const m = JSON.parse(out.split('\n').find((l) => l.startsWith('{"h"')));
  const u = (await import(pathToFileURL(join(process.cwd(), `${CLS}/content/${key}.js`)).href + '?' + Date.now())).default;
  const qs = u.exam.map((q, i) => ({ id: q.id, a: q.answer, h: m.h[q.id] ?? 400, i }));
  const SAFE = 8 + 0.03 * m.H, // 실제 쪽 나누기와의 차이를 위한 여유(단 높이의 3% + 8px)
    cap = (c) => (c < 2 ? m.first[key] || m.H : m.H) - SAFE;
  const n = qs.length; let best = null; const used = new Array(n).fill(false); const seq = [];
  const rec = (col, fill, dev, lastA) => {
    if (best && (col > best.col || (col === best.col && dev >= best.dev))) return;
    if (seq.length === n) { best = { col, dev, seq: [...seq] }; return; }
    for (let j = 0; j < n; j++) {
      if (used[j] || qs[j].a === lastA) continue;
      const q = qs[j]; let c = col, f = fill;
      if (f + q.h + (f ? m.gap : 0) > cap(c)) { c++; f = 0; }
      used[j] = true; seq.push(j);
      rec(c, f + q.h + (f ? m.gap : 0), dev + Math.abs(j - seq.length + 1), q.a);
      seq.pop(); used[j] = false;
    }
  };
  rec(0, 0, 0, null);
  if (!best) { console.log(key, '순서 못 찾음'); continue; }
  ORDER[key] = best.seq.map((j) => qs[j].id);
  console.log(`${key}: 단 ${best.col + 1}개, 정답 ${best.seq.map((j) => '①②③④⑤'[qs[j].a - 1]).join('')}, 높이% ${best.seq.map((j) => Math.round(qs[j].h / m.H * 100)).join(' ')}`);
}
writeFileSync(OF, JSON.stringify(ORDER, null, 1) + '\n');
