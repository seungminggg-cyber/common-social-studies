// 시안 C — '정리 노트'형 (밝은 바탕, 흰 카드, 곧은 형광펜, 아래 '승민T 한마디' 띠)
// A·B보다 덜 귀엽게: 손글씨·기울기·포스트잇·말풍선 꼬리 없음. 글꼴은 페이퍼로지 한 가지.
// 강사가 고르면 cn01 본편으로 옮기고 이 파일은 지움.

const FONTS = `
@font-face { font-family: 'Paperlogy'; src: url('FONTS/Paperlogy-4Regular.woff2') format('woff2'); font-weight: 400; }
@font-face { font-family: 'Paperlogy'; src: url('FONTS/Paperlogy-5Medium.woff2') format('woff2'); font-weight: 500; }
@font-face { font-family: 'Paperlogy'; src: url('FONTS/Paperlogy-6SemiBold.woff2') format('woff2'); font-weight: 600; }
@font-face { font-family: 'Paperlogy'; src: url('FONTS/Paperlogy-7Bold.woff2') format('woff2'); font-weight: 700; }
@font-face { font-family: 'Paperlogy'; src: url('FONTS/Paperlogy-8ExtraBold.woff2') format('woff2'); font-weight: 800; }
@font-face { font-family: 'Paperlogy'; src: url('FONTS/Paperlogy-9Black.woff2') format('woff2'); font-weight: 900; }
`;

export default function () {
  const pages = [];
  const head = (pg) => `<div class="c-top"><span class="logo"><i></i>통합사회 <b>승민T</b></span>${pg ? `<span class="c-pg">${pg}</span>` : ''}</div>`;
  const say = (t) => `<div class="c-say"><span class="c-who">승민T 한마디</span><p>${t}</p></div>`;

  // C1 표지
  pages.push({ name: 'C표지', html: `<section class="slide nc cover">
    ${head()}
    <span class="lab">통합사회1 · 01 통합적 관점</span>
    <h1 class="c-h">네 가지 관점,<br><span class="hl">한 장</span>으로 정리</h1>
    <p class="c-s">시간적 · 공간적 · 사회적 · 윤리적 관점 구별법</p>
    <div class="c-grid">
      <div><em>01</em><b>시간적 관점</b><span>언제부터 변했나?</span></div>
      <div><em>02</em><b>공간적 관점</b><span>어디서 나타나나?</span></div>
      <div><em>03</em><b>사회적 관점</b><span>어떤 제도 때문인가?</span></div>
      <div><em>04</em><b>윤리적 관점</b><span>바람직한가?</span></div>
    </div>
    ${say('최근 학평 8번, 모두 1번 문제로 나온 단원이야.')}
  </section>` });

  // C3 시간적 관점
  pages.push({ name: 'C시간적', html: `<section class="slide nc">
    ${head('03')}
    <span class="lab">관점 01</span>
    <h2 class="c-t"><span class="hl">시간적</span> 관점</h2>
    <p class="c-q"><i>Q.</i>언제부터, 어떻게 변해 왔을까?</p>
    <div class="c-card">
      <div class="r"><span>주목</span><p>현상이 나타난 <b>시대적 배경</b>과 <b>역사적 맥락</b></p></div>
      <div class="r"><span>자료</span><p>사료(유물·유적, 옛 신문 기사, 문서 기록), 과거 통계</p></div>
      <div class="r"><span>예시</span><p>교복 모양이 시대에 따라 어떻게 달라졌는지 조사함</p></div>
      <div class="r kw"><span>이런 말</span><p>${['언제', '변화', '추이', '역사', '시대', '배경', '기원'].map((k) => `<i>${k}</i>`).join('')}</p></div>
    </div>
    ${say('과거를 분석해서 현재를 이해하고, 미래 변화 방향까지 예측하는 거야.')}
  </section>` });

  // C8 헷갈리는 것 — Q / A 카드
  const traps = [
    ['‘제도’가 보이면 무조건 사회적 관점?', '아니야. 제도의 효과를 <b>분석</b>하면 사회적, 제도가 옳은지 <b>평가</b>하면 윤리적 관점이야.'],
    ['정치적·경제적 관점은 따로 있는 관점?', '아니야. 정치·경제는 <b>사회적 관점 안에</b> 들어가.'],
    ['한 해의 분포 지도로 변화 추이를 알 수 있다?', '아니야. 한 해 분포는 공간적 관점이고, 변화를 보려면 <b>여러 시기의 자료</b>가 필요해(시간적).'],
  ];
  pages.push({ name: 'C헷갈림', html: `<section class="slide nc">
    ${head('08')}
    <span class="lab">헷갈림 주의</span>
    <h2 class="c-t">자주 헷갈리는 것 <span class="hl">3가지</span></h2>
    <div class="c-qa">${traps.map(([q, a], i) => `<div class="qa">
      <div class="q"><em>Q${i + 1}</em><p>${q}</p></div>
      <div class="a"><em>A</em><p>${a}</p></div></div>`).join('')}</div>
    ${say('소재 말고, 문장이 무엇에 초점을 두는지만 보면 돼.')}
  </section>` });

  const css = FONTS + `
  .nc { --ink: #17204a; --mint: #18b894; --mint-l: #c8f1e6; --line: #e4e2db;
    font-family: 'Paperlogy', sans-serif; color: var(--ink); background: #f6f5f1; padding: 76px 80px 80px; letter-spacing: -0.025em; }
  .nc b { font-weight: 800; }
  .c-top { display: flex; justify-content: space-between; align-items: center; font-size: 27px; font-weight: 500; color: #5b6380; }
  .logo { display: flex; align-items: center; gap: 12px; }
  .logo i { width: 26px; height: 26px; background: var(--mint); clip-path: polygon(0 0, 70% 0, 100% 30%, 100% 100%, 0 100%); }
  .logo b { color: var(--ink); font-weight: 800; }
  .c-pg { font-weight: 700; color: #8a90a6; }
  .lab { align-self: flex-start; margin-top: 64px; background: var(--ink); color: #fff; font-size: 28px; font-weight: 700; padding: 12px 22px 10px; border-radius: 8px; }
  /* 곧은 형광펜: 글자 아래 40%만 칠함 */
  .hl { background: linear-gradient(transparent 58%, var(--mint-l) 58%, var(--mint-l) 94%, transparent 94%); padding: 0 6px; margin: 0 -6px; }

  .c-h { font-size: 112px; font-weight: 900; line-height: 1.16; letter-spacing: -0.05em; margin-top: 30px; }
  .c-s { font-size: 36px; font-weight: 500; color: #5b6380; margin-top: 26px; }
  .c-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-top: 56px; }
  .c-grid div { background: #fff; border: 2px solid var(--line); border-radius: 18px; padding: 28px 32px 30px; display: flex; flex-direction: column; }
  .c-grid em { font-style: normal; font-size: 28px; font-weight: 800; color: var(--mint); }
  .c-grid b { font-size: 44px; font-weight: 800; margin-top: 8px; letter-spacing: -0.04em; }
  .c-grid span { font-size: 30px; color: #6b7290; margin-top: 6px; font-weight: 500; }

  .c-t { font-size: 96px; font-weight: 900; letter-spacing: -0.05em; line-height: 1.15; margin-top: 26px; }
  .c-q { font-size: 46px; font-weight: 800; margin-top: 22px; letter-spacing: -0.04em; }
  .c-q i { font-style: normal; color: var(--mint); margin-right: 14px; }
  .c-card { background: #fff; border: 2px solid var(--line); border-radius: 22px; padding: 10px 40px; margin-top: 44px; }
  .c-card .r { display: grid; grid-template-columns: 118px 1fr; gap: 20px; align-items: baseline; padding: 26px 0; border-bottom: 2px solid #efede7; }
  .c-card .r:last-child { border-bottom: 0; }
  .c-card .r > span { font-size: 28px; font-weight: 800; color: var(--mint); }
  .c-card p { font-size: 35px; font-weight: 500; line-height: 1.5; }
  .c-card .kw p { display: flex; flex-wrap: wrap; gap: 12px; }
  .c-card .kw p { gap: 10px; }
  .c-card .kw i { font-style: normal; font-size: 30px; font-weight: 700; border: 2px solid #d9dce6; border-radius: 10px; padding: 7px 14px 5px; }

  .c-qa { margin-top: 40px; display: flex; flex-direction: column; gap: 18px; margin-bottom: 30px; }
  .qa { background: #fff; border: 2px solid var(--line); border-radius: 20px; padding: 24px 34px 26px; }
  .qa .q, .qa .a { display: grid; grid-template-columns: 64px 1fr; gap: 10px; align-items: baseline; }
  .qa em { font-style: normal; font-size: 34px; font-weight: 900; }
  .qa .q em { color: #8a90a6; }
  .qa .a em { color: var(--mint); }
  .qa .q p { font-size: 35px; font-weight: 800; line-height: 1.4; letter-spacing: -0.04em; }
  .qa .a { margin-top: 12px; padding-top: 14px; border-top: 2px solid #efede7; }
  .qa .a p { font-size: 32px; font-weight: 500; line-height: 1.5; color: #333b5a; }

  /* 승민T 한마디 띠 (모든 장 맨 아래, 강사 말투) */
  .c-say { margin-top: auto; background: var(--ink); color: #fff; border-radius: 20px; padding: 28px 38px 30px; display: flex; flex-direction: column; gap: 8px; }
  .c-who { font-size: 26px; font-weight: 800; color: #5fe3c2; }
  .c-say p { font-size: 36px; font-weight: 600; line-height: 1.45; letter-spacing: -0.035em; }
  `;
  return { pages, css };
}
