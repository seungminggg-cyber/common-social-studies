// 정조준 시리즈 표지·간지 만들기 (기출변형 폴더에서 실행)
//   node cover/build-cover.mjs fronts        앞표지 다듬은 안 A·B·C (02권) + 바탕별 비교(02·03·06)
// 결과: out/cover/*.pdf, out/cover/png/*.png  (out/은 커밋하지 않음)
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { writeFileSync, mkdirSync, existsSync, readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { doc } from './sheet.js';
import { front } from './front.js';
import { vol, spineMm, PAGES } from './series.js';
import { front2, back2, spread2, divider2, subject2, DESIGNS, DIVIDER_CSS } from './v2.js';
import { chapters } from './book-data.js';
import { V3, face3 } from './v3.js';
import { V4, face4 } from './v4.js';
import { V5, face5 } from './v5.js';
import { LETTER_STYLES } from './lettering.js';
import { V7, face7 } from './v7.js';
import { mmFront, mmBack, MM_CONCEPTS, MM_CSS, LOGO_FONTS } from './mm.js';
import { mmVol } from './mm-data.js';
import { MMX, mmxFace, x5BackMini, setX5Palette } from './mmx.js';
import { MMAPS, mmapFace, m1Back, m1Front, m1Spread } from './mmap.js';
import { MAXIS, maxiFront, maxiBack, maxiTitlePage, maxiRoundPage, maxiAnswerFront, K as MXK } from './maxi.js';
import { MMAP } from './mm-data.js';
import { mmSubjectPage, mmChapterPage, mmTitlePage } from './mm-div.js';
import { FONT_IS_TTF, TITLE_FONTS } from './tokens.js';

const require = createRequire(import.meta.url);
const { chromium } = (() => { try { return require('playwright'); } catch { return require('/opt/node-tools/node_modules/playwright'); } })();
const ROOT = dirname(fileURLToPath(import.meta.url));
const OUT = join(ROOT, '../out/cover');
mkdirSync(join(OUT, 'png'), { recursive: true });
const args = process.argv.slice(2);

const browser = await chromium.launch();
async function emit(name, html, { png = true, scale = 2 } = {}) {
  const p = join(OUT, `${name}.html`);
  writeFileSync(p, html);
  const ctx = await browser.newContext({ deviceScaleFactor: scale });
  const page = await ctx.newPage();
  await page.goto(pathToFileURL(p).href);
  await page.evaluate(() => document.fonts.ready);
  // 로고 맞춤: data-fit="폭(mm)"인 글자를 그 폭에 꼭 맞는 크기로(모든 권에서 같은 자리·같은 크기)
  await page.evaluate(async () => {
    const px = 96 / 25.4;
    for (const el of document.querySelectorAll('[data-fit]')) {
      for (let i = 0; i < 3; i++) {
        const w = el.getBoundingClientRect().width;
        el.style.fontSize = `${(parseFloat(getComputedStyle(el).fontSize) * parseFloat(el.dataset.fit) * px) / w}px`;
      }
    }
    // MIN·MAX 밑줄: 로고 안 글자 묶음의 실제 폭에 맞춤
    for (const u of document.querySelectorAll('[data-under]')) {
      const box = u.parentElement.getBoundingClientRect();
      const t = u.parentElement.querySelector(`.mm-${u.dataset.under}`);
      if (!t) continue;
      const r = t.getBoundingClientRect();
      u.style.marginLeft = `${r.left - box.left}px`;
      u.style.width = `${r.width}px`;
    }
    await document.fonts.ready;
  });
  // 글꼴이 실제로 KoPub로 그려졌는지 확인(쓰인 굵기만 불러오므로, 불러오다 실패한 것만 경고)
  const bad = await page.evaluate(() => [...document.fonts].filter((f) => f.status === 'error').map((f) => `${f.family} ${f.weight}`));
  if (bad.length) console.warn(`[${name}] 글꼴 못 불러옴:`, bad.join(', '));
  // 안전 여백 검사: 글자가 재단선에서 10mm 안쪽에 있는지(엄지 색인 .edge는 뺌). 펼침면은 면마다 따로 잰다.
  const unsafe = await page.evaluate(({ safe, bleed, spine }) => {
    const out = [];
    const px = 96 / 25.4;
    document.querySelectorAll('.sheet').forEach((sh, si) => {
      const t = sh.querySelector('.t').getBoundingClientRect();
      // 면 나누기: 낱장이면 하나, 펼침면이면 뒷표지·책등·앞표지
      const faces = spine == null ? [[t.left, t.right]] : [[t.left, t.left + 210 * px], [t.left + 210 * px, t.left + (210 + spine) * px], [t.left + (210 + spine) * px, t.right]];
      const walker = document.createTreeWalker(sh, NodeFilter.SHOW_TEXT);
      let n;
      while ((n = walker.nextNode())) {
        if (!n.textContent.trim() || n.parentElement.closest('.edge')) continue;
        const r = document.createRange();
        r.selectNodeContents(n);
        for (const b of r.getClientRects()) {
          const cx = (b.left + b.right) / 2;
          const fi = faces.findIndex(([a, z]) => cx >= a && cx < z);
          const [a, z] = faces[fi] || faces[0];
          const m = safe * px;
          // 책등 세로 글자는 글꼴 줄 상자가 실제 글자보다 넓어서 좌우는 PNG로 눈으로 확인하고, 위아래만 잰다
          const side = fi === 1 && spine != null ? false : b.left < a + m - 0.5 || b.right > z - m + 0.5;
          if (side || b.top < t.top + safe * px - 0.5 || b.bottom > t.bottom - safe * px + 0.5) out.push(`${si + 1}쪽: "${n.textContent.trim().slice(0, 16)}"`);
        }
      }
    });
    return out;
  }, { safe: 10, bleed: 3, spine: html.includes('data-spine') ? +html.match(/data-spine="([\d.]+)"/)[1] : null });
  if (unsafe.length) console.warn(`[${name}] 안전 여백(10mm) 밖 글자:\n  ` + [...new Set(unsafe)].join('\n  '));
  await page.pdf({ path: join(OUT, `${name}.pdf`), preferCSSPageSize: true, printBackground: true });
  if (png) {
    // 미리보기는 재단선 안쪽(실제 책 모양)만
    const els = await page.$$('.sheet > .t');
    for (let i = 0; i < els.length; i++) await els[i].screenshot({ path: join(OUT, 'png', `${name}${els.length > 1 ? '-' + (i + 1) : ''}.png`) });
  }
  console.log(`${name}: ${(await page.$$('.sheet')).length}쪽 → out/cover/${name}.pdf`);
  await ctx.close();
}
if (!FONT_IS_TTF) console.warn('※ TrueType 글꼴이 없어 PDF에 Type 3 글꼴로 들어갑니다 → python3 cover/otf2ttf.py');

if (args.includes('fronts')) {
  for (const k of ['A', 'B', 'C']) {
    await emit(`앞표지-02-안${k}`, doc([front(vol('02'), k)]));
    await emit(`앞표지-바탕비교-안${k}`, doc(['02', '03', '06'].map((id) => front(vol(id), k))), { scale: 1 });
  }
}
// 제목 글꼴 후보 × 안 A·B·C (02권)
if (args.includes('fonts')) {
  for (const f of Object.keys(TITLE_FONTS)) for (const k of ['A', 'B', 'C']) await emit(`앞표지-글꼴-${f}-안${k}`, doc([front(vol('02'), k, f)]), { scale: 1 });
}
// 2차 시안: 안 A2·C2·F 각각 앞표지·뒷표지(최소/전체)·펼침면·대단원 간지 10·과목 간지 2 + 다른 권(03·06) 앞표지
//   node cover/build-cover.mjs v2 [A2|C2|F ...] [noto]
if (args.includes('v2')) {
  const designs = args.filter((a) => DESIGNS[a]);
  const font = args.includes('noto') ? 'noto' : 'kopub';
  const v = vol('02');
  const chs = await chapters(v.edition);
  const S = spineMm(PAGES['02']);
  for (const d of designs.length ? designs : Object.keys(DESIGNS)) {
    const tag = `2차-${d}${font === 'kopub' ? '' : '-' + font}`;
    await emit(`${tag}-앞표지-02`, doc([front2(v, d, font)]));
    await emit(`${tag}-앞표지-03·06`, doc([front2(vol('03'), d, font), front2(vol('06'), d, font)]), { scale: 1 });
    await emit(`${tag}-뒷표지-02`, doc([back2(v, d, font, false), back2(v, d, font, true)]));
    await emit(`${tag}-펼침면-02`, doc([spread2(v, d, S, font)], { w: 420 + S }).replace('<body>', `<body data-spine="${S}">`), { scale: 1 });
    await emit(`${tag}-대단원간지`, doc(chs.map((ch) => divider2(ch, v, d, font)), { css: DIVIDER_CSS }), { scale: 1 });
    await emit(`${tag}-과목간지`, doc([subject2('통합사회1', chs.slice(0, 5), v, d, font), subject2('통합사회2', chs.slice(5), v, d, font)]), { scale: 1 });
  }
}
// 3차 시안: 시중 교재 표지를 참고한 후보 5개 — 앞표지·뒷표지
//   node cover/build-cover.mjs v3 [1 2 3 4 5]
if (args.includes('v3')) {
  const ns = args.filter((a) => V3[a]);
  for (const n of ns.length ? ns : Object.keys(V3)) {
    await emit(`3차-${n}-${V3[n].name}-앞표지`, doc([face3(n, 'front', vol('02'))]));
    await emit(`3차-${n}-${V3[n].name}-뒷표지`, doc([face3(n, 'back', vol('02'))]));
  }
}
// 4차 시안: 3차 '1 조준경' 바탕 후보 3개(A 본문형 · B 명조형 · C 계기형) — 앞표지·뒷표지
//   node cover/build-cover.mjs v4 [A B C]
if (args.includes('v4')) {
  const ks = args.filter((a) => V4[a] && a.length === 1);
  for (const k of ks.length ? ks : Object.keys(V4)) {
    await emit(`4차-${k}-${V4[k].name}-앞표지`, doc([face4(k, 'front', vol('02'))]));
    await emit(`4차-${k}-${V4[k].name}-뒷표지`, doc([face4(k, 'back', vol('02'))]));
  }
}
// 5차 시안: A 본문형 + 직접 그린 제목 레터링 3가지(L1 블록 · L2 조준선 · L3 기울임) — 앞표지·뒷표지
//   node cover/build-cover.mjs v5 [L1 L2 L3]
if (args.includes('v5')) {
  const ks = args.filter((a) => V5[a]);
  for (const k of ks.length ? ks : Object.keys(V5)) {
    await emit(`5차-${k}-${V5[k]}-앞표지`, doc([face5(k, 'front', vol('02'))]));
    await emit(`5차-${k}-${V5[k]}-뒷표지`, doc([face5(k, 'back', vol('02'))]));
  }
}
// 6차 시안: 레터링 후보 5개(블록·스텐실·다중선·고대비·입체), '정'을 키움 — 앞표지·뒷표지
//   node cover/build-cover.mjs v6
if (args.includes('v6')) {
  const ks = ['block', 'stencil', 'multi', 'hicon', 'stack'];
  for (const [i, k] of ks.entries()) {
    await emit(`6차-${i + 1}-${LETTER_STYLES[k]}-앞표지`, doc([face5(k, 'front', vol('02'))]));
    await emit(`6차-${i + 1}-${LETTER_STYLES[k]}-뒷표지`, doc([face5(k, 'back', vol('02'))]));
  }
}
// 7차 시안: 제목 자리를 바꾼 후보 5개(세로 기둥·과녁 안·넘침·대각선·가운데 세로) — 앞표지
//   node cover/build-cover.mjs v7
if (args.includes('v7')) {
  for (const [i, k] of Object.keys(V7).entries()) await emit(`7차-${i + 1}-${V7[k]}-앞표지`, doc([face7(k, vol('02'))]));
}
// MINIMAX 시리즈(2026-11-07): 앞표지 콘셉트 A·B·C(02권) + 로고 글꼴 비교 + 뒷표지(대표 문장 1안·2안) + 바탕별 확인(01·03·06)
//   node cover/build-cover.mjs mm [A B C]
if (args.includes('mm')) {
  const cs = args.filter((a) => MM_CONCEPTS[a]);
  const d = (pages) => doc(pages, { css: MM_CSS });
  for (const c of cs.length ? cs : Object.keys(MM_CONCEPTS)) {
    const tag = `MM-${c}-${MM_CONCEPTS[c]}`;
    await emit(`${tag}-앞표지-02`, d([mmFront(mmVol('02'), c)]));
    await emit(`${tag}-뒷표지-02`, d([mmBack(mmVol('02'), c, 1), mmBack(mmVol('02'), c, 2)]));
    await emit(`${tag}-로고글꼴`, d(Object.keys(LOGO_FONTS).map((f) => mmFront(mmVol('02'), c, f))), { scale: 1 });
    await emit(`${tag}-바탕별`, d(['01-t1', '03-old', '05'].map((id) => mmFront(mmVol(id), c))), { scale: 1 });
  }
}
// MINIMAX 2차(화려한 색·직접 그린 로고·포인트 그림) 후보 5개 — 앞표지·뒷표지
//   node cover/build-cover.mjs mmx [X1 … X5]
if (args.includes('mmx')) {
  const ks = args.filter((a) => MMX[a]);
  for (const k of ks.length ? ks : Object.keys(MMX)) {
    await emit(`MMX-${k}-${MMX[k]}-앞표지`, doc([mmxFace(k, 'front', mmVol('02'))]));
    await emit(`MMX-${k}-${MMX[k]}-뒷표지`, doc([mmxFace(k, 'back', mmVol('02'))]));
  }
}
// MINIMAP 개념서 앞표지 후보: node cover/build-cover.mjs mmap [M1 …]  → out/cover/MMAP-<후보>-<이름>-통합사회1·2
if (args.includes('mmap')) {
  const ks = args.filter((a) => MMAPS[a]);
  for (const k of ks.length ? ks : Object.keys(MMAPS)) {
    for (const v of MMAP.vols) await emit(`MMAP-${k}-${MMAPS[k][0]}-${v.subject}`, doc([mmapFace(k, v)]), { scale: 1 });
  }
}
// MINIMAP 1번(네온 지구) 앞·뒷표지: node cover/build-cover.mjs mmapfinal → out/cover/MINIMAP-통합사회1·2-앞표지·뒷표지
if (args.includes('mmapfinal')) {
  for (const v of MMAP.vols) {
    await emit(`MINIMAP-${v.subject}-앞표지`, doc([mmapFace('M1', v)]));
    await emit(`MINIMAP-${v.subject}-뒷표지`, doc([m1Back(v)]));
    // 속표지 + 대단원 간지 5장(도련 3mm, 엄지 색인 포함). 표의 쪽 번호는 개념서 본문 빌드(textbook: node build-book.mjs mm)가 남긴 json
    const { mmapChapterLeft, mmapChapterRight, chapterInfo } = await import('./mmap-div.js');
    const { C1 } = await import('./mmap.js');
    const book = (await import(`../../textbook/content/_book/${v.id}.js`)).default;
    const pj = join(ROOT, `../../textbook/out/MINIMAP-${v.subject}-쪽.json`);
    const pages = existsSync(pj) ? JSON.parse(readFileSync(pj, 'utf8')) : null;
    if (!pages) console.warn(`[${v.subject}] 쪽 번호 파일이 없어 간지 표의 쪽 칸이 비어 있습니다 → textbook에서 node build-book.mjs mm${v.n === 2 ? ' t2' : ''}`);
    const sheet = (inner) => `<section class="sheet" style="background:${C1[v.n].bg}"><div class="t" style="overflow:visible">${inner}</div></section>`;
    // 속표지는 빼고(2026-11-07 강사: 앞표지와 같은 그림이 두 번) 대단원 간지 5장만
    // 두 쪽 펼침 간지(왼쪽 쪽 + 오른쪽 쪽) × 대단원 5개 = 10쪽
    const divs = book.chapters.flatMap((ch, ci) => {
      const info = chapterInfo(ch, ci);
      return [sheet(mmapChapterLeft(v, info, { uid: `c${ci}`, tab: true })),
        sheet(mmapChapterRight(v, info, { keys: book.dividers?.[ch.chapter.no]?.keys || [], uid: `c${ci}`, tab: true, pages }))];
    });
    await emit(`MINIMAP-${v.subject}-속표지간지-도련`, doc(divs, { css: '.mm-page .abs{position:absolute}' }), { scale: 1 });
  }
}
// MINIMAP 펼침 표지(Paffy 견본 주문용, 2026-11-07): node cover/build-cover.mjs mmappaffy
//   뒷표지 + 책등 + 앞표지 한 장(책등은 강사가 고른 'linemid' — 네온 선 + 중간 크기). Paffy 규격: 표지 한 면 213mm(210 + 바깥 도련 3), 높이 303mm(297 + 도련 3×2),
//   책등 = 내지 두께 × 쪽수 ÷ 2를 0.5mm 단위로 올림(미색 모조플러스 100g = 0.11mm, 홀수 쪽은 1쪽 더함).
//   쪽수는 textbook/out/MINIMAP-<과목>-본문.pdf에서 센다(먼저 textbook에서 node build-book.mjs mm [t2]).
if (args.includes('mmappaffy')) {
  const THICK = 0.11; // 미색 모조플러스 100g (Paffy /v1.0/books/public/options의 paperThickness)
  const spineOf = (pages) => { const a = (THICK * pages) / 2; return a - Math.floor(a) <= 0.5 ? Math.floor(a) + 0.5 : Math.ceil(a); };
  for (const v of MMAP.vols) {
    const pdf = join(ROOT, `../../textbook/out/MINIMAP-${v.subject}-본문.pdf`);
    if (!existsSync(pdf)) { console.error(`본문 PDF가 없습니다: ${pdf}`); continue; }
    const n = +execFileSync('pdfinfo', [pdf], { encoding: 'utf8' }).match(/Pages:\s+(\d+)/)[1];
    const pages = n % 2 ? n + 1 : n;
    const S = spineOf(pages);
    console.log(`${v.subject}: 본문 ${n}쪽 → ${pages}쪽 기준, 책등 ${S}mm, 표지 ${213 * 2 + S} × 303mm`);
    await emit(`MINIMAP-${v.subject}-펼침표지-${S}mm`, doc([m1Spread(v, S, 'linemid')], { w: 420 + S }).replace('<body>', `<body data-spine="${S}">`), { scale: 1 });
  }
}
// MINIMAP 새 표지(G3 유성우, 2026-12-14) 펼침 표지·뒷표지: node cover/build-cover.mjs mmapnightpaffy [sn] [t1|t2]
//   책등은 본문 쪽수로 계산(먼저 textbook: node build-book.mjs mm t1 r / mm sn t1 r …) → python3 cover/paffy.py [sn] [t1|t2]
if (args.includes('mmapnightpaffy')) {
  const { nightSpread, nightBack } = await import('./mmap-night-cover.js');
  const { MMAP_NIGHT2_CSS } = await import('./mmap-night2.js');
  const sn = args.includes('sn'), pre = sn ? '수능MINIMAP' : 'MINIMAP';
  const THICK = 0.11;
  const spineOf = (pages) => { const a = (THICK * pages) / 2; return a - Math.floor(a) <= 0.5 ? Math.floor(a) + 0.5 : Math.ceil(a); };
  const only = args.filter((a) => /^t[12]$/.test(a)).map((a) => +a[1]);
  for (const v of MMAP.vols) {
    if (only.length && !only.includes(v.n)) continue;
    await emit(`${pre}-${v.subject}-G3-뒷표지`, doc([nightBack(v)], { css: MMAP_NIGHT2_CSS }));
    const pdf = join(ROOT, `../../textbook/out/${pre}-${v.subject}-본문.pdf`);
    if (!existsSync(pdf)) { console.error(`본문 PDF가 없습니다: ${pdf}`); continue; }
    const n = +execFileSync('pdfinfo', [pdf], { encoding: 'utf8' }).match(/Pages:\s+(\d+)/)[1];
    const pages = n % 2 ? n + 1 : n;
    const S = spineOf(pages);
    console.log(`${pre} ${v.subject}: 본문 ${n}쪽 → ${pages}쪽 기준, 책등 ${S}mm, 표지 ${213 * 2 + S} × 303mm`);
    await emit(`${pre}-${v.subject}-펼침표지-${S}mm`, doc([nightSpread(v, S, { sn })], { w: 420 + S, css: MMAP_NIGHT2_CSS }).replace('<body>', `<body data-spine="${S}">`), { scale: 1 });
  }
}
// 수능 MINIMAP(수능판, 2026-12-13): node cover/build-cover.mjs mmapsn
//   → out/cover/수능MINIMAP-<과목>-앞표지·뒷표지·펼침표지-<책등>mm. 앞표지는 내신판과 같은 그림 + 왼쪽 위 '수능' 이름표 + '수능 대비' 글씨.
//   쪽수는 textbook/out/수능MINIMAP-<과목>-본문.pdf에서 센다(먼저 textbook에서 node build-book.mjs mm sn t1 n, mm sn t2 n).
//   다음: python3 cover/paffy.py sn → out/paffy/수능MINIMAP …, python3 cover/assemble.py sn1(sn2) → out/수능MINIMAP-<과목>-완성본/
// MINT 문제집 표지 견본(2026-12-13): node cover/build-cover.mjs mint → out/cover/MINT-표지견본.pdf(안마다 수능반·내신반)
if (args.includes('mint')) {
  const { MINT_COVERS } = await import('./mint.js');
  const sheets = [];
  for (const [k, v] of Object.entries(MINT_COVERS)) for (const cls of ['수능반', '내신반']) {
    sheets.push(v.face(cls));
    await emit(`MINT-${k}-${cls}-앞표지`, doc([v.face(cls)]));
  }
  await emit('MINT-표지견본', doc(sheets), { png: false });
}
// MINT 표지 2차 견본(2026-12-13 강사: 네온 말고 따뜻하고 친근하게): node cover/build-cover.mjs mintwarm → out/cover/MINT-표지견본2.pdf
if (args.includes('mintwarm')) {
  const { MINT_WARM, WARM_CSS } = await import('./mint-warm.js');
  const sheets = [];
  for (const [k, v] of Object.entries(MINT_WARM)) for (const cls of ['수능반', '내신반']) {
    sheets.push(v.face(cls));
    await emit(`MINT-${k}-${cls}-앞표지`, doc([v.face(cls)], { css: WARM_CSS }));
  }
  await emit('MINT-표지견본2', doc(sheets, { css: WARM_CSS }), { png: false });
}
// MINT 표지 3차 견본(2026-12-13 강사: 유치하지 않게, 글자 적게, 따뜻하면서 임팩트): node cover/build-cover.mjs mintbold → out/cover/MINT-표지견본3.pdf
if (args.includes('mintbold')) {
  const { MINT_BOLD, BOLD_CSS } = await import('./mint-bold.js');
  const sheets = [];
  for (const [k, v] of Object.entries(MINT_BOLD)) for (const cls of ['수능반', '내신반']) {
    sheets.push(v.face(cls));
    await emit(`MINT-${k}-${cls}-앞표지`, doc([v.face(cls)], { css: BOLD_CSS }));
  }
  await emit('MINT-표지견본3', doc(sheets, { css: BOLD_CSS }), { png: false });
}
// 4차(민트 잎 포인트): node cover/build-cover.mjs mintleaf → out/cover/MINT-표지견본4.pdf
if (args.includes('mintleaf')) {
  const { MINT_LEAF, BOLD_CSS } = await import('./mint-bold.js');
  const sheets = [];
  for (const [k, v] of Object.entries(MINT_LEAF)) for (const cls of ['수능반', '내신반']) {
    sheets.push(v.face(cls));
    await emit(`MINT-${k}-${cls}-앞표지`, doc([v.face(cls)], { css: BOLD_CSS }));
  }
  await emit('MINT-표지견본4', doc(sheets, { css: BOLD_CSS }), { png: false });
}
// MINIMAP 표지 새 견본(2026-12-13 강사: 네온 말고 따뜻하면서 임팩트): node cover/build-cover.mjs mmapwarm → out/cover/MINIMAP-표지견본-따뜻한.pdf
//   안마다 통합사회1 · 통합사회2 · 통합사회1 수능판 세 장
if (args.includes('mmapwarm')) {
  const { MMAP_WARM, MMAP_WARM_CSS } = await import('./mmap-warm.js');
  const sheets = [];
  for (const [k, d] of Object.entries(MMAP_WARM)) for (const [v, o, tag] of [[MMAP.vols[0], {}, '통합사회1'], [MMAP.vols[1], {}, '통합사회2'], [MMAP.vols[0], { sn: true }, '통합사회1-수능']]) {
    sheets.push(d.face(v, o));
    await emit(`MINIMAP-${k}-${tag}-앞표지`, doc([d.face(v, o)], { css: MMAP_WARM_CSS }));
  }
  await emit('MINIMAP-표지견본-따뜻한', doc(sheets, { css: MMAP_WARM_CSS }), { png: false });
}
// MINIMAP 표지 화려한 견본(2026-12-13 강사: 더 임팩트, 1타 강사 교재처럼 화려하게): node cover/build-cover.mjs mmapflash
if (args.includes('mmapflash')) {
  const { MMAP_FLASH, MMAP_FLASH_CSS } = await import('./mmap-flash.js');
  const sheets = [];
  for (const [k, d] of Object.entries(MMAP_FLASH)) for (const [v, o, tag] of [[MMAP.vols[0], {}, '통합사회1'], [MMAP.vols[1], {}, '통합사회2'], [MMAP.vols[0], { sn: true }, '통합사회1-수능']]) {
    sheets.push(d.face(v, o));
    await emit(`MINIMAP-${k}-${tag}-앞표지`, doc([d.face(v, o)], { css: MMAP_FLASH_CSS }));
  }
  await emit('MINIMAP-표지견본-화려한', doc(sheets, { css: MMAP_FLASH_CSS }), { png: false });
}
// MINIMAP 표지 세련된 견본(2026-12-13 강사: 화려한 안은 싼티, 세련·점잖·임팩트): node cover/build-cover.mjs mmaprefined
if (args.includes('mmaprefined')) {
  const { MMAP_REFINED, MMAP_REFINED_CSS } = await import('./mmap-refined.js');
  const sheets = [];
  for (const [k, d] of Object.entries(MMAP_REFINED)) for (const [v, o, tag] of [[MMAP.vols[0], {}, '통합사회1'], [MMAP.vols[1], {}, '통합사회2'], [MMAP.vols[0], { sn: true }, '통합사회1-수능']]) {
    sheets.push(d.face(v, o));
    await emit(`MINIMAP-${k}-${tag}-앞표지`, doc([d.face(v, o)], { css: MMAP_REFINED_CSS }));
  }
  await emit('MINIMAP-표지견본-세련된', doc(sheets, { css: MMAP_REFINED_CSS }), { png: false });
}
// MINIMAP 표지 판타지·감성 견본(2026-12-13 강사: 참고 표지처럼 판타지 + 감성 + 세련): node cover/build-cover.mjs mmapfantasy [quick]
if (args.includes('mmapfantasy')) {
  const { MMAP_FANTASY, MMAP_FANTASY_CSS } = await import('./mmap-fantasy.js');
  const sheets = [];
  const sets = args.includes('quick') ? [[MMAP.vols[0], {}, '통합사회1']] : [[MMAP.vols[0], {}, '통합사회1'], [MMAP.vols[1], {}, '통합사회2'], [MMAP.vols[0], { sn: true }, '통합사회1-수능']];
  for (const [k, d] of Object.entries(MMAP_FANTASY)) for (const [v, o, tag] of sets) {
    sheets.push(d.face(v, o));
    await emit(`MINIMAP-${k}-${tag}-앞표지`, doc([d.face(v, o)], { css: MMAP_FANTASY_CSS }));
  }
  if (!args.includes('quick')) await emit('MINIMAP-표지견본-판타지', doc(sheets, { css: MMAP_FANTASY_CSS }), { png: false });
}
// MINIMAP 표지 밤하늘 견본(2026-12-13 강사: 별자리 지도가 가장 좋다, 인물 없이 그 느낌으로 더): node cover/build-cover.mjs mmapnight [quick]
//   큰 PDF 대신 쪽 그림으로 가벼운 미리보기 PDF도 만든다(out/cover/MINIMAP-표지견본-밤하늘-미리보기.pdf)
if (args.includes('mmapnight')) {
  const { MMAP_NIGHT, MMAP_NIGHT_CSS } = await import('./mmap-night.js');
  const sets = args.includes('quick') ? [[MMAP.vols[0], {}, '통합사회1']] : [[MMAP.vols[0], {}, '통합사회1'], [MMAP.vols[1], {}, '통합사회2'], [MMAP.vols[0], { sn: true }, '통합사회1-수능']];
  for (const [k, d] of Object.entries(MMAP_NIGHT)) for (const [v, o, tag] of sets) await emit(`MINIMAP-${k}-${tag}-앞표지`, doc([d.face(v, o)], { css: MMAP_NIGHT_CSS }));
}
// MINIMAP 표지 밤하늘 2차 견본(2026-12-13 강사: 별자리 지구·별빛 나침반이 좋다, 비슷하게 더): node cover/build-cover.mjs mmapnight2 [quick]
if (args.includes('mmapnight2')) {
  const { MMAP_NIGHT2, MMAP_NIGHT2_CSS } = await import('./mmap-night2.js');
  // 강사 2026-12-14: MINIMAP 새 표지 = G3 '유성우' → node cover/build-cover.mjs mmapnight2 G3 (네 권: 내신 1·2, 수능 1·2)
  const pick = args.filter((x) => /^G\d$/.test(x));
  const sets = args.includes('quick') ? [[MMAP.vols[0], {}, '통합사회1']] : [[MMAP.vols[0], {}, '통합사회1'], [MMAP.vols[1], {}, '통합사회2'], [MMAP.vols[0], { sn: true }, '통합사회1-수능'], [MMAP.vols[1], { sn: true }, '통합사회2-수능']];
  for (const [k, d] of Object.entries(MMAP_NIGHT2)) if (!pick.length || pick.includes(k)) for (const [v, o, tag] of sets) await emit(`MINIMAP-${k}-${tag}-앞표지`, doc([d.face(v, o)], { css: MMAP_NIGHT2_CSS }));
}
// MINT 표지 밤하늘 견본(2026-12-13 강사: MINIMAP은 '유성우'가 가장 좋다, MINT도 비슷한 느낌으로 4안): node cover/build-cover.mjs mintnight [quick]
if (args.includes('mintnight')) {
  const { MINT_NIGHT, MINT_NIGHT_CSS } = await import('./mint-night.js');
  const classes = args.includes('quick') ? ['수능반'] : ['수능반', '내신반'];
  for (const [k, d] of Object.entries(MINT_NIGHT)) for (const cls of classes) await emit(`MINT-${k}-${cls}-앞표지`, doc([d.face(cls)], { css: MINT_NIGHT_CSS }));
}
// MINT 표지 판타지 견본 2(2026-12-13 강사: 밤하늘 MINT는 MINIMAP과 너무 비슷, 판타지는 살리고 완전히 다른 스타일로): node cover/build-cover.mjs mintfantasy [quick]
if (args.includes('mintfantasy')) {
  const { MINT_FANTASY, MINT_FANTASY_CSS } = await import('./mint-fantasy.js');
  const classes = args.includes('quick') ? ['수능반'] : ['수능반', '내신반'];
  for (const [k, d] of Object.entries(MINT_FANTASY)) for (const cls of classes) await emit(`MINT-${k}-${cls}-앞표지`, doc([d.face(cls)], { css: MINT_FANTASY_CSS }));
}
// MINT 표지 판타지 견본 3(2026-12-13 강사: 1·4번 괜찮지만 임팩트 부족, 더): node cover/build-cover.mjs mintfantasy2 [quick]
if (args.includes('mintfantasy2')) {
  const { MINT_FANTASY2, MINT_FANTASY2_CSS } = await import('./mint-fantasy2.js');
  const classes = args.includes('quick') ? ['수능반'] : ['수능반', '내신반'];
  const pick = args.filter((x) => /^I\d$/.test(x)); // 예: mintfantasy2 I1 → 고른 안만
  for (const [k, d] of Object.entries(MINT_FANTASY2)) if (!pick.length || pick.includes(k)) for (const cls of classes) await emit(`MINT-${k}-${cls}-앞표지`, doc([d.face(cls)], { css: MINT_FANTASY2_CSS }));
}
// MINT 문제집 펼침 표지·뒷표지(2026-12-15 강사: "펼침표지 만들어줘"): node cover/build-cover.mjs mintpaffy [수능반|내신반]
//   책등은 본문(학생용) 쪽수로 계산 — 먼저 node MINT/build.mjs 수능반(내신반) → python3 cover/paffy.py mint
if (args.includes('mintpaffy')) {
  const { mintSpread, mintBack } = await import('./mint-cover.js');
  const { MINT_FANTASY2_CSS } = await import('./mint-fantasy2.js');
  const THICK = 0.11;
  const spineOf = (pages) => { const a = (THICK * pages) / 2; return a - Math.floor(a) <= 0.5 ? Math.floor(a) + 0.5 : Math.ceil(a); };
  const only = args.filter((a) => a === '수능반' || a === '내신반');
  for (const cls of only.length ? only : ['수능반', '내신반']) {
    await emit(`MINT-${cls}-뒷표지`, doc([mintBack(cls)], { css: MINT_FANTASY2_CSS }));
    const pdf = join(ROOT, `../MINT/out/MINT-${cls}-통합사회1·2-학생용.pdf`);
    if (!existsSync(pdf)) { console.error(`본문 PDF가 없습니다: ${pdf}`); continue; }
    const n = +execFileSync('pdfinfo', [pdf], { encoding: 'utf8' }).match(/Pages:\s+(\d+)/)[1];
    const pages = n % 2 ? n + 1 : n;
    const S = spineOf(pages);
    console.log(`MINT ${cls}: 본문 ${n}쪽 → ${pages}쪽 기준, 책등 ${S}mm, 표지 ${213 * 2 + S} × 303mm`);
    await emit(`MINT-${cls}-펼침표지-${S}mm`, doc([mintSpread(cls, S)], { w: 420 + S, css: MINT_FANTASY2_CSS }).replace('<body>', `<body data-spine="${S}">`), { scale: 1 });
  }
}
if (args.includes('mmapsn')) {
  const THICK = 0.11;
  const spineOf = (pages) => { const a = (THICK * pages) / 2; return a - Math.floor(a) <= 0.5 ? Math.floor(a) + 0.5 : Math.ceil(a); };
  for (const v of MMAP.vols) {
    await emit(`수능MINIMAP-${v.subject}-앞표지`, doc([m1Front(v, { sn: true })]));
    await emit(`수능MINIMAP-${v.subject}-뒷표지`, doc([m1Back(v)]));
    const pdf = join(ROOT, `../../textbook/out/수능MINIMAP-${v.subject}-본문.pdf`);
    if (!existsSync(pdf)) { console.error(`본문 PDF가 없습니다: ${pdf}`); continue; }
    const n = +execFileSync('pdfinfo', [pdf], { encoding: 'utf8' }).match(/Pages:\s+(\d+)/)[1];
    const pages = n % 2 ? n + 1 : n;
    const S = spineOf(pages);
    console.log(`수능 ${v.subject}: 본문 ${n}쪽 → ${pages}쪽 기준, 책등 ${S}mm, 표지 ${213 * 2 + S} × 303mm`);
    await emit(`수능MINIMAP-${v.subject}-펼침표지-${S}mm`, doc([m1Spread(v, S, 'linemid', { sn: true })], { w: 420 + S }).replace('<body>', `<body data-spine="${S}">`), { scale: 1 });
  }
}
// 두 쪽 펼침 간지 시안(2026-11-07 강사): node cover/build-cover.mjs mmapdivspread → out/cover/MINIMAP-<과목>-펼침간지-시안.pdf
//   왼쪽 쪽 + 오른쪽 쪽을 한 장에 나란히(가운데 회색 선 = 접히는 곳)
if (args.includes('mmapdivspread')) {
  const { mmapChapterLeft, mmapChapterRight, chapterInfo } = await import('./mmap-div.js');
  for (const v of MMAP.vols) {
    const book = (await import(`../../textbook/content/_book/${v.id}.js`)).default;
    const pj = join(ROOT, `../../textbook/out/MINIMAP-${v.subject}-쪽.json`);
    const pages = existsSync(pj) ? JSON.parse(readFileSync(pj, 'utf8')) : null;
    const sheets = book.chapters.map((ch, ci) => {
      const info = chapterInfo(ch, ci), keys = book.dividers?.[ch.chapter.no]?.keys || [];
      return `<section class="sheet" style="background:#000"><div class="t" style="overflow:visible">
        <div class="abs" style="left:0;top:0;width:210mm;height:297mm;overflow:hidden">${mmapChapterLeft(v, info, { uid: `c${ci}` })}</div>
        <div class="abs" style="left:210mm;top:0;width:210mm;height:297mm;overflow:hidden">${mmapChapterRight(v, info, { keys, uid: `c${ci}`, pages, align: args.includes('top') ? 'top' : 'center' })}</div>
        <div class="abs" style="left:209.85mm;top:0;width:.3mm;height:297mm;background:#888"></div></div></section>`;
    });
    await emit(`MINIMAP-${v.subject}-펼침간지-시안${args.includes('top') ? '-위' : ''}`, doc(sheets, { w: 420, css: '.mm-page .abs{position:absolute}' }), { scale: 1 });
  }
}
// 책등 시안 비교(2026-11-07 강사: 책등 가운데가 허전함): node cover/build-cover.mjs mmapspines → out/cover/MINIMAP-책등시안-<style>.pdf
if (args.includes('mmapspines')) {
  for (const v of MMAP.vols) for (const st of (args.includes('mid') ? ['line', 'linemid', 'big'] : ['top', 'center', 'big', 'line']))
    await emit(`MINIMAP-${v.subject}-책등시안-${st}`, doc([m1Spread(v, 14.5, st)], { w: 434.5 }).replace('<body>', '<body data-spine="14.5">'), { scale: 1 });
}
// MAXIMIN 실전 모의고사 앞·뒷표지 시안: node cover/build-cover.mjs maxi [G1 …] → out/cover/MAXI-<후보>-<이름>-앞표지·뒷표지
if (args.includes('maxi')) {
  const ks = args.filter((a) => MAXIS[a]);
  for (const k of ks.length ? ks : Object.keys(MAXIS)) {
    await emit(`MAXI-${k}-${MAXIS[k][0]}-앞표지`, doc([maxiFront(k)]), { scale: 1 });
    await emit(`MAXI-${k}-${MAXIS[k][0]}-뒷표지`, doc([maxiBack(k)]), { scale: 1 });
  }
}
// MAXIMIN 완성본(인쇄용 낱장, 강사 2026-11-07 2번 계기판): 앞·뒷표지 + 속표지·회차 간지 10장(도련 3mm, 엄지 색인)
//   본문은 build.mjs 2 mock mx
if (args.includes('maxifinal')) {
  await emit('MAXIMIN-앞표지', doc([maxiFront('G2')]));
  await emit('MAXIMIN-뒷표지', doc([maxiBack('G2')]));
  const dir = join(ROOT, '../content/2/mock');
  const mocks = [];
  for (let i = 1; existsSync(join(dir, `m${i}.js`)); i++) mocks.push((await import(pathToFileURL(join(dir, `m${i}.js`)).href)).default);
  const sheet = (inner) => `<section class="sheet" style="background:${MXK.bg}"><div class="t" style="overflow:visible">${inner}</div></section>`;
  const pages = [sheet(maxiTitlePage()), ...mocks.map((m) => sheet(maxiRoundPage(m, { uid: `r${m.no}`, tab: true })))];
  await emit('MAXIMIN-속표지간지-도련', doc(pages, { css: '.mm-page .abs{position:absolute}' }), { scale: 1 });
  // 정답과 해설 별책 앞표지(뒷표지는 본책과 같은 파일을 쓴다)
  await emit('MAXIMIN-정답과해설-앞표지', doc([maxiAnswerFront()]));
}
// 뒷표지 시안(문구 없이 작은 미로 + 작은 MINIMAX): node cover/build-cover.mjs mmback
if (args.includes('mmback')) {
  const v = mmVol('02');
  const sheet = (inner) => `<section class="sheet" style="background:#0B1026"><div class="t" style="overflow:visible">${inner}</div></section>`;
  await emit('MMBACK-A-네온글자', doc([sheet(x5BackMini(v))]));
  await emit('MMBACK-B-보통글자', doc([sheet(x5BackMini(v, { plain: true }))]));
}
// MINIMAX 완성본(인쇄용 낱장): 앞표지·뒷표지·간지 12장(도련 3mm). 본문은 build.mjs <차수> units mm
//   node cover/build-cover.mjs mmfinal [2]   (2 = 03 심화편 데이터)
if (args.includes('mmfinal')) {
  const v = mmVol(args.includes('2') ? '03-old' : '02');
  const name = `MINIMAX ${v.kind.replace(/^통합사회 /, '')}`;
  const tag = `MINIMAX-${v.no}`;
  const chs = await chapters(v.id === '03-old' ? '2' : '1');
  const sheet = (inner) => `<section class="sheet" style="background:#0B1026"><div class="t" style="overflow:visible">${inner}</div></section>`;
  const pages = [sheet(mmTitlePage(v))]; // 속표지 + 간지 12장(본문 순서)
  for (const sub of ['통합사회1', '통합사회2']) {
    const list = chs.filter((ch) => ch.subject === sub);
    pages.push(sheet(mmSubjectPage(sub, list, { name, uid: `s${pages.length}` })));
    for (const ch of list) pages.push(sheet(mmChapterPage(ch, { name, uid: `c${pages.length}`, tab: true })));
  }
  await emit(`${tag}-앞표지`, doc([mmxFace('X5', 'front', v)]));
  await emit(`${tag}-뒷표지`, doc([mmxFace('X5', 'back', v)]));
  await emit(`${tag}-속표지간지-도련`, doc(pages, { css: '.mm-page .abs{position:absolute}' }), { scale: 1 });
}
// 합본 MINIMAX 기출분석 통합사회1·2(2026-11-07, 기본편 + 심화편 → 과목별 두 권): 앞표지·뒷표지·속표지 + 과목 간지 + 대단원 간지 5장(도련 3mm)
//   node cover/build-cover.mjs mmvol [t1|t2]   (본문은 node build.mjs vol t1|t2 — 간지 숫자가 같은 데이터에서 나온다)
//   통합사회1 = 남색·하늘 네온, 통합사회2 = 보라·분홍 네온(MINIMAP과 같은 짝)
if (args.includes('mmvol')) {
  for (const subj of ['t1', 't2'].filter((x) => args.includes(x) || !args.some((a) => a === 't1' || a === 't2'))) {
    const v = mmVol(`02-${subj}`);
    setX5Palette(v.pal);
    const name = `MINIMAX ${v.kind.replace(/^통합사회 /, '')}`;
    const tag = `MINIMAX-${v.subject}`;
    const chs = (await chapters('vol')).filter((ch) => ch.subject === v.subject);
    const { X5 } = await import('./mmx.js');
    const sheet = (inner) => `<section class="sheet" style="background:${X5.bg}"><div class="t" style="overflow:visible">${inner}</div></section>`;
    const pages = [sheet(mmTitlePage(v)), sheet(mmSubjectPage(v.subject, chs, { name, uid: 's0' }))];
    for (const ch of chs) pages.push(sheet(mmChapterPage(ch, { name, uid: `c${pages.length}`, tab: true })));
    await emit(`${tag}-앞표지`, doc([mmxFace('X5', 'front', v)]));
    await emit(`${tag}-뒷표지`, doc([mmxFace('X5', 'back', v)]));
    await emit(`${tag}-속표지간지-도련`, doc(pages, { css: '.mm-page .abs{position:absolute}' }), { scale: 1 });
  }
}
await browser.close();
