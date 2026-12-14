// MINT 중단원 정보: 반마다 짝 개념서(수능반 = 수능 MINIMAP, 내신반 = 내신 MINIMAP)의 단원 파일에서 제목·개념 번호를 읽는다.
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';

const TB = join(dirname(fileURLToPath(import.meta.url)), '../../../textbook/content');
// 중단원 → 대단원 책 번호
export const CHAPTER = {
  t1: { '01': 1, '02': 1, '03': 2, '04': 2, '05': 3, '06': 3, '07': 3, '08': 4, '09': 4, '10': 4, '11': 4, '12': 5, '13': 5, '14': 5 },
  t2: { '01': 1, '02': 1, '03': 1, '04': 2, '05': 2, '06': 2, '07': 3, '08': 3, '09': 3, '10': 3, '11': 4, '12': 4, '13': 4, '14': 5, '15': 5, '16': 5 },
};
const cache = new Map();
export async function chapterBook(cls, bk, ch) {
  const f = join(TB, `${cls === '수능반' ? 'sn-' : ''}${bk}-${ch}.js`);
  if (!cache.has(f)) cache.set(f, (await import(pathToFileURL(f).href)).default);
  return cache.get(f);
}
// key: 't1-03' → { book, chapter: {no,title}, unit(개념서 단원 객체), concepts: Map(no → 제목) }
export async function unitInfo(cls, key) {
  const [bk, no] = key.split('-');
  const ch = CHAPTER[bk][no];
  const b = await chapterBook(cls, bk, ch);
  const u = b.units.find((x) => x.no === no);
  const concepts = new Map(u.concept.filter((x) => x.t === 'concept').map((c) => [String(c.no).padStart(2, '0'), c.title]));
  return { book: bk, chapter: b.chapter, unit: u, concepts };
}
