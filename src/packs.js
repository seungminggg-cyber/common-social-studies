// 데이터 정리 (강사 계정으로 앱을 열 때 한 번만 실행)
// 예전에는 문제 팩을 Firebase에 통째로 복사해 넣었지만, 이제는 앱 안에서 바로 불러옵니다.
// (학생이 앱을 열 때마다 문제 수백 개를 읽으면 Firebase 무료 사용량을 금방 넘기 때문)
//
// 그래서 한 번만 다음을 정리합니다.
// - 예전에 복사해 넣은 문제 팩 사본 중 강사님이 고치지 않은 것 → 삭제 (앱 안에 같은 문제가 있음)
// - 강사님이 직접 만든 문제 → '직접 만든 문제(custom)' 표시를 붙여 계속 보이게 함
// - 예전 교육과정 샘플 문제 → 삭제
//
// 2026-12 (contentV3): 문제 팩을 MINIMAP 내신판 개념서 기준으로 모두 새로 만들면서
// - 예전 팩(t1-u12 등) 문제를 강사님이 고쳐 저장해 둔 사본 → 삭제 (예전 단원 이름으로 남지 않게)
// - '지운 팩 문제' 목록에서 예전 팩 ID → 정리
import {
  collection, doc, getDocs, writeBatch, setDoc,
} from 'firebase/firestore';
import { db } from './firebase.js';
import { S } from './store.js';
import { LEGACY_SAMPLE_TEXTS } from './seed.js';

// 2026-12 개념서 기준으로 바꾸기 전의 문제 팩 ID
const OLD_PACKS = new Set(['t1-u12', 't1-u3', 't1-u4', 't1-u5', 't2-u12', 't2-u345']);
const isOldPackId = (id) => [...OLD_PACKS].some((p) => String(id).startsWith(`${p}-`));

let running = false;
let done = false;

async function commitInChunks(ops) {
  for (let i = 0; i < ops.length; i += 400) {
    const batch = writeBatch(db);
    ops.slice(i, i + 400).forEach((op) => op(batch));
    await batch.commit();
  }
}

export async function syncPacks() {
  if (running || done) return;
  if (S.role !== 'teacher' || !S.configLoaded) return;
  const needV2 = !S.config?.contentV2;
  const needV3 = !S.config?.contentV3;
  if (!needV2 && !needV3) {
    done = true;
    return;
  }
  running = true;
  try {
    const ops = [];
    for (const col of ['quizzes', 'cards']) {
      const snap = await getDocs(collection(db, col));
      snap.docs.forEach((d) => {
        const x = d.data();
        if (x.pack) {
          if (!x.edited || (needV3 && OLD_PACKS.has(x.pack))) ops.push((b) => b.delete(d.ref));
        } else if (needV2 && LEGACY_SAMPLE_TEXTS.has(x.question || x.body || x.front)) {
          ops.push((b) => b.delete(d.ref));
        } else if (needV2 && !x.custom) {
          ops.push((b) => b.update(d.ref, { custom: true }));
        }
      });
    }
    await commitInChunks(ops);
    const patch = { contentV2: true, legacySamplesRemoved: true, contentV3: true };
    if (needV3) patch.deletedPackItems = (S.config?.deletedPackItems || []).filter((id) => !isOldPackId(id));
    await setDoc(doc(db, 'config', 'app'), patch, { merge: true });
    done = true;
  } catch (err) {
    console.error('데이터 정리 실패', err);
  } finally {
    running = false;
  }
}
