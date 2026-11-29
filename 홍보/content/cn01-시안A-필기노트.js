// 시안 A — '승민T 필기 노트'형 (공부 계정 느낌: 모눈 종이, 마스킹테이프, 형광펜, 손글씨 메모, 포스트잇)
// 글꼴: 페이퍼로지(Paperlogy, OFL) + 나눔손글씨 펜(OFL). 강사가 고르면 cn01 본편으로 옮기고 이 파일은 지움.

const FONTS = `
@font-face { font-family: 'Paperlogy'; src: url('FONTS/Paperlogy-4Regular.woff2') format('woff2'); font-weight: 400; }
@font-face { font-family: 'Paperlogy'; src: url('FONTS/Paperlogy-5Medium.woff2') format('woff2'); font-weight: 500; }
@font-face { font-family: 'Paperlogy'; src: url('FONTS/Paperlogy-6SemiBold.woff2') format('woff2'); font-weight: 600; }
@font-face { font-family: 'Paperlogy'; src: url('FONTS/Paperlogy-7Bold.woff2') format('woff2'); font-weight: 700; }
@font-face { font-family: 'Paperlogy'; src: url('FONTS/Paperlogy-8ExtraBold.woff2') format('woff2'); font-weight: 800; }
@font-face { font-family: 'Paperlogy'; src: url('FONTS/Paperlogy-9Black.woff2') format('woff2'); font-weight: 900; }
@font-face { font-family: 'NanumPen'; src: url('FONTS/NanumPenScript-Regular.ttf') format('truetype'); }
`;

// 손으로 그린 듯한 화살표·동그라미 (SVG)
const arrow = (d, w, h, color = '#e8553e', sw = 5) => `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;

export default function () {
  const pages = [];

  // A1 표지
  pages.push({ name: 'A표지', html: `<section class="slide na cover">
    <div class="tape t1">통합사회1 · 첫 단원</div>
    <h1 class="na-h">네 가지 관점,<br><span class="mk">한 장</span>으로 끝!</h1>
    <div class="pen note1">학평 8번 연속 <b>1번 문제</b>로 나옴</div>
    <div class="arr1">${arrow('<path d="M10 70 C 60 10, 130 10, 170 40"/><path d="M150 22 L172 41 L146 52"/>', 190, 90)}</div>
    <div class="posts">
      <div class="po y"><b>시간적</b><span>언제?</span></div>
      <div class="po m"><b>공간적</b><span>어디서?</span></div>
      <div class="po p"><b>사회적</b><span>어떤 제도?</span></div>
      <div class="po b"><b>윤리적</b><span>바람직?</span></div>
    </div>
    <div class="na-foot"><span class="handle">통합사회 승민T</span><span class="pen swipe">넘겨서 정리하기 →</span></div>
  </section>` });

  // A3 시간적 관점
  pages.push({ name: 'A시간적', html: `<section class="slide na">
    <div class="tape t2">관점 01</div>
    <h2 class="na-t"><span class="ul">시간적 관점</span></h2>
    <p class="pen big-q">“언제부터, 어떻게 변해 왔을까?”</p>
    <div class="paper">
      <div class="r"><span class="lb">주목</span><p>현상이 나타난 <b>시대적 배경</b>과 <b>역사적 맥락</b></p></div>
      <div class="r"><span class="lb">자료</span><p>사료(유물·유적, 옛 신문 기사, 문서 기록), 과거 통계</p></div>
      <div class="r"><span class="lb">예시</span><p>교복 모양이 시대에 따라 어떻게 달라졌는지 조사함</p></div>
    </div>
    <div class="post-k"><div class="pen pk-h">이런 말 나오면 시간적!</div><p>언제 · 변화 · 추이 · 역사<br>시대 · 배경 · 기원</p></div>
    <div class="pen tip">과거를 분석해<br>현재를 이해하고,<br><u>미래 변화</u>까지 예측!</div>
    <div class="na-foot"><span class="handle">통합사회 승민T</span><span class="pg">3</span></div>
  </section>` });

  // A8 헷갈리는 것 (질문 → 답)
  const traps = [
    ['‘제도’가 보이면 무조건 사회적 관점?', '제도의 효과를 <b>분석</b>하면 사회적, 제도가 옳은지 <b>평가</b>하면 윤리적 관점'],
    ['정치적·경제적 관점은 따로 있는 관점?', '정치·경제는 <b>사회적 관점 안에</b> 들어감'],
    ['한 해의 분포 지도로 변화 추이를 알 수 있다?', '한 해의 분포는 공간적 관점. 변화를 보려면 <b>여러 시기의 자료</b>가 필요함(시간적)'],
  ];
  pages.push({ name: 'A헷갈림', html: `<section class="slide na">
    <div class="tape t3">헷갈림 주의</div>
    <h2 class="na-t">자주 헷갈리는 것 <span class="mk">3가지</span></h2>
    <div class="qa">${traps.map(([q, a], i) => `<div class="qa-c${i % 2 ? ' r2' : ''}">
      <div class="qa-q"><span class="qn">Q${i + 1}</span><p>${q}</p><span class="pen nope">아님!</span></div>
      <p class="qa-a">${a}</p></div>`).join('')}</div>
    <div class="na-foot"><span class="handle">통합사회 승민T</span><span class="pg">8</span></div>
  </section>` });

  const css = FONTS + `
  .na { font-family: 'Paperlogy', sans-serif; color: #1b2340; letter-spacing: -0.02em;
    background-color: #fbf8f1;
    background-image: linear-gradient(#e9e4d6 1.5px, transparent 1.5px), linear-gradient(90deg, #e9e4d6 1.5px, transparent 1.5px);
    background-size: 54px 54px; background-position: -2px -2px; padding: 90px 90px 90px; }
  .na b { font-weight: 800; }
  .pen { font-family: 'NanumPen', cursive; letter-spacing: 0; font-weight: 400; }
  /* 마스킹테이프 */
  .tape { align-self: flex-start; display: inline-block; padding: 14px 34px 12px; font-size: 30px; font-weight: 700; color: #1b2340;
    background: rgba(120, 214, 190, .75); transform: rotate(-2.5deg); margin-left: -10px;
    clip-path: polygon(2% 0, 98% 4%, 100% 50%, 98% 100%, 1% 96%, 0 50%); }
  .t2 { background: rgba(255, 210, 90, .8); } .t3 { background: rgba(250, 160, 150, .75); }
  /* 형광펜 (손으로 칠한 듯 살짝 기울고 끝이 고르지 않음) */
  .mk { position: relative; z-index: 0; white-space: nowrap; }
  .mk::before { content: ''; position: absolute; z-index: -1; left: -10px; right: -12px; bottom: 4px; height: 46%;
    background: #ffe14d; transform: rotate(-1.5deg); border-radius: 6px 14px 8px 18px; opacity: .9; }
  .ul { position: relative; z-index: 0; }
  .ul::before { content: ''; position: absolute; z-index: -1; left: -6px; right: -10px; bottom: 2px; height: 36%; background: #ffe14d; transform: rotate(-1deg); border-radius: 8px 16px 10px 20px; }

  /* 표지 */
  .na-h { font-size: 122px; font-weight: 900; line-height: 1.14; letter-spacing: -0.05em; margin-top: 70px; }
  .note1 { font-size: 62px; color: #e8553e; margin-top: 40px; margin-left: 210px; }
  .note1 b { font-weight: 400; text-decoration: underline; text-decoration-thickness: 3px; text-underline-offset: 8px; }
  .arr1 { position: absolute; left: 92px; top: 600px; transform: scaleY(-1) rotate(8deg); }
  .posts { display: grid; grid-template-columns: 1fr 1fr; gap: 34px 38px; margin-top: 70px; padding: 0 20px; }
  .po { height: 190px; padding: 30px 34px; box-shadow: 0 10px 18px rgba(60, 50, 20, .16), 0 2px 3px rgba(60, 50, 20, .12); display: flex; flex-direction: column; justify-content: space-between; }
  .po b { font-size: 50px; font-weight: 900; letter-spacing: -0.04em; }
  .po span { font-family: 'NanumPen'; font-size: 50px; color: #45506e; align-self: flex-end; }
  .po.y { background: #fff2a8; transform: rotate(-2deg); } .po.m { background: #c9f0e3; transform: rotate(1.5deg); }
  .po.p { background: #ffd9d2; transform: rotate(1deg); } .po.b { background: #d6e4ff; transform: rotate(-1.5deg); }
  .na-foot { position: absolute; left: 90px; right: 90px; bottom: 60px; display: flex; justify-content: space-between; align-items: center; }
  .handle { font-size: 26px; font-weight: 700; color: #6d7488; }
  .swipe { font-size: 50px; color: #e8553e; }
  .pg { font-family: 'NanumPen'; font-size: 44px; color: #6d7488; width: 64px; height: 64px; border: 3px solid #9aa0b0; border-radius: 50% 46% 52% 48%; display: flex; align-items: center; justify-content: center; }

  /* 관점 */
  .na-t { font-size: 96px; font-weight: 900; letter-spacing: -0.05em; line-height: 1.15; margin-top: 44px; }
  .big-q { font-size: 70px; color: #2f6fd6; margin-top: 22px; transform: rotate(-1deg); }
  .paper { background: #fff; margin-top: 36px; padding: 18px 44px; box-shadow: 0 8px 22px rgba(60, 50, 20, .10); border-radius: 4px; position: relative; }
  .paper .r { display: grid; grid-template-columns: 110px 1fr; gap: 20px; align-items: baseline; padding: 24px 0; border-bottom: 2px dashed #e3ddcf; }
  .paper .r:last-child { border-bottom: 0; }
  .lb { font-size: 28px; font-weight: 800; color: #fff; background: #1b2340; border-radius: 30px; text-align: center; padding: 6px 0 4px; }
  .paper p { font-size: 35px; font-weight: 500; line-height: 1.5; }
  .post-k { position: absolute; right: 80px; bottom: 150px; width: 470px; background: #fff2a8; padding: 30px 36px 34px; transform: rotate(2.5deg);
    box-shadow: 0 12px 20px rgba(60, 50, 20, .18); }
  .pk-h { font-size: 50px; color: #e8553e; }
  .post-k p { font-size: 36px; font-weight: 800; line-height: 1.5; margin-top: 8px; }
  .tip { position: absolute; left: 100px; bottom: 190px; font-size: 52px; line-height: 1.15; color: #2f6fd6; transform: rotate(-2deg); }
  .tip u { text-decoration-thickness: 3px; text-underline-offset: 6px; }
  .arr2 { position: absolute; left: 370px; bottom: 140px; }

  /* 헷갈림 */
  .qa { margin-top: 50px; display: flex; flex-direction: column; gap: 34px; }
  .qa-c { background: #fff; padding: 34px 40px 36px; box-shadow: 0 8px 22px rgba(60, 50, 20, .10); transform: rotate(-.6deg); position: relative; }
  .qa-c.r2 { transform: rotate(.6deg); }
  .qa-q { display: flex; align-items: center; gap: 20px; }
  .qn { flex: none; font-size: 40px; font-weight: 900; color: #e8553e; }
  .qa-q p { font-size: 38px; font-weight: 800; line-height: 1.35; letter-spacing: -0.04em; }
  .nope { flex: none; margin-left: auto; font-size: 54px; color: #e8553e; border: 4px solid #e8553e; border-radius: 50% 44% 52% 46%; padding: 2px 18px 0; transform: rotate(-8deg); }
  .qa-a { font-size: 33px; line-height: 1.5; font-weight: 500; margin-top: 16px; padding-top: 16px; border-top: 2px dashed #e3ddcf; color: #333b55; }
  `;
  return { pages, css };
}
