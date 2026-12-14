// 수능 MINIMAP 통합본(build-book.mjs sn)의 앞뒤 쪽
//   앞쪽: (2026-12-13 강사 요청으로 뺌) 2028 수능 예시문항 한눈에 — sn39()는 남겨 두었지만 책에 넣지 않는다
//   뒤쪽: 사상가 한눈에 — 이 권의 사상가 카드를 한 표로(핵심 주장 한 줄, 헷갈리는 짝, 나오는 단원·쪽)
//         자료 읽기 기술 모음 — 해석 연습·문항에서 쓰는 자료 읽기 규칙과 짧은 예, 나라 규모 감각 표
// 평가원 원문 문장·자료는 넣지 않는다(메타 정보와 새로 쓴 요약만).
// 쪽 번호는 data-pg="찾을 id"로 달아 두면 쪽 나누기(paginate.js)가 채운다. 그래서 쌍둥이 문항(q._tid)과
// 사상가 카드(b._tid)에 id를 붙여 둔다(render.js가 그 값이 있을 때만 id를 쓴다 → 내신판 HTML은 그대로).
import { inl } from './render.js';
import Q39 from '../content/_book/sn-39.js';
import { SKILLS, COUNTRY } from '../content/_book/sn-skills.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const two = (n) => String(n).padStart(2, '0');
// '2025 예시 10번 쌍둥이' → '25-10', '2024 안내서 예시 6번 쌍둥이' → '24-06'
const twinId = (s) => { const m = String(s).match(/(20\d\d)\D+?(\d+)번/); return m ? `${m[1].slice(2)}-${two(m[2])}` : null; };

// 쌍둥이 문항·사상가 카드에 쪽 찾기용 id를 붙이고, 표에 쓸 위치를 모은다.
// 문항 번호는 통합본과 같게 대단원마다 01부터(문항 순서는 order.json을 적용한 뒤여야 한다).
export function snPrepare(full) {
  const twins = {}, thinkers = {};
  full.chapters.forEach((ch) => {
    let qNo = 1;
    for (const u of ch.units) {
      for (const q of u.exam || []) {
        const n = qNo++;
        const id = q.twin && twinId(q.twin);
        if (id) { q._tid = `tw-${id}`; twins[id] = { ch: ch.chapter.no, unit: u.no, n }; }
      }
      let cno = '', k = 0;
      for (const b of u.concept || []) {
        if (b.t === 'concept') cno = b.no;
        if (b.t === 'thinker') { b._tid = `tk-${u.no}-${k++}`; thinkers[`${u.no}|${b.name}`] = { id: b._tid, concept: cno }; }
      }
    }
  });
  return { twins, thinkers };
}

// 쪽 머리·이름표
const head = (id, title, sub) => `<div class="top" id="${id}"><div class="band band-snx"><span class="band-title">${esc(title)}</span>${sub ? `<span class="band-unit">${sub}</span>` : ''}</div></div>`;
const row = (inner, keep) => `<div class="row row-snx"${keep ? ' data-keep="next"' : ''}><div class="main">${inner}</div></div>`;
// 대단원 이름표는 시안 H의 대단원 색(themes/h.css와 같은 값)
const CH_COLOR = { 'Ⅰ': '#1d6c74', 'Ⅱ': '#7d3566', 'Ⅲ': '#3c7a37', 'Ⅳ': '#b5651d', 'Ⅴ': '#234e8a' };
const markStyle = (mark) => (CH_COLOR[mark] ? ` style="background:${CH_COLOR[mark]}"` : '');
const groupHead = (mark, title, sub) => row(`<div class="snx-gh"><span class="snx-mark"${markStyle(mark)}>${esc(mark)}</span><b>${inl(title)}</b>${sub ? `<em>${inl(sub)}</em>` : ''}</div>`, true);

// ── 앞쪽: 2028 수능 예시문항 한눈에 ──
function sn39(full, prep) {
  const vol = full.book; // 't1' | 't2'
  const unitTitle = {}; const unitCh = {};
  full.chapters.forEach((ch) => ch.units.forEach((u) => { unitTitle[u.no] = u.title; unitCh[u.no] = ch; }));
  const mine = Q39.filter((q) => q.units[0][0].startsWith(vol));
  const other = vol === 't1' ? '통합사회2' : '통합사회1';
  const cnt = (f) => mine.filter(f).length;
  const forms = [['옳은 것', (q) => q.form.startsWith('옳은')], ['가장 적절한 것', (q) => q.form.startsWith('가장')], ['<보기> 고르기', (q) => q.form.startsWith('<보기>')],
    ['옳지 않은 것', (q) => q.form.startsWith('옳지')], ['빈칸 채우기', (q) => q.form.startsWith('빈칸')]].map(([k, f]) => [k, cnt(f)]).filter(([, n]) => n);
  const n24 = cnt((q) => q.id.startsWith('24')), n25 = mine.length - n24;
  const nTwin = cnt((q) => prep.twins[q.id]);
  const intro = row(`<div class="snx-intro">
    <p>2028 수능 통합사회 예시문항은 <b>39개</b>이다(2024 수능 개편 안내서 14개 + 2025 예시문항 25개). 이 권에는 그중 주 단원이 ${esc(full.subject)}인 <b>${mine.length}개</b>(안내서 ${n24} · 예시 ${n25})를 단원 순서로 모았다. 나머지 ${39 - mine.length}개는 ${other}에 있다.
    문항마다 <b>묻는 것</b>을 새 문장으로 요약했고, 이 책에는 출제 의도·형식이 같은 <b>쌍둥이 문항</b>(◆ 표시)을 그 단원 수능형 문제 맨 앞에 실었다. 평가원 원문 문장과 자료는 싣지 않았다.</p>
    <div class="snx-stats">${forms.map(([k, n]) => `<span><b>${n}</b>${esc(k)}</span>`).join('')}<span class="snx-st2"><b>${cnt((q) => q.units.length > 1)}</b>두 단원 이상 결합</span><span class="snx-st2"><b>${nTwin}</b>쌍둥이 문항 수록</span></div>
  </div>`);
  const unitCell = (q) => {
    const [b, no] = q.units[0];
    const rel = q.units.slice(1).map(([bb, nn]) => (bb.startsWith(vol) ? nn : `${bb.startsWith('t1') ? '통합사회1' : '통합사회2'} ${nn}`));
    return `<b class="snx-uno">${esc(no)}</b> ${esc(unitTitle[no] || '')}${rel.length ? `<span class="snx-rel">함께: ${esc(rel.join(' · '))}</span>` : ''}`;
  };
  const twinCell = (q) => {
    const t = prep.twins[q.id];
    if (!t) return '<span class="snx-wip">작성 중</span>';
    return `<span class="snx-tw">◆ ${esc(t.unit)} · 수능형 <b>${two(t.n)}</b>번</span><span class="snx-pg"><i data-pg="tw-${esc(q.id)}"></i>쪽</span>`;
  };
  const srcCell = (q) => { const [a, b] = q.src.split(/ (?=\d+번$)/); return `<span class="snx-src">${esc(a)}</span><b class="snx-qn">${esc(b)}</b>`; };
  const table = (qs) => `<table class="snx-t snx-39"><colgroup><col style="width:12%"><col style="width:19%"><col style="width:17%"><col><col style="width:15%"></colgroup>
    <thead><tr><th>문항</th><th>단원</th><th>형식 · 유형</th><th>묻는 것</th><th>이 책의 쌍둥이</th></tr></thead><tbody>${qs.map((q) => `<tr>
      <td>${srcCell(q)}</td><td>${unitCell(q)}</td><td><b class="snx-form">${esc(q.form)}</b><span class="snx-type">${esc(q.type)}</span></td>
      <td class="snx-ask">${inl(q.ask)}</td><td>${twinCell(q)}</td></tr>`).join('')}</tbody></table>`;
  const rows = [intro];
  full.chapters.forEach((ch) => {
    const qs = mine.filter((q) => unitCh[q.units[0][1]] === ch)
      .sort((a, b) => a.units[0][1].localeCompare(b.units[0][1]) || a.id.localeCompare(b.id));
    if (!qs.length) {
      rows.push(row(`<div class="snx-gh snx-empty"><span class="snx-mark"${markStyle(ch.chapter.no)}>${esc(ch.chapter.no)}</span><b>${esc(ch.chapter.title)}</b><em>이 대단원만 묻는 예시문항은 없다. 39개 가운데 두 단원 이상을 묶은 문항이 이 대단원의 통합적 관점을 쓴다.</em></div>`));
      return;
    }
    rows.push(groupHead(ch.chapter.no, ch.chapter.title, `${qs.length}문항`));
    rows.push(row(table(qs)));
  });
  return { kind: 'snfront', id: 'sn39', toc: '2028 수능 예시문항 한눈에',
    head: '2028 수능 예시문항 한눈에', html: head('sn39', '2028 수능 예시문항 한눈에', `<b>${mine.length}</b>문항 · 이 권에 걸린 것`) + rows.join('') };
}

// ── 뒤쪽 ①: 사상가 한눈에 ──
function thinkersPage(full, prep) {
  if (!full.thinkers?.length) return null;
  const rows = [row(`<div class="snx-intro"><p>이 권의 사상가를 단원 순서로 모았다. 사상가 문제는 <b>핵심 주장</b>으로 누구인지 가려내고, <b>헷갈리는 짝</b>과 무엇이 다른지로 선지를 지운다. 자세한 내용은 나오는 쪽의 사상가 카드를 다시 본다.</p></div>`)];
  for (const g of full.thinkers) {
    rows.push(groupHead(g.unit, g.group, ''));
    rows.push(row(`<table class="snx-t snx-tk"><colgroup><col style="width:15%"><col><col style="width:31%"><col style="width:11%"></colgroup>
      <thead><tr><th>사상가</th><th>핵심 주장</th><th>헷갈리는 짝 · 함정</th><th>나오는 곳</th></tr></thead><tbody>${g.items.map((t) => {
        const unit = t.unit || g.unit;
        const f = prep.thinkers[`${unit}|${t.name}`];
        return `<tr><th>${esc(t.show || t.name)}</th><td>${inl(t.claim)}</td><td class="snx-vs">${inl(t.vs)}</td><td class="snx-where">${esc(unit)}${f?.concept ? ` · 개념 ${esc(f.concept)}` : ''}${f ? `<span class="snx-pg"><i data-pg="${f.id}"></i>쪽</span>` : ''}</td></tr>`;
      }).join('')}</tbody></table>`));
  }
  return { kind: 'snback', id: 'snthink', toc: '사상가 한눈에', head: '사상가 한눈에', html: head('snthink', '사상가 한눈에', `${esc(full.subject)} · 단원 순서`) + rows.join('') };
}

// ── 뒤쪽 ②: 자료 읽기 기술 모음 ──
function skillsPage(full) {
  const vol = full.book;
  const list = SKILLS.filter((s) => s.where[vol]);
  const rows = [row(`<div class="snx-intro"><p>그래프·지도·표 자료를 읽을 때 되풀이해 쓰는 규칙을 모았다. 문항이 막히면 자료의 <b>종류</b>부터 확인하고 아래 규칙을 대어 본다. 숫자 예는 연습용으로 만든 값이며, 실제 통계를 쓴 곳은 출처를 적었다.</p></div>`)];
  list.forEach((s, i) => {
    const ex = typeof s.ex === 'object' ? s.ex[vol] : s.ex;
    rows.push(row(`<div class="snx-sk"><div class="snx-sk-h"><span class="snx-sk-n">${two(i + 1)}</span><b>${inl(s.name)}</b><span class="snx-sk-w">쓰는 곳 ${inl(s.where[vol])}</span></div>
      <div class="snx-sk-b"><p>${inl(s.rule)}</p><p class="snx-sk-ex"><span>예</span>${inl(ex)}</p></div></div>`));
  });
  const C = COUNTRY;
  rows.push(groupHead('표', C.title, '자료에 전체 규모가 없을 때'), row(`<table class="snx-t snx-ct"><colgroup><col style="width:22%"><col style="width:26%"><col style="width:26%"><col></colgroup>
    <thead><tr>${C.head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${C.rows.map((r) => `<tr>${r.map((c, k) => {
      const o = c && typeof c === 'object' ? c : { text: c };
      return `<${k ? 'td' : 'th'}${o.cls ? ` class="${o.cls}"` : ''}>${inl(o.text)}</${k ? 'td' : 'th'}>`;
    }).join('')}</tr>`).join('')}</tbody></table>
    <p class="snx-note">${inl(C.note)}</p><p class="snx-src2">${esc(C.src)}</p>`));
  return { kind: 'snback', id: 'snskill', toc: '자료 읽기 기술 모음', head: '자료 읽기 기술 모음', html: head('snskill', '자료 읽기 기술 모음', `${list.length}가지 규칙 · 나라 규모 표`) + rows.join('') };
}

// 통합본 앞뒤에 넣을 부분: { front: [...], back: [...] } (각각 { kind, id, toc, head, html })
export function snExtras(full, prep) {
  // 앞쪽 '2028 수능 예시문항 한눈에'(sn39)는 강사 요청(2026-12-13)으로 뺐다. 다시 넣으려면 front: [sn39(full, prep)]
  return { front: [], back: [thinkersPage(full, prep), skillsPage(full)].filter(Boolean) };
}
