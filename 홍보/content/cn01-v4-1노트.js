// 4차 시안 ① 노트형 — 스프링 노트 + 줄 공책, 검정 글자 + 노란 형광펜 하나, 빨간색은 답(A)에만
// 글꼴: 에스코어 드림. 강사가 고르면 cn01 본편으로 옮기고 이 파일은 지움.

const KW = ['언제', '변화', '추이', '역사', '시대', '배경', '기원'];
const TRAPS = [
  ['‘제도’가 보이면 무조건 사회적 관점?', '아니야. 제도의 효과를 <b>분석</b>하면 사회적, 제도가 옳은지 <b>평가</b>하면 윤리적 관점이야.'],
  ['정치적·경제적 관점은 따로 있는 관점?', '아니야. 정치·경제는 <b>사회적 관점 안에</b> 들어가.'],
  ['한 해 분포 지도로 변화 추이를 알 수 있다?', '아니야. 한 해 분포는 공간적 관점이고, 변화는 <b>여러 시기 자료</b>로 봐야 해.'],
];

export default function () {
  const rings = `<div class="rings">${'<i></i>'.repeat(13)}</div>`;
  const say = (t) => `<div class="say"><b>승민T</b><p>${t}</p></div>`;
  const pages = [];

  pages.push({ name: '노트-표지', html: `<section class="slide n1">${rings}<div class="pp">
    <span class="tg">통합사회1 · 01 통합적 관점</span>
    <h1 class="h1">네 가지 관점,<br><span class="mk">한 장</span>으로 정리</h1>
    <ol class="ls">
      <li><em>01</em><b>시간적 관점</b><span>언제부터 변했나?</span></li>
      <li><em>02</em><b>공간적 관점</b><span>어디서 나타나나?</span></li>
      <li><em>03</em><b>사회적 관점</b><span>어떤 제도 때문인가?</span></li>
      <li><em>04</em><b>윤리적 관점</b><span>바람직한가?</span></li>
    </ol>
    ${say('최근 학평 8번, 모두 1번 문제로 나온 단원이야.')}
  </div></section>` });

  pages.push({ name: '노트-시간적', html: `<section class="slide n1">${rings}<div class="pp">
    <span class="tg">관점 01</span>
    <h2 class="h2">시간적 관점</h2>
    <p class="q"><span class="mk">언제부터, 어떻게 변해 왔을까?</span></p>
    <div class="rw"><b>주목</b><p>현상이 나타난 시대적 배경과 역사적 맥락</p></div>
    <div class="rw"><b>자료</b><p>사료(유물·유적, 옛 신문 기사, 문서 기록), 과거 통계</p></div>
    <div class="rw"><b>예시</b><p>교복 모양이 시대에 따라 어떻게 달라졌는지 조사함</p></div>
    <div class="rw"><b>이런 말</b><p class="kw">${KW.map((k) => `<i>#${k}</i>`).join('')}</p></div>
    ${say('과거를 분석해서 현재를 이해하고, 미래 변화 방향까지 예측하는 거야.')}
  </div></section>` });

  pages.push({ name: '노트-헷갈림', html: `<section class="slide n1">${rings}<div class="pp">
    <span class="tg">헷갈림 주의</span>
    <h2 class="h2">자주 헷갈리는 것 <span class="mk">3</span></h2>
    ${TRAPS.map(([q, a], i) => `<div class="qa"><p class="qq"><em>Q${i + 1}.</em>${q}</p><p class="aa"><em>A.</em>${a}</p></div>`).join('')}
    ${say('소재 말고, 문장이 무엇에 초점을 두는지만 보면 돼.')}
  </div></section>` });

  const css = `
  .n1 { background: #e9e6de; padding: 54px 46px 46px; font-family: 'SCDream', sans-serif; color: #1c1c1c; letter-spacing: -0.03em; }
  .n1 b { font-weight: 700; }
  /* 스프링 */
  .rings { position: absolute; left: 90px; right: 90px; top: 26px; display: flex; justify-content: space-between; z-index: 2; }
  .rings i { width: 20px; height: 62px; border-radius: 10px; background: linear-gradient(90deg, #3a3a3a, #8a8a8a 45%, #2d2d2d); }
  /* 줄 공책 종이 */
  .pp { position: relative; flex: 1; background-color: #fffefa; border-radius: 10px; padding: 96px 64px 56px 96px; display: flex; flex-direction: column;
    background-image: linear-gradient(90deg, transparent 66px, #f0b4ad 66px, #f0b4ad 68px, transparent 68px), repeating-linear-gradient(transparent 0 63px, #e7e3d8 63px 65px);
    box-shadow: 0 2px 0 #d9d5ca, 0 10px 24px rgba(0,0,0,.08); }
  .tg { align-self: flex-start; font-size: 26px; font-weight: 600; border: 2px solid #1c1c1c; border-radius: 30px; padding: 9px 22px 7px; background: #fffefa; }
  .mk { background: linear-gradient(transparent 55%, #ffe066 55%, #ffe066 92%, transparent 92%); padding: 0 4px; }
  .h1 { font-size: 108px; font-weight: 900; line-height: 1.22; letter-spacing: -0.06em; margin-top: 40px; }
  .h2 { font-size: 92px; font-weight: 900; line-height: 1.2; letter-spacing: -0.06em; margin-top: 34px; }
  .ls { list-style: none; margin-top: 44px; }
  .ls li { display: grid; grid-template-columns: 70px 280px 1fr; align-items: baseline; padding: 30px 0; border-bottom: 2px solid #1c1c1c; }
  .ls li:first-child { border-top: 2px solid #1c1c1c; }
  .ls em { font-style: normal; font-size: 28px; font-weight: 600; color: #8b877c; }
  .ls b { font-size: 44px; font-weight: 800; }
  .ls span { font-size: 34px; color: #55524a; }
  .q { font-size: 44px; font-weight: 700; margin-top: 18px; }
  .rw { display: grid; grid-template-columns: 150px 1fr; gap: 10px; align-items: baseline; padding: 30px 0; border-bottom: 2px solid #1c1c1c; }
  .rw:first-of-type { margin-top: 40px; border-top: 2px solid #1c1c1c; }
  .rw b { font-size: 29px; font-weight: 800; }
  .rw p { font-size: 35px; line-height: 1.55; }
  .kw { font-weight: 600; display: flex; flex-wrap: wrap; gap: 4px 18px; }
  .kw i { font-style: normal; white-space: nowrap; }
  .qa { padding: 34px 0; border-bottom: 2px solid #1c1c1c; }
  .qa:first-of-type { margin-top: 40px; border-top: 2px solid #1c1c1c; }
  .qa em { font-style: normal; font-weight: 900; margin-right: 12px; }
  .qq { font-size: 37px; font-weight: 700; line-height: 1.4; }
  .aa { font-size: 33px; line-height: 1.55; margin-top: 12px; color: #3b3934; }
  .aa em { color: #d63a2f; }
  .say { margin-top: auto; display: flex; gap: 22px; align-items: baseline; background: #1c1c1c; color: #fff; padding: 26px 32px; border-radius: 8px; }
  .say b { flex: none; font-size: 27px; font-weight: 800; color: #ffe066; }
  .say p { font-size: 33px; font-weight: 600; line-height: 1.5; }
  `;
  return { pages, css };
}
