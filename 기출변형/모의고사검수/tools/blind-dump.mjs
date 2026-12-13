// 정답 가리고 풀기용 문제 뽑기 (교재 검수 채팅 공용)
// 사용: node blind-dump.mjs <출력.txt> <내용 파일.js …> [--ids=a,b] [--only=exam|ox|blank] [--level]
//  - 파일 안 어디에 있든 '문항'(stem·choices·answer가 있는 것), O/X 목록([문장, 'O'|'X', …]), 빈칸 목록(check.blank)을 찾는다.
//  - <출력.txt>에는 발문·자료·보기·선지만(정답·해설·trap·level 없음), <출력.txt>.key에는 정답만 쓴다.
//  - 이름표: 문항 id가 있으면 id, 없으면 '파일:경로'(예: sn-t1-2:units[0].exam[3]). 책에 찍힌 번호와 다를 수 있으니
//    순서 파일(order.json 등)이나 쪽 그림으로 맞춘다.
//  - --level: 출제 쪽 난이도 표시를 함께 보여 준다(기본은 숨김 — 예상 오답률을 따로 매기기 위해).
import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';

const args = process.argv.slice(2);
const opt = Object.fromEntries(args.filter((a) => a.startsWith('--')).map((a) => { const [k, v] = a.slice(2).split('='); return [k, v ?? true]; }));
const [out, ...files] = args.filter((a) => !a.startsWith('--'));
if (!out || !files.length) { console.error('사용: node blind-dump.mjs <출력.txt> <내용 파일.js …> [--ids=…] [--only=exam|ox|blank] [--level]'); process.exit(1); }
const want = opt.ids ? new Set(String(opt.ids).split(',')) : null;
const only = opt.only || null;
// 쪽 배치용 값(크기·위치·정렬)은 풀이에 필요 없어 뺀다.
const DROP = new Set(['w', 'h', 'widths', 'align', 'size', 'x', 'y', 'pos', 'scale', 'width', 'height', 'explain', 'answer', 'trap', 'level', 'note', 'src', 'credit']);
const SKIP = new Set(['explain', 'trap', 'note', 'answers', 'key']);
const isQ = (o) => o && typeof o === 'object' && !Array.isArray(o) && typeof o.stem === 'string' && Array.isArray(o.choices) && o.answer != null;
const isOX = (a) => Array.isArray(a) && a.length >= 2 && typeof a[0] === 'string' && (a[1] === 'O' || a[1] === 'X');
const isBlankList = (k, a) => k === 'blank' && Array.isArray(a) && a.every((r) => Array.isArray(r) && typeof r[0] === 'string');
const strip = (d) => JSON.stringify(d, (k, v) => (DROP.has(k) ? undefined : v));

let txt = '', key = '', n = { exam: 0, ox: 0, blank: 0 };
const seen = new WeakSet();
function walk(o, p, tag) {
  if (!o || typeof o !== 'object' || seen.has(o)) return;
  seen.add(o);
  if (isQ(o)) {
    const id = o.id || `${tag}:${p}`;
    if ((!want || want.has(id)) && (!only || only === 'exam')) {
      n.exam++;
      txt += `\n### ${id}${opt.level && o.level ? ` [${o.level}]` : ''}${o.type ? ` (${o.type})` : ''}\nQ: ${o.stem}\n`;
      for (const d of o.data || []) txt += 'D: ' + (typeof d === 'string' ? d : strip(d)).slice(0, 4000) + '\n';
      (o.bogi || []).forEach((b, i) => (txt += 'ㄱㄴㄷㄹㅁㅂ'[i] + '. ' + (typeof b === 'string' ? b : strip(b)) + '\n'));
      o.choices.forEach((c, i) => (txt += '①②③④⑤'[i] + ' ' + (typeof c === 'string' ? c : strip(c)) + '\n'));
      key += `${id} ${o.answer}\n`;
    }
    return;
  }
  if (Array.isArray(o)) {
    if (o.length && o.every(isOX)) {
      if (!only || only === 'ox') {
        txt += `\n### ${tag}:${p} (O/X ${o.length}개 — 문장마다 O·X)\n`;
        o.forEach((r, i) => { const id = `${tag}:${p}[${i}]`; if (want && !want.has(id)) return; n.ox++; txt += `${i + 1}. ${r[0]}\n`; key += `${id} ${r[1]}\n`; });
      }
      return;
    }
    o.forEach((v, i) => walk(v, `${p}[${i}]`, tag));
    return;
  }
  for (const [k, v] of Object.entries(o)) {
    if (SKIP.has(k)) continue;
    if (isBlankList(k, v)) {
      if (!only || only === 'blank') {
        txt += `\n### ${tag}:${p}.blank (빈칸 ${v.length}개 — 빈칸에 들어갈 말)\n`;
        v.forEach((r, i) => { n.blank++; txt += `${i + 1}. ${r[0]}\n`; key += `${tag}:${p}.blank[${i}] ${r.slice(1).join(' / ')}\n`; });
      }
      continue;
    }
    walk(v, p ? `${p}.${k}` : k, tag);
  }
}
for (const f of files) {
  const m = await import(pathToFileURL(path.resolve(f)).href);
  const tag = path.basename(f).replace(/\.m?js$/, '');
  walk({ ...m }, '', tag);
}
fs.writeFileSync(out, txt);
fs.writeFileSync(out + '.key', key);
console.log(`문항 ${n.exam} · O/X ${n.ox} · 빈칸 ${n.blank} → ${out} (정답 ${out}.key)`);
