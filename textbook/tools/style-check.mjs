// 개조식 문체 검사 (참고/문체.md, 2026-12-14)
//   node tools/style-check.mjs <책> [중단원] [--base <커밋>]
//   예) node tools/style-check.mjs sn-t2-2 04     node tools/style-check.mjs t1-4 08     node tools/style-check.mjs t1-1 01(한 파일 책)
// ① '그대로 두는 곳'(O/X 문장, 원전·사료 원문, 대화·자료, 문제 발문·선지·보기, 개념 확인)이 기준 커밋(기본 HEAD)과 다르면 오류
// ② 바꾸는 곳(개념 본문·설명·해설·이유)에 '~다.'로 끝나는 문장이 남으면 목록
// ③ 제목에 →·?·vs·! 가 남으면 목록
import { readdirSync, existsSync, mkdtempSync, rmSync, readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
// --plain: 2026-12-15 '담백한 서술' 작업(참고/담백-작업지시.md) — 'A가 아니라 B'와 괄호 뜻풀이 후보를 보여 줌. 기준 커밋은 참고/담백-기준커밋.txt
const PLAIN = args.includes('--plain');
if (PLAIN) args.splice(args.indexOf('--plain'), 1);
const bi = args.indexOf('--base');
// 기준 커밋: --base 가 없으면 참고/문체-기준커밋.txt(문체 바꾸기 시작 전 커밋). 자동 저장이 중간 상태를 커밋해도 원래 글과 비교하게.
const BASEFILE = join(dirname(fileURLToPath(import.meta.url)), '..', '참고', PLAIN ? '담백-기준커밋.txt' : '문체-기준커밋.txt');
const base = bi >= 0 ? args.splice(bi, 2)[1] : (existsSync(BASEFILE) ? readFileSync(BASEFILE, 'utf8').trim() : 'HEAD');
const [book, unit] = args;
if (!book) { console.error('사용법: node tools/style-check.mjs <책(sn-t2-2|t1-4…)> [중단원]'); process.exit(1); }

const files = (dir) => {
  const d = join(dir, 'content', `_${book}`);
  // 한 파일에 중단원이 다 들어 있는 책(내신판 t1-1·t1-2): content/<책>.js 를 읽고 그 중단원만 본다
  if (!existsSync(d)) return [`content/${book}.js`, ...(existsSync(join(dir, 'content/_cc', `${book}.js`)) ? [`content/_cc/${book}.js`] : [])];
  const list = readdirSync(d).filter((f) => /^u\d\d(-q)?\.js$/.test(f) && (!unit || f.startsWith(`u${unit}`))).map((f) => `content/_${book}/${f}`);
  if (existsSync(join(dir, 'content/_cc', `${book}.js`))) list.push(`content/_cc/${book}.js`);
  return list;
};

const isOX = (a) => Array.isArray(a) && a.length >= 2 && a.length <= 3 && typeof a[0] === 'string' && (a[1] === 'O' || a[1] === 'X');
// 모듈 안 글자를 (경로, 글자, 종류) 로 모은다. 종류: keep(그대로) | conv(바꾸는 곳) | title(제목) | label(짧은 이름표, 검사 안 함)
function collect(mod, file) {
  const out = [];
  const walk = (x, path, mode) => {
    if (typeof x === 'string') { out.push([`${file}:${path}`, x, mode]); return; }
    if (!x || typeof x !== 'object') return;
    if (Array.isArray(x)) {
      if (isOX(x)) { walk(x[0], `${path}[0]`, 'keep'); if (x.length > 2) walk(x[2], `${path}[2]`, mode === 'keep' ? 'keep' : 'conv'); return; }
      x.forEach((y, i) => walk(y, `${path}[${i}]`, mode));
      return;
    }
    const isExam = Array.isArray(x.choices);
    for (const [k, v] of Object.entries(x)) {
      const p = `${path}.${k}`;
      let m = mode;
      if (mode !== 'keep') {
        if (k === 'data' || k === 'check' || k === 'answer') m = 'keep';
        else if (isExam && ['stem', 'choices', 'bogi'].includes(k)) m = 'keep';
        else if (x.t === 'source' && k === 'text') m = 'keep';
        else if (x.t === 'dialog' && k === 'rows') m = 'keep';
        else if (k === 'dialog') m = 'keep'; // 자료 블록 속 대화(source.dialog 등)도 그대로
        else if (k === 'text' && 'from' in x) m = 'keep'; // 원전 읽기 본문
        else if (k === 'from') m = 'keep';
        else if (k === 'title') m = 'title';
        else if (['head', 'name', 'era', 'photo', 'at', 'id', 'cls', 'icon', 'src', 'level', 'type', 'unit', 't', 'hits', 'credit', 'no', 'stars', 'tags', 'keywords', 'labels', 'legend', 'markers', 'highlight'].includes(k)) m = 'label';
      }
      walk(v, p, m);
    }
  };
  if (file === `content/${book}.js` && mod.default && Array.isArray(mod.default.units)) {
    mod.default.units.forEach((u, i) => { if (!unit || u.no === unit) walk(u, `default.units[${i}]`, 'conv'); });
    return out;
  }
  for (const [name, v] of Object.entries(mod)) {
    // 개념 계획(_cc)은 중단원을 고르면 그 중단원 몫만
    if (unit && file.includes('/_cc/') && name === 'default' && v && v[unit]) { walk(v[unit], `${name}.${unit}`, 'conv'); continue; }
    walk(v, name, 'conv');
  }
  return out;
}

const plain = (s) => s.replace(/\*\*|\[\[|\]\]|==/g, '').replace(/"[^"]*"|“[^”]*”|‘[^’]*’|「[^」]*」|『[^』]*』/g, '“”');
function badEnds(s) {
  const t = plain(s).trim();
  const bad = [];
  // 문장 끝: '다' 뒤에 마침표(+빈칸/끝) 또는 글 끝
  const re = /([가-힣]{0,6}다)(?=\.(\s|$)|$|\.\)|\s*\()/g;
  let m;
  while ((m = re.exec(t))) {
    const after = t.slice(m.index + m[0].length);
    if (/^\s*\(/.test(after) && !/^\s*\([^)]*\)\s*(\.|$)/.test(after)) continue; // 문장 가운데 괄호 앞 '다'는 넘김
    bad.push(m[1]);
  }
  return bad;
}

async function load(dir) {
  const all = [];
  for (const f of files(dir)) {
    const mod = await import(pathToFileURL(join(dir, f)).href + `?t=${Date.now()}`);
    all.push(...collect(mod, f));
  }
  return all;
}

const cur = await load(ROOT);
// 기준 커밋의 content 를 임시 폴더에 풀어 같은 방법으로 읽는다
const tmp = mkdtempSync(join(tmpdir(), 'stylechk-'));
execSync(`git -C "${ROOT}" archive ${base} content | tar -x -C "${tmp}"`);
const old = await load(tmp);
rmSync(tmp, { recursive: true, force: true });

const oldKeep = new Map(old.filter((r) => r[2] === 'keep').map((r) => [r[0], r[1]]));
let err = 0;
for (const [p, s, m] of cur) {
  if (m !== 'keep') continue;
  if (!oldKeep.has(p)) { console.log(`! 그대로 둘 곳이 새로 생기거나 자리가 바뀜: ${p}\n    ${s.slice(0, 80)}`); err++; continue; }
  if (oldKeep.get(p) !== s) { console.log(`✗ 그대로 둘 곳이 바뀜: ${p}\n    전: ${oldKeep.get(p).slice(0, 90)}\n    후: ${s.slice(0, 90)}`); err++; }
}
const curKeep = new Set(cur.filter((r) => r[2] === 'keep').map((r) => r[0]));
for (const p of oldKeep.keys()) if (!curKeep.has(p)) { console.log(`✗ 그대로 둘 곳이 사라짐: ${p}`); err++; }

if (PLAIN) {
  // ⑤ 담백한 서술 후보: 'A가 아니라 B' 꼴, 괄호 뜻풀이(한자·영어·연도·숫자·예시·다른 이름은 그대로 두므로 빼고 보여 줌)
  let neg = 0, par = 0;
  const unq = (t) => t.replace(/"[^"]*"|“[^”]*”|‘[^’]*’|'[^']*'|「[^」]*」|『[^』]*』/g, '“”');
  for (const [p, s, m] of cur) {
    if (m !== 'conv') continue;
    if (/-q\.js:|\.explain|\.answers?\b|\.exam\b/.test(p)) continue; // 문제·해설은 이번 작업 밖
    const t = unq(s.replace(/\*\*|==|\[\[|\]\]/g, ''));
    if (/아니라|아닌\s|아니고|아니며|아니다/.test(t)) { neg++; console.log(`· 아니라: ${p}\n    ${s.slice(0, 160)}`); }
    for (const mm of t.matchAll(/\(([^()]{5,})\)/g)) {
      const inner = mm[1].trim();
      if (/^[\d\s~·,.\-–%년월일세기약\/a-zA-Z一-龥()]+$/.test(inner)) continue; // 숫자·연도·영어·한자
      if (/^(예|예를 들어|보기|출처|단위|자료|그림|표|→|=|≈|약 |곧 )/.test(inner)) continue;
      if (!/\s/.test(inner) && inner.length < 8) continue; // 짧은 다른 이름(산파술 등)
      par++; console.log(`· 괄호: ${p}\n    (${inner.slice(0, 80)})  …${t.slice(Math.max(0, mm.index - 30), mm.index).trim()}`);
    }
  }
  console.log(`\n${book}${unit ? ' ' + unit : ''}: 그대로 둘 곳 바뀜 ${err} · 아니라 후보 ${neg} · 괄호 후보 ${par}`);
  process.exit(err ? 1 : 0);
}

let left = 0;
for (const [p, s, m] of cur) {
  if (m !== 'conv') continue;
  const b = badEnds(s);
  if (b.length) { left++; console.log(`· '~다' 남음 (${b.join(', ')}): ${p}\n    ${s.slice(0, 110)}`); }
}
// ④ 마침표: '~함·~됨·~있음' 같은 문장 끝인데 마침표가 없으면(글 끝 기준) 알림 — 단어로 끝난 짧은 칸은 해당 없음
let dot = 0;
const END = /(함|됨|있음|없음|않음|많음|적음|같음|다름|큼|봄|줌|듦|짐|냄|씀|옴|감|임|했음|었음|았음)(\([^)]*\))?(\*\*)?$/;
for (const [p, s, m] of cur) {
  if (m !== 'conv') continue;
  const t = s.trim();
  if (t.length > 12 && END.test(t)) { dot++; console.log(`· 마침표 없음: ${p}\n    …${t.slice(-60)}`); }
}
let tt = 0;
for (const [p, s, m] of cur) {
  if (m !== 'title') continue;
  if (/→|\?|？| vs |VS|!/.test(s)) { tt++; console.log(`· 제목 손볼 것: ${p}\n    ${s}`); }
}
console.log(`\n${book}${unit ? ' ' + unit : ''}: 그대로 둘 곳 바뀜 ${err} · '~다' 남은 글 ${left} · 마침표 없음 ${dot} · 제목 ${tt}`);
process.exit(err ? 1 : 0);
