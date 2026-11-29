// 4차 시안 ④ 칠판형 — 짙은 초록 칠판 + 미색 글자 + 노란 분필 강조 하나. 꾸밈(분필 그림·캐릭터) 없이 깔끔하게.
// 글꼴: 검은고딕(제목) + 에스코어 드림(본문). 강사가 고르면 cn01 본편으로 옮기고 이 파일은 지움.

const KW = ['언제', '변화', '추이', '역사', '시대', '배경', '기원'];
const TRAPS = [
  ['‘제도’가 보이면 무조건 사회적 관점?', '아니야. 제도의 효과를 <b>분석</b>하면 사회적, 옳은지 <b>평가</b>하면 윤리적 관점이야.'],
  ['정치적·경제적 관점은 따로 있는 관점?', '아니야. 정치·경제는 <b>사회적 관점 안에</b> 들어가.'],
  ['한 해 분포 지도로 변화 추이를 알 수 있다?', '아니야. 한 해 분포는 공간적 관점이고, 변화는 <b>여러 시기 자료</b>로 봐야 해.'],
];

export default function () {
  const say = (t) => `<div class="say"><p>${t}</p><span>승민T</span></div>`;
  const pages = [];

  pages.push({ name: '칠판-표지', html: `<section class="slide n4"><div class="bd">
    <p class="tp">통합사회1 · 첫 단원</p>
    <h1 class="h1">네 가지 관점,<br><span>한 장</span>으로 정리</h1>
    <div class="g4">
      <div><b>시간적</b><span>언제부터?</span></div>
      <div><b>공간적</b><span>어디서?</span></div>
      <div><b>사회적</b><span>어떤 제도?</span></div>
      <div><b>윤리적</b><span>바람직한가?</span></div>
    </div>
    ${say('최근 학평 8번, 모두 1번 문제로 나온 단원이야.')}
  </div></section>` });

  pages.push({ name: '칠판-시간적', html: `<section class="slide n4"><div class="bd">
    <p class="tp">관점 01<span>3 / 10</span></p>
    <h2 class="h2">시간적 관점</h2>
    <p class="q">언제부터, 어떻게 변해 왔을까?</p>
    <div class="rw"><b>주목</b><p>현상이 나타난 시대적 배경과 역사적 맥락</p></div>
    <div class="rw"><b>자료</b><p>사료(유물·유적, 옛 신문 기사, 문서 기록), 과거 통계</p></div>
    <div class="rw"><b>예시</b><p>교복 모양이 시대에 따라 어떻게 달라졌는지 조사함</p></div>
    <div class="rw"><b>이런 말</b><p class="kw">${KW.join(' · ')}</p></div>
    ${say('과거를 분석해서 현재를 이해하고, 미래 변화 방향까지 예측하는 거야.')}
  </div></section>` });

  pages.push({ name: '칠판-헷갈림', html: `<section class="slide n4"><div class="bd">
    <p class="tp">헷갈림 주의<span>8 / 10</span></p>
    <h2 class="h2">자주 헷갈리는 것 <span>3</span></h2>
    ${TRAPS.map(([q, a], i) => `<div class="qa"><p class="qq"><em>Q${i + 1}</em>${q}</p><p class="aa">${a}</p></div>`).join('')}
    ${say('소재 말고, 문장이 무엇에 초점을 두는지만 보면 돼.')}
  </div></section>` });

  const css = `
  .n4 { background: #5b4636; padding: 34px; font-family: 'SCDream', sans-serif; color: #f1ede2; letter-spacing: -0.03em; }
  /* 칠판 면: 짙은 초록 + 아주 옅은 분필 자국 */
  .bd { flex: 1; border-radius: 6px; padding: 70px 66px 62px; display: flex; flex-direction: column; position: relative;
    background: radial-gradient(ellipse at 30% 20%, rgba(255,255,255,.06), transparent 55%), radial-gradient(ellipse at 80% 85%, rgba(255,255,255,.04), transparent 50%), #24453a;
    box-shadow: inset 0 0 0 3px #1b362d, inset 0 0 60px rgba(0,0,0,.25); }
  .bd b { font-weight: 700; }
  .tp { display: flex; justify-content: space-between; font-size: 28px; font-weight: 600; color: #c9d3c6; padding-bottom: 20px; border-bottom: 2px solid rgba(241,237,226,.35); }
  .h1 { font-family: 'BlackHan'; font-weight: 400; font-size: 120px; line-height: 1.15; margin-top: 64px; letter-spacing: -0.01em; }
  .h1 span, .h2 span { color: #f6d365; }
  .g4 { display: grid; grid-template-columns: 1fr 1fr; gap: 0; margin-top: 60px; border-top: 2px solid rgba(241,237,226,.35); }
  .g4 div { padding: 36px 0 34px; border-bottom: 2px solid rgba(241,237,226,.35); display: flex; flex-direction: column; }
  .g4 div:nth-child(odd) { border-right: 2px solid rgba(241,237,226,.35); }
  .g4 div:nth-child(even) { padding-left: 36px; }
  .g4 b { font-family: 'BlackHan'; font-weight: 400; font-size: 54px; }
  .g4 span { font-size: 30px; color: #c9d3c6; margin-top: 6px; }
  .h2 { font-family: 'BlackHan'; font-weight: 400; font-size: 100px; line-height: 1.15; margin-top: 48px; }
  .q { font-size: 44px; font-weight: 700; color: #f6d365; margin-top: 16px; }
  .rw { display: grid; grid-template-columns: 150px 1fr; gap: 10px; align-items: baseline; padding: 30px 0; border-bottom: 2px dashed rgba(241,237,226,.3); }
  .rw:first-of-type { margin-top: 36px; }
  .rw b { font-size: 29px; color: #c9d3c6; }
  .rw p { font-size: 35px; line-height: 1.55; }
  .kw { font-weight: 700; }
  .qa { padding: 32px 0; border-bottom: 2px dashed rgba(241,237,226,.3); }
  .qa:first-of-type { margin-top: 36px; }
  .qq { font-size: 37px; font-weight: 700; line-height: 1.4; }
  .qq em { font-style: normal; color: #f6d365; margin-right: 14px; font-weight: 800; }
  .aa { font-size: 33px; line-height: 1.55; margin-top: 10px; color: #d9dfd3; padding-left: 62px; }
  .aa b { color: #f6d365; }
  .say { margin-top: auto; border: 2px solid #f6d365; border-radius: 6px; padding: 24px 30px; display: flex; justify-content: space-between; align-items: flex-end; gap: 20px; }
  .say p { font-size: 34px; font-weight: 600; line-height: 1.5; color: #f6d365; }
  .say span { flex: none; font-size: 26px; font-weight: 700; color: #c9d3c6; }
  `;
  return { pages, css };
}
