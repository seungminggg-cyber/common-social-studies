// MINT 문제집 HTML 만들기 — 개념서(textbook)의 문제 짜임·자료 그림·쪽 나누기·시안 N을 그대로 쓰고,
// 중단원 첫 쪽 '핵심 개념 한 쪽'과 시험지 머리, 정답과 해설만 MINT용으로 그린다.
//   중단원 = [핵심 개념 한 쪽(section summary, 1단)] → [실전 문제 10(section exam, 2단)]
//   정답과 해설(part answers) = 중단원마다 10문항 정답 + 해설(2단)
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';
import { block, inl, renderQuestion, setRenderContext, CIRCLED, themeBodyClass } from '../../../textbook/lib/render.js';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const two = (n) => String(n).padStart(2, '0');
const THEME = 'n';
const FREQ = { 3: '최다 빈출', 2: '빈출', 1: '기본 개념' };
const freqTag = (st) => `<span class="cc-tag st${st}">${[1, 2, 3].map((k) => `<i class="${k <= st ? 'on' : ''}"></i>`).join('')}<em>${FREQ[st]}</em></span>`;
const short = (t) => String(t || '').split(' — ')[0];
// 한 문장이 끝나면 줄을 바꿈(강사 2026-12-15, MINIMAP과 같은 규칙 — 핵심 개념 쪽·정답과 해설·보충 설명).
// 한글·닫는 괄호·따옴표·% 뒤 마침표 다음 빈칸에서만 바꾼다('ㄱ.' 같은 기호, '2.6%p' 같은 숫자는 그대로)
const sentBreak = (html) => String(html).replace(/([가-힣)\]”’"%]\.)\s+(?=\S)/g, '$1<br>');

// 반마다 다른 말
export const CLASS = {
  수능반: { key: 'sn', label: '수능반', book: '수능 MINIMAP', examTitle: '수능형 문제', bubble: '수능형 10문제, 같이 정복해요!' },
  내신반: { key: 'ns', label: '내신반', book: '내신 MINIMAP', examTitle: '실전 문제', bubble: '실전 10문제, 같이 정복해요!' },
};

// 핵심 개념 한 쪽: 첫머리(칠판) + 개념 카드(개념서 개념 번호·출제 빈도·개념서 쪽) + 헷갈리는 짝
function corePage(cls, u, info, pages) {
  const C = CLASS[cls];
  const mm = Object.fromEntries(info.unit.concept.filter((b) => b.t === 'concept').map((b) => [String(b.no).padStart(2, '0'), b]));
  const pgOf = (no) => pages[`k${u.unit}-${no}`];
  const allPg = Object.entries(pages).filter(([k]) => k.startsWith(`k${u.unit}-`)).map(([, v]) => v);
  const range = allPg.length ? `${Math.min(...allPg)}~${Math.max(...allPg)}` : '';
  const cards = u.core.concepts.map((c) => {
    const cc = mm[c.no] || {};
    const st = Math.max(1, Math.min(3, cc.stars || 1));
    const pg = pgOf(c.no);
    return `<div class="sm-c st${st}"><div class="sm-ch"><b>${esc(c.no)}</b><span>${inl(c.title || short(cc.title))}</span>${freqTag(st)}${pg ? `<i class="mt-pg">${pg}쪽</i>` : ''}</div><ul>${c.lines
      .map((l) => `<li>${sentBreak(inl(l))}</li>`).join('')}</ul></div>`;
  }).join('');
  const traps = u.core.traps?.length ? `<div class="sm-traps"><div class="sm-th">헷갈리는 짝</div><table><tbody>${u.core.traps
    .map(([a, b]) => `<tr><th>${inl(a)}</th><td>${sentBreak(inl(b))}</td></tr>`).join('')}</tbody></table></div>` : '';
  const top = `<div class="top" id="u${esc(u.unit)}"><div class="opener op-i mt-op" data-bubble="${esc(C.bubble)}">
      <div class="op-chapter"><span>${esc(info.chapter.no)}</span>${esc(info.chapter.title)}</div>
      <div class="op-row"><div class="op-no">${esc(u.unit)}</div><h1 class="op-title">${esc(u.title || info.unit.title)}</h1></div>
      <div class="mt-op-meta"><span class="mt-chip">MINT ${esc(C.label)}</span><span class="mt-chip">${esc(C.book)} ${range ? `${range}쪽` : ''}</span><span class="mt-chip">${u.exam.length}문항 · 중 ${u.exam.filter((q) => q.level === '중').length} · 상 ${u.exam.filter((q) => q.level === '상').length}</span></div>
    </div>
    <div class="mt-core-h"><span class="mt-core-t">핵심 개념</span><span class="mt-core-s">문제 풀기 전에 한 번, 틀린 뒤에 한 번</span></div></div>`;
  return { top, rows: `<div class="row row-summary"><div class="main"><div class="sm mt-core"><div class="sm-grid">${cards}</div>${traps}</div></div></div>` };
}

// 시험지 머리(개념서 시안 N과 같은 짜임)
function examTop(cls, u, subject) {
  const C = CLASS[cls];
  const n = u.exam.length, lv = (x) => u.exam.filter((q) => q.level === x).length;
  // 내신반(강사 2026-12-15): 띠 옆 문항 수·상중하 개수, 이름·푼 날·맞힌 개수 칸을 뺀다(제목 '실전 문제'는 그대로)
  const plain = cls === '내신반';
  return `<div class="top" id="e${esc(u.unit)}"><div class="band band-exam xp">
      <div class="xp-top"><span class="xp-src">MINT ${esc(C.label)} · ${esc(subject)}</span><span class="xp-unit"><b>${esc(u.unit)}</b>${esc(u.title)}</span></div>
      <div class="xp-mid"><span class="xp-title">${esc(C.examTitle)}</span>${plain ? '' : `<span class="xp-sub">${n}문항 · 중 ${lv('중')} · 상 ${lv('상')}</span>`}</div>
      ${plain ? '' : `<div class="xp-fill"><span class="xp-name">이름<i></i></span><span class="xp-date">푼 날<i class="s"></i>월<i class="s"></i>일</span><span class="xp-score">맞힌 개수<i class="s"></i>/ ${n}</span></div>`}
    </div></div>`;
}

// 문항: 개념서의 문제 짜임 그대로 + 문제 끝 '다시 보기 개념 NN 제목 · 개념서 NN쪽'
function questions(u, info, pages, cls) {
  const pu = { no: u.unit, concept: info.unit.concept };
  return u.exam.map((q, i) => {
    const qq = { ...q, concept: q.concept ? String(q.concept).padStart(2, '0') : null, _i: null, twin: null };
    let h = renderQuestion(qq, i + 1, pu);
    h = h.replace(/<i class="q2-pg" data-pg="k(\d+)-(\d+)">00<\/i>/, (m, a, b) => {
      const p = pages[`k${a}-${b}`];
      return p ? `<i class="q2-pg">개념서 ${p}</i>` : '';
    });
    if (cls === '내신반') {
      // 내신반(강사 2026-12-15): 개념 이름·유형이 답 힌트가 되므로 문제 끝에는 '개념서 NN쪽'만 남긴다
      h = h.replace(/<span class="q2-cc">[\s\S]*?(<i class="q2-pg">[^<]*<\/i>)?<\/span>/, (m, pg) => (pg ? `<span class="q2-cc">${pg.replace(/<[^>]+>/g, '')}쪽</span>` : ''));
      h = h.replace(/<span class="q2-type">[^<]*<\/span>/, '');
    }
    if (EXAM) {
      // 시험지 모양(2026-12-14 강사, MINIMAP 시안 R과 같은 규칙): 번호 '1.', 별 난이도 대신 끝 줄 '난이도 중', 대화 이름 뒤 쌍점
      h = h.replace(/<span class="q-no">(\d+)<\/span>/, (m, n) => `<span class="q-no">${+n}.</span>`);
      h = h.replace(/<span class="q2-lv[^"]*">[\s\S]*?<\/em><\/span>/, '');
      // 끝 줄 순서: 난이도 | 유형 | 개념 NN 제목 · 개념서 NN쪽 — 길면 개념 제목 안에서 자연스럽게 줄이 바뀌게(검수 2026-12-15: '| 사례 적용' 조각만 떨어지던 것)
      const ty = (h.match(/<span class="q2-type">[^<]*<\/span>/) || [''])[0];
      if (ty) h = h.replace(ty, '');
      h = h.replace('<div class="q2-foot">', `<div class="q2-foot"><span class="q2-lvt">난이도 <b>${esc(q.level)}</b></span>${ty}`);
      h = h.replace(/<span class="dl-who">([^<]*)<\/span>/g, (m, w) => (/^[가-힣A-Z][가-힣A-Z ]{0,5}$/.test(w) ? `<span class="dl-who">${w}:</span>` : m));
    }
    // 발문 속 '<보기>'가 줄 끝에서 갈라지지 않게(문제집 wb-render의 keepBogi와 같음) — 두 반 채팅이 한 방식으로 맞춤(2026-12-13)
    h = h.replace(/<div class="q-stem">([\s\S]*?)<\/div>/, (m, t) => `<div class="q-stem">${t.replace(/(&lt;보기&gt;|〈보기〉)/g, '<span style="white-space:nowrap">$1</span>')}</div>`);
    // 개념 이름 속 가운뎃점(·) 앞뒤에서 줄이 갈리지 않게(검수 2026-12-15: '시· / 도 백지도')
    h = h.replace(/<span class="q2-cc">([\s\S]*?)<\/span>/, (m, t) => `<span class="q2-cc">${t.replace(/·/g, '\u2060·\u2060')}</span>`);
    // 사상가 글 바로 뒤의 <사례>는 점선으로 나눔(검수 2026-12-15: 글과 사례가 한 상자 안에서 이어져 보임)
    h = h.replace(/<div class="dialog">(<div class="dl-row"><span class="dl-who">(?:&lt;사례&gt;|〈사례〉))/g, '<div class="dialog dl-case">$1');
    return h.replace(/data-qid="[^"]*"/, `data-qid="${esc(q.id)}"`);
  }).join('\n');
}

// 정답과 해설
function answerRows(u) {
  const out = [`<div class="row row-ah" data-keep="next"><div class="main"><div class="ans-unit"><b>${esc(u.unit)}</b> ${esc(u.title)}<span class="mt-ans-key">${u.exam.map((q, i) => `<i>${two(i + 1)} ${CIRCLED[q.answer - 1]}</i>`).join('')}</span></div></div></div>`];
  u.exam.forEach((q, i) => {
    out.push(`<div class="row row-ae"><div class="main"><div class="ans-q"><div class="aq-h"><span class="aq-no">${two(i + 1)}</span><span class="aq-a">${CIRCLED[q.answer - 1]}</span><span class="mt-aq-tag">${esc(q.level)} · 개념 ${esc(String(q.concept).padStart(2, '0'))} · ${esc(q.type || '')}</span></div><p>${sentBreak(inl(q.explain))}</p>${q.note ? `<div class="mt-note"><b>보충 설명</b> ${sentBreak(inl(q.note))}</div>` : ''}</div></div></div>`);
  });
  return out.join('\n');
}

// units: [{ unit, title, book, core, exam, info, pages }] (같은 반·같은 과목), mode: student|teacher, part: book|answers
// 내지 겉모습 시안(2026-12-13): dark·light = 크리스털(표지 장식을 내지에), lec·wb = 시중 교재형(괘선·네모 번호, 장식 뺌)
let EXAM = false; // 겉모습(skin)이 있을 때 문제 파트를 시험지 모양으로
const SKIN_CSS = { dark: 'skin-crystal.css', light: 'skin-crystal.css', lec: 'skin-book.css', wb: 'skin-book.css' };
export function renderMint({ cls, subject, units, mode = 'student', part = 'book', layout, paginateJs, TB, MINT, fontHead = '', skin = '' }) {
  setRenderContext({ theme: THEME, subject, sn: true }); // sn: 문제 아래 해설을 싣지 않음(해설은 정답과 해설에, 교사용은 정답 선지만 빨간 글씨)
  EXAM = !!skin;
  const C = CLASS[cls];
  const sections = [];
  const add = (kind, attrs, inner) => sections.push(`<section class="flow" data-kind="${kind}" ${attrs || ''}>${inner}</section>`);
  for (const u of units) {
    const ch = u.info.chapter;
    const tab = `data-tab="${esc(ch.no)}"`;
    const headLeft = esc(`MINT ${C.label} · ${subject} <b>${ch.no}. ${ch.title}</b>`);
    const headRight = esc(`<b class="ph-no">${esc(u.unit)}</b>${esc(u.title)}`);
    const attrs = `${tab} data-head-left="${headLeft}" data-head-right="${headRight}"`;
    if (part === 'answers') {
      add('answers', `${tab} data-head-left="${esc(`MINT ${C.label} · ${subject} <b>정답과 해설</b>`)}" data-head-right="${headRight}"`, answerRows(u));
      continue;
    }
    const core = corePage(cls, u, u.info, u.pages);
    // 여러 단원을 한 권으로 묶을 때: 단원은 늘 왼쪽(짝수) 쪽에서 시작 → 핵심 개념 쪽과 첫 문제 쪽이 마주 본다
    add('summary', `${attrs}${units.length > 1 ? ' data-even="1"' : ''}`, `${core.top}${core.rows}`);
    add('exam', attrs, `${examTop(cls, u, subject)}${questions(u, u.info, u.pages, cls)}`);
  }
  const f = (p) => pathToFileURL(join(TB, p)).href;
  const css = ['themes/base.css', `themes/${THEME}.css`, 'themes/book.css', 'themes/d-book.css', 'themes/h-book.css'].map((p) => `<link rel="stylesheet" href="${f(p)}">`).join('\n');
  const fonts = ['@fontsource/noto-serif-kr/400.css', '@fontsource/noto-serif-kr/600.css', '@fontsource/nanum-pen-script/400.css', 'font-kopubworld/css.local/all.css', '@fontsource/jua/400.css', ...(skin ? ['@noonnu/han-batang/index.css'] : [])]
    .map((p) => `<link rel="stylesheet" href="${f(`node_modules/${p}`)}">`).join('\n');
  const title = `MINT ${C.label} ${subject}${part === 'answers' ? ' 정답과 해설' : mode === 'teacher' ? ' (교사용)' : ''}`;
  return `<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><title>${esc(title)}</title>
${fonts}
${css}
<link rel="stylesheet" href="${pathToFileURL(join(MINT, 'mint.css')).href}">
${skin ? `<link rel="stylesheet" href="${pathToFileURL(join(MINT, SKIN_CSS[skin] || 'skin-crystal.css')).href}">` : ''}
${fontHead}
</head>
<body class="theme-${themeBodyClass(THEME)} mode-${mode} full-book part-${part} tb mmbook mint mint-${C.key}${skin ? ` skin skin-${skin}${SKIN_CSS[skin] === 'skin-book.css' ? ' skin-book' : ''}` : ''}">
<div id="book"></div>
<div id="source">${sections.join('\n')}</div>
<script>window.LAYOUT = ${JSON.stringify(layout)};</script>
<script>${paginateJs}</script>
</body></html>`;
}
