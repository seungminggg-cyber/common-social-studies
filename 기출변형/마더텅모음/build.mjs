// 마더텅 통합사회2 '상' 모음 — 문제지(잘라 낸 문항 그림 2단 배치)와 해설지(별책) PDF 만들기
// 사용: node build.mjs <목록 json> <문항 그림 폴더> <해설 json> <출력 폴더>
//   목록 json: crop.py에 넣은 것과 같은 목록 + u(중단원), n(새 번호), no(마더텅 번호), sec, lv, calc, key
//   해설 json: [{n, ans, point, body[], memo}]  (우리가 새로 쓴 해설)
// 결과물(PDF·HTML·그림)은 저작권 때문에 저장소에 올리지 않는다.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const { chromium } = (() => { try { return require('playwright'); } catch { return require('/opt/node-tools/node_modules/playwright'); } })();

const HERE = dirname(fileURLToPath(import.meta.url));
const [listF, cropD, explF, outD] = process.argv.slice(2).map((p) => resolve(p));
const LIST = JSON.parse(readFileSync(listF, 'utf8'));
const META = JSON.parse(readFileSync(join(cropD, '_meta.json'), 'utf8'));
const EXPL = existsSync(explF) ? Object.fromEntries(JSON.parse(readFileSync(explF, 'utf8')).map((e) => [e.n, e])) : {};
mkdirSync(outD, { recursive: true });
const FONT = resolve(HERE, '../../textbook/node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2');

// 중단원 이름(시중 문제집·개념서 16개 체제)과 시험 범위가 아닌 학교('패스')
const UNITS = {
  '03': ['Ⅰ-3', '인권 문제와 해결 방안', ['인천국제고', '계양고', '작전고', '서운고']],
  '06': ['Ⅱ-3', '사회 및 공간 불평등 현상과 해결 방안', ['인천국제고', '계양고', '작전고']],
  '07': ['Ⅲ-1', '자본주의 시장경제의 발전', ['서운고', '계산여고']],
  '08': ['Ⅲ-2', '경제 주체의 합리적 선택과 역할', ['서운고', '계산여고']],
  '09': ['Ⅲ-3', '자산 관리와 금융 생활', []],
  '10': ['Ⅲ-4', '국제 무역과 지속가능발전', []],
  '11': ['Ⅳ-1', '세계화의 양상과 문제 해결 방안', ['인천국제고', '계산여고', '서운고']],
  '12': ['Ⅳ-2', '평화의 중요성과 국제 사회의 노력', []],
  '13': ['Ⅳ-3', '남북 분단 및 동아시아의 역사 갈등과 세계 평화', []],
  '14': ['Ⅴ-1', '인구 문제의 양상과 해결 방안', ['인천국제고', '계양고', '계산여고']],
  '15': ['Ⅴ-2', '에너지 자원과 지속가능한 발전', []],
  '16': ['Ⅴ-3', '미래 사회와 세계시민으로서의 삶', []],
};
const SCHOOLS = ['인천국제고', '계양고', '작전고', '계산여고', '서운고'];
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const two = (n) => String(n).padStart(2, '0');
const passText = (u) => (UNITS[u][2].length ? `${UNITS[u][2].join(' · ')} 패스` : '다섯 학교 모두 범위');
const src = (q) => `마더텅 ${q.page}쪽 ${q.no}번${q.sec.includes('마무리') ? ' (대단원 마무리)' : ''}`;

const CSS = `
@font-face { font-family: 'Pretendard'; font-weight: 45 920; src: url('file://${FONT}') format('woff2-variations'); }
@page { size: A4; margin: 0; }
:root { --mint: #0e8f7e; --mint-d: #0a5c52; --mint-p: #e7f5f2; --ink: #1d1d1f; --gray: #6b6f73; --rule: #c9cfcd; --warn: #c2410c; }
* { box-sizing: border-box; }
body { margin: 0; font-family: 'Pretendard', sans-serif; color: var(--ink); -webkit-print-color-adjust: exact; print-color-adjust: exact; background: #fff; }
.page { width: 210mm; height: 297mm; padding: 13mm 13mm 0; position: relative; overflow: hidden; page-break-after: always; display: flex; flex-direction: column; }
.hd { display: flex; justify-content: space-between; align-items: flex-end; font-size: 7.8pt; color: var(--gray); border-bottom: .8pt solid var(--mint); padding-bottom: 1.6mm; height: 7mm; flex: none; }
.hd b { color: var(--mint-d); font-weight: 800; letter-spacing: .06em; }
.ft { position: absolute; left: 0; right: 0; bottom: 8mm; text-align: center; font-size: 8pt; color: var(--gray); }
.ft b { color: var(--ink); font-weight: 700; }
.body { flex: 1; display: flex; flex-direction: column; padding-top: 4mm; min-height: 0; }
.cols { display: grid; grid-template-columns: 1fr 1fr; column-gap: 8mm; flex: 1; min-height: 0; position: relative; }
.cols::before { content: ''; position: absolute; left: 50%; top: 0; bottom: 6mm; border-left: .5pt solid var(--rule); }
.col { display: flex; flex-direction: column; gap: 6mm; min-width: 0; }
.unit { display: grid; grid-template-columns: 17mm 1fr; align-items: stretch; margin-bottom: 5mm; border: .8pt solid var(--mint); flex: none; }
.unit .no { background: var(--mint); color: #fff; display: flex; flex-direction: column; align-items: center; justify-content: center; }
.unit .no span { font-size: 6.6pt; letter-spacing: .2em; opacity: .85; }
.unit .no b { font-size: 21pt; font-weight: 900; line-height: 1; }
.unit .t { padding: 2.2mm 4mm; display: flex; flex-direction: column; justify-content: center; gap: 1.2mm; }
.unit .t small { font-size: 7.8pt; color: var(--mint-d); font-weight: 700; letter-spacing: .04em; }
.unit .t h2 { margin: 0; font-size: 13.5pt; font-weight: 800; letter-spacing: -.02em; }
.unit .pass { display: flex; align-items: center; gap: 2mm; font-size: 8.6pt; font-weight: 700; }
.unit .pass i { font-style: normal; background: #fdecea; color: #b42318; padding: .5mm 2mm; border-radius: .8mm; }
.unit .pass i.all { background: var(--mint-p); color: var(--mint-d); }
.unit .pass em { font-style: normal; font-weight: 500; color: var(--gray); font-size: 7.6pt; }
.q { break-inside: avoid; }
.qh { display: flex; align-items: center; gap: 2mm; margin-bottom: 1.6mm; }
.qn { background: var(--ink); color: #fff; font-weight: 800; font-size: 10.5pt; min-width: 8mm; height: 6.4mm; display: inline-flex; align-items: center; justify-content: center; padding: 0 1.4mm; }
.qs { font-size: 7pt; color: var(--gray); }
.tag { font-size: 6.8pt; font-weight: 700; padding: .3mm 1.4mm; border: .5pt solid var(--mint); color: var(--mint-d); }
.memo { font-size: 6.8pt; color: var(--warn); font-weight: 600; }
.q img { display: block; width: 100%; }
/* 표지 */
.cover { background: var(--mint-d); color: #fff; padding: 22mm 20mm 16mm; }
.cover .top { display: flex; justify-content: space-between; font-size: 9pt; font-weight: 600; letter-spacing: .14em; border-bottom: .8pt solid rgba(255,255,255,.45); padding-bottom: 3mm; }
.cover .brand { margin-top: 26mm; font-size: 15pt; font-weight: 800; letter-spacing: .4em; color: rgba(255,255,255,.75); }
.cover h1 { margin: 3mm 0 0; font-size: 50pt; font-weight: 900; letter-spacing: -.04em; line-height: 1.08; }
.cover h1 span { color: #7fe0cf; }
.cover .sub { margin-top: 7mm; font-size: 13pt; font-weight: 600; line-height: 1.6; }
.cover .chips { margin-top: 9mm; display: flex; flex-wrap: wrap; gap: 2mm; }
.cover .chips i { font-style: normal; border: .8pt solid rgba(255,255,255,.7); padding: 1.2mm 3.4mm; font-size: 10pt; font-weight: 700; }
.cover .stat { margin-top: auto; border-top: 2.4pt solid #fff; padding-top: 4mm; display: grid; grid-template-columns: repeat(3, 1fr); gap: 4mm; }
.cover .stat b { display: block; font-size: 26pt; font-weight: 900; }
.cover .stat span { font-size: 8.6pt; opacity: .85; }
.cover .foot { margin-top: 8mm; display: flex; justify-content: space-between; font-size: 8.8pt; opacity: .9; }
.cover .name { display: flex; gap: 3mm; align-items: flex-end; font-size: 10pt; }
.cover .name i { display: inline-block; width: 46mm; border-bottom: .8pt solid #fff; height: 5mm; }
/* 차례 */
h3.sec { font-size: 15pt; font-weight: 800; margin: 2mm 0 4mm; display: flex; align-items: center; gap: 2.4mm; }
h3.sec::before { content: ''; width: 3mm; height: 3mm; background: var(--mint); }
table.toc { width: 100%; border-collapse: collapse; font-size: 9pt; }
table.toc th { background: var(--mint); color: #fff; font-weight: 700; padding: 2mm 1.4mm; border: .5pt solid var(--mint); }
table.toc td { border: .5pt solid var(--rule); padding: 2.1mm 1.6mm; text-align: center; vertical-align: middle; }
table.toc td.l { text-align: left; }
table.toc td.l small { color: var(--gray); font-size: 7.4pt; margin-right: 1.2mm; }
table.toc td.x { color: #b42318; font-weight: 700; font-size: 11pt; }
table.toc td.o { color: var(--mint); font-weight: 800; font-size: 11pt; }
table.toc tr.sum td { background: var(--mint-p); font-weight: 800; }
.howto { margin-top: 6mm; font-size: 8.8pt; line-height: 1.7; background: var(--mint-p); border-left: 2.4pt solid var(--mint); padding: 3mm 4mm; }
.howto p { margin: 0; }
/* 해설지 */
.flowpage { padding: 13mm 13mm 16mm; }
.akey { display: grid; grid-template-columns: repeat(10, 1fr); border-top: 1.2pt solid var(--ink); margin-bottom: 4mm; }
.akey div { border-bottom: .5pt solid var(--rule); border-right: .5pt solid var(--rule); display: grid; grid-template-columns: 1fr 1fr; font-size: 8.6pt; }
.akey div:nth-child(10n+1) { border-left: .5pt solid var(--rule); }
.akey div span { background: #f3f4f3; text-align: center; padding: 1.2mm 0; font-weight: 700; }
.akey div b { text-align: center; padding: 1.2mm 0; color: var(--mint-d); font-weight: 800; font-size: 10pt; }
.akey-u { font-size: 8.4pt; font-weight: 800; color: var(--mint-d); margin: 3mm 0 1.2mm; }
.ex-flow { columns: 2; column-gap: 8mm; column-rule: .5pt solid var(--rule); column-fill: auto; }
.ex-unit { background: var(--mint); color: #fff; font-weight: 800; font-size: 10pt; padding: 1.6mm 3mm; margin: 2mm 0 3mm; display: flex; justify-content: space-between; break-after: avoid; }
.ex-unit em { font-style: normal; font-weight: 600; font-size: 8pt; opacity: .9; }
.ex { break-inside: avoid; margin-bottom: 4.4mm; font-size: 8.4pt; line-height: 1.62; }
.ex-h { display: flex; align-items: center; gap: 1.8mm; border-bottom: .6pt solid var(--ink); padding-bottom: 1mm; margin-bottom: 1.4mm; }
.ex-h .qn { font-size: 9.4pt; height: 5.6mm; min-width: 7mm; }
.ex-h .ans { font-weight: 800; color: var(--mint-d); font-size: 10.5pt; }
.ex-h .ans i { font-style: normal; font-size: 13pt; font-weight: 500; vertical-align: -1pt; }
.ex-h .qs { margin-left: auto; }
.ex .pt { font-weight: 800; color: var(--mint-d); margin-bottom: .8mm; }
.ex p { margin: 0 0 .9mm; }
.ex p.calc { background: var(--mint-p); padding: 1mm 2mm; }
.ex p.opt { padding-left: 3.2mm; text-indent: -3.2mm; }
.ex .memo { display: block; margin-top: .6mm; }
.ex-title { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2pt solid var(--mint); padding-bottom: 2mm; margin-bottom: 4mm; }
.ex-title h1 { margin: 0; font-size: 20pt; font-weight: 900; }
.ex-title span { font-size: 8.6pt; color: var(--gray); }
`;

// ── 문제지 배치: 중단원마다 새 쪽에서 시작, 2단에 위에서 아래로 채운다(문항은 쪼개지 않음) ──
const MM = { colW: (210 - 26 - 8) / 2, pageH: 297 - 13 - 7 - 4 - 18, unitH: 24, head: 8.2, gap: 6 };
const units = [...new Set(LIST.map((q) => q.u))];
const imgH = (q) => (MM.colW * META[q.id].h) / META[q.id].w;
const pages = []; // {unit, first, cols:[[q..],[q..]]}
for (const u of units) {
  const qs = LIST.filter((q) => q.u === u);
  let pg = null, ci = 0, used = 0;
  const newPage = (first) => { pg = { unit: u, first, cols: [[], []] }; pages.push(pg); ci = 0; used = first ? MM.unitH : 0; };
  newPage(true);
  for (const q of qs) {
    const h = MM.head + imgH(q);
    const avail = MM.pageH - used;
    if (pg.cols[ci].length && h > avail) {
      if (ci === 0) { ci = 1; used = pg.first ? MM.unitH : 0; } else newPage(false);
    }
    q._scale = Math.min(1, (MM.pageH - (pg.first ? MM.unitH : 0) - MM.head) / imgH(q));
    pg.cols[ci].push(q); used += h * q._scale + MM.gap;
  }
}
const PAGE0 = 3; // 표지·차례 다음이 3쪽
const firstPage = {};
pages.forEach((p, i) => { if (p.first) firstPage[p.unit] = PAGE0 + i; });

const imgSrc = (q) => `file://${join(cropD, q.id + '.png')}`;
const qBlock = (q) => {
  const e = EXPL[q.n] || {};
  return `<div class="q"><div class="qh"><span class="qn">${q.n}</span><span class="qs">${esc(src(q))}</span>${q.calc ? `<span class="tag">계산${q.lv === '중' ? ' · 난이도 중' : ''}</span>` : ''}${e.memo ? `<span class="memo">※ ${esc(e.memo)}</span>` : ''}</div><img src="${imgSrc(q)}" style="width:${(q._scale * 100).toFixed(1)}%"></div>`;
};
const unitHead = (u, n0, n1) => `<div class="unit"><div class="no"><span>UNIT</span><b>${u}</b></div><div class="t"><small>${UNITS[u][0]} · ${n0}~${n1}번</small><h2>${esc(UNITS[u][1])}</h2><div class="pass"><i class="${UNITS[u][2].length ? '' : 'all'}">${esc(passText(u))}</i>${UNITS[u][2].length ? `<em>범위: ${SCHOOLS.filter((s) => !UNITS[u][2].includes(s)).join(' · ')}</em>` : ''}</div></div></div>`;
const header = (right) => `<div class="hd"><span><b>MINT</b> &nbsp;마더텅 '상' 모음 · 통합사회2 기말</span><span>${esc(right)}</span></div>`;
const range = (u) => { const qs = LIST.filter((q) => q.u === u); return [qs[0].n, qs.at(-1).n, qs.length]; };

const total = LIST.length, calcN = LIST.filter((q) => q.calc).length;
const coverPage = `<div class="page cover"><div class="top"><span>승민T 통합사회</span><span>2학기 기말 대비</span></div>
<div class="brand">MINT</div><h1>마더텅 <span>'상'</span><br>고난도 모음</h1>
<div class="sub">통합사회2 · 시험 범위 중단원의 '상' 난이도 문항만<br>(Ⅲ단원 계산 문항은 '중'까지)</div>
<div class="chips">${SCHOOLS.map((s) => `<i>${s}</i>`).join('')}</div>
<div class="stat"><div><b>${total}</b><span>문항</span></div><div><b>${units.length}</b><span>중단원</span></div><div><b>${calcN}</b><span>계산 문항</span></div></div>
<div class="foot"><span>정답과 해설은 별책</span><span class="name">이름 <i></i></span></div></div>`;

const tocPage = `<div class="page">${header('차례')}<div class="body"><h3 class="sec">차례 · 학교별 범위</h3>
<table class="toc"><thead><tr><th style="width:42%">중단원</th><th>문항</th><th>쪽</th>${SCHOOLS.map((s) => `<th>${s.replace('고', '')}</th>`).join('')}</tr></thead><tbody>
${units.map((u) => { const [a, b, n] = range(u); return `<tr><td class="l"><small>${u} · ${UNITS[u][0]}</small>${esc(UNITS[u][1])}</td><td>${a}~${b}<br><small style="color:#6b6f73">${n}문항</small></td><td>${firstPage[u]}</td>${SCHOOLS.map((s) => (UNITS[u][2].includes(s) ? '<td class="x">패스</td>' : '<td class="o">●</td>')).join('')}</tr>`; }).join('\n')}
<tr class="sum"><td class="l">합계</td><td>${total}문항</td><td></td>${SCHOOLS.map((s) => `<td>${LIST.filter((q) => !UNITS[q.u][2].includes(s)).length}</td>`).join('')}</tr>
</tbody></table>
<div class="howto"><p><b>● 범위 / 패스 범위 아님</b> — 표의 '패스'는 그 학교의 기말 범위가 아니므로 풀지 않아도 되는 중단원이다. 중단원은 모두 새 쪽에서 시작한다.</p>
<p><b>번호 옆 작은 글씨</b>는 마더텅 통합사회2의 원래 쪽과 번호다. '계산' 표시는 Ⅲ단원 계산 문항(난이도 '중'도 포함)이다.</p>
<p><b>주황 글씨 메모</b>는 학교별로 확인할 점이다(예: 서운고는 원자력이 시험 범위 아님).</p></div></div>
<div class="ft"><b>2</b></div></div>`;

const qPages = pages.map((p, i) => {
  const [a, b] = range(p.unit);
  return `<div class="page">${header(`${p.unit} · ${UNITS[p.unit][1]}`)}<div class="body">${p.first ? unitHead(p.unit, a, b) : ''}<div class="cols">${p.cols.map((c) => `<div class="col">${c.map(qBlock).join('')}</div>`).join('')}</div></div><div class="ft"><b>${PAGE0 + i}</b></div></div>`;
});

const qHtml = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>마더텅 상 모음 문제지</title><style>${CSS}</style></head><body>${coverPage}${tocPage}${qPages.join('\n')}</body></html>`;

// ── 해설지 ──
const CIRC = ['', '①', '②', '③', '④', '⑤'];
const exBlock = (q) => {
  const e = EXPL[q.n];
  const ans = e?.ans ?? q.key;
  const body = (e?.body || ['(해설 준비 중)']).map((t) => {
    const cls = /^계산/.test(t) ? 'calc' : /^([ㄱ-ㅎ]\.|[①-⑤])/.test(t) ? 'opt' : '';
    return `<p class="${cls}">${esc(t)}</p>`;
  }).join('');
  return `<div class="ex"><div class="ex-h"><span class="qn">${q.n}</span><span class="ans">정답 <i>${CIRC[ans]}</i></span><span class="qs">${esc(src(q))}</span></div>${e?.point ? `<div class="pt">${esc(e.point)}</div>` : ''}${body}${e?.memo ? `<span class="memo">※ ${esc(e.memo)}</span>` : ''}</div>`;
};
const keyGrid = units.map((u) => { const qs = LIST.filter((q) => q.u === u); return `<div class="akey-u">${u} ${esc(UNITS[u][1])} <span style="color:#6b6f73;font-weight:600">· ${esc(passText(u))}</span></div><div class="akey">${qs.map((q) => `<div><span>${q.n}</span><b>${EXPL[q.n]?.ans ?? q.key}</b></div>`).join('')}</div>`; }).join('');
const exHtml = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>마더텅 상 모음 정답과 해설</title><style>${CSS}
@page { size: A4; margin: 13mm 13mm 16mm; @bottom-center { content: counter(page); font-size: 8pt; color: #6b6f73; } }
.flowpage { padding: 0; }</style></head><body>
<div class="flowpage"><div class="ex-title"><h1>정답과 해설</h1><span><b style="color:#0a5c52">MINT</b> 마더텅 '상' 모음 · 통합사회2 기말 · ${total}문항</span></div>
<h3 class="sec">빠른 정답</h3>${keyGrid}
<div style="break-before:page"></div>
<div class="ex-flow">${units.map((u) => { const qs = LIST.filter((q) => q.u === u); return `<div style="break-inside:avoid"><div class="ex-unit"><span>${u} · ${esc(UNITS[u][1])}</span><em>${esc(passText(u))}</em></div>${exBlock(qs[0])}</div>${qs.slice(1).map(exBlock).join('')}`; }).join('')}</div></div></body></html>`;

writeFileSync(join(outD, '문제지.html'), qHtml);
writeFileSync(join(outD, '해설지.html'), exHtml);
const browser = await chromium.launch();
const page = await browser.newPage();
for (const [n, h] of [['문제지', qHtml], ['해설지', exHtml]]) {
  await page.goto(`file://${join(outD, n + '.html')}`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({ path: join(outD, `마더텅상모음-${n}.pdf`), preferCSSPageSize: true, printBackground: true });
}
await browser.close();
console.log(`문제지 ${2 + pages.length}쪽, 문항 ${total}(계산 ${calcN})`);
