// 시안 B — '컬러 카드'형 (미리캔버스 정보 카드뉴스 느낌: 색 바탕, 둥근 흰 카드, 말풍선, 메신저 대화)
// 글꼴: G마켓 산스(제목, 상업 이용 무료) + 페이퍼로지(본문, OFL). 강사가 고르면 cn01 본편으로 옮기고 이 파일은 지움.

const FONTS = `
@font-face { font-family: 'Gmarket'; src: url('FONTS/GmarketSansMedium.woff') format('woff'); font-weight: 500; }
@font-face { font-family: 'Gmarket'; src: url('FONTS/GmarketSansBold.woff') format('woff'); font-weight: 700; }
@font-face { font-family: 'Paperlogy'; src: url('FONTS/Paperlogy-5Medium.woff2') format('woff2'); font-weight: 500; }
@font-face { font-family: 'Paperlogy'; src: url('FONTS/Paperlogy-7Bold.woff2') format('woff2'); font-weight: 700; }
@font-face { font-family: 'Paperlogy'; src: url('FONTS/Paperlogy-8ExtraBold.woff2') format('woff2'); font-weight: 800; }
`;

export default function () {
  const pages = [];
  const av = (t, cls = '') => `<span class="av ${cls}">${t}</span>`;

  // B1 표지
  pages.push({ name: 'B표지', html: `<section class="slide nb cover">
    <div class="dots"></div>
    <div class="pill y">학평 1번 단골</div>
    <h1 class="nb-h">네 가지 관점<br><span>한 장 정리</span></h1>
    <p class="nb-s">통합사회1 첫 단원, 이것만 알면 끝</p>
    <div class="grid4">
      <div class="tl"><em>01</em><b>시간적</b><span>언제부터 변했나?</span></div>
      <div class="tl"><em>02</em><b>공간적</b><span>어디서 나타나나?</span></div>
      <div class="tl"><em>03</em><b>사회적</b><span>어떤 제도 때문?</span></div>
      <div class="tl"><em>04</em><b>윤리적</b><span>바람직한가?</span></div>
    </div>
    <div class="nb-foot"><span>@통합사회 승민T</span><span class="swp">옆으로 넘기기 <i>›</i></span></div>
  </section>` });

  // B3 시간적 관점
  pages.push({ name: 'B시간적', html: `<section class="slide nb light">
    <div class="bgno">01</div>
    <div class="pill n">관점 01</div>
    <h2 class="nb-t">시간적 관점</h2>
    <div class="bub">언제부터, 어떻게<br>변해 왔을까?</div>
    <div class="card">
      <div class="r"><span class="dot">주목</span><p>현상이 나타난 <b>시대적 배경</b>과 <b>역사적 맥락</b></p></div>
      <div class="r"><span class="dot">자료</span><p>사료(유물·유적, 옛 신문 기사, 문서 기록), 과거 통계</p></div>
      <div class="r"><span class="dot">예시</span><p>교복 모양이 시대에 따라 어떻게 달라졌는지 조사함</p></div>
      <div class="kw"><span class="kw-h">이런 말이 보이면 시간적!</span><div>${['언제', '변화', '추이', '역사', '시대', '배경', '기원'].map((k) => `<i>${k}</i>`).join('')}</div></div>
    </div>
    <div class="say">${av('T')}<p><b>승민T</b>과거를 분석해 현재를 이해하고, 미래 변화까지 예측함!</p></div>
    <div class="nb-pg">3 / 10</div>
  </section>` });

  // B8 헷갈리는 것 — 메신저 대화
  const traps = [
    ['쌤, ‘제도’가 보이면 무조건 사회적 관점이죠?', '아님! 제도의 효과를 <b>분석</b>하면 사회적, 옳은지 <b>평가</b>하면 윤리적 관점'],
    ['정치적·경제적 관점은 따로 있는 거죠?', '정치·경제는 <b>사회적 관점 안에</b> 들어감!'],
    ['한 해 분포 지도로 변화 추이도 알 수 있죠?', '한 해 분포는 공간적. 변화는 <b>여러 시기 자료</b>로 봐야 함(시간적)'],
  ];
  pages.push({ name: 'B헷갈림', html: `<section class="slide nb chat">
    <div class="pill n">헷갈림 주의</div>
    <h2 class="nb-t">이거 맞아요, 쌤?</h2>
    <div class="msgs">${traps.map(([q, a]) => `
      <div class="m s">${av('학생', 'st')}<p>${q}</p></div>
      <div class="m t"><p>${a}</p>${av('T')}</div>`).join('')}</div>
    <div class="nb-pg">8 / 10</div>
  </section>` });

  const css = FONTS + `
  .nb { font-family: 'Paperlogy', sans-serif; letter-spacing: -0.02em; padding: 80px 80px; color: #16204a; }
  .nb b { font-weight: 800; }
  .nb.cover { background: #16204a; color: #fff; }
  .nb.light { background: #dff4ee; }
  .nb.chat { background: #e8ecf6; }
  .dots { position: absolute; right: -150px; top: -150px; width: 400px; height: 400px; border-radius: 50%; background: #3fd8b6; opacity: .95; }
  .dots::after { content: ''; position: absolute; left: -70px; top: 330px; width: 110px; height: 110px; border-radius: 50%; background: #ffd84d; }
  .pill { align-self: flex-start; position: relative; font-family: 'Gmarket'; font-weight: 700; font-size: 30px; padding: 16px 30px 12px; border-radius: 40px; }
  .pill.y { background: #ffd84d; color: #16204a; transform: rotate(-3deg); }
  .pill.n { background: #16204a; color: #fff; }
  .nb-h { font-family: 'Gmarket'; font-weight: 700; font-size: 108px; line-height: 1.2; letter-spacing: -0.04em; margin-top: 44px; position: relative; }
  .nb-h span { color: #3fd8b6; }
  .nb-s { font-size: 38px; font-weight: 500; color: #c3cbe6; margin-top: 26px; }
  .grid4 { display: grid; grid-template-columns: 1fr 1fr; gap: 22px; margin-top: auto; }
  .tl { background: #fff; color: #16204a; border-radius: 32px; padding: 30px 34px 32px; display: flex; flex-direction: column; }
  .tl em { font-style: normal; font-family: 'Gmarket'; font-weight: 700; font-size: 28px; color: #fff; background: #3fd8b6; align-self: flex-start; border-radius: 20px; padding: 8px 16px 4px; }
  .tl b { font-family: 'Gmarket'; font-weight: 700; font-size: 50px; margin-top: 18px; letter-spacing: -0.04em; }
  .tl span { font-size: 30px; color: #5a6385; margin-top: 8px; font-weight: 500; }
  .nb-foot { display: flex; justify-content: space-between; align-items: center; margin-top: 40px; font-size: 28px; font-weight: 700; color: #c3cbe6; }
  .swp { background: #3fd8b6; color: #16204a; padding: 14px 28px 12px; border-radius: 40px; font-family: 'Gmarket'; }
  .swp i { font-style: normal; margin-left: 6px; }

  .bgno { position: absolute; right: 50px; top: 10px; font-family: 'Gmarket'; font-weight: 700; font-size: 300px; color: #fff; opacity: .7; letter-spacing: -0.05em; }
  .nb-t { font-family: 'Gmarket'; font-weight: 700; font-size: 92px; letter-spacing: -0.05em; margin-top: 28px; position: relative; }
  .bub { position: relative; align-self: flex-start; background: #3fd8b6; color: #16204a; font-family: 'Gmarket'; font-weight: 700; font-size: 46px; line-height: 1.3;
    padding: 30px 44px 26px; border-radius: 40px; margin-top: 30px; }
  .bub::after { content: ''; position: absolute; left: 70px; bottom: -26px; border: 16px solid transparent; border-top: 22px solid #3fd8b6; border-left: 10px solid #3fd8b6; }
  .card { background: #fff; border-radius: 36px; padding: 20px 44px 34px; margin-top: 50px; box-shadow: 0 14px 30px rgba(22, 32, 74, .08); }
  .card .r { display: grid; grid-template-columns: 110px 1fr; gap: 18px; align-items: baseline; padding: 22px 0; border-bottom: 2px solid #eef1f6; }
  .dot { font-size: 29px; font-weight: 800; color: #0d9c7b; }
  .card p { font-size: 34px; font-weight: 500; line-height: 1.5; }
  .kw { padding-top: 24px; }
  .kw-h { font-size: 29px; font-weight: 800; color: #16204a; }
  .kw div { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 16px; }
  .kw i { font-style: normal; font-size: 31px; font-weight: 700; background: #dff4ee; color: #0b6f58; padding: 10px 22px 8px; border-radius: 30px; }
  .say { display: flex; gap: 20px; align-items: flex-start; margin-top: auto; }
  .say p { background: #16204a; color: #fff; font-size: 32px; line-height: 1.45; padding: 24px 30px; border-radius: 6px 30px 30px 30px; font-weight: 500; }
  .say p b { display: block; font-size: 26px; color: #3fd8b6; margin-bottom: 4px; }
  .av { flex: none; width: 84px; height: 84px; border-radius: 50%; background: #3fd8b6; color: #16204a; font-family: 'Gmarket'; font-weight: 700; font-size: 38px; display: flex; align-items: center; justify-content: center; padding-top: 6px; }
  .av.st { background: #fff; color: #7a83a3; font-size: 24px; border: 3px solid #cfd5e6; }
  .nb-pg { position: absolute; right: 80px; top: 92px; font-family: 'Gmarket'; font-weight: 500; font-size: 26px; color: #6b7598; }

  .msgs { margin-top: 46px; display: flex; flex-direction: column; gap: 20px; }
  .m { display: flex; gap: 18px; align-items: flex-end; }
  .m p { font-size: 33px; line-height: 1.45; padding: 24px 30px; max-width: 760px; font-weight: 500; }
  .m.s p { background: #fff; border-radius: 30px 30px 30px 6px; }
  .m.t { justify-content: flex-end; }
  .m.t p { background: #16204a; color: #fff; border-radius: 30px 30px 6px 30px; }
  .m.t p b { color: #3fd8b6; }
  `;
  return { pages, css };
}
