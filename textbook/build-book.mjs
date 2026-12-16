// 통합본 만들기: Ⅰ~Ⅴ 대단원을 한 권의 개념서로 + 별책 정답과 해설
//
//   node build-book.mjs            학생용 개념서, 교사용 개념서, 정답과 해설 (PDF 3개)
//   node build-book.mjs png        쪽 그림(PNG)도 저장 (out/png/book-*.png)
//   node build-book.mjs student    학생용만 (teacher, answers 도 따로 고를 수 있음)
//   node build-book.mjs t2         통합사회2 (기본은 통합사회1)
//   node build-book.mjs mm [t2]    MINIMAP 완성본 본문(학생용): 속표지·대단원 간지를 MINIMAP 표지 디자인으로, 인쇄용 TrueType 글꼴
//                                  → out/MINIMAP-통합사회1-본문.pdf + MINIMAP-통합사회1-쪽.json(간지 표의 쪽 번호, 도련 낱장 간지용)
//   node build-book.mjs sn t1|t2 [student|teacher|answers] [png]
//                                  수능 MINIMAP(수능판, content/_book/sn-t1.js·sn-t2.js) → out/수능MINIMAP-통합사회2-학생용.pdf …
//                                  뒤쪽 '사상가 한눈에'·'자료 읽기 기술 모음'(lib/sn-book.js),
//                                  문항 배치는 각 대단원 책의 order.json 그대로(lib/sn-order.js)
//   node build-book.mjs mm sn t2   수능 MINIMAP 완성본 본문 → out/수능MINIMAP-통합사회2-본문.pdf + -쪽.json
//                                  + 표지 견본(앞표지와 같은 그림에 '수능' 이름표) out/수능MINIMAP-통합사회2-표지견본.pdf·png
//                                  title 을 더 주면 그 속표지를 본문 첫 쪽에도 넣는다(내신판 완성본은 속표지를 뺐다)
//
// 결과: out/통합사회1-개념서-학생용.pdf, out/통합사회1-개념서-교사용.pdf, out/통합사회1-정답과해설.pdf (t2 면 통합사회2-…)
// 양면 인쇄용: 간지는 늘 오른쪽(홀수) 쪽에 오고, 필요하면 앞에 메모 쪽이 들어간다.
// 교사용은 빈칸과 정답이 채워져 있고, 쪽 번호가 학생용과 같다(해설은 별책에만 있음).
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync, readdirSync, unlinkSync, existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { renderFull } from './lib/render.js';
import { ensureTerrain } from './lib/terrain.js';
import { setFlatWorld } from './lib/maps.js';
import { applySnOrder } from './lib/sn-order.js';
import { snPrepare, snExtras } from './lib/sn-book.js';

const require = createRequire(import.meta.url);
const { chromium } = (() => {
  try { return require('playwright'); } catch { return require('/opt/node-tools/node_modules/playwright'); }
})();

const ROOT = dirname(fileURLToPath(import.meta.url));
const OUT = join(ROOT, 'out');
const args = process.argv.slice(2);
// 어느 책을 만들지: 기본은 통합사회1, t2 를 주면 통합사회2. sn 을 주면 수능 MINIMAP(수능판)
const snMode = args.includes('sn');
const { default: full } = await import(`./content/_book/${snMode ? 'sn-' : ''}${args.includes('t2') ? 't2' : 't1'}.js`);
let extra = null;
// 수능판: 문항 순서(order.json) → 쌍둥이·사상가 카드에 쪽 찾기 id → 앞뒤 쪽
//   (시안 M·N은 아래에서 문항 순서를 한 번 더 바꾸므로, 바꾼 뒤 snExtra()로 앞뒤 쪽을 다시 만든다)
const snExtra = () => (snMode && !full.sampleOnly ? snExtras(full, snPrepare(full)) : null);
if (snMode) {
  full.chapters.forEach((ch, i) => applySnOrder(ch, full.chapterIds[i], ROOT));
  extra = snExtra();
}
const PRE_NAME = snMode ? '수능MINIMAP' : 'MINIMAP'; // 완성본·결과 파일 이름 앞머리
// 디자인 견본용(2026-12-12): only=04 → 그 중단원 하나만, 앞뒤 쪽(표지·차례·간지·출처) 없이
const only = (args.find((a) => a.startsWith('only=')) || '').slice(5);
if (only) {
  full.chapters = full.chapters.filter((ch) => ch.units.some((u) => u.no === only)).map((ch) => ({ ...ch, units: ch.units.filter((u) => u.no === only) }));
  if (!full.chapters.length) { console.error(`중단원 ${only}이 없습니다`); process.exit(1); }
  full.sampleOnly = true;
  extra = null;
}
const wantPng = args.includes('png');
// 문제 글꼴 후보(2026-12-12): qf=maru|hcr|line → 시안 L 문제 쪽 글꼴만 바꿔 본다
const qf = (args.find((a) => a.startsWith('qf=')) || '').slice(3) || null;
setFlatWorld(['r'].some((t) => args.includes(t))); // 시안 R: 네모 틀 세계 지도(지형도 바탕도 그 모양으로)
ensureTerrain(full); // 지형도 바탕 그림이 없으면 만든다
const theme = ['b', 'd', 'i', 'j', 'k', 'l', 'm', 'n', 'o', 'p', 'q', 'r'].find((t) => args.includes(t)) || 'h'; // 디자인: 기본은 시안 H(편집 디자인형, 2026-11 강사 확정), d·b를 주면 예전 시안, i는 시중 교재형 견본(2026-11-30)
// 2026-12-15 강사: 시안 R의 사상가 초상은 그림 AI로 같은 그림체로 그린 컬러 그림(assets/photos/ai/)이 기본. 옛 흑백 사진은 FACEDIR=face
if (theme === 'r' && !process.env.FACEDIR) process.env.FACEDIR = 'ai';
const picked = ['student', 'teacher', 'answers'].filter((k) => args.includes(k));
const mmMode = args.includes('mm');
// 완성본(mm)은 학생용 하나. teacher를 주면 같은 쪽 배치의 교사용 본문도 만든다(수능판 2026-12-13: 빈칸·정답 선지가 빨간 글씨, 쪽 번호는 학생용과 같음)
const jobs = mmMode ? ['student', ...(picked.includes('teacher') ? ['teacher'] : [])] : picked.length ? picked : ['student', 'teacher', 'answers'];

// MINIMAP 완성본(2026-11-07): 표지·간지 디자인은 기출변형/cover/(시리즈 표지 폴더)에 있다
let mmOpt = null, mmHead = '';
if (mmMode) {
  const COVER = join(ROOT, '../기출변형/cover');
  const { mmapTitlePage, mmapChapterLeft, mmapChapterRight, chapterInfo, MMAP_DIV_CSS } = await import(pathToFileURL(join(COVER, 'mmap-div.js')).href);
  const { MMAP } = await import(pathToFileURL(join(COVER, 'mm-data.js')).href);
  const v = MMAP.vols.find((x) => x.subject === full.subject);
  // 인쇄용 글꼴: KoPub OTF·Pretendard 가변 글꼴은 PDF에 Type 3으로 들어가므로 TrueType으로 바꿔 쓴다(기출변형 cover/otf2ttf.py가 만든 것)
  const TTF = join(ROOT, '../기출변형/out/cover/fonts'), PRE = join(ROOT, 'node_modules/pretendard/dist/public/static/alternative');
  if (!existsSync(join(TTF, 'KoPubWorld-Dotum-Bold.ttf'))) { console.error('TrueType 글꼴이 없습니다 → 기출변형 폴더에서 python3 cover/otf2ttf.py'); process.exit(1); }
  const faces = [['Dotum', 300, 'Light'], ['Dotum', 400, 'Medium'], ['Dotum', 700, 'Bold'], ['Batang', 300, 'Light'], ['Batang', 400, 'Medium'], ['Batang', 700, 'Bold']]
    .map(([fam, w, n]) => `@font-face{font-family:'KoPubWorld ${fam}';font-weight:${w};src:url('file://${TTF}/KoPubWorld-${fam}-${n}.ttf');}`)
    .concat([[300, 'Light'], [400, 'Regular'], [500, 'Medium'], [600, 'SemiBold'], [700, 'Bold'], [800, 'ExtraBold']].map(([w, n]) => `@font-face{font-family:'Pretendard Variable';font-weight:${w};src:url('file://${PRE}/Pretendard-${n}.ttf');}`))
    // 표지와 같은 그림을 쓰는 속표지는 글꼴 이름 'KoPub Dotum'을 쓴다
    .concat([['Dotum', 300, 'Light'], ['Dotum', 500, 'Medium'], ['Dotum', 700, 'Bold'], ['Batang', 300, 'Light'], ['Batang', 500, 'Medium'], ['Batang', 700, 'Bold']].map(([fam, w, n]) => `@font-face{font-family:'KoPub ${fam}';font-weight:${w};src:url('file://${TTF}/KoPubWorld-${fam}-${n}.ttf');}`))
    .join('\n');
  // 시안 R(2026-12-14): 간지도 새 표지(유성우)와 같은 밤하늘판 — 표지 글꼴(마루 부리·Paperlogy)을 같이 싣는다
  const night = theme === 'r' ? await import(pathToFileURL(join(COVER, 'mmap-div-night.js')).href) : null;
  const nightCss = night ? (await import(pathToFileURL(join(COVER, 'mmap-fantasy.js')).href)).MMAP_FANTASY_CSS : '';
  mmHead = `<style>${faces}\n${nightCss}\n${MMAP_DIV_CSS}</style>`;
  // 대단원 간지는 두 쪽 펼침(2026-11-07 강사): 왼쪽 쪽 = 네온 번호 + 지구본, 오른쪽 쪽 = 대단원 이름·중단원 표·핵심 개념
  mmOpt = {
    title: () => mmapTitlePage(v, { sn: snMode }),
    withTitle: snMode && args.includes('title'), // 수능판 표지 견본을 본문 첫 쪽에도 넣어 볼 때만
    chapterLeft: (ch, ci) => (night ? night.mmapChapterLeftNight : mmapChapterLeft)(v, chapterInfo(ch, ci), { uid: `c${ci}` }),
    chapterRight: (ch, ci, d) => (night ? night.mmapChapterRightNight : mmapChapterRight)(v, chapterInfo(ch, ci), { keys: d.keys || [], uid: `c${ci}` }),
  };
}

// 시안 B 배치 (개념 1단, 개념 확인 1단, 수능형 문제·정답 2단)
// 개념 확인은 늘 새 쪽에서 시작(개념 부분과 나눔), 정리 노트·오답 노트 옆 안내 문구는 뺀다(2026-11 강사 피드백)
// MINIMAP 완성본(mm)은 쪽수를 줄이려고 개념 확인을 두 단으로(새 쪽에서 시작하는 것은 같음, 2026-11-07 강사)
const layout = { concept: 1, summary: 1, check: mmMode ? 2 : 1, exam: 2, answers: 2, credits: 2, soft: ['exam'], ...(mmMode ? { softRegion: ['exam'] } : {}), memoPrompt: false, keepTerms: true, ...(['h', 'i', 'j', 'k', 'l', 'm', 'n', 'o', 'p', 'q', 'r'].includes(theme) ? { memoMin: 0.4, spreadMax: 9 } : {}), ...(['m', 'n', 'o', 'p', 'q', 'r'].includes(theme) ? { wrongTable: true, noClip: true, memoMin: 0.3, examMemoMin: 0.2, cardSplitMin: 0.3 } : {}) };
const NAMES = { student: '개념서-학생용', teacher: '개념서-교사용', answers: '정답과해설' };
const paginateJs = readFileSync(join(ROOT, 'lib/paginate.js'), 'utf8');

mkdirSync(join(OUT, 'png'), { recursive: true });
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 900, height: 1200 }, deviceScaleFactor: 2 });
let failed = false;
const pageCounts = {};

// ── 시안 M·N: 수능형 문제 싣는 순서(강사 2026-12-12 "한 쪽에 4문제 정도") ──
//   중단원 안에서 실제 높이를 재서 단마다 꼭 맞게 채우는 순서를 content/_book/order-<시안>-<t1|t2>.json에 둔다.
//   만들기: node build-book.mjs mm t1 n order (문항을 고치거나 디자인을 바꾸면 다시). 번호는 싣는 순서대로 새로 매겨지고,
//   정답과 해설(answers)도 같은 파일을 읽어 같은 순서가 된다. 시안 H 등 다른 시안은 원래 순서 그대로.
//   수능판(2026-12-13): order-<시안>-sn-<t1|t2>.json(node build-book.mjs mm sn t1 n order). 바탕 순서는 각 책의 order.json(시안 H용)이고,
//   쌍둥이 문항이 중단원 맨 앞에 오는 규칙은 그대로 지킨다(쌍둥이가 남아 있는 동안 다른 문항을 앞에 끼우지 않음).
const ordOn = ['m', 'n', 'o', 'p', 'q', 'r'].includes(theme);
// 시안 O(밤하늘)·P·Q는 시안 N과 짜임이 같아 N의 순서 파일을 같이 쓴다(P·Q는 문제 글꼴이 달라 높이가 조금 다르다 — 고르면 order로 다시)
// 시안 R(2026-12-14 강사 확정)은 문제 글꼴이 시험지 모양이라 높이가 달라 따로 순서 파일을 둔다(없으면 N의 것을 씀)
const ordName = (t) => join(ROOT, 'content/_book', `order-${t}-${snMode ? 'sn-' : ''}${args.includes('t2') ? 't2' : 't1'}.json`);
const ordFile = theme === 'r' && (args.includes('order') || existsSync(ordName('r'))) ? ordName('r') : ordName(['o', 'p', 'q', 'r'].includes(theme) ? 'n' : theme);
const examUnits = () => full.chapters.flatMap((ch) => ch.units).filter((u) => u.exam?.length);
function applyBookOrder(ord) {
  for (const u of examUnits()) {
    u.exam.forEach((q, i) => { if (q._i == null) q._i = i; }); // 원래 번호(문항 표시 data-qid에도 쓰임)
    const o = ord?.[u.no]; if (!o) continue;
    const pos = new Map(o.map((k, i) => [k, i]));
    u.exam = [...u.exam].sort((a, b) => (pos.get(a._i) ?? 999 + a._i) - (pos.get(b._i) ?? 999 + b._i));
  }
}
if (ordOn) {
  const making = mmMode && args.includes('order') && !only;
  applyBookOrder(making ? null : existsSync(ordFile) ? JSON.parse(readFileSync(ordFile, 'utf8')) : null);
  if (making) {
    // 1) 원래 순서로 한 번 쪽 나누기 → 문항 높이·단 높이를 잰다
    const htmlPath = join(OUT, 'book-order.html');
    writeFileSync(htmlPath, renderFull(full, { mode: 'student', layout, paginateJs, part: 'book', theme, mm: mmOpt, extra, qf })
      .replace(/@font-face \{ font-family: 'Pretendard Variable';[^}]*\}/, '').replace('</head>', `${mmHead}</head>`));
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
      const H = Math.max(...[...document.querySelectorAll('.region-exam .slot')].map((s) => s.clientHeight));
      const first = {}; // 중단원 첫 문항이 놓인 단: 그 단에서 문항이 쓸 수 있는 높이, 그 쪽 단 높이
      for (const r of rows) {
        const no = r.dataset.qid.split('-')[0]; if (first[no]) continue;
        const slot = r.closest('.slot'); const top = r.getBoundingClientRect().top - slot.getBoundingClientRect().top;
        first[no] = { cap: slot.clientHeight - top - extraTop(r), region: slot.clientHeight };
      }
      return { h, gap, H, first };
    });
    await page.close();
    // 2) 단마다: 아직 안 실은 문항 중 가장 앞 번호를 꼭 넣고, 함께 넣어 단을 가장 꽉 채우는 문항(최대 3개 더)을 고른다.
    //    단 안에서는 원래 번호 순. 그래서 개념 순서가 크게 흐트러지지 않는다.
    const order = {};
    for (const u of examUnits()) {
      // k: 원래 번호(_i, 순서 파일에 적는 값), r: 바탕 순서에서의 자리(앞 문항 = 작은 값), tw: 쌍둥이 문항
      const qs = u.exam.map((q, r) => ({ k: q._i, r, tw: !!q.twin, h: m.h[`${u.no}-${q._i}`] ?? 80 }));
      const f = m.first[u.no] || { cap: m.H, region: m.H };
      const caps = [f.cap, f.region]; // 첫 쪽 두 단, 그다음은 m.H
      let left = [...qs]; const out = []; let c = 0;
      const used = (set) => set.reduce((a, q) => a + q.h, 0) + m.gap * (set.length - 1);
      // 쌍둥이 먼저: 쌍둥이가 아닌 문항은 남은 쌍둥이를 모두 같은 단에 함께 실을 때만 넣을 수 있다
      const twOK = (set) => !set.some((q) => !q.tw) || left.filter((q) => q.tw).every((q) => set.includes(q));
      while (left.length) {
        const cap = c < caps.length ? caps[c] : m.H; c++;
        const SAFE = 8; // px(약 2mm): 잰 높이와 실제 쪽 나누기의 작은 차이로 문항이 다음 단으로 밀리지 않게
        // 남은 문항이 이 쪽 두 단에 다 들어가면(단원 마지막 쪽): 두 단 높이를 고르게 나눠 쪽 아래에 오답 분석표 자리를 만든다
        const isLeft = c === 1 || (c > 2 && c % 2 === 1);
        const cap2 = c < caps.length ? caps[c] : m.H;
        if (isLeft && left.length <= 8) {
          let bestSplit = null;
          for (let mask = 0; mask < 1 << left.length; mask++) {
            const A = left.filter((_, i) => mask & (1 << i)), B = left.filter((_, i) => !(mask & (1 << i)));
            if (!A.length || !A.includes(left[0])) continue; // 가장 앞 문항은 왼쪽 단에
            if (B.some((q) => q.tw) && A.some((q) => !q.tw)) continue; // 쌍둥이 먼저
            const ua = used(A), ub = B.length ? used(B) : 0;
            if (ua > cap - SAFE || ub > cap2 - SAFE) continue;
            const room = Math.min(cap - ua, cap2 - ub), ks = A.reduce((a, q) => a + q.r, 0);
            if (!bestSplit || room > bestSplit.room + 4 || (Math.abs(room - bestSplit.room) <= 4 && ks < bestSplit.ks)) bestSplit = { A, B, room, ks };
          }
          if (bestSplit) {
            out.push(...[...bestSplit.A].sort((a, b) => a.r - b.r), ...[...bestSplit.B].sort((a, b) => a.r - b.r));
            left = []; break;
          }
        }
        let best = null;
        const q0 = left[0], rest = left.slice(1);
        const tryset = (set) => { if (!twOK(set)) return; const t = used(set); if (t <= cap - SAFE && (!best || t > best.t + 0.5 || (Math.abs(t - best.t) <= 0.5 && set.reduce((a, q) => a + q.r, 0) < best.s))) best = { set, t, s: set.reduce((a, q) => a + q.r, 0) }; };
        const combos = (arr, k, start = 0, acc = []) => { if (acc.length) tryset([q0, ...acc]); if (acc.length === k) return; for (let i = start; i < arr.length; i++) combos(arr, k, i + 1, [...acc, arr[i]]); };
        if (q0.h <= cap - SAFE) combos(rest, 3);
        if (!best) { // 가장 앞 문항이 이 단에 안 들어감: 들어가는 다른 문항으로 채우거나(첫 단), 한 단보다 크면 혼자
          for (const q of left) if (q.h <= cap - SAFE) { tryset([q]); }
          if (best) { const b = best.set[0]; const others = left.filter((x) => x !== b); best = null; const sub = (k, start = 0, acc = []) => { tryset([b, ...acc]); if (acc.length === k) return; for (let i = start; i < others.length; i++) sub(k, i + 1, [...acc, others[i]]); }; sub(2); }
          else if (cap >= m.H - 1) best = { set: [q0] }; else continue; // 첫 쪽 짧은 단은 비우고 다음 단으로
        }
        const set = [...best.set].sort((a, b) => a.r - b.r);
        out.push(...set); left = left.filter((q) => !set.includes(q));
      }
      order[u.no] = out.map((q) => q.k);
    }
    writeFileSync(ordFile, JSON.stringify(order, null, 1) + '\n');
    console.log(`문항 순서를 새로 만들었습니다 → ${ordFile}`);
    applyBookOrder(order);
  }
  if (snMode) extra = snExtra(); // 바뀐 순서로 쌍둥이 번호·쪽 찾기를 다시
}

for (const job of jobs) {
  const part = job === 'answers' ? 'answers' : 'book';
  const mode = job === 'teacher' ? 'teacher' : job === 'answers' ? 'teacher' : 'student';
  // 별책은 대단원을 새 쪽에서 시작하지 않고 이어 붙인다 (자리가 넉넉할 때)
  let html = renderFull(full, { mode, layout: part === 'answers' ? { ...layout, soft: ['answers'] } : layout, paginateJs, part, theme, mm: mmOpt, extra: part === 'book' ? extra : null, qf });
  if (mmMode) html = html.replace(/@font-face \{ font-family: 'Pretendard Variable';[^}]*\}/, '').replace('</head>', `${mmHead}</head>`);
  const base = only ? `sample-${theme}${qf ? `-${qf}` : ''}-${job}` : `${snMode ? 'snbook' : 'book'}-${job}`;
  const htmlPath = join(OUT, `${base}.html`);
  writeFileSync(htmlPath, html);
  const page = await ctx.newPage();
  page.on('pageerror', (e) => { console.error(`[${job}] 페이지 오류:`, e.message); failed = true; });
  await page.goto(pathToFileURL(htmlPath).href);
  await page.waitForFunction(() => window.PAGINATED === true, null, { timeout: 300000 });
  const { pages, warn } = await page.evaluate(() => ({ pages: window.PAGES, warn: window.WARN }));
  if (warn.length) console.warn(`[${job}] 경고:\n  ` + warn.join('\n  '));
  const pdf = join(OUT, only ? `${PRE_NAME}-${full.subject}-${only}-시안${theme.toUpperCase()}${qf ? `-글꼴${qf}` : ''}-${NAMES[job].replace('개념서-', '')}.pdf` : mmMode ? `${PRE_NAME}-${full.subject}-본문${job === 'teacher' ? '-교사용' : ''}.pdf` : snMode ? `${PRE_NAME}-${full.subject}-${NAMES[job].replace('개념서-', '')}.pdf` : `${full.subject}-${NAMES[job]}.pdf`);
  if (mmMode && !only) { // 간지 표의 쪽 번호(중단원 u01…, 대단원 ch0…) → 도련 낱장 간지에 같은 번호를 쓴다
    // 개념 첫 쪽(k03-02 = 03 단원 개념 02, 시안 I~N)도 함께 적는다 → 문제집 MINT의 '개념서 NN쪽' 안내(기출변형/MINT)
    const pg = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll('[id]')].filter((el) => /^(u\d+|ch\d|k\d+-\d+)$/.test(el.id)).map((el) => [el.id, +el.closest('.page')?.querySelector('.folio span')?.textContent || null])));
    writeFileSync(join(OUT, `${PRE_NAME}-${full.subject}-쪽.json`), JSON.stringify(pg, null, 1));
  }
  await page.pdf({ path: pdf, preferCSSPageSize: true, printBackground: true, timeout: 0 });
  if (wantPng) {
    for (const f of readdirSync(join(OUT, 'png'))) if (f.startsWith(`${base}-`)) unlinkSync(join(OUT, 'png', f));
    const els = await page.$$('.page');
    for (let i = 0; i < els.length; i++) await els[i].screenshot({ path: join(OUT, 'png', `${base}-${String(i + 1).padStart(3, '0')}.png`) });
  }
  pageCounts[job] = pages;
  console.log(`${job}: ${pages}쪽 → ${pdf}`);
  await page.close();
}
// 수능판 완성본: 표지 견본(앞표지와 같은 그림 + '수능' 이름표) — 최종 표지는 강사가 고른 뒤 기출변형/cover에서 만든다
if (mmMode && snMode && !only) {
  const html = `<!doctype html><html lang="ko"><head><meta charset="utf-8">${mmHead}<style>@page { size: 210mm 297mm; margin: 0; } body { margin: 0; }
    .sheet { position: relative; width: 210mm; height: 297mm; overflow: hidden; }</style></head><body><div class="sheet">${mmOpt.title()}</div></body></html>`;
  const htmlPath = join(OUT, 'snbook-cover.html');
  writeFileSync(htmlPath, html);
  const page = await ctx.newPage();
  await page.goto(pathToFileURL(htmlPath).href);
  await page.evaluate(() => document.fonts.ready);
  const pdf = join(OUT, `${PRE_NAME}-${full.subject}-표지견본.pdf`);
  await page.pdf({ path: pdf, preferCSSPageSize: true, printBackground: true });
  await (await page.$('.sheet')).screenshot({ path: join(OUT, `${PRE_NAME}-${full.subject}-표지견본.png`) });
  console.log(`표지 견본 → ${pdf}`);
  await page.close();
}
await browser.close();
if (pageCounts.student && pageCounts.teacher && pageCounts.student !== pageCounts.teacher) {
  console.warn(`주의: 학생용(${pageCounts.student}쪽)과 교사용(${pageCounts.teacher}쪽)의 쪽 수가 다릅니다.`);
}
if (failed) process.exit(1);
