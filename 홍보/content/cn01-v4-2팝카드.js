// 4차 시안 ② 팝 카드형 — 주황 바탕 + 검은 테두리 흰 카드(그림자 살짝 비낌), 제목은 검은고딕
// 미리캔버스 학원·수능 카드뉴스에서 자주 보이는 '검정 테두리 프레임' 모양. 강사가 고르면 cn01 본편으로 옮기고 이 파일은 지움.

const KW = ['언제', '변화', '추이', '역사', '시대', '배경', '기원'];
const TRAPS = [
  ['쌤, ‘제도’가 보이면 무조건 사회적 관점이죠?', '아니야. 제도의 효과를 <b>분석</b>하면 사회적, 옳은지 <b>평가</b>하면 윤리적 관점이야.'],
  ['정치적·경제적 관점은 따로 있는 거죠?', '아니야. 정치·경제는 <b>사회적 관점 안에</b> 들어가.'],
  ['한 해 분포 지도로 변화 추이도 알 수 있죠?', '한 해 분포는 공간적 관점이야. 변화는 <b>여러 시기 자료</b>로 봐야 해.'],
];

export default function () {
  const bar = `<div class="bar"><i></i><i></i><i></i></div>`;
  const pages = [];

  pages.push({ name: '팝-표지', html: `<section class="slide n2 cv">
    <div class="fr">${bar}<div class="in">
      <span class="pl">통합사회1 첫 단원</span>
      <h1 class="h1">네 가지 관점<br><span>한 장 정리</span></h1>
      <p class="sb">시간적 · 공간적 · 사회적 · 윤리적</p>
      <div class="g4">
        <div><em>01</em><b>시간적</b><span>언제부터?</span></div>
        <div><em>02</em><b>공간적</b><span>어디서?</span></div>
        <div><em>03</em><b>사회적</b><span>어떤 제도?</span></div>
        <div><em>04</em><b>윤리적</b><span>바람직한가?</span></div>
      </div>
    </div></div>
    <div class="ft"><span>@통합사회 승민T</span><span class="nx">넘겨 보기 →</span></div>
  </section>` });

  pages.push({ name: '팝-시간적', html: `<section class="slide n2">
    <div class="hd"><span>관점 01</span><span>03 / 10</span></div>
    <div class="fr">${bar}<div class="in">
      <h2 class="h2">시간적 관점</h2>
      <p class="q">언제부터, 어떻게 변해 왔을까?</p>
      <div class="rw"><b>주목</b><p>현상이 나타난 <strong>시대적 배경</strong>과 <strong>역사적 맥락</strong></p></div>
      <div class="rw"><b>자료</b><p>사료(유물·유적, 옛 신문 기사, 문서 기록), 과거 통계</p></div>
      <div class="rw"><b>예시</b><p>교복 모양이 시대에 따라 어떻게 달라졌는지 조사함</p></div>
      <div class="tags">${KW.map((k) => `<i>#${k}</i>`).join('')}</div>
    </div></div>
    <div class="say"><b>승민T</b><p>과거를 분석해서 현재를 이해하고, 미래 변화 방향까지 예측하는 거야.</p></div>
  </section>` });

  pages.push({ name: '팝-헷갈림', html: `<section class="slide n2">
    <div class="hd"><span>헷갈림 주의</span><span>08 / 10</span></div>
    <h2 class="h2 w">이거 맞아요, 쌤?</h2>
    <div class="ch">${TRAPS.map(([q, a]) => `<p class="s">${q}</p><p class="t"><span class="who">승민T</span>${a}</p>`).join('')}</div>
  </section>` });

  const css = `
  .n2 { background: #ff6b35; padding: 70px 70px 64px; font-family: 'SCDream', sans-serif; color: #141414; letter-spacing: -0.03em; }
  .n2 strong { font-weight: 800; }
  .fr { background: #fff; border: 4px solid #141414; border-radius: 22px; box-shadow: 10px 10px 0 #141414; overflow: hidden; display: flex; flex-direction: column; }
  .cv .fr { flex: 1; }
  .bar { height: 58px; border-bottom: 4px solid #141414; background: #ffd43b; display: flex; gap: 12px; align-items: center; padding: 0 24px; flex: none; }
  .bar i { width: 20px; height: 20px; border-radius: 50%; border: 3px solid #141414; background: #fff; }
  .in { padding: 44px 50px 50px; display: flex; flex-direction: column; flex: 1; }
  .pl { align-self: center; background: #141414; color: #fff; font-size: 28px; font-weight: 700; padding: 12px 28px 10px; border-radius: 40px; }
  .h1 { font-family: 'BlackHan'; font-weight: 400; font-size: 124px; line-height: 1.12; text-align: center; letter-spacing: -0.02em; margin-top: 34px; }
  .h1 span { color: #ff6b35; }
  .sb { text-align: center; font-size: 32px; font-weight: 600; color: #555; margin-top: 22px; }
  .g4 { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; margin-top: auto; }
  .g4 div { border: 3px solid #141414; border-radius: 16px; padding: 22px 26px 24px; display: flex; flex-direction: column; }
  .g4 em { font-style: normal; font-size: 24px; font-weight: 800; color: #ff6b35; }
  .g4 b { font-family: 'BlackHan'; font-weight: 400; font-size: 46px; margin-top: 6px; }
  .g4 span { font-size: 28px; color: #555; margin-top: 4px; font-weight: 500; }
  .ft { display: flex; justify-content: space-between; align-items: center; margin-top: 40px; font-size: 28px; font-weight: 700; color: #141414; }
  .nx { background: #141414; color: #fff; padding: 14px 28px 12px; border-radius: 40px; }

  .hd { display: flex; justify-content: space-between; font-size: 30px; font-weight: 800; color: #141414; margin-bottom: 28px; }
  .h2 { font-family: 'BlackHan'; font-weight: 400; font-size: 96px; line-height: 1.12; letter-spacing: -0.02em; }
  .h2.w { color: #fff; -webkit-text-stroke: 0; margin-top: 10px; }
  .q { align-self: flex-start; font-size: 40px; font-weight: 800; margin-top: 18px; background: #ffd43b; padding: 8px 14px 4px; }
  .rw { display: grid; grid-template-columns: 110px 1fr; gap: 14px; align-items: baseline; padding: 26px 0; border-bottom: 2px dashed #bdbdbd; }
  .rw:first-of-type { margin-top: 28px; }
  .rw b { font-size: 28px; font-weight: 800; color: #ff6b35; }
  .rw p { font-size: 34px; line-height: 1.5; }
  .tags { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 24px; }
  .tags i { font-style: normal; font-size: 29px; font-weight: 700; border: 3px solid #141414; border-radius: 30px; padding: 8px 18px 5px; }
  .say { margin-top: auto; display: flex; gap: 22px; align-items: baseline; background: #141414; color: #fff; padding: 26px 32px; border-radius: 18px; }
  .say b { flex: none; font-size: 27px; font-weight: 800; color: #ffd43b; }
  .say p { font-size: 33px; font-weight: 600; line-height: 1.5; }

  .ch { margin-top: 40px; display: flex; flex-direction: column; gap: 16px; }
  .ch p { font-size: 33px; line-height: 1.5; padding: 22px 28px; border: 4px solid #141414; border-radius: 20px; max-width: 800px; font-weight: 500; }
  .ch .s { background: #fff; align-self: flex-start; border-bottom-left-radius: 4px; }
  .ch .t { background: #141414; color: #fff; align-self: flex-end; border-bottom-right-radius: 4px; margin-bottom: 14px; }
  .ch .who { display: block; font-size: 24px; color: #ffd43b; margin-bottom: 4px; font-weight: 800; }
  .ch .t b { color: #ffd43b; font-weight: 800; }
  `;
  return { pages, css };
}
