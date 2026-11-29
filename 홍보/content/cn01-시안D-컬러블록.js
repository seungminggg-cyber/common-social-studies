// 시안 D — '컬러 블록'형 (위는 남색 색면에 제목, 아래는 밝은 면에 내용 / 인강 강사 브랜드 느낌)
// A·B보다 덜 귀엽게: 동그라미 얼굴·말풍선 꼬리·스티커 없음. 제목 G마켓 산스 + 본문 페이퍼로지.
// 강사가 고르면 cn01 본편으로 옮기고 이 파일은 지움.

const FONTS = `
@font-face { font-family: 'Gmarket'; src: url('FONTS/GmarketSansMedium.woff') format('woff'); font-weight: 500; }
@font-face { font-family: 'Gmarket'; src: url('FONTS/GmarketSansBold.woff') format('woff'); font-weight: 700; }
@font-face { font-family: 'Paperlogy'; src: url('FONTS/Paperlogy-5Medium.woff2') format('woff2'); font-weight: 500; }
@font-face { font-family: 'Paperlogy'; src: url('FONTS/Paperlogy-6SemiBold.woff2') format('woff2'); font-weight: 600; }
@font-face { font-family: 'Paperlogy'; src: url('FONTS/Paperlogy-7Bold.woff2') format('woff2'); font-weight: 700; }
@font-face { font-family: 'Paperlogy'; src: url('FONTS/Paperlogy-8ExtraBold.woff2') format('woff2'); font-weight: 800; }
`;

export default function () {
  const pages = [];
  const top = (pg) => `<div class="d-top"><span class="logo"><i></i>통합사회 <b>승민T</b></span>${pg ? `<span class="d-pg">${pg} / 10</span>` : ''}</div>`;
  const say = (t) => `<div class="d-say"><p>${t}</p><span>— 승민T</span></div>`;

  // D1 표지
  pages.push({ name: 'D표지', html: `<section class="slide nd cover">
    ${top()}
    <span class="lab">통합사회1 · 첫 단원</span>
    <h1 class="d-h">네 가지 관점,<br><span>한 장</span>으로 정리</h1>
    <div class="quad">
      <div><em>01</em><b>시간적</b><span>언제부터?</span></div>
      <div><em>02</em><b>공간적</b><span>어디서?</span></div>
      <div><em>03</em><b>사회적</b><span>어떤 제도?</span></div>
      <div><em>04</em><b>윤리적</b><span>바람직한가?</span></div>
      <strong>사회<br>현상</strong>
    </div>
    ${say('최근 학평 8번, 모두 1번 문제로 나온 단원이야.')}
  </section>` });

  // D3 시간적 관점
  pages.push({ name: 'D시간적', html: `<section class="slide nd split">
    <div class="blk">
      ${top('03')}
      <span class="lab">관점 01</span>
      <h2 class="d-t">시간적 관점</h2>
      <p class="d-q">언제부터, 어떻게 변해 왔을까?</p>
      <span class="big">01</span>
    </div>
    <div class="low">
      <div class="r"><span>주목</span><p>현상이 나타난 <b>시대적 배경</b>과 <b>역사적 맥락</b></p></div>
      <div class="r"><span>자료</span><p>사료(유물·유적, 옛 신문 기사, 문서 기록), 과거 통계</p></div>
      <div class="r"><span>예시</span><p>교복 모양이 시대에 따라 어떻게 달라졌는지 조사함</p></div>
      <div class="r kw"><span>이런 말</span><p>${['언제', '변화', '추이', '역사', '시대', '배경', '기원'].map((k) => `<i>${k}</i>`).join('')}</p></div>
      ${say('과거를 분석해서 현재를 이해하고, 미래 변화 방향까지 예측하는 거야.')}
    </div>
  </section>` });

  // D8 헷갈리는 것 — 학생 질문 / 승민T 답 (대화형, 꼬리·얼굴 없이)
  const traps = [
    ['‘제도’가 보이면 무조건 사회적 관점이죠?', '아니야. 제도의 효과를 <b>분석</b>하면 사회적, 옳은지 <b>평가</b>하면 윤리적 관점이야.'],
    ['정치적·경제적 관점은 따로 있는 거죠?', '아니야. 정치·경제는 <b>사회적 관점 안에</b> 들어가.'],
    ['한 해 분포 지도로 변화 추이도 알 수 있죠?', '한 해 분포는 공간적 관점이야. 변화는 <b>여러 시기 자료</b>로 봐야 해(시간적).'],
  ];
  pages.push({ name: 'D헷갈림', html: `<section class="slide nd split">
    <div class="blk short">
      ${top('08')}
      <span class="lab">헷갈림 주의</span>
      <h2 class="d-t">이거 맞아요, 쌤?</h2>
    </div>
    <div class="low chat">
      <div class="legend"><span class="ls">학생</span><span class="lt">승민T</span></div>
      ${traps.map(([q, a]) => `<div class="m s"><p>${q}</p></div><div class="m t"><p>${a}</p></div>`).join('')}
    </div>
  </section>` });

  const css = FONTS + `
  .nd { --navy: #16204a; --mint: #3fd8b6; --mint-d: #0f9e7e; font-family: 'Paperlogy', sans-serif; letter-spacing: -0.025em; color: var(--navy); }
  .nd b { font-weight: 800; }
  .d-top { display: flex; justify-content: space-between; align-items: center; font-size: 27px; font-weight: 500; color: #aeb6d6; position: relative; z-index: 1; }
  .logo { display: flex; align-items: center; gap: 12px; }
  .logo i { width: 26px; height: 26px; background: var(--mint); clip-path: polygon(0 0, 70% 0, 100% 30%, 100% 100%, 0 100%); }
  .logo b { color: #fff; font-weight: 800; }
  .d-pg { font-family: 'Gmarket'; font-weight: 500; font-size: 24px; }
  .lab { align-self: flex-start; margin-top: 60px; border: 2px solid var(--mint); color: var(--mint); font-size: 27px; font-weight: 700; padding: 10px 20px 8px; border-radius: 6px; position: relative; z-index: 1; }

  /* 표지 */
  .nd.cover { background: var(--navy); color: #fff; padding: 76px 80px 80px; }
  .d-h { font-family: 'Gmarket'; font-weight: 700; font-size: 100px; line-height: 1.22; letter-spacing: -0.05em; margin-top: 30px; }
  .d-h span { color: var(--mint); }
  .quad { position: relative; display: grid; grid-template-columns: 1fr 1fr; margin-top: 54px; border: 2px solid rgba(255,255,255,.22); border-radius: 22px; overflow: hidden; }
  .quad div { padding: 30px 36px 34px; display: flex; flex-direction: column; border-color: rgba(255,255,255,.22); border-style: solid; border-width: 0; }
  .quad div:nth-child(1) { border-right-width: 2px; border-bottom-width: 2px; }
  .quad div:nth-child(2) { border-bottom-width: 2px; align-items: flex-end; text-align: right; }
  .quad div:nth-child(3) { border-right-width: 2px; }
  .quad div:nth-child(4) { align-items: flex-end; text-align: right; }
  .quad em { font-style: normal; font-family: 'Gmarket'; font-weight: 500; font-size: 26px; color: var(--mint); }
  .quad b { font-family: 'Gmarket'; font-weight: 700; font-size: 48px; margin-top: 12px; letter-spacing: -0.04em; }
  .quad span { font-size: 30px; color: #aeb6d6; margin-top: 8px; font-weight: 500; }
  .quad strong { position: absolute; left: 50%; top: 50%; width: 150px; height: 150px; margin: -75px 0 0 -75px; border-radius: 50%; background: var(--mint); color: var(--navy);
    display: flex; align-items: center; justify-content: center; text-align: center; font-family: 'Gmarket'; font-weight: 700; font-size: 32px; line-height: 1.2; padding-top: 6px; }

  /* 위아래 나눔 */
  .nd.split { padding: 0; background: #f3f4f8; }
  .blk { background: var(--navy); color: #fff; padding: 76px 80px 60px; display: flex; flex-direction: column; position: relative; overflow: hidden; flex: none; }
  .big { position: absolute; right: 50px; bottom: -60px; font-family: 'Gmarket'; font-weight: 700; font-size: 300px; color: rgba(255,255,255,.06); letter-spacing: -0.05em; line-height: 1; }
  .d-t { font-family: 'Gmarket'; font-weight: 700; font-size: 88px; letter-spacing: -0.05em; margin-top: 26px; line-height: 1.15; }
  .d-q { font-size: 44px; font-weight: 700; color: var(--mint); margin-top: 18px; letter-spacing: -0.04em; }
  .low { flex: 1; padding: 30px 80px 72px; display: flex; flex-direction: column; }
  .low .r { display: grid; grid-template-columns: 128px 1fr; gap: 20px; align-items: baseline; padding: 26px 0; border-bottom: 2px solid #dfe2ea; }
  .low .r > span { font-size: 28px; font-weight: 800; color: var(--mint-d); }
  .low p { font-size: 35px; font-weight: 500; line-height: 1.5; }
  .low .kw p { display: flex; flex-wrap: wrap; gap: 12px; }
  .low .kw i { font-style: normal; font-size: 31px; font-weight: 700; background: #fff; border: 2px solid #d5d9e4; border-radius: 8px; padding: 8px 18px 6px; }

  /* 승민T 한마디: 민트 세로줄 + 서명 */
  .d-say { margin-top: auto; border-left: 8px solid var(--mint); padding: 6px 0 6px 30px; }
  .d-say p { font-size: 38px; font-weight: 700; line-height: 1.45; letter-spacing: -0.04em; }
  .d-say span { display: block; font-size: 27px; font-weight: 600; margin-top: 10px; color: #7a82a0; }
  .cover .d-say { margin-top: auto; }
  .cover .d-say span { color: #aeb6d6; }

  /* 대화 */
  .blk.short { padding-bottom: 54px; }
  .chat { gap: 12px; padding-top: 34px; }
  .legend { display: flex; justify-content: space-between; font-size: 25px; font-weight: 700; color: #8a90a8; margin-bottom: 4px; }
  .legend .lt { color: var(--mint-d); }
  .m { display: flex; flex-direction: column; max-width: 800px; }
  .m span { font-size: 24px; font-weight: 700; color: #8a90a8; margin-bottom: 8px; }
  .m p { font-size: 32px; line-height: 1.45; padding: 20px 28px; border-radius: 14px; font-weight: 500; }
  .m.s p { background: #fff; border: 2px solid #e0e3eb; }
  .m.t { align-self: flex-end; align-items: flex-end; margin-bottom: 22px; }
  .m.t span { color: var(--mint-d); }
  .m.t p { background: var(--navy); color: #fff; }
  .m.t p b { color: var(--mint); }
  `;
  return { pages, css };
}
