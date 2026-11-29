// 4차 시안 ③ 시험지형 — 흰 종이 + 검정 괘선(시험지·교재 모양), 강사 말은 빨간 펜 채점 느낌
// 글꼴: 에스코어 드림 + 제목 도현. 평가원 시험지를 흉내 내지 않고 '학원 개념 테스트지' 모양만 씀.
// 강사가 고르면 cn01 본편으로 옮기고 이 파일은 지움.

const KW = ['언제', '변화', '추이', '역사', '시대', '배경', '기원'];
const OX = [
  ['‘제도’라는 말이 보이면 무조건 사회적 관점이다.', '제도의 효과를 분석하면 사회적, 옳은지 평가하면 윤리적 관점이야.'],
  ['정치적·경제적 관점은 사회적 관점과 별개의 관점이다.', '정치·경제는 사회적 관점 안에 들어가.'],
  ['한 해의 분포 지도로 변화 추이를 알 수 있다.', '한 해 분포는 공간적 관점이야. 변화는 여러 시기 자료로 봐야 해.'],
];

export default function () {
  const head = (r) => `<div class="th"><span>통합사회 승민T</span><b>개념 체크</b><span>${r}</span></div>`;
  const red = (t) => `<div class="red"><span>승민T</span><p>${t}</p></div>`;
  const pages = [];

  pages.push({ name: '시험지-표지', html: `<section class="slide n3">
    ${head('제 1 회')}
    <div class="nm"><span>학교</span><i></i><span>이름</span><i></i></div>
    <p class="sub">통합사회1 · 01 통합적 관점</p>
    <h1 class="h1">네 가지 관점,<br>한 장으로 정리</h1>
    <div class="box"><p class="bq">사회 현상을 볼 때 쓰는 네 가지 관점은?</p>
      <ol class="ch5"><li><i>①</i>시간적 관점</li><li><i>②</i>공간적 관점</li><li><i>③</i>사회적 관점</li><li><i>④</i>윤리적 관점</li></ol>
    </div>
    ${red('최근 학평 8번, 모두 1번 문제로 나온 단원이야.')}
  </section>` });

  pages.push({ name: '시험지-시간적', html: `<section class="slide n3">
    ${head('3 / 10')}
    <div class="cpt"><span>개념 01</span><h2>시간적 관점</h2></div>
    <p class="q">“언제부터, 어떻게 변해 왔을까?”</p>
    <table class="tb">
      <tr><th>주목</th><td>현상이 나타난 <b>시대적 배경</b>과 <b>역사적 맥락</b></td></tr>
      <tr><th>자료</th><td>사료(유물·유적, 옛 신문 기사, 문서 기록), 과거 통계</td></tr>
      <tr><th>예시</th><td>교복 모양이 시대에 따라 어떻게 달라졌는지 조사함</td></tr>
      <tr><th>이런 말</th><td>${KW.join(' · ')}</td></tr>
    </table>
    ${red('과거를 분석해서 현재를 이해하고, 미래 변화 방향까지 예측하는 거야.')}
  </section>` });

  pages.push({ name: '시험지-헷갈림', html: `<section class="slide n3">
    ${head('8 / 10')}
    <div class="cpt"><span>헷갈림 주의</span><h2>맞으면 O, 틀리면 X</h2></div>
    <div class="ox">${OX.map(([q, a], i) => `<div class="it"><p><em>${i + 1}.</em>${q}<span class="pr">( <i>X</i> )</span></p><p class="fx">${a}</p></div>`).join('')}</div>
    <p class="note">세 문장 모두 X. 학평 1번에서 자주 쓰는 함정이야.</p>
  </section>` });

  const css = `
  .n3 { background: #fff; padding: 70px 76px 70px; font-family: 'SCDream', sans-serif; color: #111; letter-spacing: -0.03em; }
  .n3 b { font-weight: 700; }
  .th { display: grid; grid-template-columns: 1fr auto 1fr; align-items: end; padding-bottom: 18px; border-bottom: 6px double #111; font-size: 26px; font-weight: 600; }
  .th span:last-child { text-align: right; }
  .th b { font-family: 'DoHyeon'; font-weight: 400; font-size: 48px; letter-spacing: 0.1em; padding: 0 20px; }
  .nm { display: flex; justify-content: flex-end; align-items: center; gap: 12px; margin-top: 22px; font-size: 24px; font-weight: 600; }
  .nm i { width: 190px; height: 44px; border: 2px solid #111; }
  .sub { margin-top: 110px; font-size: 30px; font-weight: 600; color: #555; text-align: center; }
  .h1 { font-family: 'DoHyeon'; font-weight: 400; font-size: 118px; line-height: 1.15; text-align: center; margin-top: 18px; letter-spacing: -0.01em; }
  .box { border: 2px solid #111; margin-top: 90px; padding: 40px 46px; }
  .bq { font-size: 37px; font-weight: 700; }
  .ch5 { list-style: none; display: grid; grid-template-columns: 1fr 1fr; gap: 14px 30px; margin-top: 22px; }
  .ch5 li { font-size: 37px; font-weight: 500; }
  .ch5 i { font-style: normal; margin-right: 10px; }
  .red { margin-top: auto; display: flex; gap: 18px; align-items: baseline; color: #d92b2b; border-top: 2px solid #d92b2b; padding-top: 22px; }
  .red span { flex: none; font-size: 26px; font-weight: 800; border: 2px solid #d92b2b; border-radius: 6px; padding: 5px 12px 3px; }
  .red p { font-size: 34px; font-weight: 600; line-height: 1.5; }

  .cpt { display: flex; align-items: center; gap: 22px; margin-top: 50px; }
  .cpt span { flex: none; background: #111; color: #fff; font-size: 28px; font-weight: 700; padding: 12px 20px 10px; }
  .cpt h2 { font-family: 'DoHyeon'; font-weight: 400; font-size: 84px; letter-spacing: -0.01em; line-height: 1.1; }
  .q { font-size: 46px; font-weight: 700; margin-top: 40px; }
  .tb { width: 100%; border-collapse: collapse; margin-top: 34px; border-top: 3px solid #111; border-bottom: 3px solid #111; }
  .tb th, .tb td { border-bottom: 1px solid #bbb; padding: 36px 20px; vertical-align: baseline; text-align: left; }
  .tb th { width: 150px; background: #f2f2f2; font-size: 29px; font-weight: 700; border-right: 1px solid #bbb; }
  .tb td { font-size: 35px; line-height: 1.5; }

  .ox { margin-top: 40px; }
  .it { padding: 38px 0 40px; border-bottom: 1px solid #bbb; }
  .it:first-child { border-top: 3px solid #111; }
  .it p:first-child { font-size: 37px; font-weight: 600; line-height: 1.45; display: flex; gap: 10px; }
  .it em { font-style: normal; font-weight: 800; flex: none; }
  .pr { margin-left: auto; flex: none; padding-left: 20px; font-weight: 600; }
  .pr i { font-style: normal; color: #d92b2b; font-weight: 900; font-size: 40px; display: inline-block; width: 56px; text-align: center; border: 3px solid #d92b2b; border-radius: 50%; line-height: 52px; }
  .fx { color: #d92b2b; font-size: 33px; line-height: 1.5; margin-top: 12px; padding-left: 36px; font-weight: 500; }
  .note { margin-top: auto; font-size: 32px; font-weight: 700; color: #d92b2b; border-top: 2px solid #d92b2b; padding-top: 22px; }
  `;
  return { pages, css };
}
