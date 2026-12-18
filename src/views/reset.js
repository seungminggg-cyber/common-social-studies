// 처음부터 다시 시작: 예전 샘플 학교(인천 5곳)와 그 학교로 가입한 계정·기록을 한 번에 지우고,
// 학교가 하나도 없으면 '첫 반 만들기'를 보여 줍니다. (강사 화면에서만 보여요)
import {
  doc, deleteDoc, collection, getDocs, setDoc, writeBatch, deleteField,
} from 'firebase/firestore';
import { db } from '../firebase.js';
import { S, refresh, savePref } from '../store.js';
import { html } from '../lib/html.js';
import { toast } from '../lib/util.js';
import {
  LEGACY_SCHOOLS, LEGACY_CONFIG, DEFAULT_CLASS_NAME, createFirstClass,
} from '../seed.js';

const LEGACY_IDS = new Set(LEGACY_SCHOOLS.map((s) => s.id));
const LEGACY_NAMES = new Set(LEGACY_SCHOOLS.map((s) => s.name));

export function legacySchools() {
  return S.schools.filter((s) => LEGACY_IDS.has(s.id) || LEGACY_NAMES.has(s.name));
}

// 지울 대상: 예전 학교, 그 학교로 가입한 학생(강사 본인 계정은 빼요), 그 학교 주간 테스트, 예전 샘플 문구
function resetPlan() {
  const schools = legacySchools();
  const ids = new Set(schools.map((s) => s.id));
  const users = S.t.users.filter((u) => ids.has(u.schoolId) && u.id !== S.user?.uid);
  const tests = (S.t.tests || []).filter((t) => ids.has(t.schoolId));
  const c = S.config || {};
  const texts = Object.entries(LEGACY_CONFIG).filter(([k, v]) => c[k] === v).map(([k]) => k);
  return { schools, ids, users, tests, texts };
}

// 하위 문서 모두 지우기 (권한이 없으면 건너뛰고 false)
async function wipe(path) {
  try {
    const snap = await getDocs(collection(db, path));
    for (let i = 0; i < snap.docs.length; i += 400) {
      const batch = writeBatch(db);
      snap.docs.slice(i, i + 400).forEach((d) => batch.delete(d.ref));
      await batch.commit();
    }
    return true;
  } catch (err) {
    console.warn('[reset]', path, err.code || err.message);
    return false;
  }
}

// 학교(반) 하나와 그 안의 영상·수강 인증·자료·제보 모두 지우기
export async function deleteSchoolDeep(id) {
  const videos = await getDocs(collection(db, 'schools', id, 'videos'));
  for (const v of videos.docs) await wipe(`schools/${id}/videos/${v.id}/summaries`);
  await wipe(`schools/${id}/videos`);
  await wipe(`schools/${id}/materials`);
  await wipe(`schools/${id}/intels`);
  await deleteDoc(doc(db, 'schools', id));
}

// 학생 계정 정보와 기록(플래너·퀴즈 기록·오답 노트·성적) 지우기. 기록을 못 지우면 false
export async function deleteStudentDeep(uid) {
  const a = await wipe(`users/${uid}/days`);
  const b = await wipe(`users/${uid}/weak`);
  await deleteDoc(doc(db, 'reports', uid));
  await deleteDoc(doc(db, 'users', uid));
  return a && b;
}

export function resetCard() {
  if (S.role !== 'teacher' || !S.schoolsLoaded || !S.t.usersLoaded) return '';
  const p = resetPlan();
  if (!p.schools.length) return '';
  return html`
    <section class="card border-rose-300 bg-rose-50/70 space-y-3">
      <h2 class="card-title text-rose-700"><i class="fa-solid fa-broom"></i>처음부터 다시 시작하기</h2>
      <p class="text-sm text-slate-700 leading-relaxed">예전에 샘플로 넣었던 학교와 그 학교로 가입한 계정을 모두 지워요. 문제 팩(퀴즈·카드)과 강사님이 직접 만든 반은 그대로 남아요.</p>
      <ul class="text-sm text-slate-700 space-y-1.5">
        <li><i class="fa-solid fa-school w-5 text-rose-500"></i><b>학교 ${p.schools.length}곳</b>: ${p.schools.map((s) => s.name).join(', ')} <span class="text-slate-500">(수업 영상·자료실·제보·수강 인증 포함)</span></li>
        <li><i class="fa-solid fa-user w-5 text-rose-500"></i><b>이 학교로 가입한 계정 ${p.users.length}명</b>${p.users.length ? html`: ${p.users.map((u) => `${u.name}${u.status === 'approved' ? '' : '(승인 대기)'}`).join(', ')} <span class="text-slate-500">(플래너·퀴즈 기록·오답 노트·성적 포함)</span>` : ''}</li>
        ${p.tests.length ? html`<li><i class="fa-solid fa-file-pen w-5 text-rose-500"></i><b>주간 테스트 ${p.tests.length}개</b>: ${p.tests.map((t) => t.title).join(', ')}</li>` : ''}
        ${p.texts.length ? html`<li><i class="fa-solid fa-bullhorn w-5 text-rose-500"></i><b>예전 샘플 공지·부제목</b> (학교 이름이 들어간 문구)</li>` : ''}
      </ul>
      <p class="text-xs text-rose-700">지운 뒤에는 되돌릴 수 없어요. 계정을 지운 사람이 다시 로그인하면 가입 신청 화면부터 다시 시작해요.</p>
      <button type="button" class="btn bg-rose-600 text-white hover:bg-rose-700" data-action="reset-legacy" ${S.ui.busy ? 'disabled' : ''}>
        <i class="fa-solid fa-trash-can"></i>${S.ui.busy ? '지우는 중...' : '모두 지우고 새로 시작하기'}
      </button>
    </section>
  `;
}

// 학교(반)가 하나도 없을 때: 첫 반 만들기
export function firstClassCard() {
  if (S.role !== 'teacher' || !S.schoolsLoaded || S.schools.length > 0) return '';
  return html`
    <section class="card border-indigo-300 bg-indigo-50/70 space-y-3">
      <h2 class="card-title"><i class="fa-solid fa-flag text-indigo-600"></i>첫 반을 만들어 주세요</h2>
      <p class="text-sm text-slate-600">학생들은 가입할 때 이 반을 골라요. 반은 나중에 더 만들 수 있어요.</p>
      <form class="grid grid-cols-1 sm:grid-cols-5 gap-2 items-end" data-submit="create-first-class">
        <div class="sm:col-span-3">
          <label class="label" for="fc-name">반 이름</label>
          <input class="input" id="fc-name" name="name" maxlength="20" value="${DEFAULT_CLASS_NAME}" required />
        </div>
        <div class="sm:col-span-2">
          <label class="label" for="fc-schedule">수업 시간 (선택)</label>
          <input class="input" id="fc-schedule" name="schedule" maxlength="40" placeholder="매주 토요일 14:00~17:00" />
        </div>
        <button class="btn btn-primary sm:col-span-5" ${S.ui.busy ? 'disabled' : ''}>반 만들기</button>
      </form>
    </section>
  `;
}

export const resetActions = {
  'reset-legacy': async () => {
    const p = resetPlan();
    if (!p.schools.length) return;
    const msg = `다음을 모두 지울까요? 되돌릴 수 없어요.\n\n• 학교 ${p.schools.length}곳: ${p.schools.map((s) => s.name).join(', ')}\n• 계정 ${p.users.length}명${p.users.length ? `: ${p.users.map((u) => u.name).join(', ')}` : ''}${p.tests.length ? `\n• 주간 테스트 ${p.tests.length}개` : ''}`;
    if (!confirm(msg)) return;
    S.ui.busy = true;
    refresh();
    let partial = 0;
    try {
      for (const u of p.users) {
        if (!(await deleteStudentDeep(u.id))) partial += 1;
      }
      for (const t of p.tests) await deleteDoc(doc(db, 'tests', t.id));
      for (const s of p.schools) await deleteSchoolDeep(s.id);
      if (p.texts.length) {
        await setDoc(doc(db, 'config', 'app'), Object.fromEntries(p.texts.map((k) => [k, deleteField()])), { merge: true });
      }
      if (p.ids.has(S.ui.schoolId)) {
        S.ui.schoolId = '';
        savePref('schoolId', '');
      }
      S.t.dash = null;
      toast(`학교 ${p.schools.length}곳과 계정 ${p.users.length}명을 지웠어요. 이제 새로 시작해요!`);
      if (partial) toast(`계정 ${partial}명의 퀴즈 기록은 보안 규칙을 새로 붙여넣은 뒤에 지울 수 있어요.`, 'error');
    } finally {
      S.ui.busy = false;
      refresh();
    }
  },
  'create-first-class': async (form, e, data) => {
    const name = String(data.get('name') || '').trim() || DEFAULT_CLASS_NAME;
    S.ui.busy = true;
    refresh();
    try {
      const ref = await createFirstClass({ name, schedule: String(data.get('schedule') || '').trim(), config: S.config || {} });
      S.ui.schoolId = ref.id;
      savePref('schoolId', ref.id);
      form.reset();
      toast(`'${name}'을(를) 만들었어요. 학생들이 가입할 때 이 반을 고를 수 있어요.`);
    } finally {
      S.ui.busy = false;
      refresh();
    }
  },
};
