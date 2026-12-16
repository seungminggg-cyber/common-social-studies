// 내용(content) → HTML 변환기
//
// 디자인과 상관없이 "무엇이 들어가는지"만 HTML로 만듭니다.
// 색·배치·글꼴은 themes/*.css가 정하고, 쪽 나누기는 lib/paginate.js가 브라우저에서 합니다.

import { figure, FIGURE_TYPES } from './figures.js';
import { setFlatWorld, setMapStyle, getMapStyle } from './maps.js';
// 지도 모양 시안(MAPSTYLE=a|b|c, 2026-12-15) — 시안 R에서만
const mapStyle = (t) => setMapStyle(t === 'r' ? process.env.MAPSTYLE || '' : '');
import { calmFigure } from './calm.js';
// 시안 R: 지도·그래프 색을 책 색에 맞춰 차분하게(lib/calm.js)
const fig = (b, inl) => (STYLE === 'r' && b.t !== 'photo' ? calmFigure(figure(b, inl)) : figure(b, inl));
import { icon } from './icons.js';
import { hasPhoto, photoUrl, hasFace, faceUrl, isDrawnFace, collectPhotos, collectDrawn, credits, creditsData, shortCredit } from './photos.js';

const esc = (s) =>
  String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// 빈칸 하나: 글자마다 칸을 만든다. (학생용은 글자가 투명, 교사용은 보임)
function blank(ans) {
  const cells = [...ans]
    .map((ch) => (ch === ' ' ? '<span class="bsp"></span>' : `<span class="bc">${ch}</span>`))
    .join('');
  return `<span class="blank" data-ans="${ans}"><i class="bn"></i>${cells}</span>`;
}

// 문장 안 표시법: [[빈칸]] **굵게** ==형광펜== __밑줄__
// 짧은 굵은 글씨(핵심어, 공백 포함 14자 이하)에는 nw 표시 → 개념서 CSS가 한 줄로 묶는다(개념어가 두 줄로 쪼개지지 않게)
const nwTerm = (t) => [...t.replace(/<[^>]+>/g, '').replace(/&\w+;/g, '_')].length <= 14 && /[\s·(]/.test(t);
export function inl(s) {
  if (isR()) s = dropTr(s);
  const h = esc(s)
    .replace(/\[\[(.+?)\]\]/g, (_, a) => blank(a))
    .replace(/\*\*(.+?)\*\*/g, (_, t) => `<b${nwTerm(t) ? ' class="nw"' : ''}>${t}</b>`)
    .replace(/==(.+?)==/g, '<mark>$1</mark>')
    .replace(/__(.+?)__/g, '<u>$1</u>');
  const c = isI() ? curlyQuotes(h) : h;
  return SBR && isR() ? sentBr(c) : c;
}

// 시안 R(2026-12-15 강사): 원전·사료 출처의 '~을 바탕으로 새로 옮김', '(새로 옮김)'은 싣지 않는다
// 예: '아리스토텔레스, 『니코마코스 윤리학』을 바탕으로 새로 옮김' → '아리스토텔레스, 『니코마코스 윤리학』'
export function dropTr(s) {
  return String(s ?? '')
    .replace(/\s*(?:을|를)\s*바탕으로\s*새로\s*옮(?:김|겨 씀)/g, '')
    .replace(/\s*(?:을|를|에서)\s*새로\s*옮김(?=\s*$|\))/g, '')
    .replace(/,\s*새로\s*옮김(?=\))/g, '')
    .replace(/\s*\(새로\s*옮김\)/g, '');
}

// 시안 R 개념 파트(2026-12-15 강사): 한 문장이 끝나면 줄을 바꿔 다음 문장을 새 줄에서 시작한다.
// 마침표 앞이 한글·닫는 괄호·낫표·따옴표·%이고 뒤에 글이 더 있을 때만, 괄호 안은 그대로.
let SBR = false;
// 문제 파트 이름(2026-12-15 강사: 시안 R은 '난이도별 기출 변형')
const EXAM_T = () => (isR() ? '난이도별 기출 변형' : '수능형 문제');
const SENT_END = /[가-힣)\]』」’”%]/;
function sentBr(h) {
  const parts = h.split(/(<[^>]*>)/);
  const restHasText = (i) => parts.slice(i).some((p) => !p.startsWith('<') && p.trim());
  let depth = 0, last = '', out = '';
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    if (part.startsWith('<')) { out += part; continue; }
    for (let j = 0; j < part.length; j++) {
      const c = part[j];
      if (c === '(') depth++;
      else if (c === ')') depth = Math.max(0, depth - 1);
      if (c === '.' && depth === 0 && SENT_END.test(last) && /\s/.test(part[j + 1] ?? '')) {
        let k = j + 1;
        while (k < part.length && /\s/.test(part[k])) k++;
        // 뒤가 괄호로 시작하면(예: '(윤리와 사상 기출)') 같은 줄에 둔다
        const next = k < part.length ? part[k] : (parts.slice(i + 1).find((p) => !p.startsWith('<') && p.trim()) || '').trim()[0];
        if (next && next !== '(') { out += '.<br>'; j = k - 1; last = '.'; continue; }
      }
      out += c;
      if (!/\s/.test(c)) last = c;
    }
  }
  return out;
}
// 줄바꿈 없이 그릴 것(원전·사료 원문, 대화 자료)
// 2026-12-15 강사 3차: 원전·사료·대화 자료도 문장마다 줄을 바꿈 → 지금은 그대로 부름(예전 시안 결과와 같게 하려면 SBR을 끔)
const noBr = (f) => (isR() ? f() : (() => { const was = SBR; SBR = false; try { return f(); } finally { SBR = was; } })());

// 시안 I: 곧은 따옴표를 둥근 따옴표로(인쇄 교재 표기). 태그 밖 글자에서만, 여는·닫는 따옴표를 번갈아 바꾼다.
function curlyQuotes(h) {
  let dq = 0, sq = 0;
  return h.split(/(<[^>]*>)/).map((part) => (part.startsWith('<') ? part : part
    .replace(/&quot;/g, () => (dq++ % 2 ? '”' : '“'))
    .replace(/'/g, () => (sq++ % 2 ? '’' : '‘')))).join('');
}

// 지금 그리는 시안. 시안 I(시중 교재형)만 몇몇 블록의 짜임이 다르다(나머지 시안은 예전과 같은 HTML).
let STYLE = '';
// 시안 I(2026-11-30)와 디자인 후보 J·K·L(2026-12-12)은 같은 짜임(개념 제목 부제 나눔, 개념 목록 쪽 번호, 띠 제목 영어 이름표 등)을 쓴다
const NEWS = ['i', 'j', 'k', 'l', 'm', 'n', 'o', 'p', 'q', 'r'];
// 문제집형 짜임(시안 L)을 쓰는 시안: L과 혼합 시안 M(판서 많이)·N(문제집 많이, 2026-12-12), 밤하늘 시안 O(N의 짜임 그대로, 2026-12-14)
const isL = () => ['l', 'm', 'n', 'o', 'p', 'q', 'r'].includes(STYLE);
// 시안 P(깔끔형)·Q(디자인형), 2026-12-14 강사가 보낸 기준 교재 두 권 느낌. 문제 파트는 실제 수능 시험지 글꼴(함초롬바탕) — themes/pq.css
const isPQ = () => ['p', 'q', 'r'].includes(STYLE);
// 시안 R(2026-12-14, Q 바탕 + 표지 판타지 밤하늘 색): 단원 첫머리 핵심 질문·수능 포인트 없음, 사상가 얼굴 가운데 사진, 차분한 그림 색
const isR = () => STYLE === 'r';
// 2026-12-16 강사: 지어낸 이름표 대신 담백한 낱말 — '헷갈리지 말자' → '비교'(시안 R만, 다른 시안은 그대로)
const VS_T = () => (isR() ? '비교' : '헷갈리지 말자');
let LAST_CC = ''; // 바로 앞 개념 머리의 제목(문제집형 계열에서 같은 제목의 표 제목을 뺄 때 쓴다)
const isI = () => NEWS.includes(STYLE);
// 시안 K(정통 교과서형): 단원 첫머리에 올린 사진은 날개에서 다시 싣지 않는다
const OP_PHOTOS = new Set();
// 디자인 후보 J·L의 문제 쪽(2026-12-12 강사: "문제 파트가 기존·AI 자료와 너무 비슷") — 문제 머리 줄 없이 새 짜임
const isQ2 = () => STYLE === 'j' || isL();
let SUBJ = ''; // 책 과목(시험지 머리에 씀)
// 책 과목 클래스(subj-1 | subj-2): 시안 O가 표지와 같은 밤하늘 색(통합사회1 남색, 통합사회2 보라)을 고를 때 쓴다
const subjClass = () => (/2\s*$/.test(SUBJ) ? ' subj-2' : /1\s*$/.test(SUBJ) ? ' subj-1' : '');
// 시안마다 따로 불러오는 글꼴(node_modules). 내려받는 글꼴(에스코어 드림·G마켓 산스·페이퍼로지)은 themes/fonts-ext.css
const THEME_FONTS = {
  i: ['@fontsource-variable/noto-sans-kr/index.css', '@fontsource/barlow-semi-condensed/500.css', '@fontsource/barlow-semi-condensed/600.css', '@fontsource/barlow-semi-condensed/700.css'],
  j: [],
  k: ['@fontsource/gothic-a1/400.css', '@fontsource/gothic-a1/500.css', '@fontsource/gothic-a1/700.css', '@fontsource/gothic-a1/800.css', '@fontsource/nanum-myeongjo/700.css', '@fontsource/nanum-myeongjo/800.css'],
  l: ['@fontsource/jua/400.css'],
  m: ['@fontsource/jua/400.css'],
  n: ['@fontsource/jua/400.css'],
  o: [], // 마루 부리는 themes/o.css가 직접 불러온다('O Disp')
  // 시험지 글꼴: 함초롬바탕(본문, 한컴 — 수능의 한양신명조 계열), 나눔명조 ExtraBold(굵은 글씨 = 견명조 느낌), 검은고딕(시험지 머리 = HY헤드라인 느낌)
  p: ['@noonnu/han-batang/index.css', '@fontsource/nanum-myeongjo/800.css', '@fontsource/black-han-sans/400.css'],
  q: ['@noonnu/han-batang/index.css', '@fontsource/nanum-myeongjo/800.css', '@fontsource/black-han-sans/400.css'],
  r: ['@noonnu/han-batang/index.css', '@fontsource/black-han-sans/400.css'],
};
// 문제 글꼴 후보(2026-12-12, 시안 L 문제 쪽만): build-book의 qf=이름 → body에 qf-이름, 글꼴 css 연결(themes/l.css 끝)
//  maru = 마루 부리(네이버, OFL) / hcr = 함초롬바탕(한컴, 출판물 무료) / line = LINE Seed Sans KR(OFL)
const QF_FONTS = {
  maru: ['@kfonts/maruburi/index.css'],
  hcr: ['@noonnu/han-batang/index.css'],
  line: [], // LINE Seed는 fonts-ext.css(TrueType으로 바꾼 것, tools/otf2ttf-ext.py)
};
const themeFontLinks = (t) => (THEME_FONTS[t] || []).map((f) => `<link rel="stylesheet" href="../node_modules/${f}">`).join('\n');
const themeBodyClass = (t) => ({ d: 'b theme-d', e: 'b theme-d theme-e', f: 'b theme-d theme-f', g: 'b theme-d theme-g', h: 'b theme-d theme-h' }[t]
  || (['m', 'n'].includes(t) ? `b theme-d theme-h theme-i theme-l theme-mx theme-${t} qf-line` : '')
  || (t === 'o' ? 'b theme-d theme-h theme-i theme-l theme-mx theme-n theme-o qf-line' : '')
  || (['p', 'q'].includes(t) ? `b theme-d theme-h theme-i theme-l theme-mx theme-n theme-pq theme-${t} qf-exam` : '')
  || (t === 'r' ? 'b theme-d theme-h theme-i theme-l theme-mx theme-n theme-pq theme-q theme-r qf-exam' : '')
  || (NEWS.includes(t) ? `b theme-d theme-h theme-i${t === 'i' ? '' : ` theme-${t}`}` : t));
// 수능 MINIMAP(수능판) 여부 — 책(book.edition / full.edition)이 'sn'이면 출제 빈도 기준 문구가 다르다
let SN = false;
const FREQ_BASIS = () => (SN ? '2028 수능 예시문항 39개·학평 기준' : '최근 기출 9회 기준');
const FREQ_NOTE = () => SN
  ? '출제 빈도: 최다 빈출 = 2028 수능 예시문항 39개(2024 안내서 14 + 2025 예시문항 25)에 직접 나온 개념, 빈출 = 학력평가에만 나온 개념, 기본 개념 = 직접 출제는 없지만 다른 문항의 바탕이 되는 개념.'
  : null;
// 시안 I: 출제 빈도 이름표(칸 1~3 + 글자)
const freqTag = (st, cls = 'cc-tag') => `<span class="${cls} st${st}">${[1, 2, 3].map((k) => `<i class="${k <= st ? 'on' : ''}"></i>`).join('')}<em>${FREQ[st]}</em></span>`;
// 시안 I: '제목 — 부제'를 제목과 부제로 나눈다
const splitTitle = (t) => { const [a, ...b] = String(t ?? '').split(' — '); return [a, b.join(' — ')]; };

const CIRCLED = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧', '⑨', '⑩'];
const GANADA = ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅂ'];
const two = (n) => String(n).padStart(2, '0');

// ── 블록 하나 그리기 ─────────────────────────────
const r2 = (v) => Math.round(v * 100) / 100;
export function block(b) {
  switch (b.t) {
    case 'sec':
      return `<h2 class="sec"><span class="sec-mark">${esc(b.mark)}</span><span class="sec-title">${inl(b.title)}</span></h2>`;
    case 'item':
      return `<h3 class="item"><span class="item-no">${esc(b.no)}</span><span class="item-title">${inl(b.title)}</span></h3>`
        + (b.body || []).map(block).join('');
    case 'p':
      return `<p class="p${b.serif ? ' serif' : ''}">${b.serif ? noBr(() => inl(b.text)) : inl(b.text)}</p>`;
    case 'ul':
      return `<ul class="ul">${b.items.map((x) => `<li>${inl(x)}</li>`).join('')}</ul>`;
    case 'ol':
      return `<ol class="ol">${b.items.map((x, i) => `<li><span class="ol-n">${CIRCLED[i]}</span><span>${inl(x)}</span></li>`).join('')}</ol>`;
    case 'kv':
      return `<table class="kv"><tbody>${b.rows
        .map(([k, v]) => `<tr><th><span>${inl(k)}</span></th><td>${inl(v)}</td></tr>`)
        .join('')}</tbody></table>`;
    case 'table': {
      // 칸: 글자 또는 { text, rs(세로 합치기), cs(가로 합치기), cls: 'hl'(노랑) | 'em'(굵게) | 'hatch'(빗금 빈칸), align }
      // head: ['a','b'] 한 줄 또는 [['a',{text:'b',cs:2}],['c','d']] 여러 줄
      // 짧은 칸(공백 포함 12자 이하, 띄어쓰기 있음)은 nw 표시 → 개념서에서 한 줄로. hal: 머리 칸도 그 열의 정렬을 따름(개념서만)
      const cellHtml = (c, tag, align, hal) => {
        const o = c && typeof c === 'object' ? c : { text: c };
        const at = [o.rs > 1 ? ` rowspan="${o.rs}"` : '', o.cs > 1 ? ` colspan="${o.cs}"` : ''].join('');
        const plain = String(o.text ?? '').replace(/\*\*|==|__|\[\[|\]\]/g, '');
        const cls = [o.cls, (o.align || align) ? `al-${o.align || align}` : '', hal ? `hal-${hal}` : '',
          [...plain].length <= 12 && /[\s·(]/.test(plain) ? 'nw' : ''].filter(Boolean).join(' ');
        return `<${tag}${at}${cls ? ` class="${cls}"` : ''}>${inl(o.text ?? '')}</${tag}>`;
      };
      const grid = (rows) => {
        // 합친 칸을 고려해 각 칸의 실제 열 번호를 계산
        const taken = [];
        return rows.map((row, r) => {
          let c = 0;
          return row.map((cell) => {
            while (taken[r]?.[c]) c++;
            const o = cell && typeof cell === 'object' ? cell : { text: cell };
            for (let i = 0; i < (o.rs || 1); i++) for (let j = 0; j < (o.cs || 1); j++) ((taken[r + i] ||= [])[c + j] = true);
            const at = c;
            c += o.cs || 1;
            return { cell, col: at };
          });
        });
      };
      const headRows = Array.isArray(b.head?.[0]) ? b.head : b.head ? [b.head] : [];
      const al = b.align || [];
      const rowHead = b.rowHeader !== false;
      const cols = (b.widths || []).map((w) => `<col style="width:${w}%">`).join('');
      const thead = headRows.length
        ? `<thead>${grid(headRows).map((row) => `<tr>${row.map(({ cell, col }) => cellHtml(cell, 'th', null, (cell && typeof cell === 'object' && cell.cs > 1) ? null : al[col])).join('')}</tr>`).join('')}</thead>` : '';
      const tbody = `<tbody>${grid(b.rows).map((row) => `<tr>${row
        .map(({ cell, col }) => cellHtml(cell, col === 0 && rowHead ? 'th' : 'td', al[col]))
        .join('')}</tr>`).join('')}</tbody>`;
      const table = `<table class="tbl${b.compact ? ' compact' : ''}">${cols ? `<colgroup>${cols}</colgroup>` : ''}${thead}${tbody}</table>`;
      const simple = !b.rows.some((r) => r.some((c) => c && typeof c === 'object')) && headRows.length === 1;
      // 좁은 단(2단 디자인)에서 쓰는 "쌓은 표" — 테마 CSS가 둘 중 하나만 보여 준다.
      const stack = b.stack && simple
        ? `<div class="tbl-stack">${b.rows
            .map((r) => `<div class="ts-card"><div class="ts-h">${inl(r[0])}</div>${r
              .slice(1)
              .map((c, i) => `<div class="ts-row"><span class="ts-k">${inl(headRows[0][i + 1])}</span><span class="ts-v">${inl(c)}</span></div>`)
              .join('')}</div>`)
            .join('')}</div>`
        : '';
      const [tMain, tSub] = isI() ? splitTitle(b.title) : [b.title, ''];
      // 문제집형 계열(l·m·n): 개념 머리와 제목이 똑같은 표는 표 제목을 빼서 같은 말이 두 번 나오지 않게 한다
      const title = b.title && !(isL() && b.title === LAST_CC) ? `<div class="tbl-title">${inl(tMain)}${tSub ? `<span class="tt-sub">${inl(tSub)}</span>` : ''}</div>` : '';
      const foot = b.source || b.note
        ? `<div class="fig-foot">${b.note ? `<span class="fig-note">${inl(b.note)}</span>` : ''}${b.source ? `<span class="fig-src">${esc(b.source)}</span>` : ''}</div>` : '';
      return `<div class="tbl-wrap${stack ? ' stackable' : ''}">${title}${table}${stack}${foot}</div>`;
    }
    case 'chart':
    case 'venn':
    case 'map':
    case 'diagram':
    case 'photo':
      // 지도 하나만 다른 모양으로: b.ms = 'a'|'b'|'c' (시안 R에서만, 2026-12-15 강사: 세계의 문화권 = B)
      if (b.t === 'map' && b.ms && isR()) {
        const prev = getMapStyle();
        setMapStyle(b.ms);
        try { return fig(b, inl); } finally { setMapStyle(prev); }
      }
      return fig(b, inl);
    case 'figrow': {
      // 그림 여러 개를 가로로 나란히 (기후 그래프 비교 등). 한글 파일에는 줄 전체를 한 장의 그림으로 넣는다.
      // sameHeight: 그림마다 가로·세로 비율대로 칸 너비를 나눠 높이를 같게(예: 세계 지도 + 유럽 지도)
      const foot = b.source || b.note
        ? `<div class="fig-foot">${b.note ? `<span class="fig-note">${inl(b.note)}</span>` : ''}${b.source ? `<span class="fig-src">${esc(b.source)}</span>` : ''}</div>` : '';
      return `<div class="figrow-wrap">${b.title ? `<div class="tbl-title">${inl(b.title)}</div>` : ''}<div class="figrow"${
        b._fig ? ` data-row="${b._fig}"` : ''} style="grid-template-columns:${
        b.sameHeight ? b.items.map((x) => `${r2((x.w || 600) / (x.h || 300))}fr`).join(' ') : `repeat(${b.cols || b.items.length},1fr)`}">${b.items.map((x) => fig(x, inl)).join('')}</div>${foot}</div>`;
    }
    case 'hub':
      return `<div class="hub"><div class="hub-center"><span>${inl(b.center)}</span></div>${b.spokes
        .map((s, i) => `<div class="hub-spoke s${i + 1}">${s.icon ? `<span class="hub-ic">${icon(s.icon, { size: 16 })}</span>` : ''}<b>${inl(s.title)}</b><span>${inl(s.text)}</span></div>`)
        .join('')}</div>`;
    case 'compare':
      return `<div class="compare"><div class="cmp-title"><span>${inl(b.title)}</span></div><div class="cmp-cols">${b.cols
        .map((c) => `<div class="cmp-col"><div class="cmp-h">${inl(c.title)}</div><ul>${c.items.map((x) => `<li>${inl(x)}</li>`).join('')}</ul></div>`)
        .join('<div class="cmp-vs"><span>VS</span></div>')}</div></div>`;
    case 'dialog':
      return `<div class="dialog">${b.rows
        // 시안 P·Q·R: 실제 시험지처럼 사람 이름 뒤에 쌍점('갑:'), (가)·㉠ 같은 기호 뒤에는 붙이지 않음
        .map(([who, text]) => `<div class="dl-row"><span class="dl-who">${inl(who)}${isPQ() && /^[가-힣A-Z][가-힣A-Z ]{0,5}$/.test(who) ? ':' : ''}</span><span class="dl-text">${inl(text)}</span></div>`)
        .join('')}</div>`;
    case 'source':
      return `<div class="source"><div class="src-tab"><span class="src-label">자료 읽기</span><span class="src-title">${inl(b.title)}</span></div>
        <div class="src-body">${b.caption ? `<div class="src-cap">${inl(b.caption)}</div>` : ''}${
          b.dialog ? block({ t: 'dialog', rows: b.dialog }) : ''}${b.text ? `<p class="p serif">${noBr(() => inl(b.text))}</p>` : ''}</div>
        <div class="src-interp"><span class="interp-label">해석</span>${inl(b.interp)}</div></div>`;
    case 'concept': {
      // 개념 카드 머리: 번호 + 제목(+기출 표시) + 출제 빈도 별점·스티커 + 회독 체크
      const st = Math.max(1, Math.min(3, b.stars || 1));
      if (isI()) {
        const [main, sub] = splitTitle(b.title);
        LAST_CC = b.title;
        return `<div class="cc st${st}"${b._id ? ` id="${b._id}"` : ''}><span class="cc-no"><small>개념</small>${esc(b.no)}</span>`
          + `<div class="cc-mid"><span class="cc-title">${inl(main)}</span>${sub ? `<span class="cc-sub">${inl(sub)}</span>` : ''}</div>${freqTag(st)}</div>`;
      }
      const hits = (b.hits || []).map((h) => `<span class="cc-hit">${esc(h)}</span>`).join('');
      const tags = [...(st === 3 ? ['자주 나옴'] : []), ...(b.tags || [])]
        .map((t) => `<span class="stk stk-${STICKER[t]?.[0] || 'etc'}">${icon(STICKER[t]?.[1] || 'tag', { size: 11, cls: 'ic stk-ic', stroke: 2.2 })}${esc(t)}</span>`).join('');
      return `<div class="cc st${st}"><span class="cc-no"><small>개념</small>${esc(b.no)}</span>`
        + `<div class="cc-mid"><div class="cc-title">${inl(b.title)}</div>${hits ? `<div class="cc-hits"><span class="cc-hl">기출</span>${hits}</div>` : ''}</div>`
        + `<div class="cc-side"><span class="cc-freq"><i>${'★'.repeat(st)}<s>${'★'.repeat(3 - st)}</s></i><em>${esc(FREQ[st])}</em></span>${tags ? `<span class="cc-stks">${tags}</span>` : ''}`
        + `<span class="cc-rev">회독<i></i><i></i><i></i></span></div></div>`;
    }
    case 'pattern':
      // 기출 선지 O/X(옛 이름 '이렇게 나온다', 2026-12-14 강사): 기출 선지 모양의 문장 O/X (문장은 새로 씀)
      return `<div class="pat"><div class="pat-h">기출 선지 O/X</div><ul>${b.items
        .map(([st, a, why]) => `<li><span class="pat-s">${inl(st)}</span><span class="pat-a"><i class="${a === 'O' ? 'o' : 'x'}">${a}</i></span>${why ? `<span class="pat-why">${inl(why)}</span>` : ''}</li>`)
        .join('')}</ul></div>`;
    case 'tip':
      return `<div class="tip"><div class="tip-who"><span class="tip-avatar">T</span><span class="tip-name">승민T 한마디</span></div><div class="tip-text">${inl(b.text)}</div></div>`;
    case 'example':
      return `<div class="example"><div class="ex-tab"><span class="ex-label">해석 연습</span><span class="ex-title">${inl(b.title)}</span></div>
        <div class="ex-body">${b.stem ? `<div class="ex-stem">${inl(b.stem)}</div>` : ''}${block(b.data)}
        <ol class="ex-steps">${b.steps.map((x, i) => `<li><span class="ex-n">STEP ${i + 1}</span><span>${inl(x)}</span></li>`).join('')}</ol></div></div>`;
    case 'chain':
      return `<div class="chain">${b.title ? `<div class="chain-title">${inl(b.title)}</div>` : ''}<div class="chain-steps">${b.steps
        .map((x) => (typeof x === 'object' ? `<span class="ch-step">${x.icon ? icon(x.icon, { size: 14, cls: 'ic ch-ic' }) : ''}${inl(x.text)}</span>` : `<span class="ch-step">${inl(x)}</span>`))
        .join('<span class="ch-arrow">→</span>')}</div></div>`;
    case 'flow':
      return `<ol class="flow" style="--n:${Math.min(b.steps.length, 5)}">${b.steps
        .map((s, i) => `<li${s.icon ? ' class="has-ic"' : ''}><span class="fl-no">${i + 1}</span>${s.icon ? `<span class="fl-ic">${icon(s.icon, { size: 18 })}</span>` : ''}<div class="fl-title">${inl(s.title)}</div><div class="fl-text">${inl(s.text)}</div></li>`)
        .join('')}</ol>`;
    default:
      throw new Error(`모르는 블록 종류: ${b.t}`);
  }
}

function note(side) {
  if (!side) return '<aside class="side empty"></aside>';
  // 날개 사진: side.photo (+ caption). 설명 글이 없으면 사진만 날개에 놓는다
  const ph = side.photo && hasPhoto(side.photo) && !(STYLE === 'k' && OP_PHOTOS.has(side.photo))
    ? `<figure class="side-ph"><img src="${photoUrl(side.photo)}" alt=""><figcaption>${inl(side.caption || credits()[side.photo]?.caption || '')}<span class="side-cr">사진: ${esc(shortCredit(side.photo))}</span></figcaption></figure>` : '';
  // 날개 '용어' 칸: side.terms [[용어, 뜻], …] — 본문 속 괄호 뜻풀이를 날개로 뺀 것(2026-12-15 강사)
  const terms = side.terms?.length
    ? `<div class="note note-terms"><div class="note-head"><span class="note-tag">용어</span></div><dl>${side.terms.map(([k, v]) => `<dt>${inl(k)}</dt><dd>${inl(v)}</dd>`).join('')}</dl></div>` : '';
  if (!side.title && !side.text && !side.items) return ph || terms ? `<aside class="side">${ph}${terms}</aside>` : '<aside class="side empty"></aside>';
  const body = side.items
    ? `<ul>${side.items.map((x) => `<li>${inl(x)}</li>`).join('')}</ul>`
    : `<p>${inl(side.text)}</p>`;
  return `<aside class="side">${ph}<div class="note"><div class="note-head"><span class="note-tag">개념 더하기</span><span class="note-title">${inl(side.title)}</span></div>${body}</div>${terms}</aside>`;
}

// 사상가 카드 — 머리+핵심 주장 / 원전 읽기 / 기출 선지 를 따로 줄(row)로 만들어 쪽을 넘겨도 이어지게
function thinkerRows(b) {
  const parts = [];
  const keys = (b.keywords || []).map((k) => `<span class="tk-key">${inl(k)}</span>`).join('');
  const terms = b.terms
    ? `<dl class="tk-terms">${b.terms.map(([k, v]) => `<div><dt>${inl(k)}</dt><dd>${inl(v)}</dd></div>`).join('')}</dl>` : '';
  // 2026-12-15: 그림 AI로 새로 그린 초상(FACEDIR=ai)은 원본 사진이 없는 사람(마르크스 등)도 쓴다
  const face = isR() && hasFace(b.photo) ? `<img class="tk-photo tk-face${isDrawnFace(b.photo) ? ' tk-drawn' : ''}" src="${faceUrl(b.photo)}" alt="">`
    : !hasPhoto(b.photo) ? '' : `<img class="tk-photo" src="${photoUrl(b.photo)}" alt="" style="object-position:${b.photoPos || '50% 22%'}">`;
  parts.push(`<div class="tk tk-head${face ? ' has-photo' : ''}" data-initial="${esc([...String(b.name)][0])}">${face}<div class="tk-top"><span class="tk-name">${inl(b.name)}</span>${
    b.era ? `<span class="tk-era">${esc(b.era)}</span>` : ''}</div>${keys ? `<div class="tk-keys">${keys}</div>` : ''}</div>`
    + `<div class="tk tk-body"><div class="tk-label">핵심 주장</div><ol class="tk-claims">${b.claims
      .map((c, i) => `<li><span class="tk-n">${i + 1}</span><span>${inl(c)}</span></li>`).join('')}</ol>${terms}${
      // 짧은 카드(기출 선지 없음, 수능판 B 사상가): '헷갈리지 말자'를 핵심 주장 바로 아래에
      b.vs && !b.ox?.length ? `<div class="tk-vs"><b>${VS_T()}</b> ${inl(b.vs)}</div>` : ''}</div>`);
  if (b.quotes?.length)
    parts.push(`<div class="tk tk-quote"><div class="tk-label">원전 읽기</div>${b.quotes
      .map((q) => `<div class="tk-q"><p class="serif">${noBr(() => inl(q.text))}</p><div class="tk-from">— ${esc(isR() ? dropTr(q.from) : q.from)}</div>${
        q.note ? `<div class="tk-qnote"><span class="tk-ql">풀이</span> ${inl(q.note)}</div>` : ''}</div>`).join('')}</div>`);
  if (b.ox?.length)
    parts.push(`<div class="tk tk-ox"><div class="tk-label">${isR() ? '기출 선지 O/X' : '기출 선지로 확인하기'}</div><table class="tk-oxt"><tbody>${b.ox
      .map(([st, a, why]) => `<tr><td class="tk-s">${inl(st)}</td><td class="tk-a"><span class="${a === 'O' ? 'o' : 'x'}">${a}</span></td><td class="tk-why">${why ? inl(why) : ''}</td></tr>`)
      .join('')}</tbody></table>${b.vs ? `<div class="tk-vs"><b>${VS_T()}</b> ${inl(b.vs)}</div>` : ''}</div>`);
  // 카드 조각은 data-keep="card"로 묶여 한 쪽에 통째로 들어간다(쪽보다 클 때만 조각 경계에서 나뉨).
  // 나뉜 경우 다음 쪽 맨 위 조각에 "(이어서)" 이름표가 보인다.
  // 2026-12-15 강사: 시안 R은 '(이어서)' 글씨를 빼고 이름만
  const cont = `<div class="tk-cont">${inl(b.name)}${isR() ? '' : ' <span>(이어서)</span>'}</div>`;
  return parts
    .map((h, i) => `<div${i === 0 && b._tid ? ` id="${esc(b._tid)}"` : ''} class="row row-tk${i === 0 ? ' tk-first' : ''}${i === parts.length - 1 ? ' tk-last' : ''}${b._inc ? ' in-cc' : ''}"${
      i < parts.length - 1 ? ' data-keep="card"' : ''} data-tk="${esc(b.name)}"><div class="main">${i ? cont : ''}${h}</div></div>`)
    .join('');
}

// 개념 부분 전체 → 줄(row)들. 개념 머리(concept) 뒤부터 다음 개념·큰 제목(sec) 전까지는 카드 안(in-cc)
const FREQ = { 3: '최다 빈출', 2: '빈출', 1: '기본 개념' }; // 최근 기출 9회: 3번 이상 / 1~2번 / 직접 출제 없음
// 개념 머리 스티커: 이름 → [색 종류, 아이콘]
const STICKER = { '자주 나옴': ['hot', 'flame'], '헷갈림 주의': ['warn', 'alert-triangle'], '자료 해석': ['data', 'chart-bar'], '계산': ['calc', 'calculator'] };
function conceptHtml(list, uno) {
  if (isR() && !SBR) { SBR = true; try { return conceptHtml(list, uno); } finally { SBR = false; } }
  let inC = false;
  return list.map((b) => {
    if (b.t === 'concept') inC = true;
    else if (b.t === 'sec') inC = false;
    const id = isI() && b.t === 'concept' && uno ? { _id: `k${uno}-${b.no}` } : {};
    return row({ ...b, ...id, _inc: inC && b.t !== 'concept' });
  }).join('\n');
}

// 중단원 끝 '한 장 정리' 구조도
function summaryHtml(u) {
  const S = u.summary;
  const C = Object.fromEntries(u.concept.filter((b) => b.t === 'concept').map((b) => [b.no, b]));
  const star = (n) => `${'★'.repeat(n)}<s>${'★'.repeat(3 - n)}</s>`;
  if (S.concepts) {
    const cards = S.concepts.map((c) => {
      const cc = C[c.no] || {};
      const st = Math.max(1, Math.min(3, cc.stars || 1));
      if (isI()) return `<div class="sm-c st${st}"><div class="sm-ch"><b>${esc(c.no)}</b><span>${inl(splitTitle(c.title || cc.title || '')[0])}</span>${freqTag(st)}</div><ul>${c.lines
        .map((l) => `<li>${inl(l)}</li>`).join('')}</ul></div>`;
      return `<div class="sm-c st${st}"><div class="sm-ch"><b>개념 ${esc(c.no)}</b><span>${inl(c.title || cc.title || '')}</span><i>${star(st)}</i><em>${FREQ[st]}</em></div><ul>${c.lines
        .map((l) => `<li>${inl(l)}</li>`).join('')}</ul></div>`;
    }).join('');
    S._grid = `<div class="sm-grid">${cards}</div>`;
  }
  const br = (S.branches || []).map((x) => `<div class="sm-br"><div class="sm-bh"><span>${esc(x.mark)}</span>${inl(x.title)}</div>${x.concepts
    .map((c) => {
      const cc = C[c.no] || {};
      const st = Math.max(1, Math.min(3, cc.stars || 1));
      return `<div class="sm-c st${st}"><div class="sm-ch"><b>개념 ${esc(c.no)}</b><span>${inl(c.title || cc.title || '')}</span><i>${star(st)}</i></div><ul>${c.lines
        .map((l) => `<li>${inl(l)}</li>`).join('')}</ul></div>`;
    }).join('')}</div>`).join('');
  const traps = S.traps ? `<div class="sm-traps"><div class="sm-th">${VS_T()}</div><table><tbody>${S.traps
    .map(([a, b2]) => `<tr><th>${inl(a)}</th><td>${inl(b2)}</td></tr>`).join('')}</tbody></table></div>` : '';
  const checks = S.checks ? `<div class="sm-checks"><div class="sm-kh">${isI() ? '시험 전 체크<span>말로 설명할 수 있으면 칸에 <i class="ck-mark"></i></span>' : '시험 전 체크 — 말로 설명할 수 있으면 칸에 표시'}</div><ul>${S.checks
    .map((x) => `<li><i></i><span>${inl(x)}</span></li>`).join('')}</ul></div>` : '';
  // 시안 I: 한 줄 요약은 싣지 않는다(2026-12-01 강사)
  const core = isI() ? '' : `<div class="sm-core"><span>한 줄 요약</span>${inl(S.core)}</div>`;
  return `<div class="sm">${core}${S._grid || `<div class="sm-tree" style="--n:${S.branches.length}">${br}</div>`}${traps}${checks}`
    + (SN ? `<div class="sm-legend">${FREQ_NOTE()}</div></div>` : '')
    + (!SN && isI() ? `<div class="sm-legend">출제 빈도는 최근 기출 9회(2028 수능 예시문항, 2025~2026 고1·고2 학력평가 8회)에서 그 개념을 직접 물은 횟수이다. 최다 빈출 3번 이상, 빈출 1~2번, 기본 개념은 직접 출제는 없지만 다른 문항의 바탕이 되는 개념.</div></div>` : '')
    + (SN || isI() ? '' : `<div class="sm-legend">출제 빈도는 최근 기출 9회(2028 수능 예시문항, 2025~2026 고1·고2 학력평가 8회)에서 그 개념을 직접 물은 횟수입니다. ★★★ 최다 빈출(3번 이상), ★★ 빈출(1~2번), ★ 기본 개념(직접 나온 적은 없지만 다른 문항의 바탕이 되는 개념).</div></div>`);
}

// 쪽 나누기의 단위. 제목(sec)은 다음 블록과 같은 쪽에 붙어 다닌다(data-keep).
function row(b) {
  if (b.t === 'thinker') return thinkerRows(b);
  if (b.t === 'photo' && !b.items.some((it) => hasPhoto(it.src))) return ''; // 사진을 아직 못 받았으면 건너뜀
  // keepNext: 다음 블록과 같은 쪽에 두기(예: 지도와 그 지도를 정리한 표)
  const keep = b.t === 'sec' || b.t === 'concept' || b.keepNext ? ' data-keep="next"' : '';
  return `<div class="row row-${b.t}${b.side ? ' has-side' : ''}${b._inc ? ' in-cc' : ''}"${keep}><div class="main">${block(b)}</div>${note(b.side)}</div>`;
}

// ── 단원 첫머리 (큰 번호 + 제목 + 핵심 질문 + 수능 포인트) ──
// 단원 첫머리 사진 후보: 중단원 안의 첫 사진(날개 사진 또는 사진 블록)
function unitPhoto(u) {
  for (const b of u.concept || []) {
    if (b.side?.photo && hasPhoto(b.side.photo)) return { id: b.side.photo, caption: b.side.caption };
    const it = b.t === 'photo' && b.items?.find((x) => hasPhoto(x.src));
    if (it) return { id: it.src, caption: it.caption };
  }
  return null;
}
function opener(book, u) {
  const up = STYLE === 'k' ? unitPhoto(u) : null;
  if (up) OP_PHOTOS.add(up.id);
  const opPhoto = up ? `<figure class="op-photo"><img src="${photoUrl(up.id)}" alt=""><figcaption>▲ ${inl(up.caption || credits()[up.id]?.caption || '')}<span>사진: ${esc(shortCredit(up.id))}</span></figcaption></figure>` : '';
  if (isI()) return `<div class="top" id="u${esc(u.no)}">
    <div class="opener op-i">${opPhoto}
      <div class="op-brand">MINIMAP<span>${esc(book.subject || '')}</span></div>
      <div class="op-chapter"><span>${esc(book.chapter.no)}</span>${esc(book.chapter.title)}</div>
      <div class="op-row"><div class="op-no">${esc(u.no)}</div><h1 class="op-title">${esc(u.title)}</h1></div>${STYLE === 'q' ? opRelated(u) : ''}
    </div>
    ${isR() ? '' : `<div class="goal">
      <div class="goal-box goal-q"><div class="goal-label">핵심 질문</div><ul>${u.questions
        .map((q, i) => `<li><span class="gq-n">${i + 1}</span><span>${inl(q)}</span></li>`).join('')}</ul></div>
      <div class="goal-box goal-p"><div class="goal-label">수능 포인트</div><p>${inl(u.point)}</p></div>
    </div>`}${isR() ? '' : conceptIndex(u)}
  </div>`;
  return `<div class="top" id="u${esc(u.no)}">
    <div class="opener">
      <div class="op-deco"><i></i><i></i><i></i></div>
      <div class="op-no">${esc(u.no)}</div>
      <div class="op-text"><div class="op-chapter">${esc(book.chapter.no)}. ${esc(book.chapter.title)}</div><h1 class="op-title">${esc(u.title)}</h1></div>
      <div class="op-sub">승민T 판서 노트</div>
    </div>
    <div class="goal">
      <div class="goal-box goal-q"><div class="goal-label">핵심 질문</div><ul>${u.questions
        .map((q, i) => `<li><span class="gq-n">Q${i + 1}</span><span>${inl(q)}</span></li>`)
        .join('')}</ul></div>
      <div class="goal-box goal-p"><div class="goal-label">수능 포인트</div><p>${inl(u.point)}</p></div>
    </div>${conceptIndex(u)}
  </div>`;
}

// 시안 Q 단원 첫머리 오른쪽: 이 단원 수능형 문제의 쌍둥이 원문(2028 수능 예시문항) 목록
function opRelated(u) {
  const tw = [...new Set((u.exam || []).map((q) => (q.twin ? String(q.twin).replace(/\s*쌍둥이\s*$/, '') : '')).filter(Boolean))];
  if (!tw.length) return '';
  return `<div class="op-rel"><div class="op-rel-h">관련 수능 예시문항</div><ul>${tw.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>`;
}

// 단원 첫 쪽: 이 단원에서 배울 개념과 출제 빈도
function conceptIndex(u) {
  const cs = u.concept.filter((b) => b.t === 'concept');
  if (!cs.length) return '';
  if (isI()) return `<div class="cc-index"><div class="cc-index-h"><span>이 단원의 개념</span><em>출제 빈도: ${FREQ_BASIS()}</em></div><ol>${cs
    .map((c) => { const st = Math.max(1, Math.min(3, c.stars || 1)); return `<li class="st${st}"><b>${esc(c.no)}</b><span class="ci-t">${inl(splitTitle(c.title)[0])}</span>${freqTag(st, 'ci-tag')}<span class="ci-dots"></span><span class="ci-pg" data-pg="k${esc(u.no)}-${esc(c.no)}"></span></li>`; })
    .join('')}</ol></div>`;
  return `<div class="cc-index"><div class="cc-index-h">이 단원의 개념 <span>${FREQ_BASIS()} 출제 빈도</span></div><ol>${cs
    .map((c) => { const st = Math.max(1, Math.min(3, c.stars || 1)); return `<li class="st${st}"><b>개념 ${esc(c.no)}</b><span>${inl(c.title)}</span><i>${'★'.repeat(st)}<s>${'★'.repeat(3 - st)}</s></i><em>${FREQ[st]}</em></li>`; })
    .join('')}</ol></div>`;
}

function bandTop(kind, title, u) {
  const id = u && (kind === 'check' || kind === 'exam' || kind === 'summary') ? ` id="${kind[0]}${esc(u.no)}"` : '';
  const lv = (x) => (u?.exam || []).filter((q) => q.level === x).length;
  const sub = kind === 'exam' && u?.exam?.length ? `<span class="band-sub">${u.exam.length}문항 · 상 ${lv('상')} · 중 ${lv('중')} · 하 ${lv('하')}</span>` : '';
  if (isQ2() && u && (kind === 'exam' || kind === 'check')) {
    const nQ = kind === 'exam' ? u.exam.length : (u.check?.ox?.length || 0) + (u.check?.blank?.length || 0);
    const detail = kind === 'exam' ? `상 ${lv('상')} · 중 ${lv('중')} · 하 ${lv('하')}` : `O/X ${u.check?.ox?.length || 0} · 빈칸 ${u.check?.blank?.length || 0}`;
    return `<div class="top"${id}><div class="band band-${kind} xp">
      <div class="xp-top"><span class="xp-src">${SN ? '수능 대비 · ' : ''}MINIMAP ${esc(SUBJ)}</span><span class="xp-unit"><b>${esc(u.no)}</b>${esc(u.title)}</span></div>
      <div class="xp-mid"><span class="xp-title">${esc(title)}</span>${isR() ? '' : `<span class="xp-sub">${nQ}문항 · ${detail}</span>`}</div>
      ${isR() ? '' : `<div class="xp-fill"><span class="xp-name">이름<i></i></span><span class="xp-date">푼 날<i class="s"></i>월<i class="s"></i>일</span><span class="xp-score">맞힌 개수<i class="s"></i>/ ${nQ}</span></div>`}
    </div></div>`;
  }
  const en = isI() ? (title === '사진·자료 출처' ? 'CREDITS' : { summary: 'SUMMARY', check: 'CHECK UP', exam: 'EXERCISE', answers: 'ANSWERS' }[kind]) : '';
  return `<div class="top"${id}><div class="band band-${kind}"><span class="band-title">${en ? `<small class="band-en">${en}</small>` : ''}${esc(title)}</span>${sub}${
    u ? `<span class="band-unit"><b>${esc(u.no)}</b> ${esc(u.title)}</span>` : ''}</div></div>`;
}

// ── 개념 확인 (OX · 빈칸) ──
function checkRows(u) {
  const out = [];
  const nOx = u.check.ox.length, nAll = nOx + u.check.blank.length;
  const rng = (a, b) => (isQ2() ? `<b class="ins-rng">[${two(a)}~${two(b)}]</b> ` : '');
  out.push(`<div class="row row-ins" data-keep="next"><div class="main"><div class="ins">${rng(1, nOx)}${isL() ? '다음 문장이 옳으면 O, 옳지 않으면 X에 표시하시오.' : isI() ? '다음 문장이 옳으면 O, 옳지 않으면 X를 쓰시오.' : '다음 문장이 맞으면 O, 틀리면 X에 표시하시오.'}</div></div></div>`);
  u.check.ox.forEach(([q, a], i) => {
    if (isI() && !isL()) return out.push(`<div class="row row-ox"><div class="main"><div class="ox"><span class="ck-no">${two(i + 1)}</span><span class="ox-q">${inl(q)}</span><span class="ox-p"><b>${a}</b></span></div></div></div>`);
    out.push(`<div class="row row-ox"><div class="main"><div class="ox"><span class="ck-no">${two(i + 1)}</span><span class="ox-q">${inl(q)}</span><span class="ox-a"><i class="${a === 'O' ? 'ok' : ''}">O</i><i class="${a === 'X' ? 'ok' : ''}">X</i></span></div></div></div>`);
  });
  out.push(`<div class="row row-ins" data-keep="next"><div class="main"><div class="ins">${rng(nOx + 1, nAll)}다음 빈칸에 알맞은 말을 쓰시오.</div></div></div>`);
  const n0 = u.check.ox.length;
  u.check.blank.forEach(([q, a], i) => {
    const html = esc(q).replace('(    )', `<span class="fill" data-ans="${esc(a)}"><span>${esc(a)}</span></span>`);
    out.push(`<div class="row row-fill"><div class="main"><div class="fillq"><span class="ck-no">${two(n0 + i + 1)}</span><span class="fill-q">${html}</span></div></div></div>`);
  });
  return out.join('\n');
}

// ── 수능형 문제 ──
// 시안 J·L: 번호를 왼쪽에 걸고(시험지처럼) 문제 머리 줄을 없앤 짜임. 난이도는 번호 아래, 쌍둥이 표시는 발문 위,
// 관련 개념·유형은 문제 끝에 '개념 NN 제목 (쪽)'으로(쪽 번호는 쪽 나누기 뒤 채움)
function question2(q, n, u) {
  const len = Math.max(...q.choices.map((c) => [...String(c)].length));
  const cols = len <= 5 ? 'c5' : len <= 9 ? 'short' : len <= 15 ? 'c2' : '';
  const data = (q.data || []).map((d) => block(d)).join('');
  const bogi = q.bogi
    ? `<div class="bogi"><div class="bogi-t"><span>보기</span></div><ul>${q.bogi.map((x, i) => `<li><b>${GANADA[i]}.</b> <span>${inl(x)}</span></li>`).join('')}</ul></div>` : '';
  const choices = `<ol class="choices ${cols}">${q.choices
    .map((c, i) => `<li class="${q.answer === i + 1 ? 'ok' : ''}"><span class="cn">${CIRCLED[i]}</span><span>${inl(c)}</span></li>`).join('')}</ol>`;
  const lvN = { 하: 1, 중: 2, 상: 3 }[q.level] || 2;
  const cc = q.concept && u ? u.concept.find((b) => b.t === 'concept' && b.no === q.concept) : null;
  const ccT = cc ? splitTitle(String(cc.title))[0] : '';
  const twin = q.twin ? String(q.twin).replace(/\s*쌍둥이\s*$/, '') : '';
  // 시안 P·Q: 문제는 시험지처럼 번호와 글만 두고, 난이도는 문제 끝 줄(관련 개념·유형 앞)에 글자로
  // 쪽 번호 자리는 먼저 잡아 둔다(시안 P·Q·R은 세 자리 — 책이 100쪽을 넘어 두 자리로 잡으면 채운 뒤 줄이 늘어 넘침)
  const lvFoot = isPQ() ? `<span class="q2-lvt">난이도 <b>${esc(q.level)}</b></span>` : '';
  const foot = q.concept || q.type || lvFoot
    ? `<div class="q2-foot">${lvFoot}${q.concept ? `<span class="q2-cc">개념 ${esc(q.concept)}${ccT ? ` ${inl(ccT)}` : ''}${cc && u ? `<i class="q2-pg" data-pg="k${esc(u.no)}-${esc(q.concept)}">${isPQ() ? '000' : '00'}</i>` : ''}</span>` : ''}${q.type ? `<span class="q2-type">${esc(q.type)}</span>` : ''}</div>` : '';
  // 문항 표시(data-qid): 수능판은 원래 번호(_i), 내신판은 책 속 번호(n) — 쪽 나누기에서 단원 끝 '오답 분석표'를 만들 때 쓴다
  const qid = q._i != null ? q._i : `n${n}`;
  return `<div class="row row-q"${u ? ` data-qid="${esc(u.no)}-${qid}"` : ''}${q._tid ? ` id="${esc(q._tid)}"` : ''}><div class="main"><div class="q q2 lv${lvN}">
    <div class="q2-side"><span class="q-no">${STYLE === 'j' || isPQ() ? `${n}.` : two(n)}</span>${isPQ() ? '' : `<span class="q2-lv lv-${esc(q.level)}">${[1, 2, 3].map((k) => `<i class="${k <= lvN ? 'on' : ''}"></i>`).join('')}<em>${esc(q.level)}</em></span>`}</div>
    <div class="q2-body">${twin ? `<div class="q2-twin"><b>${isPQ() ? '예시문항 쌍둥이' : '쌍둥이'}</b><span>${esc(twin)}</span></div>` : ''}
      <div class="q-stem">${inl(q.stem)}</div>
      ${data ? `<div class="q-data">${data}</div>` : ''}
      ${bogi}${choices}${foot}
      ${SN ? '' : `<div class="q-explain"><b>정답 ${CIRCLED[q.answer - 1]}</b> ${inl(q.explain)}</div>`}
    </div>
  </div></div></div>`;
}

function question(q, n, u) {
  if (isQ2()) return question2(q, n, u);
  const short = q.choices.every((c) => c.length <= 9);
  const data = (q.data || []).map((d) => (d.t === 'table' ? block(d) : block(d))).join('');
  const bogi = q.bogi
    ? `<div class="bogi"><div class="bogi-t"><span>보기</span></div><ul>${q.bogi
        .map((x, i) => `<li><b>${GANADA[i]}.</b> <span>${inl(x)}</span></li>`)
        .join('')}</ul></div>`
    : '';
  const choices = `<ol class="choices${short ? ' short' : ''}">${q.choices
    .map((c, i) => `<li class="${q.answer === i + 1 ? 'ok' : ''}"><span class="cn">${CIRCLED[i]}</span><span>${inl(c)}</span></li>`)
    .join('')}</ol>`;
  return `<div class="row row-q"${q._i != null && u ? ` data-qid="${esc(u.no)}-${q._i}"` : ''}${q._tid ? ` id="${esc(q._tid)}"` : ''}><div class="main"><div class="q">
    <div class="q-head"><span class="q-no">${two(n)}</span><span class="q-lv lv-${q.level}" title="난이도">${esc(q.level)}</span>${qMeta(q, u)}</div>
    ${q.twin ? `<div class="q-twin">${esc(q.twin)}</div>` : ''}
    <div class="q-stem">${inl(q.stem)}</div>
    ${data ? `<div class="q-data">${data}</div>` : ''}
    ${bogi}${choices}
    ${SN ? '' : `<div class="q-explain"><b>정답 ${CIRCLED[q.answer - 1]}</b> ${inl(q.explain)}</div>`}${'' /* 수능판 교사용: 정답 선지가 빨간 글씨로 표시되고 해설은 정답과 해설 쪽에 있어, 문제 높이를 학생용과 같게 둔다 */}
  </div></div></div>`;
}

// 문제 머리의 덧붙임: 난이도 막대(●●○), 관련 개념, 문제 유형 (시안 H에서 보임)
function qMeta(q, u) {
  const lv = { 하: 1, 중: 2, 상: 3 }[q.level] || 2;
  const dots = `<span class="q-dots" title="난이도 ${esc(q.level)}">${[1, 2, 3].map((i) => `<i class="${i <= lv ? 'on' : ''}"></i>`).join('')}</span>`;
  const cc = q.concept && u ? u.concept.find((b) => b.t === 'concept' && b.no === q.concept) : null;
  const tags = `${q.concept ? `<span class="q-cc">개념 ${esc(q.concept)}${cc ? `<em>${inl(String(cc.title).split(' — ')[0])}</em>` : ''}</span>` : ''}${q.type ? `<span class="q-type">${esc(q.type)}</span>` : ''}`;
  return `${dots}${tags ? `<span class="q-meta">${tags}</span>` : ''}`;
}

// ── 정답과 해설 ──
function answerRows(u, startNo) {
  const ox = u.check.ox.map(([, a], i) => `<span><b>${two(i + 1)}</b> ${a}</span>`).join('');
  const n0 = u.check.ox.length;
  const bl = u.check.blank.map(([, a], i) => `<span><b>${two(n0 + i + 1)}</b> ${esc(a)}</span>`).join('');
  const out = [
    `<div class="row row-ah" data-keep="next"><div class="main"><div class="ans-unit"><b>${esc(u.no)}</b> ${esc(u.title)}</div></div></div>`,
    `<div class="row row-ac"><div class="main"><div class="ans-check"><div class="ans-label">개념 확인</div><div class="ans-list">${ox}${bl}</div></div></div></div>`,
  ];
  u.exam.forEach((q, i) => {
    out.push(`<div class="row row-ae"><div class="main"><div class="ans-q"><div class="aq-h"><span class="aq-no">${two(startNo + i)}</span><span class="aq-a">${CIRCLED[q.answer - 1]}</span></div><p>${inl(q.explain)}</p></div></div></div>`);
  });
  return out.join('\n');
}

// ── 책 전체 ──

// 책 끝 '사진 출처' 쪽 (위키미디어 공용 사진의 저작자·라이선스·주소)
function creditsSection(root, attrs) {
  const ids = collectPhotos(root);
  const C = credits(), D = creditsData();
  const item = (id) => {
    const c = C[id];
    const who = c.attribution || c.author || '작자 미상';
    return `<li><b>${esc(c.caption || '')}</b> — ${esc(who)}${c.authorUrl ? ` (${esc(c.authorUrl)})` : ''}, ${esc(c.license)}${c.licenseUrl ? ` (${esc(c.licenseUrl)})` : ''}, 위키미디어 공용 「${esc((c.title || '').replace(/^File:/, ''))}」 ${esc(c.page || '')}</li>`;
  };
  // 쪽 나눔(paginate.js)은 .row 단위로 옮기므로, 목록을 몇 줄씩 .row로 나눠 담는다
  const rows = [];
  // 그림 AI로 그린 사상가 초상은 사진 출처 대신 한 줄로 알림
  if (collectDrawn(root).length) rows.push(`<div class="row"><p class="credits">${esc(D.drawnIntro || '사상가 초상은 각 인물의 널리 알려진 초상화·흉상·사진을 참고해 그림 AI(Google Gemini)로 새로 그린 그림임.')}</p></div>`);
  if (ids.length) {
    rows.push(`<div class="row"><p class="credits">${esc(D.photoIntro)}</p></div>`);
    for (let i = 0; i < ids.length; i += 4) rows.push(`<div class="row"><ol class="cr-list" start="${i + 1}">${ids.slice(i, i + 4).map(item).join('')}</ol></div>`);
  }
  rows.push(`<div class="row" data-keep="next"><h4 class="cr-h">${esc(D.dataTitle)}</h4></div>`);
  for (let i = 0; i < D.data.length; i += 3) rows.push(`<div class="row"><dl class="cr-data">${D.data.slice(i, i + 3).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl></div>`);
  rows.push(`<div class="row"><p class="cr-small"><b>AWS Terrain Tiles 원문 출처</b> ${D.terrain.map(esc).join(' ')}</p></div>`);
  rows.push(`<div class="row"><p class="cr-small">${esc(D.mit)}</p></div>`);
  return `<section class="flow" data-kind="credits" ${attrs}>${bandTop('answers', '사진·자료 출처')}${rows.join('')}</section>`;
}

export function renderBook(book, { theme, themeName, mode, layout, paginateJs }) {
  STYLE = theme; setFlatWorld(theme === 'r'); mapStyle(theme);
  SUBJ = book.subject || '';
  SN = book.edition === 'sn';
  const headLeft = `${esc(book.subject)} <b>${esc(book.chapter.no)}. ${esc(book.chapter.title)}</b>`;
  const sections = [];

  if (!isI()) sections.push(`<section class="flow" data-kind="cover"><div class="top"><div class="cover">
    <div class="cv-deco"><i></i><i></i><i></i></div>
    <div class="cv-brand">승민T 통합사회</div>
    <div class="cv-title">개념서</div>
    <div class="cv-sub">${esc(book.subject)} · 2022 개정 교육과정 · 수능 대비</div>
    <div class="cv-theme">${esc(themeName)}</div>
    <div class="cv-unit">${esc(book.chapter.no)}. ${esc(book.chapter.title)} (샘플)</div>
  </div></div></section>`);

  let qNo = 1;
  const qStart = [];
  for (const u of book.units) {
    const headRight = isI() ? `<b class="ph-no">${esc(u.no)}</b>${esc(u.title)}` : `${esc(u.no)} ${esc(u.title)}`;
    const attrs = `data-tab="${esc(book.chapter.no)}" data-head-left="${esc(headLeft)}" data-head-right="${esc(headRight)}"`;
    sections.push(`<section class="flow" data-kind="concept" ${attrs}>${opener(book, u)}${conceptHtml(u.concept, u.no)}</section>`);
    if (u.summary) sections.push(`<section class="flow" data-kind="summary" ${attrs}>${bandTop('summary', '한 장 정리', u)}<div class="row row-summary"><div class="main">${summaryHtml(u)}</div></div></section>`);
    if (u.check?.ox?.length || u.check?.blank?.length)
      sections.push(`<section class="flow" data-kind="check" ${attrs}>${bandTop('check', '개념 확인', u)}${checkRows(u)}</section>`);
    qStart.push(qNo);
    if (u.exam?.length)
      sections.push(`<section class="flow" data-kind="exam" ${attrs}>${bandTop('exam', EXAM_T(), u)}${u.exam
        .map((q) => question(q, qNo++, u))
        .join('\n')}</section>`);
  }
  if (book.units.some((u) => u.exam?.length)) sections.push(`<section class="flow" data-kind="answers" data-tab="답" data-head-left="${esc(headLeft)}" data-head-right="정답과 해설">${bandTop('answers', '정답과 해설')}${book.units
    .map((u, i) => answerRows(u, qStart[i]))
    .join('\n')}</section>`);
  sections.push(creditsSection(book.units, `data-tab="출처" data-head-left="${esc(headLeft)}" data-head-right="사진·자료 출처"`));

  return `<!doctype html>
<html lang="ko"><head>
<meta charset="utf-8">
<title>승민T 통합사회 개념서 — ${esc(themeName)}</title>
<link rel="stylesheet" href="../node_modules/@fontsource/noto-serif-kr/400.css">
<link rel="stylesheet" href="../node_modules/@fontsource/noto-serif-kr/600.css">
<link rel="stylesheet" href="../node_modules/@fontsource/nanum-pen-script/400.css">
${['e', 'f', 'g'].includes(theme) ? '<link rel="stylesheet" href="../node_modules/@fontsource-variable/hahmlet/index.css">' : ''}
${theme === 'h' || NEWS.includes(theme) ? '<link rel="stylesheet" href="../node_modules/font-kopubworld/css.local/all.css">' : ''}
${themeFontLinks(theme)}
<style>
@font-face { font-family: 'Pretendard Variable'; font-weight: 45 920; font-style: normal; font-display: block;
  src: url('../node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2') format('woff2-variations'); }
</style>
<link rel="stylesheet" href="../themes/base.css">
<link rel="stylesheet" href="../themes/${theme}.css">
</head>
<body class="theme-${themeBodyClass(theme)} mode-${mode} tb${SN ? ' ed-sn' : ''}${subjClass()}">
<div id="book"></div>
<div id="source">${sections.join('\n')}</div>
<script>window.LAYOUT = ${JSON.stringify(layout)};</script>
<script>${paginateJs}</script>
</body></html>`;
}

// ── 통합본: 여러 대단원을 한 권으로 ─────────────────
// part 'book'    : 표지 → 이 책의 주인 → 차례 → 이 책의 구성 → (간지 → 학습 계획표 → 중단원들) × 대단원
// part 'answers' : 별책 정답과 해설 (표지 → 대단원별 정답과 해설)
// 간지(data-odd)는 양면 인쇄에서 늘 오른쪽(홀수) 쪽에 오도록 paginate.js가 필요할 때 메모 쪽을 끼운다.
// 쪽 번호가 필요한 곳은 data-pg="찾을 id" 를 달아 두면 쪽 나누기가 끝난 뒤 채워진다.
// mm(선택, MINIMAP 완성본 — build-book.mjs mm): { title: () => 속표지 HTML, chapter: (ch, ci, dividerData) => 대단원 간지 HTML }
//   주면 옛 표지 대신 속표지(mmtitle), 옛 간지 대신 MINIMAP 간지(mmdiv)를 넣는다. 나머지 쪽은 그대로.
// 차례에 넣을 수능판 앞뒤 쪽 줄
const tocExtra = (xs) => (xs || []).map((x) => `<li class="toc-guide toc-snx"><span class="toc-t">${esc(x.toc)}</span><span class="toc-dots"></span><span class="toc-pg" data-pg="${esc(x.id)}"></span></li>`).join('');
// 수능판 '이 책의 구성' (12개 항목, 내신판과 같은 칸 수 — 2026-12-13 '예시문항 한눈에'를 빼고 '사상가 한눈에'를 따로 둠)
const SN_GUIDE = () => [
  ['간지', '대단원을 시작하기 전에 중단원 목록, 대단원 핵심 개념, 그 대단원의 예시문항이 묻는 것을 확인함.'],
  ['단원 첫머리', '핵심 질문, 수능 포인트, 이 단원에서 배울 개념과 출제 빈도를 먼저 보고 시작함.'],
  ['개념 번호와 출제 빈도', '중단원을 개념 01, 02 …로 나눔. 최다 빈출 = 예시문항 39개에 직접 나온 개념, 빈출 = 학력평가에만 나온 개념, 기본 개념 = 다른 문항의 바탕이 되는 개념.'],
  ['개념 정리 · 빈칸', '교육과정 성취기준과 예시문항 분석으로 수능에 꼭 필요한 내용만 고름. <b class="nw">굵은 글씨</b>는 핵심어. 번호 빈칸의 정답은 그 쪽 맨 아래 띠에 있음.'],
  ['날개 · 개념 더하기', '본문 옆 날개에 용어 뜻, 헷갈리는 개념, 사진을 둠. 본문을 읽고 날개로 한 번 더 확인함.'],
  ['기출 선지 O/X', '개념이 끝날 때마다 수능 선지 모양의 문장을 O/X로 판단함. 틀린 문장에는 이유를 적어 둠.'],
  ['사상가 카드', '핵심 주장 → 원전 읽기 → 선지로 확인하기 → 헷갈리지 말자. 카드 하나에 한 사상가를 담음.'],
  ['사상가 한눈에', '책 끝에 이 권의 사상가를 한 표로 모음. 핵심 주장 한 줄과 헷갈리는 짝을 함께 보며 시험 전에 정리함.'],
  ['그래프 · 지도 · 자료 읽기', '수능 자료와 같은 모양으로 그림. 해석 연습에서 쓰는 규칙은 책 끝 \'자료 읽기 기술 모음\'에 짧은 예와 함께 모음.'],
  ['한 장 정리', '중단원 끝 한 쪽에 개념별 핵심, 헷갈리지 말자, 시험 전 체크를 모음. 시험 직전에 이 쪽만 다시 봄.'],
  ['개념 확인', 'O/X와 빈칸 채우기로 개념을 점검함. 틀린 문항은 그 개념으로 돌아가 다시 읽음.'],
  ['수능형 문제', '◆ 표시는 예시문항과 출제 의도·형식이 같은 쌍둥이 문항임. 문제마다 관련 개념과 유형, 난이도를 적음. 해설은 별책.'],
];

export function renderFull(full, { mode, layout, paginateJs, part = 'book', theme = 'b', mm = null, extra = null, qf = null }) {
  STYLE = theme; setFlatWorld(theme === 'r'); mapStyle(theme);
  SUBJ = full.subject || '';
  SN = full.edition === 'sn';
  const { subject, chapters } = full;
  const sections = [];
  const add = (kind, attrs, inner) => sections.push(`<section class="flow" data-kind="${kind}" ${attrs || ''}>${inner}</section>`);
  const chapterList = chapters.map((ch) => `<li><b>${esc(ch.chapter.no)}</b><span>${esc(ch.chapter.title)}</span></li>`).join('');
  const unitsOf = (ch) => ch.units;

  if (part === 'answers') {
    add('cover', '', `<div class="top"><div class="cover cover-ans">
      <div class="cv-brand">승민T 통합사회 · 개념서 별책</div>
      <div class="cv-title">정답과<br>해설</div>
      <div class="cv-sub">${esc(subject)} · 개념 확인과 수능형 문제의 정답, 해설</div>
      <ul class="cv-chapters">${chapterList}</ul>
    </div></div>`);
    chapters.forEach((ch) => {
      let q = 1;
      const starts = ch.units.map((u) => { const k = q; q += u.exam?.length || 0; return k; });
      add('answers', `data-tab="${esc(ch.chapter.no)}" data-head-left="${esc(subject)} <b>정답과 해설</b>" data-head-right="${esc(ch.chapter.no)}. ${esc(ch.chapter.title)}"`,
        `${bandTop('answers', `${ch.chapter.no}. ${ch.chapter.title}`)}${ch.units.map((u, i) => answerRows(u, starts[i])).join('\n')}`);
    });
  } else {
    // 표지. MINIMAP 완성본은 앞표지를 따로 인쇄하므로 같은 그림의 속표지를 넣지 않는다(2026-11-07 강사: 같은 앞표지가 두 번)
    const S0 = full.sampleOnly; // 디자인 견본: 중단원 본문만
    if (S0) { /* 앞쪽 없음 */ } else if (mm) { if (mm.withTitle) add('mmtitle', '', `<div class="top">${mm.title()}</div>`); } // 기본은 속표지 없음(mm.withTitle: 수능판 표지 견본 확인용)
    else add('cover', '', `<div class="top"><div class="cover">
      <div class="cv-brand">승민T 통합사회</div>
      <div class="cv-title">개념서</div>
      <div class="cv-sub">${esc(subject)} · 2022 개정 교육과정 · 수능 대비</div>
      ${mode === 'teacher' ? '<div class="cv-badge">교사용</div>' : ''}
      <ul class="cv-chapters">${chapterList}</ul>
    </div></div>`);
    // 표지 뒤: 이 책의 주인 (+ 특강 진도표가 있으면 함께)
    const sc = mm ? null : full.schedule; // MINIMAP 완성본은 특강 진도표 없이 '이 책의 주인'만(2026-11-07 강사)
    if (S0) { /* 견본 */ } else if (sc) add('owner', '', `<div class="top"><div class="owner owner-plan">
      <div class="ow-box ow-compact"><div class="ow-title">이 책의 주인</div><div class="ow-grid">
        <div class="ow-line"><span>학교</span><i></i></div><div class="ow-line"><span>학년 · 반</span><i></i></div>
        <div class="ow-line"><span>이름</span><i></i></div><div class="ow-line"><span>연락처</span><i></i></div></div>
      </div>
      <div class="sch"><div class="sch-head"><span class="sch-title">${esc(sc.title)}</span><span class="sch-sub">한 주에 한 번 · 3시간</span></div>
        <table class="sch-t"><thead><tr><th>주차</th><th>날짜</th><th>교재</th><th>범위</th><th>쪽</th><th>숙제</th><th>쪽지 시험</th></tr></thead><tbody>${sc.weeks
          .map((w, i) => `<tr class="${w.book === subject ? 'this' : 'other'}"><td class="sc-no">${i + 1}주</td><td class="sc-date">월 &nbsp;&nbsp; 일</td><td class="sc-book">${esc(w.book)}</td><td class="sc-range">${esc(w.range)}</td><td class="sc-pg">${
            w.pages ? `<span data-pgr="${w.pages.join('|')}"></span>` : w.book === subject ? '' : esc(w.vol || '2권')}</td><td class="sc-chk"><i></i></td><td class="sc-score">&nbsp;&nbsp;&nbsp;점</td></tr>`).join('')}</tbody></table>
        <div class="sch-flow">${sc.flow.map(([t, m, d]) => `<div><b>${esc(t)}</b><span class="sf-m">${esc(m)}</span><span class="sf-d">${esc(d)}</span></div>`).join('<i>→</i>')}</div>
        <div class="sch-hw">${inl(sc.homework)}</div>
      </div>
      <div class="ow-note">이 책의 설명·자료·문제는 승민T 통합사회 수업을 위해 새로 쓴 것입니다. 사상가의 글은 원전을 새로 옮기거나 요지만 정리했고,
      그래프와 지도의 출처는 각 그림 아래에 적었습니다. ${isR() ? '' : '"개념도"는 원리를 보여 주려고 단순하게 그린 그림, '}"가상 자료"는 실제 값이 아닌 연습용 자료입니다.</div>
    </div></div>`);
    else add('owner', '', `<div class="top"><div class="owner">
      <div class="ow-box"><div class="ow-title">이 책의 주인</div>
        <div class="ow-line"><span>학교</span><i></i></div>
        <div class="ow-line"><span>학년 · 반</span><i></i></div>
        <div class="ow-line"><span>이름</span><i></i></div>
        <div class="ow-line"><span>공부 시작한 날</span><i></i></div>
      </div>
      <div class="ow-note">이 책의 설명·자료·문제는 승민T 통합사회 수업을 위해 새로 쓴 것입니다. 사상가의 글은 원전을 새로 옮기거나 요지만 정리했고,
      그래프와 지도의 출처는 각 그림 아래에 적었습니다. ${isR() ? '' : '"개념도"는 원리를 보여 주려고 단순하게 그린 그림, '}"가상 자료"는 실제 값이 아닌 연습용 자료입니다.</div>
    </div></div>`);
    // 이 책의 구성 (차례보다 앞, 2026-11-07 강사)
    const GUIDE = [
      mm ? ['간지', '대단원을 시작하기 전에 중단원 목록과 대단원 핵심 개념을 먼저 확인함.']
        : ['간지 · 학습 계획표', '대단원을 시작하기 전에 중단원 목록과 꼭 잡을 내용을 확인하고, 뒷면의 계획표에 공부한 날과 점수를 적음.'],
      ['단원 첫머리', '핵심 질문, 수능 포인트, 이 단원에서 배울 개념과 출제 빈도를 먼저 보고 시작함.'],
      ['개념 번호와 출제 빈도', `중단원을 개념 01, 02 …로 나눔. 별은 최근 기출 9회에서 그 개념이 나온 정도: ★ 기본 개념, ★★ 빈출, ★★★ 최다 빈출.`],
      ['개념 정리 · 빈칸', `${esc(full.basis || '교과서 9종의 공통 내용')}을 수능에 맞게 정리함. <b class="nw">굵은 글씨</b>는 핵심어. 번호 빈칸의 정답은 그 쪽 맨 아래 띠에 있음.`],
      ['날개 · 개념 더하기', '본문 옆 날개에 용어 뜻, 헷갈리는 개념, 사진을 둠. 본문을 읽고 날개로 한 번 더 확인함.'],
      ['기출 선지 O/X', '개념이 끝날 때마다 기출 선지 모양의 문장을 O/X로 판단함. 틀린 문장에는 이유를 적어 둠.'],
      ['사상가 카드', '핵심 주장 → 원전 읽기 → 기출 선지로 확인하기 → 헷갈리지 말자. 사상가 문제는 카드 한 장으로 끝냄.'],
      ['그래프 · 지도 · 자료 읽기', '수능 자료와 같은 모양으로 그림. 그림 아래의 설명과 출처, "개념도·가상 자료" 표시를 함께 읽음.'],
      ['한 장 정리', '중단원 끝 한 쪽에 개념별 핵심, 헷갈리지 말자, 시험 전 체크를 모음. 시험 직전에 이 쪽만 다시 봄.'],
      ['개념 확인', `O/X와 빈칸 채우기로 개념을 점검함.${mm ? ' 틀린 문항은 그 개념으로 돌아가 다시 읽음.' : ' 맞힌 개수를 학습 계획표에 적음.'}`],
      ['수능형 문제', '문제마다 관련 개념 번호와 문제 유형, 난이도를 적음. 틀리면 그 개념으로 돌아가 다시 읽음. 해설은 별책.'],
      ['정리 노트', '남는 칸에 핵심어를 다시 쓰거나 틀린 문제를 적음. 시험 직전에 다시 볼 한 줄 정리를 직접 만듦.'],
    ];
    // 시안 M·N(문제집형): 출제 빈도 도장, 개념 PLUS, 문제 끝 '다시 보기', 단원 끝 오답 분석표에 맞춰 설명을 바꾼다(2026-12-12)
    if (isL() && !SN) {
      GUIDE[2][1] = '중단원을 개념 01, 02 …로 나눔. 개념 제목 옆 도장은 최근 기출 9회에서 그 개념이 나온 정도: 기본 개념, 빈출, 최다 빈출.';
      GUIDE[4][0] = '날개 · 개념 PLUS';
      GUIDE[10][1] = '번호 아래 별이 난이도(하·중·상). 문제 끝 "다시 보기"에 관련 개념과 쪽 번호, 유형을 적음. 틀리면 그 쪽으로 돌아감. 해설은 별책.';
      GUIDE[11] = ['정리 노트 · 오답 분석표', '남는 칸에 핵심어를 다시 씀. 단원 끝 오답 분석표에는 틀린 문제의 까닭과 다시 푼 날을 적음.'];
    }
    if (SN) GUIDE.splice(0, GUIDE.length, ...SN_GUIDE(mm));
    // 시안 P·Q·R(2026-12-14): 단원 첫머리는 번호·이름만, 출제 빈도는 점 표시, 문제는 시험지 모양 — 설명을 맞춘다
    if (isPQ()) {
      const at = (name) => GUIDE.find((g) => g[0].startsWith(name));
      at('단원 첫머리')[1] = '중단원 번호와 이름으로 시작하고, 개념 01부터 바로 공부함.';
      if (!SN) at('개념 번호')[1] = '중단원을 개념 01, 02 …로 나눔. 개념 제목 오른쪽 점은 최근 기출 9회에서 그 개념이 나온 정도: 점 하나 기본 개념, 둘 빈출, 셋 최다 빈출.';
      at('날개')[0] = '날개 · 개념 더하기';
      at('사상가 카드')[1] = SN ? '핵심 주장, 원전 읽기, 기출 선지 확인, 헷갈리지 말자를 한 카드에 담음. 사상가 한 명에 카드 한 장.'
        : '핵심 주장, 원전 읽기, 기출 선지 확인, 헷갈리지 말자를 한 카드에 담음. 사상가 문제는 카드 한 장으로 정리함.';
      at('수능형 문제')[1] = (SN ? '"예시문항 쌍둥이" 표시는 예시문항과 출제 의도·형식이 같은 문항임. ' : '실제 시험지와 같은 글꼴과 짜임. ')
        + '문제 끝 줄에 난이도, 관련 개념과 쪽 번호, 유형을 적음. 틀리면 그 쪽으로 돌아감. 해설은 별책.';
      if (isR()) at('수능형 문제')[0] = EXAM_T();
      // 2026-12-15 강사: 그림 제목·출처의 '(개념도)' 표시를 모두 뺌 → 설명에서도 뺌
      if (isR() && !SN) at('그래프')[1] = '수능 자료와 같은 모양으로 그림. 그림 아래의 설명과 출처, "가상 자료" 표시를 함께 읽음.';
    }
    // 2026-12-16 강사: 이름표를 담백한 낱말로 바꾼 것을 설명에도 맞춘다
    if (isR()) for (const g of GUIDE) {
      g[0] = g[0].replace('사상가 한눈에', '주요 사상가 정리');
      g[1] = g[1].replace(/헷갈리지 말자/g, '비교').replace(/기출 선지로 확인하기/g, '기출 선지 O/X')
        .replace(/자료 읽기 기술 모음/g, '자료 분석 방법').replace(/헷갈리는 짝/g, '비교할 사상가');
    }
    if (!S0) add('guide', '', `<div class="top" id="guide"><div class="guide"><div class="band band-guide"><span class="band-title">이 책의 구성</span><span class="band-unit">이렇게 공부하세요</span></div>
      <ol class="guide-list">${GUIDE.map(([t, d], i) => `<li><span class="gd-n">${two(i + 1)}</span><div><b>${t}</b><p>${d}</p></div></li>`).join('')}</ol>
      ${mm // MINIMAP 완성본: 공부 순서 줄 없이 12개 항목만(2026-11-07 강사)
        ? ''
        : '<div class="guide-flow"><span>1회독</span> 개념을 읽으며 빈칸 채우기와 기출 선지 O/X → <span>2회독</span> 개념 확인과 수능형 문제 풀기 → <span>시험 직전</span> 한 장 정리·오답 노트 다시 보기</div>'}
    </div></div>`);

    // 차례
    const tocUnits = (ch) => unitsOf(ch).map((u) => `<li class="toc-u"><span class="toc-no">${esc(u.no)}</span><span class="toc-t">${esc(u.title)}</span>
        <span class="toc-sub">${u.summary ? `한 장 정리 <i data-pg="s${esc(u.no)}"></i> · ` : ''}개념 확인 <i data-pg="c${esc(u.no)}"></i> · 수능형 문제 <i data-pg="e${esc(u.no)}"></i></span><span class="toc-dots"></span><span class="toc-pg" data-pg="u${esc(u.no)}"></span></li>`).join('');
    if (!S0) add('toc', '', `<div class="top"><div class="toc"><div class="toc-head"><span class="toc-title">차례</span><span class="toc-en">CONTENTS</span></div>
      <ul class="toc-list"><li class="toc-guide"><span class="toc-t">이 책의 구성</span><span class="toc-dots"></span><span class="toc-pg" data-pg="guide"></span></li>${tocExtra(extra?.front)}
      ${chapters.map((ch, i) => `<li class="toc-ch"><span class="toc-chno">${esc(ch.chapter.no)}</span><span class="toc-t">${esc(ch.chapter.title)}</span><span class="toc-dots"></span><span class="toc-pg" data-pg="ch${i}"></span></li>${tocUnits(ch)}`).join('')}
      ${tocExtra(extra?.back)}</ul><div class="toc-foot">별책 · 정답과 해설</div></div></div>`);
    // 수능판 앞쪽(지금은 없음 — 예시문항 한눈에는 2026-12-13 뺌): 차례 뒤, 첫 대단원 앞
    for (const x of extra?.front || []) add(x.kind, `data-head-left="${esc(subject)} <b>${esc(x.head)}</b>" data-head-right="수능 대비"`, x.html);
    chapters.forEach((ch, ci) => {
      const d = full.dividers?.[ch.chapter.no] || {};
      const headLeft = `${esc(subject)} <b>${esc(ch.chapter.no)}. ${esc(ch.chapter.title)}</b>`;
      // 간지 (오른쪽 쪽). MINIMAP 완성본이면 MINIMAP 간지
      // MINIMAP: 두 쪽 펼침 간지(왼쪽 쪽은 짝수 쪽에서 시작 → 펼쳤을 때 마주 보게)
      if (S0) { /* 견본: 간지 없음 */ } else if (mm?.chapterLeft) {
        add('mmdiv', `data-even="1" data-tab="${esc(ch.chapter.no)}"`, `<div class="top" id="ch${ci}">${mm.chapterLeft(ch, ci, d)}</div>`);
        add('mmdiv', `data-tab="${esc(ch.chapter.no)}"`, `<div class="top">${mm.chapterRight(ch, ci, d)}</div>`);
      }
      else if (mm?.chapter) add('mmdiv', `data-tab="${esc(ch.chapter.no)}"`, `<div class="top" id="ch${ci}">${mm.chapter(ch, ci, d)}</div>`);
      else add('divider', `data-odd="1" data-tab="${esc(ch.chapter.no)}"`, `<div class="top" id="ch${ci}"><div class="divider">
        <div class="dv-bg">${esc(ch.chapter.no)}</div>
        <div class="dv-label">대단원 ${ci + 1}</div>
        <div class="dv-no">${esc(ch.chapter.no)}</div>
        <div class="dv-title">${esc(ch.chapter.title)}</div>
        ${d.lead ? `<div class="dv-lead">${inl(d.lead)}</div>` : ''}
        <ol class="dv-units">${unitsOf(ch).map((u) => `<li><b>${esc(u.no)}</b><span>${esc(u.title)}</span><i data-pg="u${esc(u.no)}"></i></li>`).join('')}</ol>
        ${d.keys ? `<div class="dv-keys"><div class="dv-kt">대단원 핵심 개념</div><ul>${d.keys.map((k) => `<li>${inl(k)}</li>`).join('')}</ul></div>` : ''}
      </div></div>`);
      // 간지 뒷면: 학습 계획표 (MINIMAP 완성본은 쪽수를 줄이려고 뺀다, 2026-11-07 강사)
      if (!mm && !S0) {
      const rows = unitsOf(ch).map((u) => {
        const nc = (u.check?.ox?.length || 0) + (u.check?.blank?.length || 0);
        return `<tr><td class="pl-u"><b>${esc(u.no)}</b> ${esc(u.title)}</td><td class="pl-pg" data-pg="u${esc(u.no)}"></td><td>월 &nbsp;&nbsp; 일</td><td>월 &nbsp;&nbsp; 일</td><td>&nbsp;&nbsp;&nbsp; / ${nc}</td><td>&nbsp;&nbsp;&nbsp; / ${u.exam?.length || 0}</td></tr>`;
      }).join('');
      add('plan', `data-tab="${esc(ch.chapter.no)}" data-head-left="${headLeft}" data-head-right="학습 계획표"`, `<div class="top"><div class="plan">
        <div class="band band-plan"><span class="band-title">학습 계획표</span><span class="band-unit"><b>${esc(ch.chapter.no)}</b> ${esc(ch.chapter.title)}</span></div>
        <table class="plan-t"><thead><tr><th>중단원</th><th>쪽</th><th>1회독</th><th>2회독</th><th>개념 확인</th><th>수능형 문제</th></tr></thead><tbody>${rows}</tbody></table>
        <ul class="plan-how"><li><b>1회독</b> 개념 정리를 읽고 빈칸을 채운 날을 적는다.</li><li><b>2회독</b> 개념 확인·수능형 문제를 다시 푼 날을 적는다.</li><li>맞힌 개수가 80%가 안 되는 중단원은 시험 전에 한 번 더 본다.</li></ul>
        <div class="memo plan-memo"><div class="memo-head"><span class="memo-tag">나의 목표</span></div><div class="memo-lines"></div></div>
      </div></div>`);
      }
      // 중단원들 (수능형 문제 번호는 대단원마다 01부터)
      let qNo = 1;
      for (const u of ch.units) {
        const attrs = `data-tab="${esc(ch.chapter.no)}" data-head-left="${headLeft}" data-head-right="${isI() ? esc(`<b class="ph-no">${esc(u.no)}</b>${esc(u.title)}`) : `${esc(u.no)} ${esc(u.title)}`}"`;
        add('concept', attrs, `${opener(ch, u)}${conceptHtml(u.concept, u.no)}`);
        if (u.summary) add('summary', attrs, `${bandTop('summary', '한 장 정리', u)}<div class="row row-summary"><div class="main">${summaryHtml(u)}</div></div>`);
        if (u.check?.ox?.length || u.check?.blank?.length) add('check', attrs, `${bandTop('check', '개념 확인', u)}${checkRows(u)}`);
        if (u.exam?.length) add('exam', attrs, `${bandTop('exam', EXAM_T(), u)}${u.exam.map((q) => question(q, qNo++, u)).join('\n')}`);
      }
    });
    // 수능판 뒤쪽(사상가 한눈에·자료 읽기 기술 모음): 마지막 대단원 뒤, 사진·자료 출처 앞
    for (const x of extra?.back || []) add(x.kind, `data-head-left="${esc(subject)} <b>부록</b>" data-head-right="${esc(x.head)}"`, x.html);
    // 사진 출처
    const cr = creditsSection(full.chapters, `data-tab="출처" data-head-left="${esc(subject)}" data-head-right="사진·자료 출처"`);
    // MINIMAP 완성본은 예전 뒤표지 쪽을 뺀다(2026-11-07 강사: 따로 인쇄하는 뒷표지가 있음). 진도표 마지막 주의 쪽 범위는
    // 끝 표시(id="back")를 '사진·자료 출처' 첫머리에 달아 Ⅴ단원 마지막 쪽까지로 계산한다.
    const crHtml = cr ? cr.replace(/^<section[^>]*>|<\/section>$/g, '') : '';
    if (cr && !S0) add('credits', `data-tab="출처" data-head-left="${esc(subject)}" data-head-right="사진·자료 출처"`, mm ? crHtml.replace('<div class="top">', '<div class="top" id="back">') : crHtml);
    // 뒤표지 (양면 인쇄에서 늘 왼쪽 쪽 = 마지막 쪽)
    if (!mm && !S0) add('backcover', `data-even="1"`, `<div class="top" id="back"><div class="cover cover-back">
      <div class="cv-brand">승민T 통합사회</div>
      <div class="bk-title">${esc(subject)} 개념서</div>
      <ul class="bk-points">
        <li>${esc(full.basis || '교과서 9종의 공통 내용')}을 수능에 맞게 정리한 개념 정리</li>
        <li>2028 수능 예시문항과 학력평가를 분석한 수능 포인트·자료 해석 연습</li>
        <li>개념마다 최근 기출 기준 출제 빈도, 기출 선지 모양 O/X, 중단원 끝 한 장 정리</li>
        <li>사상가 카드와 초상, 실제 지형을 살린 지도, 실제 통계 그래프와 개념 인포그래픽, 현장 사진</li>
        <li>개념 확인 O/X·빈칸과 수능형 문제, 별책 정답과 해설</li>
      </ul>
      <ul class="cv-chapters">${chapterList}</ul>
    </div></div>`);
  }

  const title = part === 'answers' ? `승민T 통합사회 개념서 ${subject} — 정답과 해설` : `승민T 통합사회 개념서 ${subject}${mode === 'teacher' ? ' (교사용)' : ''}`;
  return `<!doctype html>
<html lang="ko"><head>
<meta charset="utf-8">
<title>${esc(title)}</title>
<link rel="stylesheet" href="../node_modules/@fontsource/noto-serif-kr/400.css">
<link rel="stylesheet" href="../node_modules/@fontsource/noto-serif-kr/600.css">
<link rel="stylesheet" href="../node_modules/@fontsource/nanum-pen-script/400.css">
${theme === 'h' || NEWS.includes(theme) ? '<link rel="stylesheet" href="../node_modules/font-kopubworld/css.local/all.css">' : ''}
${themeFontLinks(theme)}${qf ? (QF_FONTS[qf] || []).map((f) => `\n<link rel="stylesheet" href="../node_modules/${f}">`).join('') : ''}
<style>
@font-face { font-family: 'Pretendard Variable'; font-weight: 45 920; font-style: normal; font-display: block;
  src: url('../node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2') format('woff2-variations'); }
</style>
<link rel="stylesheet" href="../themes/base.css">
<link rel="stylesheet" href="../themes/${theme}.css">
<link rel="stylesheet" href="../themes/book.css">
${theme === 'd' || theme === 'h' || NEWS.includes(theme) ? '<link rel="stylesheet" href="../themes/d-book.css">' : ''}
${theme === 'h' || NEWS.includes(theme) ? '<link rel="stylesheet" href="../themes/h-book.css">' : ''}${SN ? '\n<link rel="stylesheet" href="../themes/sn-book.css">' : ''}
</head>
<body class="theme-${themeBodyClass(theme)} mode-${mode} full-book part-${part} tb${mm ? ' mmbook' : ''}${SN ? ' ed-sn' : ''}${qf ? ` qf-${qf}` : ''}${subjClass()}">
<div id="book"></div>
<div id="source">${sections.join('\n')}</div>
<script>window.LAYOUT = ${JSON.stringify(layout)};</script>
<script>${paginateJs}</script>
</body></html>`;
}

// ── 문제집 MINT(기출변형/MINT, 2026-12-13)가 개념서의 문제 짜임(시안 N)을 그대로 쓰도록 내보낸다 ──
// 개념서 빌드에는 영향이 없다(부르지 않으면 아무것도 바뀌지 않음).
export function setRenderContext({ theme, subject = '', sn = false }) { STYLE = theme; SUBJ = subject; SN = sn; setFlatWorld(theme === 'r'); mapStyle(theme); }
export { question as renderQuestion, CIRCLED, themeBodyClass };
