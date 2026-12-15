// 브라우저 안에서 실행되는 "쪽 나누기" 스크립트
//
// #source 안의 블록(.row)을 하나씩 A4 쪽(.page)에 옮겨 담는다.
//   쪽(.page) 안에는 위에서 아래로 "영역(.region)"이 쌓이고, 영역마다 단(.slot) 수가 다를 수 있다.
//   (예: 개념 확인은 1단, 바로 아래 이어지는 수능형 문제는 2단)
//
// 묶음 규칙
//   data-keep="next"  제목·안내문: 다음 블록과 늘 같은 쪽에 놓는다.
//   data-keep="card"  사상가 카드 조각: 카드 전체를 한 쪽에 통째로 놓는다.
//                     카드가 한 쪽보다 클 때만 조각(핵심 주장 / 원전 읽기 / 기출 선지) 경계에서 나눈다.
// 넘칠 때 순서
//   1) 간격을 조금 줄여(.tight) 들어가면 그대로 둔다.
//   2) 아니면 묶음째 다음 단(또는 다음 쪽)으로 넘긴다.
// 다 나눈 뒤(마무리)
//   - 쪽 아래 남는 공간이 작으면 블록 사이 간격을 고르게 늘리고, 크면 '정리 노트' 칸으로 채운다.
//   - 2단 부분(수능형 문제·정답)의 마지막 쪽은 두 단 높이를 비슷하게 맞춘다.
// 끝나면 window.PAGINATED = true, 문제가 있으면 window.WARN 에 기록한다.
(function () {
  const L = window.LAYOUT || {};
  const book = document.getElementById('book');
  const src = document.getElementById('source');
  const WARN = (window.WARN = []);
  const MM = 96 / 25.4; // 1mm = 3.78px
  let pageNo = 0;

  function newPage(sec) {
    pageNo += 1;
    const el = document.createElement('div');
    el.className = `page page-${sec.dataset.kind} ${pageNo % 2 ? 'odd' : 'even'}`;
    if (sec.dataset.tab) el.dataset.ch = sec.dataset.tab; // 대단원 번호 → 대단원 색(시안 D)
    el.innerHTML = `
      <div class="edge-tab"><span>${sec.dataset.tab || ''}</span></div>
      <header class="page-head"><span class="ph-left">${sec.dataset.headLeft || ''}</span><span class="ph-right">${sec.dataset.headRight || ''}</span></header>
      <div class="page-body"></div>
      <footer class="page-foot"><div class="strip empty"><span class="strip-label">빈칸 정답</span><span class="strip-list"></span></div><div class="folio"><span>${pageNo}</span></div></footer>`;
    book.appendChild(el);
    return { el, body: el.querySelector('.page-body'), region: null, slots: [], i: 0, blankStart: 0 };
  }

  // 영역이 실제로 내용을 채운 아래 끝 위치 (머리 + 가장 긴 단)
  function usedBottom(region) {
    let bottom = region.querySelector('.region-top').getBoundingClientRect().bottom;
    for (const s of region.querySelectorAll('.slot')) {
      const last = s.lastElementChild;
      if (last) bottom = Math.max(bottom, last.getBoundingClientRect().bottom);
    }
    return bottom;
  }
  const roomLeft = (pg) => pg.body.getBoundingClientRect().bottom - usedBottom(pg.region);

  function addRegion(pg, sec, top, soft) {
    const kind = sec.dataset.kind;
    const n = L[kind] || 1;
    if (pg.region) {
      // 앞 영역은 내용 높이로 고정하고, 새 영역이 남은 자리를 쓴다.
      const h = usedBottom(pg.region) - pg.region.getBoundingClientRect().top;
      pg.region.style.flex = 'none';
      pg.region.style.height = `${h}px`;
    } else if (top) {
      pg.el.classList.add('first');
    }
    const r = document.createElement('div');
    r.className = `region region-${kind} cols-${n}`;
    if (soft) r.dataset.soft = '1';
    r.innerHTML = `<div class="region-top"></div><div class="region-slots">${'<div class="slot"></div>'.repeat(n)}</div>`;
    if (top) r.querySelector('.region-top').appendChild(top);
    pg.body.appendChild(r);
    pg.region = r;
    pg.slots = [...r.querySelectorAll('.slot')];
    pg.i = 0;
  }

  // 이어 붙였던 영역이 텅 비었으면 되돌린다 (제목만 덩그러니 남지 않게)
  function undoSoftRegion(pg) {
    const top = pg.region.querySelector('.region-top > .top');
    pg.region.remove();
    const prev = pg.body.lastElementChild;
    prev.style.flex = '';
    prev.style.height = '';
    pg.region = prev;
    return top;
  }

  // 이 쪽의 빈칸에 번호를 매기고 정답 띠를 다시 쓴다.
  function refreshStrip(pg) {
    const blanks = [...pg.el.querySelectorAll('.page-body .blank')];
    blanks.forEach((b, k) => (b.querySelector('.bn').textContent = pg.blankStart + k + 1));
    pg.el.querySelector('.strip-list').innerHTML = blanks
      .map((b, k) => `<span class="sa"><i>${pg.blankStart + k + 1}</i>${b.dataset.ans}</span>`)
      .join('');
    pg.el.querySelector('.strip').classList.toggle('empty', blanks.length === 0);
    return blanks.length;
  }

  const overflow = (pg) => pg.slots.some((s) => s.scrollHeight > s.clientHeight + 1);
  // 쪽 하나를 통째로 쓸 때의 단 높이 (머리 없는 새 쪽 기준)
  const fullHeight = (pg) => pg.body.clientHeight;
  const groupHeight = (g) => g[g.length - 1].getBoundingClientRect().bottom - g[0].getBoundingClientRect().top;

  // 묶음 나누기: keep="next"(제목)와 keep="card"(카드 조각)로 이어진 줄을 한 묶음으로
  function makeGroups(rows, keeps) {
    const groups = [];
    for (let k = 0; k < rows.length; k++) {
      const g = [rows[k]];
      while (keeps.includes(g[g.length - 1].dataset.keep) && k + 1 < rows.length) g.push(rows[++k]);
      groups.push(g);
    }
    return groups;
  }

  let pg = null;

  // 다음 단으로, 단이 없으면 새 쪽으로
  function advance(sec) {
    const kind = sec.dataset.kind;
    pg.i += 1;
    if (pg.i < pg.slots.length) return;
    let carryTop = null;
    if (pg.region.dataset.soft && pg.slots.every((s) => !s.children.length)) carryTop = undoSoftRegion(pg);
    const next = pg.blankStart + refreshStrip(pg);
    pg = newPage(sec);
    pg.blankStart = kind === 'concept' ? next : 0; // 빈칸 번호는 개념 부분 안에서 이어진다
    addRegion(pg, sec, carryTop, false);
  }

  // 간격을 조금 줄여서 들어가는지 본다. 안 들어가면 원래대로.
  function tryTight() {
    if (pg.el.classList.contains('tight')) return false;
    pg.el.classList.add('tight');
    if (!overflow(pg)) return true;
    pg.el.classList.remove('tight');
    return false;
  }

  function place(g, sec, canSplit) {
    for (;;) {
      const slot = pg.slots[pg.i];
      const wasEmpty = slot.children.length === 0;
      const lastEl = slot.lastElementChild;
      const room0 = slot.getBoundingClientRect().bottom - (lastEl ? lastEl.getBoundingClientRect().bottom : slot.getBoundingClientRect().top);
      g.forEach((r) => slot.appendChild(r));
      refreshStrip(pg);
      if (!overflow(pg)) return;
      if (tryTight()) return;

      // 카드가 한 쪽보다 크면 조각 경계에서 나눈다 (지금 단에 들어가는 조각부터 채운다)
      // LAYOUT.cardSplitMin(시안 M·N): 카드를 통째로 넘기면 지금 단 아래가 이만큼(쪽 높이 비율) 넘게 비는 경우에도 나눈다(2026-12-12)
      const bigHole = L.cardSplitMin && room0 > fullHeight(pg) * L.cardSplitMin;
      if (canSplit && g.length > 1 && (wasEmpty || groupHeight(g) > fullHeight(pg) || bigHole)) {
        g.forEach((r) => r.remove());
        refreshStrip(pg);
        for (const sg of makeGroups(g, ['next'])) place(sg, sec, false);
        return;
      }
      if (wasEmpty && !pg.region.dataset.soft) {
        // 시안 M·N(LAYOUT.noClip): 단원 첫 쪽처럼 위에 첫머리가 있어 단이 짧을 뿐이고 묶음이 쪽 전체 높이에는 들어가면,
        // 잘린 채 두지 않고 다음 쪽으로 넘긴다(2026-12-12)
        if (L.noClip && slot.clientHeight < fullHeight(pg) * 0.85 && groupHeight(g) < fullHeight(pg) * 0.95) {
          g.forEach((r) => r.remove());
          refreshStrip(pg);
          advance(sec);
          continue;
        }
        WARN.push(`${sec.dataset.kind} ${pageNo}쪽: 블록이 한 단보다 큽니다 (${g[0].className})`);
        return;
      }
      g.forEach((r) => r.remove());
      refreshStrip(pg);
      advance(sec);
    }
  }

  // 양면 인쇄: 간지처럼 오른쪽(홀수) 쪽에서 시작해야 하는 부분 앞에 메모 쪽을 끼운다.
  function fillerPage() {
    const p = newPage({ dataset: { kind: 'filler', tab: '', headLeft: '', headRight: '' } });
    p.body.innerHTML = `<div class="filler">${memoHtml('메모', '공부하면서 떠오른 생각, 질문, 다시 볼 내용을 자유롭게 적어 보자.')}</div>`;
  }

  function run() {
    for (const sec of [...src.children]) {
      const kind = sec.dataset.kind;
      if (sec.dataset.odd && pageNo % 2 === 1) fillerPage(); // 오른쪽 쪽에서 시작
      if (sec.dataset.even && pageNo % 2 === 0) fillerPage(); // 왼쪽 쪽에서 시작
      const n = L[kind] || 1;
      let top = sec.querySelector(':scope > .top');
      if (top) top.remove();

      // 새 쪽에서 시작할까, 앞 쪽에 이어 붙일까? (LAYOUT.soft 에 적힌 부분만 이어 붙인다)
      let placed = false;
      if (pg && (L.soft || []).includes(kind) && !sec.dataset.nosoft) { // data-nosoft: 언제나 새 쪽에서 시작
        // softRegion: 앞이 두 단이면 두 단 높이를 먼저 맞춘 뒤 남은 자리를 잰다(왼쪽 단부터 채워 꽉 찬 것처럼 보이지 않게)
        if ((L.softRegion || []).includes(kind) && pg.slots.length === 2) balance(pg.region);
        const cur = pg.slots[pg.i];
        const curLast = cur.lastElementChild;
        const curRoom = cur.getBoundingClientRect().bottom - (curLast ? curLast.getBoundingClientRect().bottom : cur.getBoundingClientRect().top);
        const sameCols = pg.slots.length === n && !pg.region.style.height;
        // LAYOUT.softRegion에 적힌 부분은 앞 단에 이어 담지 않고, 같은 쪽 아래에 쪽 폭 전체의 새 영역으로 시작한다
        // (예: 두 단 개념 확인 뒤의 '수능형 문제' 띠가 반쪽 폭으로 끼지 않게)
        const ownRegion = (L.softRegion || []).includes(kind);
        if (sameCols && !ownRegion && (pg.i < n - 1 || curRoom > cur.clientHeight * (L.softMin || 0.28))) {
          // 단 수가 같고 다음 단이 비어 있으면, 그 단에 제목부터 이어서 담는다.
          if (top) {
            const r = document.createElement('div');
            r.className = 'row row-top';
            r.dataset.keep = 'next';
            r.appendChild(top);
            sec.insertBefore(r, sec.firstChild);
          }
          if (curRoom < cur.clientHeight * (L.softMin || 0.28)) pg.i += 1; // 지금 단이 거의 찼으면 다음 단부터
          placed = true;
        } else if (roomLeft(pg) > pg.body.clientHeight * (L.softMin || 0.28)) {
          addRegion(pg, sec, top, true);
          placed = true;
        }
      }
      if (!placed) {
        pg = newPage(sec);
        addRegion(pg, sec, top, false);
      }

      const rows = [...sec.children].filter((x) => x.classList.contains('row'));
      for (const g of makeGroups(rows, ['next', 'card'])) place(g, sec, true);
      pg.region.dataset.end = '1'; // 이 부분이 끝난 영역 (마무리에서 단 높이 맞추기)
    }
    src.remove();
    finish();
    window.PAGES = pageNo;
    window.PAGINATED = true;
  }

  // ── 마무리 ─────────────────────────────────────
  const slotRoom = (s) => {
    const last = s.lastElementChild;
    return s.getBoundingClientRect().bottom - (last ? last.getBoundingClientRect().bottom : s.getBoundingClientRect().top);
  };

  // 2단 영역의 마지막 쪽: 줄 순서는 그대로 두고 두 단의 높이가 비슷해지도록 나눈다.
  function balance(region) {
    const slots = [...region.querySelectorAll('.slot')];
    if (slots.length !== 2) return;
    const rows = slots.flatMap((s) => [...s.children]);
    if (rows.length < 2 || !slots[1].children.length && rows.length < 2) return;
    const top = slots[0].getBoundingClientRect().top;
    const height = (s) => (s.lastElementChild ? s.lastElementChild.getBoundingClientRect().bottom - top : 0);
    const fits = () => slots.every((s) => s.scrollHeight <= s.clientHeight + 1);
    const putAt = (k) => rows.forEach((r, i) => slots[i < k ? 0 : 1].appendChild(r));
    const original = rows.findIndex((r) => r.parentElement === slots[1]);
    let best = null;
    for (let k = 1; k < rows.length; k++) {
      if (rows[k - 1].dataset.keep === 'next') continue; // 제목만 왼쪽 단 아래에 남지 않게
      putAt(k);
      if (!fits()) continue;
      const score = Math.max(height(slots[0]), height(slots[1]));
      if (!best || score < best.score - 1) best = { k, score };
    }
    putAt(best ? best.k : original < 0 ? rows.length : original);
  }

  const PROMPTS = {
    concept: ['이 쪽의 핵심 개념을 키워드로 다시 적어 보자.', '헷갈린 내용과 다시 볼 쪽수를 적어 두자.', '수능 자료로 나오면 무엇부터 볼지 적어 보자.'],
    check: ['틀린 문항 번호와 헷갈린 이유를 적어 두자.'],
    exam: ['틀린 문제 번호, 헷갈린 선지, 다시 볼 개념을 적어 두자.'],
    answers: ['틀린 문제 번호, 헷갈린 선지, 다시 볼 개념을 적어 두자.'],
  };
  // LAYOUT.memoPrompt === false 면 칸 이름 옆 회색 안내 문구를 넣지 않는다(개념서, 2026-11 강사 피드백)
  const memoHtml = (label, prompt) =>
    `<div class="memo"><div class="memo-head"><span class="memo-tag">${label}</span>${L.memoPrompt === false ? '' : `<span class="memo-q">${prompt}</span>`}</div><div class="memo-lines"></div></div>`;

  // 2단 영역이 쪽 아래를 많이 남기고 끝나면, 두 단 아래에 쪽 너비의 '오답 노트' 칸을 넣는다.
  function fillWide(page) {
    const regions = [...page.querySelectorAll('.page-body > .region')];
    const region = regions[regions.length - 1];
    if (!region || !region.dataset.end) return;
    const slots = [...region.querySelectorAll('.slot')];
    if (slots.length < 2) return;
    const kind = (region.className.match(/region-(\w+)/) || [])[1];
    if (!PROMPTS[kind]) return;
    const H = page.querySelector('.page-body').clientHeight;
    const room = Math.min(...slots.map(slotRoom));
    // 수능형 문제 끝 쪽은 조금 작은 빈 곳도 '오답 노트'로 채운다(LAYOUT.examMemoMin, 시안 M·N)
    const min = kind === 'exam' && L.examMemoMin ? L.examMemoMin : (L.memoMin || 0.1);
    if (room < H * min) return;
    const box = region.querySelector('.region-slots');
    const used = box.clientHeight - room;
    box.style.flex = 'none';
    box.style.height = `${Math.ceil(used)}px`;
    const memo = document.createElement('div');
    memo.className = 'region-memo';
    const wt = kind === 'exam' && L.wrongTable ? wrongTable(region, room) : '';
    memo.innerHTML = wt || memoHtml((L.memoLabels || {})[kind] || '오답 노트', PROMPTS[kind][0]); // memoLabels: 문제집 MINT는 '풀이 메모'
    if (wt) memo.classList.add('has-wt');
    region.appendChild(memo);
  }

  // 수능형 문제가 끝나는 쪽의 빈 곳: 줄 칸 대신 '오답 분석표'(문항마다 난이도·다시 볼 개념·유형·채점·틀린 까닭)
  // LAYOUT.wrongTable(시안 M·N)일 때만, 그 단원 문항이 모두 들어갈 만큼 공간이 있을 때만 쓴다(2026-12-12).
  function wrongTable(region, room) {
    const mine = [...region.querySelectorAll('.row-q[data-qid]')];
    if (!mine.length) return '';
    const unit = mine[mine.length - 1].dataset.qid.split('-')[0];
    const seen = new Set();
    const qs = [...document.querySelectorAll('.row-q[data-qid]')].filter((r) => {
      const id = r.dataset.qid;
      if (id.split('-')[0] !== unit || seen.has(id) || !r.querySelector('.q-no')) return false;
      seen.add(id); return true;
    });
    const mm = 96 / 25.4;
    if (!qs.length || room < (24 + qs.length * 7.2) * mm) return '';
    const txt = (el) => (el ? el.textContent.trim() : '');
    const rows = qs.map((r) => {
      const cc = r.querySelector('.q2-cc');
      const pg = cc && cc.querySelector('[data-pg]');
      const ccName = cc ? [...cc.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim() : '';
      return `<tr><td class="wt-no">${txt(r.querySelector('.q-no'))}</td><td class="wt-lv">${txt(r.querySelector('.q2-lv em'))}</td>`
        + `<td class="wt-cc">${ccName}${pg ? ` <span class="wt-pg"><i data-pg="${pg.dataset.pg}">00</i>쪽</span>` : ''}</td><td class="wt-ty">${txt(r.querySelector('.q2-type'))}</td>`
        + `<td class="wt-ox"><span>O</span><span>X</span></td><td class="wt-why"></td><td class="wt-day"></td></tr>`;
    }).join('');
    return `<div class="wt"><div class="memo-head"><span class="memo-tag">오답 분석표</span></div>`
      + `<table class="wt-tbl"><colgroup><col style="width:6.5%"><col style="width:7.5%"><col style="width:31%"><col style="width:12%"><col style="width:10.5%"><col><col style="width:9.5%"></colgroup>`
      + `<thead><tr><th>번호</th><th>난이도</th><th>다시 볼 개념</th><th>유형</th><th>채점</th><th>틀린 까닭 · 헷갈린 선지</th><th>다시 푼 날</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }

  // 1단 영역의 남는 공간: 작으면 블록 사이를 고르게 벌리고, 크면 '정리 노트' 칸을 넣는다.
  function fillPage(page, k) {
    const regions = [...page.querySelectorAll('.page-body > .region')];
    const region = regions[regions.length - 1];
    if (!region || region.classList.contains('region-cover')) return;
    const slots = [...region.querySelectorAll('.slot')];
    if (slots.length !== 1) return;
    const slot = slots[0];
    const rows = [...slot.children];
    if (!rows.length) return;
    const H = page.querySelector('.page-body').clientHeight;
    const room = slotRoom(slot);
    const kind = (region.className.match(/region-(\w+)/) || [])[1];

    if (room >= H * (L.memoMin || 0.1) && PROMPTS[kind]) {
      const tk = [...slot.querySelectorAll('.row-tk[data-tk]')].pop();
      const prompt = tk && kind === 'concept'
        ? `${tk.dataset.tk} — 핵심 주장을 내 말로 한두 줄 정리해 보자.`
        : PROMPTS[kind][k % PROMPTS[kind].length];
      const memo = document.createElement('div');
      memo.className = 'row row-memo';
      memo.innerHTML = `<div class="main">${memoHtml('정리 노트', prompt)}</div>`;
      slot.appendChild(memo);
      const gap = memo.getBoundingClientRect().top - rows[rows.length - 1].getBoundingClientRect().bottom;
      memo.style.height = `${Math.floor(room - gap - 1)}px`;
      return;
    }
    // 묶음이 시작되는 줄 앞 간격만 늘린다 (제목과 본문, 카드 조각 사이는 그대로)
    const starts = rows.filter((r, i) => i > 0 && !rows[i - 1].dataset.keep);
    if (!starts.length || room < 2 * MM) return;
    const extra = Math.min(room / starts.length, (L.spreadMax || 6) * MM) - 0.5;
    for (const r of starts) r.style.marginTop = `${parseFloat(getComputedStyle(r).marginTop) + extra}px`;
  }

  // 개념서(LAYOUT.keepTerms): 문제 속 표의 짧은 칸(nw 표시)이 두 줄로 꺾였으면 한 줄로 묶어 본다.
  // 표가 상자보다 넓어지거나 단이 넘치면 그 칸은 되돌린다(2026-11 강사 피드백 — 개념어가 쪼개지지 않게).
  function keepTerms() {
    if (!L.keepTerms) return;
    const lines = (el) => {
      const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      const mids = []; let lh = 0;
      for (let n = w.nextNode(); n; n = w.nextNode()) {
        if (!n.textContent.trim()) continue;
        const r = document.createRange(); r.selectNodeContents(n);
        for (const x of r.getClientRects()) if (x.width > 1) { mids.push(x.top + x.height / 2); lh = Math.max(lh, x.height); }
      }
      mids.sort((a, b) => a - b);
      let k = mids.length ? 1 : 0;
      for (let i = 1; i < mids.length; i++) if (mids[i] - mids[i - 1] > lh * 0.6) k++;
      return k;
    };
    // 한 표 안의 꺾인 칸을 한꺼번에 묶어 보고, 넘치면 모두 되돌린다(일부만 묶으면 칸 너비가 들쭉날쭉해짐)
    document.querySelectorAll('.page .q-data table.tbl').forEach((t) => {
      const box = t.parentElement, slot = t.closest('.slot');
      const cells = [...t.querySelectorAll('.nw')].filter((x) => lines(x) > 1);
      if (!cells.length) return;
      cells.forEach((c) => c.classList.add('nwx'));
      // 칸 너비를 고정한 표(MINT의 widths, table-layout: fixed)는 표가 넓어지지 않고 글자가 칸 밖으로 삐져나오므로 칸마다도 본다
      const bad = t.getBoundingClientRect().width > box.getBoundingClientRect().width + 1 || (slot && slot.scrollHeight > slot.clientHeight + 1)
        || cells.some((c) => c.scrollWidth > c.clientWidth + 1);
      if (bad) cells.forEach((c) => c.classList.remove('nwx'));
    });
  }

  function finish() {
    document.querySelectorAll('.region[data-end]').forEach((r) => {
      if (r === r.parentElement.lastElementChild) balance(r);
      else if (r.style.height && r.querySelectorAll('.slot').length === 2) {
        // 아래에 다음 부분이 이어 붙은 2단 영역: 두 단을 맞춘 뒤 높이를 다시 줄인다
        balance(r);
        r.style.height = `${Math.ceil(usedBottom(r) - r.getBoundingClientRect().top)}px`;
      }
    });
    keepTerms();
    [...document.querySelectorAll('.page')].forEach((p, k) => { fillPage(p, k); fillWide(p); });
    // 차례·간지·학습 계획표의 쪽 번호 채우기
    document.querySelectorAll('[data-pg]').forEach((el) => {
      const t = document.getElementById(el.dataset.pg);
      const p = t && t.closest('.page');
      if (!p) WARN.push(`쪽 번호를 찾지 못함: ${el.dataset.pg}`);
      el.textContent = p ? p.querySelector('.folio span').textContent : '';
    });
    // 쪽 범위: data-pgr="시작id|끝id" → 시작 쪽 ~ (끝 id가 있는 쪽 - 1)
    document.querySelectorAll('[data-pgr]').forEach((el) => {
      const [a, b] = el.dataset.pgr.split('|').map((id) => {
        const p = document.getElementById(id)?.closest('.page');
        return p ? +p.querySelector('.folio span').textContent : null;
      });
      if (!a || !b) WARN.push(`쪽 범위를 찾지 못함: ${el.dataset.pgr}`);
      let end = b - 1; // 끝에 끼워 넣은 메모 쪽은 범위에서 뺀다
      const all = document.querySelectorAll('.page');
      while (end > a && all[end - 1].classList.contains('page-filler')) end -= 1;
      el.textContent = a && b ? `${a}~${end}` : '';
    });
  }

  // 글꼴을 먼저 모두 불러와야 높이를 정확히 잴 수 있다.
  const text = src.textContent;
  const fonts = [
    '400 10pt "Pretendard Variable"', '700 10pt "Pretendard Variable"',
    '400 10pt "Noto Serif KR"', '600 10pt "Noto Serif KR"', '400 10pt "Nanum Pen Script"',
    '400 10pt "Hahmlet Variable"', '600 10pt "Hahmlet Variable"', // 시안 E (없으면 건너뜀)
    '400 10pt "KoPubWorld Dotum"', '700 10pt "KoPubWorld Dotum"', '400 10pt "KoPubWorld Batang"', '700 10pt "KoPubWorld Batang"', // 시안 H
    '400 10pt "Noto Sans KR Variable"', '700 10pt "Noto Sans KR Variable"', '900 10pt "Noto Sans KR Variable"', // 시안 I
    '600 10pt "Barlow Semi Condensed"', '700 10pt "Barlow Semi Condensed"',
    // 디자인 후보 J·K·L(2026-12-12)
    '400 10pt "SCDream"', '700 10pt "SCDream"', '700 10pt "GmarketSans"', '400 10pt "Paperlogy"', '700 10pt "Paperlogy"', '800 10pt "Paperlogy"', // 700 = MINT 크리스털 겉모습 제목(2026-12-15: 안 불러오면 빌드마다 핵심 개념 쪽 줄바꿈이 달라짐)
    '400 10pt "Gothic A1"', '700 10pt "Gothic A1"', '800 10pt "Nanum Myeongjo"', '400 10pt "Jua"',
    // 문제 글꼴 후보(qf=, 2026-12-12)
    '300 10pt "KoPubWorld Batang"', // 시험지 글자(수능판·MINT 수능반 문제 = KoPub 바탕 Light, 2026-12-14) — 미리 안 불러오면 쪽 나눌 때 높이를 크게 잼
    '400 10pt "마루 부리"', '700 10pt "마루 부리"', '400 10pt "HANBatang"', '400 10pt "LINE Seed TT"', '700 10pt "LINE Seed TT"', '400 10pt "Gmarket Disp"', // 혼합 시안 M
    // 시안 P·Q·R(2026-12-14): 본문·제목·시험지 글꼴, 간지 글꼴 — 빠지면 늦게 불러와져 쪽 높이를 잘못 잰다
    '400 10pt "R Sans"', '700 10pt "R Sans"', '800 10pt "R Disp"', '600 10pt "R Semi"', '800 10pt "Q Disp"', '600 10pt "Q Semi"',
    '400 10pt "Black Han Sans"', '400 10pt "Nanum Myeongjo"', '700 10pt "Nanum Myeongjo"', '300 10pt "KoPubWorld Batang"',
    '400 10pt "MMaru"', '700 10pt "MMaru"', '400 10pt "MPaper"', '700 10pt "MPaper"',
  ];
  Promise.all(fonts.map((f) => document.fonts.load(f, text).catch(() => null)))
    .then(() => document.fonts.ready)
    .then(run);
})();
