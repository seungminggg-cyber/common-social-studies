// MINT 문제집 만들기 — 문항 파일(<반>/content/*.js) → HTML → 자동 쪽 나누기(개념서 paginate) → PDF / PNG
//
//   node 기출변형/MINT/build.mjs 수능반 t1-03            그 중단원만(견본) — 학생용·교사용·정답과 해설
//   node 기출변형/MINT/build.mjs 내신반 t1               통합사회1 전부(있는 파일만)
//   ... student | teacher | answers 로 하나만, png 를 붙이면 쪽 그림도(out/png/)
//   ... order 를 붙이면 문항 싣는 순서를 새로 만든다(<반>/order.json — 문항을 고치거나 더한 뒤)
//
// 결과: 기출변형/MINT/out/MINT-<반>-<통합사회1|중단원>-<학생용|교사용|정답과해설>.pdf (out/은 저장소에 올리지 않음)
// 인쇄용 글꼴: 개념서 완성본(mm)과 같이 KoPub·Pretendard를 TrueType으로 바꿔 쓴다(기출변형에서 python3 cover/otf2ttf.py 한 번).
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync, readdirSync, unlinkSync, existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { renderMint } from './lib/mint-render.js';
import { unitInfo } from './lib/units.mjs';
import { ensureTerrain } from '../../textbook/lib/terrain.js';

const require = createRequire(import.meta.url);
const { chromium } = (() => { try { return require('playwright'); } catch { return require('/opt/node-tools/node_modules/playwright'); } })();
const MINT = dirname(fileURLToPath(import.meta.url));
const TB = join(MINT, '../../textbook');
const OUT = join(MINT, 'out');
mkdirSync(join(OUT, 'png'), { recursive: true });

const args = process.argv.slice(2);
const cls = args.find((a) => a === '수능반' || a === '내신반');
if (!cls) { console.error('예: node 기출변형/MINT/build.mjs 수능반 t1-03 [student|teacher|answers] [png]'); process.exit(1); }
const pick = args.filter((a) => /^t[12](-\d\d)?$/.test(a));
const wantPng = args.includes('png');
// 내지 겉모습(강사 2026-12-14: A·B 중 A안을 고름, 디자인 전체는 아직 확정 아님): 크리스털 A안(skin=dark, 표지 '어둠 속 크리스털 잎'과 같은 짙은 첫머리)이 기본.
//   skin=light(B안)·lec·wb는 지난 시안 비교용, skin=none은 개념서 시안 N 그대로
const skinArg = (args.find((a) => a.startsWith('skin=')) || 'skin=dark').slice(5);
const skin = skinArg === 'none' ? '' : skinArg;
const jobs = ['student', 'teacher', 'answers'].filter((k) => args.includes(k));
if (!jobs.length) jobs.push('student', 'teacher', 'answers');

// 문항 파일 모으기
const dir = join(MINT, cls, 'content');
const files = readdirSync(dir).filter((f) => /^t[12]-\d\d\.js$/.test(f)).map((f) => f.replace('.js', '')).sort()
  .filter((k) => !pick.length || pick.some((p) => k === p || k.startsWith(`${p}-`)));
if (!files.length) { console.error('문항 파일이 없습니다'); process.exit(1); }
const PAGES = JSON.parse(readFileSync(join(MINT, 'data/minimap-pages.json'), 'utf8'))[cls];
const units = [];
for (const k of files) {
  const d = (await import(pathToFileURL(join(dir, `${k}.js`)).href)).default;
  const info = await unitInfo(cls, k);
  units.push({ ...d, unit: k.split('-')[1], book: k.split('-')[0], title: d.title || info.unit.title, info, pages: PAGES[k.split('-')[0]] || {} });
}
const books = [...new Set(units.map((u) => u.book))];
const subject = books.length === 1 ? (books[0] === 't1' ? '통합사회1' : '통합사회2') : '통합사회1·2';
ensureTerrain({ chapters: [{ units: units.map((u) => ({ concept: [], exam: u.exam })) }] });
const name = files.length === 1 ? `${subject}-${files[0].split('-')[1]}` : subject;

// 인쇄용 글꼴(TrueType) — 개념서 build-book.mjs의 mm과 같은 방식
const TTF = join(MINT, '../out/cover/fonts'), PRE = join(TB, 'node_modules/pretendard/dist/public/static/alternative');
let fontHead = '';
if (existsSync(join(TTF, 'KoPubWorld-Dotum-Bold.ttf'))) {
  fontHead = `<style>${[['Dotum', 300, 'Light'], ['Dotum', 400, 'Medium'], ['Dotum', 700, 'Bold'], ['Batang', 300, 'Light'], ['Batang', 400, 'Medium'], ['Batang', 700, 'Bold']]
    .map(([fam, w, n]) => `@font-face{font-family:'KoPubWorld ${fam}';font-weight:${w};src:url('file://${TTF}/KoPubWorld-${fam}-${n}.ttf');}`)
    .concat([[300, 'Light'], [400, 'Regular'], [500, 'Medium'], [600, 'SemiBold'], [700, 'Bold'], [800, 'ExtraBold']].map(([w, n]) => `@font-face{font-family:'Pretendard Variable';font-weight:${w};src:url('file://${PRE}/Pretendard-${n}.ttf');}`))
    .join('\n')}</style>`;
} else console.warn('인쇄용 TrueType 글꼴이 없어 기본 글꼴로 만듭니다(기출변형에서 python3 cover/otf2ttf.py)');

// 쪽 나누기 설정: 핵심 개념 1단, 문제 2단(시안 N과 같은 촘촘함), 정답과 해설 2단(중단원을 이어 붙임)
const layout = { summary: 1, exam: 2, answers: 2, soft: [], memoPrompt: false, keepTerms: true, memoMin: 0.3, spreadMax: 9, noClip: true, examMemoMin: 0.2, memoLabels: { exam: '풀이 메모', answers: '메모' } };
const paginateJs = readFileSync(join(TB, 'lib/paginate.js'), 'utf8');
const NAMES = { student: '학생용', teacher: '교사용', answers: '정답과해설' };

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 900, height: 1200 }, deviceScaleFactor: 2 });
let failed = false;

// ── 문항 싣는 순서(<반>/order.json): 문항 높이를 재서 단마다 꽉 차게, 정답 번호가 연달아 같지 않게 ──
//   node build.mjs 수능반 t1-03 order → 순서를 새로 만들어 저장하고 그 순서로 빌드. 문항을 고치면 다시.
const ORDER_FILE = join(MINT, cls, 'order.json');
const ORDER = existsSync(ORDER_FILE) ? JSON.parse(readFileSync(ORDER_FILE, 'utf8')) : {};
const applyOrder = (u) => {
  const o = ORDER[`${u.book}-${u.unit}`];
  if (!o) return;
  const pos = new Map(o.map((id, i) => [id, i]));
  u.exam = [...u.exam].sort((a, b) => (pos.get(a.id) ?? 99) - (pos.get(b.id) ?? 99));
};
// order: 순서를 새로 만들어 <반>/order.json에 저장. measure: 높이·순서만 보여 주고 저장하지 않음
//   (도우미 여럿이 동시에 order를 돌리면 order.json을 서로 덮어쓰므로, 도우미는 measure를 쓰고 진행 담당이 order로 저장)
const MEASURE = args.includes('measure');
if (args.includes('order') || MEASURE) {
  const html = renderMint({ cls, subject, units, mode: 'student', part: 'book', layout, paginateJs, TB, MINT, fontHead, skin });
  const htmlPath = join(OUT, `order-${cls}${MEASURE ? `-${name}-${process.pid}` : ''}.html`);
  writeFileSync(htmlPath, html);
  const page = await ctx.newPage();
  await page.goto(pathToFileURL(htmlPath).href);
  await page.waitForFunction(() => window.PAGINATED === true, null, { timeout: 300000 });
  const m = await page.evaluate(() => {
    document.querySelectorAll('.page.tight').forEach((p) => p.classList.remove('tight'));
    const extraTop = (r) => { const cs = getComputedStyle(r); return parseFloat(cs.paddingTop) + parseFloat(cs.borderTopWidth); };
    const rows = [...document.querySelectorAll('.region-exam .row-q[data-qid]')];
    const h = {}; rows.forEach((r) => { if (h[r.dataset.qid] == null) h[r.dataset.qid] = r.getBoundingClientRect().height - extraTop(r); });
    const second = rows.find((r) => r.previousElementSibling && r.previousElementSibling.classList.contains('row-q'));
    const gap = second ? parseFloat(getComputedStyle(second).marginTop) + extraTop(second) : 0;
    const first = {}; // 중단원 문제 첫 쪽의 단 높이(시험지 머리 아래)
    for (const r of rows) { const k = r.dataset.qid.split('-').slice(1, 3).join('-'); if (!first[k]) first[k] = r.closest('.slot').clientHeight; }
    const H = Math.max(...[...document.querySelectorAll('.region-exam .slot')].map((s) => s.clientHeight));
    return { h, gap, H, first };
  });
  await page.close();
  // 여유 24px: 시험지 글자(2026-12-14) 뒤로 8px이면 짝지은 두 문항이 실제 쪽 나누기에서 갈라져 쪽이 늘었음
  const SAFE = +(process.env.ORDER_SAFE || 24); if (process.env.ORDER_DEBUG) console.log(JSON.stringify(m));
  for (const u of units) {
    const key = `${u.book}-${u.unit}`;
    const qs = u.exam.map((q, r) => ({ q, r, h: m.h[q.id] ?? 200 }));
    const used = (set) => set.reduce((a, x) => a + x.h, 0) + m.gap * Math.max(0, set.length - 1);
    let left = [...qs]; const cols = []; let c = 0;
    while (left.length) {
      const cap = (c < 2 ? m.first[key] || m.H : m.H) - SAFE; c++;
      // 가장 앞 문항을 꼭 넣고, 함께 넣어 단을 가장 꽉 채우는 문항(최대 4개 더)
      let best = null;
      const q0 = left[0], rest = left.slice(1);
      const tryset = (set) => { const t = used(set); if (t <= cap && (!best || t > best.t + 0.5 || (Math.abs(t - best.t) <= 0.5 && set.reduce((a, x) => a + x.r, 0) < best.s))) best = { set, t, s: set.reduce((a, x) => a + x.r, 0) }; };
      const combos = (k, start = 0, acc = []) => { tryset([q0, ...acc]); if (acc.length === k) return; for (let i = start; i < rest.length; i++) combos(k, i + 1, [...acc, rest[i]]); };
      combos(4);
      const set = best ? best.set : [q0];
      cols.push(set.sort((a, b) => a.r - b.r));
      left = left.filter((x) => !set.includes(x));
    }
    // 단 안의 순서는 자유 → 정답 번호가 연달아 같지 않은 순서를 찾는다(되도록 원래 순서에 가깝게)
    const perms = (arr) => (arr.length <= 1 ? [arr] : arr.flatMap((x, i) => perms([...arr.slice(0, i), ...arr.slice(i + 1)]).map((p) => [x, ...p])));
    let seq = null;
    const walk = (ci, acc) => {
      if (seq) return;
      if (ci === cols.length) { seq = acc; return; }
      for (const p of perms(cols[ci])) {
        if (p.some((x, i) => i > 0 && x.q.answer === p[i - 1].q.answer)) continue;
        if (acc.length && acc[acc.length - 1].q.answer === p[0].q.answer) continue;
        walk(ci + 1, [...acc, ...p]);
      }
    };
    walk(0, []);
    if (!seq) { console.warn(`${key}: 정답 번호가 연달아 같지 않은 순서를 못 찾아 단 순서 그대로 둡니다`); seq = cols.flat(); }
    ORDER[key] = seq.map((x) => x.q.id);
    console.log(`${key} 순서: 단 ${cols.length}개 [${cols.map((s) => s.length).join(' ')}] 정답 ${seq.map((x) => '①②③④⑤'[x.q.answer - 1]).join('')}`);
    // 문항 높이(한 단 높이 대비). 한 단에 두 문항이 들어가려면 48% 안쪽이어야 한다(출제지시 6절)
    console.log(`  문항 높이(단 대비 %): ${qs.map((x) => `${x.q.id.slice(-2)} ${Math.round((x.h / m.H) * 100)}`).join(' · ')}`);
  }
  if (MEASURE) { try { unlinkSync(htmlPath); } catch {} console.log('(measure: order.json은 저장하지 않음)'); }
  else writeFileSync(ORDER_FILE, JSON.stringify(ORDER, null, 1) + '\n');
}
units.forEach(applyOrder);
for (const job of jobs) {
  const part = job === 'answers' ? 'answers' : 'book';
  const html = renderMint({ cls, subject, units, mode: job === 'student' ? 'student' : 'teacher', part, layout: part === 'answers' ? { ...layout, soft: ['answers'] } : layout, paginateJs, TB, MINT, fontHead, skin });
  const base = `MINT-${cls}-${name}-${NAMES[job]}${skin && skin !== 'dark' ? `-${skin}` : ''}`; // 기본(dark)은 이름 뒤에 붙이지 않음
  const htmlPath = join(OUT, `${base}.html`);
  writeFileSync(htmlPath, html);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => { console.error(`[${job}] 페이지 오류:`, e.message); failed = true; });
  await page.goto(pathToFileURL(htmlPath).href);
  await page.waitForFunction(() => window.PAGINATED === true, null, { timeout: 300000 });
  const { pages, warn } = await page.evaluate(() => ({ pages: window.PAGES, warn: window.WARN }));
  if (warn.length) console.warn(`[${job}] 경고:\n  ` + warn.join('\n  '));
  const pdf = join(OUT, `${base}.pdf`);
  await page.pdf({ path: pdf, preferCSSPageSize: true, printBackground: true, timeout: 0 });
  if (wantPng) {
    for (const f of readdirSync(join(OUT, 'png'))) if (f.startsWith(`${base}-`)) unlinkSync(join(OUT, 'png', f));
    const els = await page.$$('.page');
    for (let i = 0; i < els.length; i++) await els[i].screenshot({ path: join(OUT, 'png', `${base}-${String(i + 1).padStart(2, '0')}.png`) });
  }
  console.log(`${job}: ${pages}쪽 → ${pdf}`);
  await page.close();
}
await browser.close();
if (failed) process.exit(1);
