// 쇼츠 클립 10 — 외우는 수업 말고, 이해하는 수업 (강사 수업 철학)
// 원본: 강사 촬영 '예비 고1 겨울 특강 OT'(강의OT.mp4) 07:59~08:51 — 학원 이름·일정·모집 안내가 없는 구간.
// 강사 요청(2026-11-30): 디자인은 최소로, 1타 강사 유튜브 쇼츠처럼(검정 바탕·흰/노랑 큰 제목·테두리 자막),
//   '클로드 티'(남색·민트, 둥근 상자, 장식) 없이 편집자가 만든 것처럼. → 채널 공통 색(brand.css)을 쓰지 않고 이 파일 안에서만 정함.
// 화면: 위 검정 칸에 제목 → 강사를 따라가는 세로 화면(reframe) → 화면 위에 흰 글자+검정 테두리 자막.
//   문장이 바뀔 때 '당겨 찍은 화면'과 '넓은 화면'을 번갈아 컷(펀치 인).
// 만들기: node 홍보/영상/clip.mjs c10 --src <원본 폴더> --tr <받아 적은 글 폴더>

// 둥근 외곽선: 글자 둘레 여러 방향 그림자(편집 프로그램 '외곽선'처럼 모서리가 둥글게)
const outline = (r, c) => Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * Math.PI * 2; return `${(Math.cos(a) * r).toFixed(1)}px ${(Math.sin(a) * r).toFixed(1)}px 0 ${c}`; }).concat(Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return `${(Math.cos(a) * r * 0.5).toFixed(1)}px ${(Math.sin(a) * r * 0.5).toFixed(1)}px 0 ${c}`; })).join(', ');

export default function () {
  return {
    source: '강의OT.mp4',
    in: 479.70, out: 531.05,
    cuts: [[485.40, 487.40]],              // 문장 사이 긴 쉼
    videoTop: 470,
    reframe: {
      srcY: 214, srcH: 782, outW: 1080, outH: 1215, deadzone: 50, smooth: 0.6, zoom: 1.2, zoomFocus: 0.2,
      zoomAt: [['w:밑줄-0.05', 'w:원리와-0.05'], ['w:그래서-0.05', 'w:기후그래프의-0.05'], ['w:식으로-0.45', 999]],
    },
    // 말한 그대로. ** ** = 노란 글자, / = 줄 바꿈
    lines: [
      '저는 **외우지 않고**',
      '학생들이 **스스로 이해**할 수 있게',
      '수업을 합니다',
      '**밑줄 긋고 외우는** 수업',
      '그리고 수업이 끝나면 / 기억에서 사라지고',
      '시험이 끝나면 / 완전히 **잊혀지는**',
      '그런 수업이 아니라',
      '**원리와 스토리텔링**을 통해서',
      '고3 수능까지 남는 / **장기 기억**으로',
      '통합사회를 가르치게 됩니다',
      '그래서 예시를 들어보면',
      '**왜** 그 시대에 / 그 사상가가 나왔는가',
      '혹은 경제 그래프는 / **왜** 이런 원리로 움직이는가',
      '기후 그래프의 숫자는',
      '어떤 상황, 어떤 기반이 돼서 / 나타난 결과일까',
      '이런 식으로 학생들이',
      '**스스로 이해하고 생각**할 수 있게',
      '수업을 진행을 하고 있습니다',
    ],
    subTop: 1235,
    bg: '<div style="position:absolute;inset:0;background:#000"></div>',
    html: `<div class="t">
        <div class="tn">통합사회 승민T</div>
        <div class="tl">외우는 수업 말고</div>
        <div class="tl y">이해하는 수업</div>
      </div>`,
    css: `
      @font-face { font-family: 'Gmarket'; src: url('FONTS/GmarketSansBold.woff') format('woff'); font-weight: 700; }
      @font-face { font-family: 'Gmarket'; src: url('FONTS/GmarketSansMedium.woff') format('woff'); font-weight: 500; }
      .t { position: absolute; left: 0; right: 0; top: 150px; text-align: center; font-family: 'Gmarket', sans-serif; color: #fff; }
      .tn { font-size: 36px; font-weight: 500; color: #bdbdbd; letter-spacing: -0.5px; margin-bottom: 26px; }
      .tl { font-size: 98px; font-weight: 700; letter-spacing: -4px; line-height: 1.16; }
      .tl.y { color: #ffe14a; }
      .sub { background: none; padding: 0; border-radius: 0; max-width: 1000px;
        font-family: 'Gmarket', sans-serif; font-weight: 700; font-size: 66px; letter-spacing: -2.5px; line-height: 1.24; color: #fff;
        text-shadow: ${outline(7, '#000')}, 0 6px 16px rgba(0, 0, 0, .5); }
      .sub em { font-style: normal; color: #ffe14a; }
    `,
    previewAt: 20,
    description: `
외우는 수업 말고, 이해하는 수업 #shorts

밑줄 긋고 외운 건 시험이 끝나면 사라집니다.
왜 그 시대에 그 사상가가 나왔는지, 경제 그래프는 왜 그렇게 움직이는지, 기후 그래프의 숫자는 어디서 나온 건지.
원리로 이해한 개념은 고3 수능까지 남습니다.

#통합사회 #고1 #공부법 #수능`,
  };
}
