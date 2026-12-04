// 수능판(sn) 문항 싣는 순서 — build.mjs(단원별 빌드)와 build-book.mjs(통합본)가 같이 쓴다.
// 문항이 길어 단 아래가 비지 않게, 실제 높이를 재서 단마다 꼭 맞게 채운 순서를 content/_<책>/order.json에 둔다.
//   만들기: node build.mjs sn-<책> h order   (문항을 고치거나 더하면 다시)
//   쌍둥이(twin) 문항은 늘 앞에 두고, 나머지를 채운다. order.json에 없는 문항은 단원 끝에 붙는다.
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

// book: 대단원 책(edition 'sn'), bookName: 'sn-t2-1' 같은 파일 이름, root: textbook 폴더
// skip: true면 order.json을 읽지 않는다(순서를 새로 만들 때). 문항마다 원래 번호(_i)를 붙인다.
// 같은 책에 두 번 불러도 결과가 같다(_i는 처음 한 번만 붙인다).
export function applySnOrder(book, bookName, root, { skip = false } = {}) {
  if (book.edition !== 'sn') return;
  const f = join(root, 'content', `_${bookName}`, 'order.json');
  const ord = existsSync(f) && !skip ? JSON.parse(readFileSync(f, 'utf8')) : {};
  for (const u of book.units) {
    if (!u.exam) continue;
    u.exam.forEach((q, i) => { if (q._i == null) q._i = i; });
    const o = ord[u.no];
    if (o) { const pos = new Map(o.map((k, i) => [k, i])); u.exam = [...u.exam].sort((a, b) => (pos.get(a._i) ?? 999 + a._i) - (pos.get(b._i) ?? 999 + b._i)); }
  }
}
