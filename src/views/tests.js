// 강사 관리 > 주간 테스트
// 종이 시험의 문항 정보(정답·배점·단원·난이도·유형·핵심 개념)를 넣고, 학생 답을 입력하면
// 문항별 정답률, 단원·유형·난이도별 분석, 학생별 강점·보완점을 만들어 학부모 리포트로 보냅니다.
// 시험 문서(tests)는 강사만 읽고 쓸 수 있고, 학생에게는 자기 결과 요약만 reports/{uid} 에 공개합니다.
import {
  doc, setDoc, updateDoc, deleteDoc, addDoc, collection, writeBatch, deleteField,
} from 'firebase/firestore';
import { db } from '../firebase.js';
import {
  S, refresh, schoolName, teacherName, appTitle, activeSchools,
} from '../store.js';
import { html } from '../lib/html.js';
import { drafts } from '../lib/drafts.js';
import {
  toast, copyText, todayKey, prettyDate, clampNumber,
} from '../lib/util.js';
import { unitList } from '../lib/daily.js';
import {
  LEVELS, TYPES, parseItemLines, parseStudentAnswers, answersToText, analyzeTest, studentReport,
  itemKind, itemCredit, normAnswer, shortUnit, totalPoints, hasAnswers, answerCount,
} from '../lib/testAnalysis.js';
import { activityOf, activityText, loadDashboard } from './dashboard.js';

const approved = () => S.t.users.filter((u) => u.status === 'approved');
const tests = () => S.t.tests || [];
export const currentTest = () => tests().find((t) => t.id === S.ui.testId) || null;

// 시험을 본 반 학생 (반을 옮긴 학생도 답이 있으면 포함)
function rosterOf(test) {
  return approved().filter((u) => !test.schoolId || u.schoolId === test.schoolId || hasAnswers(test.answers?.[u.id]));
}

function itemPrompt() {
  const units = unitList(S.quizzes, S.cards);
  return `첨부한 통합사회 시험지(정답 포함)를 문항별로 분석해 줘.
아래 형식으로 한 문항에 한 줄씩, 코드 블록 안에만 출력하고 다른 설명은 쓰지 마.
번호 | 정답 | 배점 | 단원 | 난이도 | 유형 | 핵심 개념

규칙
- 정답: 객관식은 1~5 숫자(복수 정답은 2/4처럼), O/X 문항은 O 또는 X, 서술형·단답형은 서술
- 배점: 시험지에 적힌 점수. 없으면 비워 둬.
- 단원: 아래 목록에서 가장 가까운 것 하나를 그대로 복사
${units.map((u) => `  ${u}`).join('\n')}
- 난이도: 고1 기준 상/중/하
  하 = 교과서 개념을 그대로 묻는 문항
  중 = 개념을 사례에 적용하거나 두 개념을 연결하는 문항
  상 = 그래프·지도·제시문 해석, 여러 조건을 따지는 복합 문항, 헷갈리는 함정 선지가 있는 문항
- 유형: ${TYPES.join(' / ')} 중 하나
- 핵심 개념: 이 문항이 묻는 개념을 20자 이내로 (예: 벤담과 밀의 쾌락 비교)`;
}

// ---------- 화면 조각 ----------
function rulesNotice() {
  if (!S.t.testsError) return '';
  return html`
    <section class="card border-rose-300 bg-rose-50 space-y-2">
      <h2 class="card-title text-rose-700"><i class="fa-solid fa-lock"></i>보안 규칙을 새로 붙여넣어 주세요</h2>
      <p class="text-sm text-rose-800 leading-relaxed">주간 테스트 기능은 강사님만 볼 수 있는 새 저장 공간(tests)을 써요. Firebase 콘솔 → Firestore → <b>규칙</b> 탭에 GitHub의 <b>firestore.rules</b> 내용을 다시 붙여넣고 <b>게시</b>를 누른 뒤 새로고침해 주세요.</p>
    </section>
  `;
}

function guideCard() {
  return html`
    <section class="card space-y-3">
      <h2 class="card-title"><i class="fa-solid fa-circle-info text-indigo-500"></i>이렇게 쓰세요</h2>
      <ol class="text-sm text-slate-600 space-y-1.5 list-decimal pl-5 leading-relaxed">
        <li><b>새 테스트 만들기</b>: 이름·날짜·반·문항 수를 넣어요.</li>
        <li><b>문항 정보</b>: 정답·배점·단원·난이도·유형·핵심 개념을 넣어요. 시험지 PDF를 Claude나 제미나이에 올리고 <b>AI 문항 분석 명령어</b>를 붙여넣으면 한 번에 채울 수 있어요.</li>
        <li><b>학생 답</b>: 학생마다 답을 한 줄로 입력해요. (예: <code class="bg-slate-100 rounded px-1">32415 O4O21</code>)</li>
        <li><b>분석</b>: 문항별 정답률, 많이 고른 오답, 단원·유형·난이도별 약점을 봐요.</li>
        <li><b>학부모 리포트</b>: 학생별 리포트를 인쇄·PDF로 저장하거나 문자용 요약을 복사해요. <b>학생 앱에 공개</b>하면 학생도 자기 분석을 볼 수 있어요.</li>
      </ol>
    </section>
  `;
}

function newTestForm() {
  const classes = activeSchools().map((s) => ({ ...s, count: approved().filter((u) => u.schoolId === s.id).length }));
  const best = [...classes].sort((a, b) => b.count - a.count)[0];
  const n = tests().length + 1;
  const open = S.ui.newTestOpen || !tests().length;
  if (!open) {
    return html`<button type="button" class="btn btn-secondary" data-action="toggle-new-test"><i class="fa-solid fa-plus"></i>새 테스트 만들기</button>`;
  }
  return html`
    <section class="card">
      <div class="flex items-center justify-between gap-2">
        <h2 class="card-title"><i class="fa-solid fa-plus text-indigo-500"></i>새 테스트 만들기</h2>
        ${tests().length ? html`<button type="button" class="btn btn-ghost btn-sm" data-action="toggle-new-test">닫기</button>` : ''}
      </div>
      <form class="mt-4 grid grid-cols-2 sm:grid-cols-6 gap-3 items-end" data-submit="create-test">
        <div class="col-span-2">
          <label class="label" for="nt-title">테스트 이름</label>
          <input class="input" id="nt-title" name="title" maxlength="30" placeholder="${n}주차 주간 테스트" />
        </div>
        <div>
          <label class="label" for="nt-date">날짜</label>
          <input class="input" type="date" id="nt-date" name="date" value="${todayKey()}" />
        </div>
        <div>
          <label class="label" for="nt-school">반</label>
          <select class="input" id="nt-school" name="schoolId">
            ${classes.map((s) => html`<option value="${s.id}" ${best && s.id === best.id ? 'selected' : ''}>${s.name} (${s.count}명)</option>`)}
          </select>
        </div>
        <div>
          <label class="label" for="nt-count">문항 수</label>
          <input class="input" type="number" min="1" max="60" id="nt-count" name="count" value="20" />
        </div>
        <div>
          <label class="label" for="nt-points">기본 배점</label>
          <input class="input" type="number" min="0" max="100" step="0.5" id="nt-points" name="points" value="5" />
        </div>
        <button class="btn btn-primary col-span-2 sm:col-span-6">만들기</button>
      </form>
    </section>
  `;
}

function testPicker() {
  const list = tests();
  if (!list.length) return '';
  return html`
    <div class="flex flex-wrap items-center gap-2">
      <select class="input !w-auto font-semibold" data-change="pick-test" aria-label="테스트 고르기">
        <option value="">테스트 고르기</option>
        ${list.map((t) => html`<option value="${t.id}" ${t.id === S.ui.testId ? 'selected' : ''}>${t.title} · ${prettyDate(t.date)} · ${schoolName(t.schoolId) || '전체'}</option>`)}
      </select>
      <span class="text-xs text-slate-500">${list.length}개</span>
    </div>
  `;
}

const STEPS = [
  ['items', '문항 정보'],
  ['answers', '학생 답'],
  ['analysis', '분석'],
  ['report', '학부모 리포트'],
];

function stepNav(test) {
  const step = S.ui.testStep || 'items';
  const filled = (test.items || []).filter((it) => it.answer).length;
  const answered = rosterOf(test).filter((u) => hasAnswers(test.answers?.[u.id])).length;
  const badge = { items: `${filled}/${(test.items || []).length}`, answers: `${answered}명` };
  return html`
    <div class="seg overflow-x-auto">
      ${STEPS.map(([id, label], i) => html`
        <button type="button" class="seg-btn whitespace-nowrap ${step === id ? 'active' : ''}" data-action="test-step" data-step="${id}"><span class="inline-grid place-items-center w-5 h-5 rounded-full text-[11px] mr-1 ${step === id ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-600'}">${i + 1}</span>${label}${badge[id] ? html` <span class="text-slate-400">${badge[id]}</span>` : ''}</button>`)}
    </div>
  `;
}

function testHeader(test) {
  return html`
    <section class="card space-y-3">
      <div class="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 class="text-lg font-bold">${test.title}</h2>
          <p class="text-sm text-slate-500">${prettyDate(test.date)} · ${schoolName(test.schoolId) || '전체 학생'} · ${(test.items || []).length}문항 · 총 ${totalPoints(test)}점
            ${test.publishedAt ? html` · <span class="text-emerald-600 font-semibold"><i class="fa-solid fa-check"></i> 학생 앱에 공개됨</span>` : ''}</p>
        </div>
        <div class="flex gap-1">
          <button type="button" class="btn btn-ghost btn-sm" data-action="toggle-test-meta"><i class="fa-solid fa-pen"></i>시험 정보</button>
          <button type="button" class="btn btn-ghost btn-sm hover:!text-rose-600" data-action="delete-test" data-id="${test.id}" aria-label="테스트 삭제"><i class="fa-regular fa-trash-can"></i></button>
        </div>
      </div>
      ${S.ui.testMetaOpen ? html`
        <form class="grid grid-cols-2 sm:grid-cols-4 gap-3 items-end" data-submit="save-test-meta">
          <div class="col-span-2">
            <label class="label" for="tm-title-${test.id}">테스트 이름</label>
            <input class="input" id="tm-title-${test.id}" name="title" maxlength="30" value="${test.title}" required />
          </div>
          <div>
            <label class="label" for="tm-date-${test.id}">날짜</label>
            <input class="input" type="date" id="tm-date-${test.id}" name="date" value="${test.date || ''}" />
          </div>
          <div>
            <label class="label" for="tm-school-${test.id}">반</label>
            <select class="input" id="tm-school-${test.id}" name="schoolId">
              <option value="" ${!test.schoolId ? 'selected' : ''}>전체 학생</option>
              ${activeSchools(test.schoolId).map((s) => html`<option value="${s.id}" ${s.id === test.schoolId ? 'selected' : ''}>${s.name}</option>`)}
            </select>
          </div>
          <button class="btn btn-primary col-span-2 sm:col-span-4">저장</button>
        </form>` : ''}
      ${stepNav(test)}
    </section>
  `;
}

// ① 문항 정보
function itemsStep(test) {
  const items = test.items || [];
  const units = unitList(S.quizzes, S.cards);
  const id = (i, k) => `it-${test.id}-${i}-${k}`;
  const unitOptions = (value) => html`
    <option value="" ${!value ? 'selected' : ''}>단원 선택</option>
    ${units.map((u) => html`<option value="${u}" ${u === value ? 'selected' : ''}>${shortUnit(u, 26)}</option>`)}
    ${value && !units.includes(value) ? html`<option value="${value}" selected>${value}</option>` : ''}`;
  return html`
    <section class="card space-y-3 border-indigo-200">
      <h3 class="card-title"><i class="fa-solid fa-robot text-indigo-500"></i>AI로 문항 정보 한 번에 채우기</h3>
      <ol class="text-sm text-slate-600 space-y-1 list-decimal pl-5">
        <li><b>명령어 복사</b>를 누르고, Claude나 제미나이에 <b>시험지 PDF(정답 포함)</b>를 올린 뒤 붙여넣으세요.</li>
        <li>나온 결과(번호 | 정답 | 배점 | …)를 아래 칸에 붙여넣고 <b>채우기</b>를 누르세요. 채운 뒤 표에서 고칠 수 있어요.</li>
      </ol>
      <div class="flex flex-wrap gap-2">
        <button type="button" class="btn btn-secondary btn-sm" data-action="copy-item-prompt"><i class="fa-regular fa-copy"></i>AI 문항 분석 명령어 복사</button>
      </div>
      <form class="space-y-2" data-submit="paste-items">
        <textarea class="input font-mono !text-xs" id="ip-${test.id}" name="rows" rows="5" placeholder="1 | 3 | 5 | Ⅰ-1. 인간, 사회, 환경을 바라보는 다양한 관점 | 하 | 개념 확인 | 시간적 관점&#10;2 | O | 5 | Ⅱ-1. 행복의 기준과 의미 | 상 | 사상가 비교 | 벤담과 밀"></textarea>
        <button class="btn btn-primary btn-sm">붙여넣은 내용으로 채우기</button>
      </form>
      ${S.ui.itemPasteResult ? html`<p class="text-sm whitespace-pre-line ${S.ui.itemPasteResult.ok ? 'text-emerald-700' : 'text-rose-600'}">${S.ui.itemPasteResult.text}</p>` : ''}
    </section>

    <section class="card space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h3 class="card-title"><i class="fa-solid fa-list-ol text-indigo-500"></i>문항 정보 <span class="text-slate-400 font-medium">${items.length}문항 · 총 ${totalPoints(test)}점</span></h3>
        <form class="flex items-center gap-1.5" data-submit="resize-items">
          <label class="text-xs text-slate-500" for="rs-${test.id}">문항 수</label>
          <input class="input !w-20 !py-1" type="number" min="1" max="60" id="rs-${test.id}" name="count" value="${items.length}" />
          <button class="btn btn-secondary btn-sm">바꾸기</button>
        </form>
      </div>
      <p class="text-xs text-slate-500">정답: 객관식은 1~5(복수 정답은 2/4), O/X 문항은 O·X, 서술형은 '서술'이라고 쓰면 학생 답에서 O(맞음)·△(부분)·X(틀림)로 채점해요.</p>
      <datalist id="type-list">${TYPES.map((t) => html`<option value="${t}"></option>`)}</datalist>
      <form class="space-y-3" data-submit="save-items">
        <div class="overflow-x-auto -mx-1 px-1">
          <table class="w-full text-sm min-w-[860px]">
            <thead class="text-xs text-slate-500 text-left">
              <tr><th class="py-1 w-10">번호</th><th class="w-16">정답</th><th class="w-16">배점</th><th>단원</th><th class="w-20">난이도</th><th class="w-32">유형</th><th>핵심 개념</th></tr>
            </thead>
            <tbody>
              ${items.map((it, i) => html`
                <tr class="border-t border-slate-100">
                  <td class="py-1.5 font-semibold text-slate-600">${it.no ?? i + 1}</td>
                  <td class="pr-1"><input class="input !py-1 !px-2 text-center font-semibold" id="${id(i, 'ans')}" name="ans-${i}" value="${it.answer || ''}" maxlength="10" aria-label="${i + 1}번 정답" /></td>
                  <td class="pr-1"><input class="input !py-1 !px-2 text-center" type="number" min="0" max="100" step="0.5" id="${id(i, 'pts')}" name="pts-${i}" value="${it.points ?? ''}" aria-label="${i + 1}번 배점" /></td>
                  <td class="pr-1"><select class="input !py-1 !px-2 !text-xs" id="${id(i, 'unit')}" name="unit-${i}" aria-label="${i + 1}번 단원">${unitOptions(it.unit)}</select></td>
                  <td class="pr-1"><select class="input !py-1 !px-2" id="${id(i, 'lv')}" name="lv-${i}" aria-label="${i + 1}번 난이도">
                    <option value="" ${!it.level ? 'selected' : ''}>-</option>
                    ${LEVELS.map((l) => html`<option value="${l}" ${it.level === l ? 'selected' : ''}>${l}</option>`)}
                  </select></td>
                  <td class="pr-1"><input class="input !py-1 !px-2 !text-xs" list="type-list" id="${id(i, 'type')}" name="type-${i}" value="${it.type || ''}" maxlength="12" aria-label="${i + 1}번 유형" /></td>
                  <td><input class="input !py-1 !px-2 !text-xs" id="${id(i, 'con')}" name="con-${i}" value="${it.concept || ''}" maxlength="40" aria-label="${i + 1}번 핵심 개념" /></td>
                </tr>`)}
            </tbody>
          </table>
        </div>
        <button class="btn btn-primary w-full">문항 정보 저장</button>
      </form>
    </section>
  `;
}

// 채점 미리보기 칸 (초록 맞음, 노랑 부분, 빨강 틀림, 회색 무응답)
function gradeChips(test, answers) {
  return html`
    <div class="flex flex-wrap gap-1">
      ${(test.items || []).map((it, i) => {
        const a = normAnswer(answers[i]);
        const c = itemCredit(it, a);
        const cls = !a ? 'bg-slate-100 text-slate-400' : c >= 1 ? 'bg-emerald-100 text-emerald-800' : c > 0 ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-700';
        return html`<span class="inline-flex flex-col items-center rounded-md ${cls} px-1.5 py-0.5 leading-tight min-w-[2rem]" title="${it.no ?? i + 1}번 정답 ${it.answer}"><span class="text-[10px] opacity-70">${it.no ?? i + 1}</span><b class="text-xs">${a || '·'}</b></span>`;
      })}
    </div>`;
}

// ② 학생 답
function answersStep(test) {
  const roster = rosterOf(test);
  const n = (test.items || []).length;
  if (!(test.items || []).some((it) => it.answer)) {
    return html`<div class="card"><div class="empty">먼저 ① 문항 정보에서 정답을 넣어 주세요.</div></div>`;
  }
  return html`
    <section class="card space-y-4">
      <div>
        <h3 class="card-title"><i class="fa-solid fa-keyboard text-indigo-500"></i>학생 답 입력</h3>
        <p class="card-desc">답을 순서대로 한 줄에 입력하세요. <code class="bg-slate-100 rounded px-1">32415O4</code>처럼 붙여 써도, <code class="bg-slate-100 rounded px-1">3 2 4 1 5 O 4</code>처럼 띄어 써도 돼요. 안 쓴 답은 <b>-</b>, 서술형은 <b>O·△·X</b>(또는 받은 점수). 결시한 학생은 비워 두세요.</p>
      </div>
      <div class="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-1.5">
        <p class="text-xs font-semibold text-slate-500">정답</p>
        <div class="flex flex-wrap gap-1">
          ${(test.items || []).map((it, i) => html`<span class="inline-flex flex-col items-center rounded-md bg-indigo-100 text-indigo-800 px-1.5 py-0.5 leading-tight min-w-[2rem]"><span class="text-[10px] opacity-70">${it.no ?? i + 1}</span><b class="text-xs">${it.kind === 'short' ? '서술' : it.answer || '?'}</b></span>`)}
        </div>
      </div>
      ${roster.length === 0 ? html`<div class="empty">이 반에 승인된 학생이 없어요.</div>` : html`
        <form class="space-y-4" data-submit="save-answers">
          ${roster.map((u) => {
            const fid = `ta-${test.id}-${u.id}`;
            const text = drafts.has(fid) ? drafts.get(fid) : answersToText(test.answers?.[u.id]);
            const arr = parseStudentAnswers(text, n);
            const typed = answerCount(text);
            const g = hasAnswers(arr) ? analyzeTest({ ...test, answers: { [u.id]: arr } }, [u]).students[0] : null;
            return html`
              <div class="space-y-2">
                <div class="flex flex-wrap items-center gap-2">
                  <label class="font-semibold w-20 shrink-0" for="${fid}">${u.name}</label>
                  <input class="input flex-1 font-mono tracking-wider" id="${fid}" name="${u.id}" value="${answersToText(test.answers?.[u.id])}" placeholder="학생 답 (${n}개)" data-input="ans-preview" autocomplete="off" />
                  <span class="text-sm tabular-nums w-28 text-right ${g ? 'text-indigo-700 font-bold' : 'text-slate-400'}">${g ? `${g.earned}/${g.total}점` : '미입력'}</span>
                </div>
                ${String(text || '').trim() ? html`
                  ${typed !== n ? html`<p class="text-xs text-amber-700"><i class="fa-solid fa-triangle-exclamation"></i> 입력한 답 ${typed}개 / 문항 ${n}개 — 빠진 답이 없는지 확인해 주세요.</p>` : ''}
                  ${gradeChips(test, arr)}` : ''}
              </div>`;
          })}
          <button class="btn btn-primary w-full">학생 답 저장</button>
        </form>
      `}
    </section>
  `;
}

const rateColor = (r) => (r === null ? 'bg-slate-200' : r >= 80 ? 'bg-emerald-500' : r >= 50 ? 'bg-amber-400' : 'bg-rose-500');

function rateBar(label, rate, sub = '') {
  return html`
    <li class="space-y-1">
      <div class="flex justify-between gap-2 text-sm"><span class="truncate">${label}</span><span class="tabular-nums font-semibold shrink-0">${rate === null ? '-' : `${rate}%`}${sub ? html` <span class="text-xs text-slate-400 font-normal">${sub}</span>` : ''}</span></div>
      <div class="h-2 rounded-full bg-slate-100 overflow-hidden"><div class="h-full rounded-full ${rateColor(rate)}" style="width:${rate || 0}%"></div></div>
    </li>`;
}

function groupCard(title, icon, rows) {
  const list = rows.filter((r) => r.key !== '미분류' || rows.length === 1);
  return html`
    <section class="card space-y-3">
      <h3 class="card-title"><i class="fa-solid ${icon} text-indigo-500"></i>${title}</h3>
      ${list.length === 0 ? html`<div class="empty">문항 정보에 입력된 내용이 없어요.</div>` : html`
        <ul class="space-y-2.5">${list.map((r) => rateBar(shortUnit(r.key, 30), r.rate, `${r.count}문항`))}</ul>`}
    </section>`;
}

function distText(dist) {
  return Object.entries(dist).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}${v > 1 ? `×${v}` : ''}`).join(', ');
}

// ③ 분석
function analysisStep(test) {
  const a = analyzeTest(test, rosterOf(test));
  if (!a.n) return html`<div class="card"><div class="empty">② 학생 답을 입력하면 분석이 나와요.</div></div>`;
  const tile = (label, value, sub) => html`
    <div class="rounded-xl bg-slate-50 border border-slate-200 p-3"><p class="text-xs text-slate-500">${label}</p><p class="text-xl font-bold tabular-nums">${value}</p>${sub ? html`<p class="text-xs text-slate-400">${sub}</p>` : ''}</div>`;
  const hard = a.items.filter((it) => it.rate !== null && it.rate < 50).sort((x, y) => x.rate - y.rate);
  return html`
    <section class="card space-y-4">
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
        ${tile('응시', `${a.n}명`, `${rosterOf(test).length}명 중`)}
        ${tile('반 평균', `${a.avgPct}점`, `${a.avgEarned}/${a.total}점`)}
        ${tile('최고', `${a.maxPct}점`, '100점 환산')}
        ${tile('최저', `${a.minPct}점`, '100점 환산')}
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <button type="button" class="btn btn-primary" data-action="publish-test" ${S.ui.busy ? 'disabled' : ''}><i class="fa-solid fa-paper-plane"></i>${test.publishedAt ? '학생 앱에 다시 공개 (성적 갱신)' : '학생 앱에 공개 + 성적 반영'}</button>
        <span class="text-xs text-slate-500">학생은 자기 점수·분석만 볼 수 있어요. 성적 그래프(학생·성적 탭)에도 100점 환산 점수로 들어가요.</span>
      </div>
    </section>

    <section class="card space-y-3">
      <h3 class="card-title"><i class="fa-solid fa-table-cells text-indigo-500"></i>학생별 채점표</h3>
      <div class="overflow-x-auto">
        <table class="text-sm border-separate border-spacing-0.5">
          <thead><tr class="text-xs text-slate-500">
            <th class="text-left pr-2 font-medium">이름</th><th class="pr-2 font-medium">점수</th><th class="pr-2 font-medium">등수</th>
            ${a.items.map((it) => html`<th class="font-medium w-7">${it.no}</th>`)}
          </tr></thead>
          <tbody>
            ${a.students.map((s) => html`<tr>
              <td class="pr-2 font-semibold whitespace-nowrap">${s.name}</td>
              <td class="pr-2 tabular-nums whitespace-nowrap">${s.pct}점</td>
              <td class="pr-2 tabular-nums text-center">${s.rank}</td>
              ${s.rows.map((r) => html`<td class="text-center text-xs rounded ${r.credit >= 1 ? 'bg-emerald-100 text-emerald-700' : r.credit > 0 ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-700 font-bold'}">${r.credit >= 1 ? '○' : r.ans || '-'}</td>`)}
            </tr>`)}
            <tr class="text-xs text-slate-500"><td class="pr-2">정답률</td><td></td><td></td>
              ${a.items.map((it) => html`<td class="text-center tabular-nums ${it.rate < 50 ? 'text-rose-600 font-bold' : ''}">${it.rate}</td>`)}
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    ${hard.length ? html`
      <section class="card space-y-3 border-rose-200">
        <h3 class="card-title"><i class="fa-solid fa-chalkboard-user text-rose-500"></i>다음 수업에서 다시 짚을 문항 <span class="text-slate-400 font-medium">정답률 50% 미만</span></h3>
        <ul class="space-y-2">
          ${hard.map((it) => html`
            <li class="rounded-xl bg-rose-50/60 border border-rose-200 px-3 py-2 text-sm flex flex-wrap gap-x-3 gap-y-1">
              <b>${it.no}번</b><span>${it.concept || '핵심 개념 미입력'}</span>
              <span class="text-slate-500">${shortUnit(it.unit, 20)} · ${it.type || '유형 미입력'} · 난이도 ${it.level || '-'}</span>
              <span class="ml-auto text-rose-700 font-semibold">정답률 ${it.rate}% · 오답 ${distText(it.dist)}</span>
            </li>`)}
        </ul>
      </section>` : ''}

    <section class="card space-y-3">
      <h3 class="card-title"><i class="fa-solid fa-magnifying-glass-chart text-indigo-500"></i>문항별 분석</h3>
      <div class="overflow-x-auto">
        <table class="w-full text-sm min-w-[760px]">
          <thead class="text-xs text-slate-500 text-left"><tr>
            <th class="py-1">번호</th><th>정답</th><th>단원</th><th>유형</th><th>예상</th><th class="w-32">정답률</th><th>실제</th><th>고른 오답</th><th>참고</th>
          </tr></thead>
          <tbody>
            ${a.items.map((it) => html`
              <tr class="border-t border-slate-100 align-top">
                <td class="py-1.5 font-semibold">${it.no}</td>
                <td>${it.kind === 'short' ? '서술' : it.answer}</td>
                <td class="text-xs">${shortUnit(it.unit, 18) || '-'}${it.concept ? html`<br /><span class="text-slate-500">${it.concept}</span>` : ''}</td>
                <td class="text-xs">${it.type || '-'}</td>
                <td>${it.level || '-'}</td>
                <td><div class="flex items-center gap-1.5"><div class="h-2 flex-1 rounded-full bg-slate-100 overflow-hidden"><div class="h-full ${rateColor(it.rate)}" style="width:${it.rate}%"></div></div><span class="tabular-nums text-xs w-8 text-right">${it.rate}%</span></div></td>
                <td class="text-xs">${it.actual}</td>
                <td class="text-xs">${distText(it.dist) || '-'}</td>
                <td class="text-xs ${it.flag.includes('구멍') ? 'text-rose-600 font-semibold' : 'text-slate-500'}">${it.flag}</td>
              </tr>`)}
          </tbody>
        </table>
      </div>
    </section>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
      ${groupCard('단원별 정답률', 'fa-book-open', a.byUnit)}
      ${groupCard('유형별 정답률', 'fa-shapes', a.byType)}
      ${groupCard('난이도별 정답률', 'fa-signal', a.byLevel)}
    </div>
  `;
}

// ---------- 학부모 리포트 ----------
function testsOfStudent(uid) {
  return tests()
    .filter((t) => hasAnswers(t.answers?.[uid]))
    .sort((x, y) => String(x.date).localeCompare(String(y.date)) || (x.createdAt || 0) - (y.createdAt || 0));
}

function trendOf(uid) {
  return testsOfStudent(uid).map((t) => {
    const a = analyzeTest(t, rosterOf(t));
    const me = a.students.find((s) => s.uid === uid);
    return { id: t.id, title: t.title, date: t.date, pct: me?.pct ?? 0, avg: a.avgPct };
  });
}

function reportOf(test, uid) {
  const analysis = analyzeTest(test, rosterOf(test));
  const act = S.ui.reportActivity === false ? null : activityOf(uid);
  return studentReport(test, analysis, uid, { activity: act, homeworkRate: S.t.reports?.[uid]?.homeworkRate ?? null });
}

const commentOf = (test, rep) => (test.comments?.[rep.uid] ?? rep.autoComment);

// 내 정답률 막대 + 반 평균 눈금(세로선) 한 줄
function pairBar(label, mine, cls, sub = '') {
  return html`
    <li class="min-w-0">
      <div class="flex justify-between gap-1.5 text-[12px] leading-tight"><span class="truncate">${label}${sub ? html` <span class="text-slate-400">${sub}</span>` : ''}</span><span class="tabular-nums shrink-0"><b>${mine ?? '-'}%</b>${cls !== null && cls !== undefined ? html` <span class="text-slate-400">반 ${cls}</span>` : ''}</span></div>
      <div class="relative h-2 mt-1 rounded-full bg-slate-100">
        <div class="h-full rounded-full ${mine >= 80 ? 'bg-indigo-600' : mine >= 50 ? 'bg-indigo-400' : 'bg-rose-500'}" style="width:${mine || 0}%"></div>
        ${cls !== null && cls !== undefined ? html`<div class="absolute -top-0.5 -bottom-0.5 w-[3px] -ml-[1.5px] rounded bg-slate-700" style="left:${cls}%"></div>` : ''}
      </div>
    </li>`;
}

// 학부모 리포트 한 장 (화면 미리보기와 인쇄에 같이 씀)
export function reportSheet(test, uid, { rank = false } = {}) {
  const rep = reportOf(test, uid);
  if (!rep) return '';
  const u = S.t.users.find((x) => x.id === uid);
  const trend = trendOf(uid);
  const idx = trend.findIndex((t) => t.id === test.id);
  const prev = idx > 0 ? trend[idx - 1] : null;
  const units = rep.units.filter((r) => r.key !== '미분류');
  const types = rep.types.filter((r) => r.key !== '미분류');
  const levels = rep.levels.filter((r) => r.key !== '미분류');
  const act = rep.activity;
  const comment = commentOf(test, rep);
  const box = (title, icon, cls, items) => html`
    <div class="rounded-xl border ${cls} p-2.5 space-y-1">
      <p class="font-bold text-sm"><i class="fa-solid ${icon}"></i> ${title}</p>
      ${items.length ? html`<ul class="space-y-0.5 text-[12px] leading-relaxed list-disc pl-4">${items.map((t) => html`<li>${t}</li>`)}</ul>` : html`<p class="text-[12px] text-slate-500">지금처럼 유지하면 됩니다.</p>`}
    </div>`;
  return html`
    <article class="report-page bg-white text-slate-900 mx-auto max-w-[800px] min-w-[680px] p-5 space-y-3 rounded-2xl border border-slate-200">
      <header class="flex items-end justify-between gap-3 border-b-2 border-indigo-600 pb-3">
        <div>
          <p class="text-xs font-bold text-indigo-600 tracking-wide">통합사회 주간 테스트 분석 리포트</p>
          <h1 class="text-2xl font-bold">${u?.name || rep.name} 학생</h1>
          <p class="text-sm text-slate-500">${schoolName(test.schoolId) || ''} · ${test.title} · ${prettyDate(test.date)}</p>
        </div>
        <div class="text-right text-xs text-slate-500 leading-relaxed">${appTitle()}<br />담당 강사 ${teacherName()}</div>
      </header>

      <section class="grid grid-cols-3 gap-3 text-center">
        <div class="rounded-xl bg-indigo-600 text-white p-2">
          <p class="text-xs opacity-80">내 점수 (100점 환산)</p>
          <p class="text-2xl font-bold tabular-nums">${rep.pct}<span class="text-base font-medium">점</span></p>
          <p class="text-xs opacity-80">${rep.earned} / ${rep.total}점</p>
        </div>
        <div class="rounded-xl bg-slate-50 border border-slate-200 p-2">
          <p class="text-xs text-slate-500">반 평균</p>
          <p class="text-2xl font-bold tabular-nums">${rep.n >= 2 ? rep.avgPct : '-'}<span class="text-base font-medium">${rep.n >= 2 ? '점' : ''}</span></p>
          <p class="text-xs text-slate-500">${rep.n}명 응시${rank && rep.n >= 2 ? ` · ${rep.rank}등` : ''}</p>
        </div>
        <div class="rounded-xl bg-slate-50 border border-slate-200 p-2">
          <p class="text-xs text-slate-500">지난 테스트와 비교</p>
          ${prev ? html`
            <p class="text-2xl font-bold tabular-nums ${rep.pct - prev.pct >= 0 ? 'text-emerald-600' : 'text-rose-600'}">${rep.pct - prev.pct >= 0 ? '+' : ''}${rep.pct - prev.pct}<span class="text-base font-medium">점</span></p>
            <p class="text-xs text-slate-500 truncate">${prev.title} ${prev.pct}점</p>` : html`<p class="text-base font-semibold text-slate-400 mt-1.5">첫 테스트</p>`}
        </div>
      </section>

      ${trend.length >= 2 ? html`
        <section class="space-y-1.5">
          <p class="text-sm font-bold">성적 추이 <span class="text-xs font-normal text-slate-500"><span class="inline-block w-2.5 h-2.5 rounded-sm bg-indigo-600 align-middle"></span> 내 점수 <span class="inline-block w-2.5 h-2.5 rounded-sm bg-slate-300 align-middle ml-1"></span> 반 평균</span></p>
          <div class="flex items-end gap-3 h-20 border-b border-slate-200 px-1">
            ${trend.slice(-8).map((t) => html`
              <div class="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                <div class="flex items-end gap-0.5 h-full w-full justify-center">
                  <div class="w-3 rounded-t bg-indigo-600 ${t.id === test.id ? 'ring-2 ring-indigo-300' : ''}" style="height:${t.pct}%"></div>
                  <div class="w-3 rounded-t bg-slate-300" style="height:${t.avg || 0}%"></div>
                </div>
              </div>`)}
          </div>
          <div class="flex gap-3 px-1">${trend.slice(-8).map((t) => html`<p class="flex-1 text-center text-[10px] text-slate-500 truncate">${t.title}<br /><b class="text-slate-700">${t.pct}</b></p>`)}</div>
        </section>` : ''}

      <section class="space-y-2">
        <p class="text-xs text-slate-500"><span class="inline-block w-3 h-2 rounded-full bg-indigo-600 align-middle"></span> 내 정답률 <span class="inline-block w-[3px] h-3 rounded bg-slate-700 align-middle ml-2"></span> 반 평균</p>
        <div class="grid grid-cols-2 gap-5">
          <div class="space-y-2">
            <p class="text-sm font-bold">단원별 성취도</p>
            ${units.length ? html`<ul class="space-y-2">${units.map((r) => pairBar(shortUnit(r.key, 26), r.rate, r.classRate, `${r.count}문항`))}</ul>` : html`<p class="text-xs text-slate-400">단원 정보 없음</p>`}
            ${levels.length ? html`
              <p class="text-sm font-bold pt-1">난이도별 성취도</p>
              <ul class="grid grid-cols-3 gap-3">${levels.map((r) => pairBar(r.key, r.rate, r.classRate))}</ul>` : ''}
          </div>
          <div class="space-y-2">
            <p class="text-sm font-bold">유형별 성취도</p>
            ${types.length ? html`<ul class="grid grid-cols-2 gap-x-3 gap-y-2">${types.map((r) => pairBar(r.key, r.rate, r.classRate, `${r.count}`))}</ul>` : html`<p class="text-xs text-slate-400">유형 정보 없음</p>`}
          </div>
        </div>
      </section>

      <section class="grid grid-cols-2 gap-3">
        ${box('잘한 점', 'fa-thumbs-up', 'border-emerald-200 bg-emerald-50/60', rep.strengths)}
        ${box('보완할 점', 'fa-wrench', 'border-rose-200 bg-rose-50/60', rep.weaknesses)}
      </section>
      ${box('다음 주 학습 방법', 'fa-route', 'border-indigo-200 bg-indigo-50/60', rep.plan)}

      ${rep.wrong.length ? html`
        <section class="space-y-1.5">
          <p class="text-sm font-bold">틀린 문항 분석</p>
          <table class="w-full text-[12px] border-collapse">
            <thead><tr class="bg-slate-100 text-slate-600 text-left"><th class="p-1">번호</th><th class="p-1">핵심 개념</th><th class="p-1">단원</th><th class="p-1">유형</th><th class="p-1">난이도</th><th class="p-1">내 답 → 정답</th><th class="p-1">반 정답률</th></tr></thead>
            <tbody>
              ${rep.wrong.map((w) => html`
                <tr class="border-b border-slate-100">
                  <td class="p-1 font-semibold">${w.no}</td>
                  <td class="p-1">${w.concept || '-'}</td>
                  <td class="p-1">${shortUnit(w.unit, 16) || '-'}</td>
                  <td class="p-1">${w.type || '-'}</td>
                  <td class="p-1">${w.level || '-'}</td>
                  <td class="p-1">${w.my} → ${w.answer}${w.partial ? ' (부분 점수)' : ''}</td>
                  <td class="p-1 tabular-nums">${w.classRate ?? '-'}%</td>
                </tr>`)}
            </tbody>
          </table>
        </section>` : ''}

      ${act || rep.homeworkRate !== null ? html`
        <section class="space-y-1.5">
          <p class="text-sm font-bold">앱 학습 기록 <span class="text-xs font-normal text-slate-500">최근 ${act?.days || 7}일</span></p>
          <div class="grid grid-cols-5 gap-2 text-center">
            ${act ? html`
              <div class="rounded-lg bg-slate-50 border border-slate-200 p-2"><p class="text-[11px] text-slate-500">퀴즈 참여</p><p class="font-bold">${act.quizDays}/${act.days}일</p></div>
              <div class="rounded-lg bg-slate-50 border border-slate-200 p-2"><p class="text-[11px] text-slate-500">푼 문제</p><p class="font-bold">${act.answered}개</p></div>
              <div class="rounded-lg bg-slate-50 border border-slate-200 p-2"><p class="text-[11px] text-slate-500">퀴즈 정답률</p><p class="font-bold">${act.rate === null ? '-' : `${act.rate}%`}</p></div>
              <div class="rounded-lg bg-slate-50 border border-slate-200 p-2"><p class="text-[11px] text-slate-500">집중 타이머</p><p class="font-bold">${act.pomo}회</p></div>` : ''}
            ${rep.homeworkRate !== null ? html`<div class="rounded-lg bg-slate-50 border border-slate-200 p-2"><p class="text-[11px] text-slate-500">과제 수행률</p><p class="font-bold">${rep.homeworkRate}%</p></div>` : ''}
          </div>
        </section>` : ''}

      ${comment ? html`
        <section class="rounded-xl border-2 border-indigo-200 p-3 space-y-1">
          <p class="text-sm font-bold text-indigo-700"><i class="fa-solid fa-comment-dots"></i> 선생님 한마디</p>
          <p class="text-[13px] leading-relaxed whitespace-pre-line">${comment}</p>
        </section>` : ''}

      <footer class="text-[10px] text-slate-400 text-center pt-1">문항 정보(단원·유형·난이도)와 채점 결과로 자동 분석한 뒤 담당 강사가 확인한 리포트입니다.</footer>
    </article>
  `;
}

function smsReport(test, uid) {
  const rep = reportOf(test, uid);
  if (!rep) return '';
  const comment = commentOf(test, rep);
  const lines = [
    `안녕하세요 학부모님, ${schoolName(test.schoolId) || ''} 통합사회 담당 강사 ${teacherName()}입니다.`,
    '',
    `[${rep.name} 학생 · ${test.title} 분석]`,
    `■ 점수: ${rep.summaryLine}`,
  ];
  if (rep.strengths.length) lines.push(`■ 잘한 점: ${rep.strengths[0]}`);
  if (rep.weaknesses.length) lines.push(`■ 보완할 점: ${rep.weaknesses.slice(0, 2).join(' ')}`);
  if (rep.plan.length) lines.push(`■ 다음 주 학습: ${rep.plan.slice(0, 3).map((p, i) => `${i + 1}) ${p}`).join(' ')}`);
  if (rep.activity) lines.push(`■ 앱 학습: ${activityText(rep.activity)}`);
  if (rep.homeworkRate !== null) lines.push(`■ 과제 수행률: ${rep.homeworkRate}%`);
  if (comment) lines.push(`■ 선생님 한마디: ${comment}`);
  lines.push('', '가정에서도 많은 격려 부탁드립니다. 감사합니다.');
  return lines.join('\n');
}

// ④ 학부모 리포트
function reportStep(test) {
  const a = analyzeTest(test, rosterOf(test));
  if (!a.n) return html`<div class="card"><div class="empty">② 학생 답을 입력하면 리포트를 만들 수 있어요.</div></div>`;
  if (!S.t.dash && S.t.usersLoaded && S.schoolsLoaded && S.ui.reportActivity !== false) loadDashboard();
  const uid = a.students.some((s) => s.uid === S.ui.reportUid) ? S.ui.reportUid : a.students[0].uid;
  const rep = reportOf(test, uid);
  const cid = `rc-${test.id}-${uid}`;
  return html`
    <section class="card space-y-3">
      <div class="flex flex-wrap items-center gap-2">
        <div class="seg">
          ${a.students.map((s) => html`<button type="button" class="seg-btn ${s.uid === uid ? 'active' : ''}" data-action="report-student" data-id="${s.uid}">${s.name}</button>`)}
        </div>
        <label class="flex items-center gap-1.5 text-sm text-slate-600 ml-auto"><input type="checkbox" data-change="report-rank" ${S.ui.reportRank ? 'checked' : ''} />등수 표시</label>
        <label class="flex items-center gap-1.5 text-sm text-slate-600"><input type="checkbox" data-change="report-activity" ${S.ui.reportActivity === false ? '' : 'checked'} />앱 학습 기록 넣기</label>
      </div>
      <div>
        <label class="label" for="${cid}">선생님 한마디 <span class="text-xs font-normal text-slate-400">(자동으로 만든 초안이에요. 고치면 칸을 벗어날 때 저장돼요)</span></label>
        <textarea class="input" id="${cid}" rows="3" maxlength="500" data-change="save-report-comment" data-id="${uid}">${commentOf(test, rep)}</textarea>
      </div>
      <div class="flex flex-wrap gap-2">
        <button type="button" class="btn btn-primary btn-sm" data-action="report-print" data-id="${uid}"><i class="fa-solid fa-print"></i>이 학생 인쇄 / PDF</button>
        <button type="button" class="btn btn-secondary btn-sm" data-action="report-print" data-id=""><i class="fa-solid fa-copy"></i>${a.n}명 모두 인쇄 / PDF</button>
        <button type="button" class="btn btn-secondary btn-sm" data-action="report-sms" data-id="${uid}"><i class="fa-regular fa-message"></i>문자용 요약 복사</button>
        ${!test.publishedAt ? html`<button type="button" class="btn btn-ghost btn-sm" data-action="publish-test"><i class="fa-solid fa-paper-plane"></i>학생 앱에 공개</button>` : ''}
      </div>
      <p class="text-xs text-slate-500">PDF로 저장해 카카오톡으로 보내거나, 문자용 요약을 복사해 붙여넣으세요. 휴대폰에서는 인쇄 화면에서 'PDF로 저장'을 고르면 돼요.</p>
    </section>
    <div class="overflow-x-auto">${reportSheet(test, uid, { rank: S.ui.reportRank })}</div>
  `;
}

// 인쇄 전용 화면 (main.js 가 이 화면만 그린 뒤 인쇄)
export function printReportView() {
  const pr = S.ui.printReport;
  const test = tests().find((t) => t.id === pr?.testId);
  if (!test) return '';
  const a = analyzeTest(test, rosterOf(test));
  const uids = pr.uid ? [pr.uid] : a.students.map((s) => s.uid);
  return html`
    <div id="report-print" class="bg-white">
      ${uids.map((uid, i) => html`<div class="${i < uids.length - 1 ? 'page-break' : ''}">${reportSheet(test, uid, { rank: S.ui.reportRank })}</div>`)}
      <div class="no-print fixed bottom-4 right-4"><button type="button" class="btn btn-primary" data-action="report-print-close">돌아가기</button></div>
    </div>
  `;
}

export function testsView() {
  const test = currentTest();
  const step = S.ui.testStep || 'items';
  return html`
    <div class="space-y-5">
      ${rulesNotice()}
      ${testPicker()}
      ${newTestForm()}
      ${!test ? guideCard() : html`
        ${testHeader(test)}
        ${step === 'items' ? itemsStep(test) : ''}
        ${step === 'answers' ? answersStep(test) : ''}
        ${step === 'analysis' ? analysisStep(test) : ''}
        ${step === 'report' ? reportStep(test) : ''}
      `}
    </div>
  `;
}

// ---------- 동작 ----------
const str = (data, key) => String(data.get(key) || '').trim();

async function saveTest(fields) {
  const test = currentTest();
  if (!test) return;
  await updateDoc(doc(db, 'tests', test.id), { ...fields, updatedAt: Date.now() });
}

function defaultItem(no, points) {
  return { no, answer: '', kind: 'choice', points, unit: '', level: '', type: '', concept: '' };
}

// 학생에게 공개할 요약 (reports/{uid}.tests.{testId})
function publicSummary(test, rep) {
  return {
    title: test.title,
    date: test.date || '',
    pct: rep.pct,
    earned: rep.earned,
    total: rep.total,
    avgPct: rep.n >= 2 ? rep.avgPct : null,
    n: rep.n,
    units: rep.units.filter((r) => r.key !== '미분류').map(({ key, rate, classRate }) => ({ key, rate, classRate })),
    types: rep.types.filter((r) => r.key !== '미분류').map(({ key, rate, classRate }) => ({ key, rate, classRate })),
    wrong: rep.wrong.map(({ no, unit, type, level, concept, my, answer }) => ({ no, unit, type, level, concept, my, answer })),
    strengths: rep.strengths,
    weaknesses: rep.weaknesses,
    plan: rep.plan,
    comment: commentOf(test, rep) || '',
    publishedAt: Date.now(),
  };
}

export const testsActions = {
  'pick-test': (el) => {
    S.ui.testId = el.value;
    S.ui.testMetaOpen = false;
    S.ui.itemPasteResult = null;
    refresh();
  },
  'test-step': (el) => {
    S.ui.testStep = el.dataset.step;
    refresh();
  },
  'toggle-new-test': () => {
    S.ui.newTestOpen = !S.ui.newTestOpen;
    refresh();
  },
  'my-test-open': (el) => {
    S.ui.myTestOpen = S.ui.myTestOpen === el.dataset.id ? '-' : el.dataset.id;
    refresh();
  },
  'toggle-test-meta': () => {
    S.ui.testMetaOpen = !S.ui.testMetaOpen;
    refresh();
  },
  'create-test': async (form, e, data) => {
    const count = clampNumber(data.get('count'), 1, 60, 20);
    const points = Number(data.get('points')) || 0;
    const ref = await addDoc(collection(db, 'tests'), {
      title: str(data, 'title') || `${tests().length + 1}주차 주간 테스트`,
      date: str(data, 'date') || todayKey(),
      schoolId: str(data, 'schoolId'),
      items: Array.from({ length: count }, (_, i) => defaultItem(i + 1, points)),
      answers: {},
      comments: {},
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
    form.reset();
    S.ui.testId = ref.id;
    S.ui.testStep = 'items';
    S.ui.newTestOpen = false;
    refresh();
    toast('테스트를 만들었어요. 문항 정보를 넣어 주세요.');
  },
  'save-test-meta': async (form, e, data) => {
    await saveTest({ title: str(data, 'title'), date: str(data, 'date'), schoolId: str(data, 'schoolId') });
    S.ui.testMetaOpen = false;
    refresh();
    toast('시험 정보를 저장했어요.');
  },
  'delete-test': async (el) => {
    const test = tests().find((t) => t.id === el.dataset.id);
    if (!test || !confirm(`'${test.title}'을(를) 삭제할까요?\n입력한 답과 학생 앱에 공개한 결과도 함께 지워져요.`)) return;
    const batch = writeBatch(db);
    Object.keys(test.answers || {}).forEach((uid) => {
      if (!S.t.reports?.[uid]) return;
      const scores = (S.t.reports[uid].scores || []).filter((s) => s.testId !== test.id);
      batch.set(doc(db, 'reports', uid), { scores, tests: { [test.id]: deleteField() }, updatedAt: Date.now() }, { merge: true });
    });
    batch.delete(doc(db, 'tests', test.id));
    await batch.commit();
    S.ui.testId = '';
    refresh();
    toast('테스트를 삭제했어요.');
  },
  'copy-item-prompt': async () => {
    await copyText(itemPrompt());
    toast('AI 문항 분석 명령어를 복사했어요. 시험지 PDF와 함께 붙여넣으세요.');
  },
  'paste-items': async (form, e, data) => {
    const test = currentTest();
    if (!test) return;
    const { items, errors } = parseItemLines(str(data, 'rows'), unitList(S.quizzes, S.cards));
    if (!items.length) {
      S.ui.itemPasteResult = { ok: false, text: errors.length ? errors.join('\n') : '붙여넣은 내용이 없어요.' };
      refresh();
      return;
    }
    const fallback = Number(test.items?.[0]?.points) || 0;
    const fixed = items.map((it) => ({ ...it, points: it.points || fallback }));
    // 표에 남아 있던 임시 입력은 지워서 새 내용이 보이게
    [...drafts.keys()].filter((k) => k.startsWith(`it-${test.id}-`)).forEach((k) => drafts.delete(k));
    await saveTest({ items: fixed });
    form.reset();
    S.ui.itemPasteResult = { ok: !errors.length, text: `${fixed.length}문항을 채웠어요. (총 ${fixed.reduce((a, it) => a + it.points, 0)}점)${errors.length ? `\n건너뛴 줄: ${errors.join(', ')}` : ''}` };
    refresh();
    toast(`${fixed.length}문항을 채웠어요.`);
  },
  'resize-items': async (form, e, data) => {
    const test = currentTest();
    if (!test) return;
    const n = clampNumber(data.get('count'), 1, 60, (test.items || []).length);
    const items = [...(test.items || [])];
    const points = Number(items[items.length - 1]?.points) || 0;
    while (items.length < n) items.push(defaultItem(items.length + 1, points));
    if (n < items.length && !confirm(`${items.length - n}개 문항을 지울까요? (뒤쪽 문항부터 지워져요)`)) return;
    await saveTest({ items: items.slice(0, n) });
    toast(`문항 수를 ${n}개로 바꿨어요.`);
  },
  'save-items': async (form, e, data) => {
    const test = currentTest();
    if (!test) return;
    const items = (test.items || []).map((it, i) => {
      const ans = /^(서술|단답|서술형|단답형)$/.test(str(data, `ans-${i}`)) ? '서술' : normAnswer(str(data, `ans-${i}`));
      return {
        ...it,
        no: it.no ?? i + 1,
        answer: ans,
        kind: itemKind(ans),
        points: Number(data.get(`pts-${i}`)) || 0,
        unit: str(data, `unit-${i}`),
        level: str(data, `lv-${i}`),
        type: str(data, `type-${i}`),
        concept: str(data, `con-${i}`),
      };
    });
    await saveTest({ items });
    const empty = items.filter((it) => !it.answer).length;
    toast(empty ? `저장했어요. 정답이 빈 문항이 ${empty}개 있어요.` : '문항 정보를 저장했어요.');
  },
  'ans-preview': () => refresh(),
  'save-answers': async (form, e, data) => {
    const test = currentTest();
    if (!test) return;
    const n = (test.items || []).length;
    const answers = { ...(test.answers || {}) };
    rosterOf(test).forEach((u) => {
      if (!data.has(u.id)) return;
      const arr = parseStudentAnswers(str(data, u.id), n);
      if (hasAnswers(arr)) answers[u.id] = arr;
      else delete answers[u.id];
    });
    await saveTest({ answers });
    toast(`${Object.keys(answers).length}명의 답을 저장했어요.`);
  },
  'publish-test': async () => {
    const test = currentTest();
    if (!test) return;
    const a = analyzeTest(test, rosterOf(test));
    if (!a.n) return toast('입력된 학생 답이 없어요.', 'error');
    S.ui.busy = true;
    refresh();
    try {
      const batch = writeBatch(db);
      a.students.forEach((s) => {
        const rep = studentReport(test, a, s.uid, { homeworkRate: S.t.reports?.[s.uid]?.homeworkRate ?? null });
        const scores = (S.t.reports?.[s.uid]?.scores || []).filter((x) => x.testId !== test.id);
        scores.push({ week: test.title, score: rep.pct, avg: a.n >= 2 ? a.avgPct : null, testId: test.id, date: test.date || '' });
        scores.sort((x, y) => String(x.date || '').localeCompare(String(y.date || '')));
        batch.set(doc(db, 'reports', s.uid), { scores, tests: { [test.id]: publicSummary(test, rep) }, updatedAt: Date.now() }, { merge: true });
      });
      batch.update(doc(db, 'tests', test.id), { publishedAt: Date.now() });
      await batch.commit();
      toast(`${a.n}명에게 결과를 공개하고 성적에 반영했어요.`);
    } finally {
      S.ui.busy = false;
      refresh();
    }
  },
  'report-student': (el) => {
    S.ui.reportUid = el.dataset.id;
    refresh();
  },
  'report-rank': (el) => {
    S.ui.reportRank = el.checked;
    refresh();
  },
  'report-activity': (el) => {
    S.ui.reportActivity = el.checked;
    refresh();
  },
  'save-report-comment': async (el) => {
    const test = currentTest();
    if (!test) return;
    await updateDoc(doc(db, 'tests', test.id), { [`comments.${el.dataset.id}`]: el.value.trim(), updatedAt: Date.now() });
    toast('선생님 한마디를 저장했어요.');
  },
  'report-sms': async (el) => {
    const test = currentTest();
    if (!test) return;
    await copyText(smsReport(test, el.dataset.id));
    toast('문자용 요약을 복사했어요. 카카오톡이나 문자에 붙여넣으세요.');
  },
  'report-print': (el) => {
    const test = currentTest();
    if (!test) return;
    S.ui.printReport = { testId: test.id, uid: el.dataset.id || '' };
    refresh();
    setTimeout(() => window.print(), 300);
  },
  'report-print-close': () => {
    S.ui.printReport = null;
    refresh();
  },
};

// 인쇄 창을 닫으면 원래 화면으로
window.addEventListener('afterprint', () => {
  if (!S.ui.printReport) return;
  S.ui.printReport = null;
  refresh();
});

// 학생 화면: 내 주간 테스트 분석 (강사님이 공개한 것만)
export function myTestsSection() {
  const list = Object.entries(S.report?.tests || {})
    .map(([id, t]) => ({ id, ...t }))
    .sort((x, y) => String(y.date).localeCompare(String(x.date)));
  if (!list.length) return '';
  return html`
    <section class="card space-y-3">
      <h2 class="card-title"><i class="fa-solid fa-magnifying-glass-chart text-indigo-500"></i>주간 테스트 분석</h2>
      ${list.map((t, i) => {
        const open = S.ui.myTestOpen ? S.ui.myTestOpen === t.id : i === 0;
        return html`
        <div class="rounded-xl border border-slate-200 p-3 space-y-3">
          <button type="button" class="w-full text-left flex flex-wrap items-center justify-between gap-2" data-action="my-test-open" data-id="${t.id}" aria-expanded="${open ? 'true' : 'false'}">
            <span class="font-semibold"><i class="fa-solid fa-chevron-${open ? 'down' : 'right'} text-xs text-slate-400 w-3"></i> ${t.title} <span class="text-xs text-slate-400 font-normal">${prettyDate(t.date)}</span></span>
            <span class="text-sm"><b class="text-indigo-700">${t.pct}점</b>${t.avgPct !== null && t.avgPct !== undefined ? html` <span class="text-slate-400">/ 반 평균 ${t.avgPct}점</span>` : ''}</span>
          </button>
          ${!open ? '' : html`
          ${t.units?.length ? html`<ul class="space-y-2 mt-3">${t.units.map((r) => pairBar(shortUnit(r.key, 22), r.rate, r.classRate))}</ul>` : ''}
          ${t.strengths?.length ? html`<div class="text-sm"><p class="font-semibold text-emerald-700"><i class="fa-solid fa-thumbs-up"></i> 잘한 점</p><ul class="list-disc pl-5 text-slate-700">${t.strengths.map((s) => html`<li>${s}</li>`)}</ul></div>` : ''}
          ${t.weaknesses?.length ? html`<div class="text-sm"><p class="font-semibold text-rose-700"><i class="fa-solid fa-wrench"></i> 보완할 점</p><ul class="list-disc pl-5 text-slate-700">${t.weaknesses.map((s) => html`<li>${s}</li>`)}</ul></div>` : ''}
          ${t.plan?.length ? html`<div class="text-sm"><p class="font-semibold text-indigo-700"><i class="fa-solid fa-route"></i> 이번 주 공부 방법</p><ol class="list-decimal pl-5 text-slate-700">${t.plan.map((s) => html`<li>${s}</li>`)}</ol></div>` : ''}
          ${t.wrong?.length ? html`
            <div class="text-sm space-y-1">
              <p class="font-semibold text-slate-700">틀린 문항</p>
              <ul class="space-y-1">${t.wrong.map((w) => html`<li class="rounded-lg bg-rose-50/60 border border-rose-200 px-2.5 py-1.5"><b>${w.no}번</b> ${w.concept || ''} <span class="text-xs text-slate-500">${shortUnit(w.unit, 18)}${w.type ? ` · ${w.type}` : ''} · 내 답 ${w.my} → 정답 ${w.answer}</span></li>`)}</ul>
            </div>` : ''}
          ${t.comment ? html`<p class="text-sm rounded-lg bg-indigo-50 text-indigo-900 px-3 py-2 whitespace-pre-line"><b>${teacherName()}:</b> ${t.comment}</p>` : ''}
          `}
        </div>`;
      })}
    </section>
  `;
}
