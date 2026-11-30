// 쇼츠 클립 01 — 4번 다시 읽기 vs 시험 3번, 1주일 뒤 기억은? (학생 대상 공부법)
// 원본: 강사 촬영 '통합사회 수능반 연간 커리큘럼 OT'(수능반OT.mp4) 13:05~13:27 — 학원 이름·일정이 안 나오는 구간만 씀.
// 근거: Roediger & Karpicke (2006), Test-enhanced learning, Psychological Science 17(3), 249–255.
//       실험 2: 1주일 뒤 기억 — 4번 읽기(SSSS) 약 40%, 1번 읽고 시험 3번(STTT) 약 61%.
// 만들기: node 홍보/영상/clip.mjs c01 --src <원본 폴더> --tr <받아 적은 글 폴더>

export default function (H) {
  // 영상 왼쪽(학원 수업 안내 슬라이드 자리)을 덮는 그래프 칸: 처음엔 빈 막대, 말할 때 채워짐
  const bar = (label, pct, cls) => `<div class="bb ${cls}"><b>${pct === null ? '?' : pct + '%'}</b><i style="height:${(pct ?? 0) * 4.2}px"></i><span>${label}</span></div>`;
  const panel = (inner) => `<div class="gp"><div class="gt">1주일 뒤 기억</div><div class="bars">${inner}</div></div>`;
  return {
    source: '수능반OT.mp4',
    in: 785.8, out: 807.4,
    // 자막 줄(말한 그대로, 줄 나눔만 정리). 시각은 받아 적은 단어에 맞춰 자동으로.
    lines: [
      '일주일 뒤에',
      '내가 공부한 내용을',
      '다시 기억하고 있는지 확인했을 때',
      '4번 다시 읽었을 때는',
      '약 40%만 기억에 남았다고 합니다',
      '근데 한 번만 읽고',
      '시험을 3번 치렀을 때는',
      '무려 약 61%의 기억으로',
      '남았다고 하는데요',
    ],
    videoTop: 760,
    subTop: 1310,
    html: `<div class="tp">
        <div class="tw">${H.wm}</div>
        <div class="tk">공부법 · 연구로 본 기억</div>
        <h1 class="th">4번 다시 읽기 vs<br><span>시험 3번</span></h1>
        <div class="tq">1주일 뒤, 얼마나 기억할까?</div>
      </div>`,
    bg: '<div style="position:absolute;inset:0;background:var(--navy)"></div>',
    layers: [
      { at: 0, until: 'w:40-0.2', fade: 0, html: panel(bar('4번 다시 읽기', null, 'a e') + bar('1번 읽고 시험 3번', null, 'b e')) },
      { at: 'w:40-0.2', until: 'w:61-0.2', fade: 0, html: panel(bar('4번 다시 읽기', 40, 'a') + bar('1번 읽고 시험 3번', null, 'b e')) },
      { at: 'w:61-0.2', fade: 0, html: panel(bar('4번 다시 읽기', 40, 'a') + bar('1번 읽고 시험 3번', 61, 'b')) },
    ],
    endCard: {
      dur: 2.8,
      html: `<div class="end">
        <div class="ek">오늘의 공부법</div>
        <div class="eh">다시 읽기보다<br><span>스스로 시험 보기</span></div>
        <div class="es">문제 풀기 · 백지에 써 보기 · O/X 가리고 맞히기</div>
        <div class="esrc">자료: Roediger & Karpicke (2006), Psychological Science</div>
        <div class="ewm">${H.wm}</div>
      </div>`,
    },
    css: `
      .tp { position: absolute; left: 0; right: 0; top: 0; height: 760px; background: var(--navy); color: #fff; padding: 110px 72px 0; }
      .tw { font-size: 34px; }
      .tk { margin-top: 70px; font-size: 40px; font-weight: 750; color: var(--mint); }
      .th { margin-top: 18px; font-size: 104px; font-weight: 900; line-height: 1.12; letter-spacing: -0.05em; }
      .th span { color: var(--mint); }
      .tq { margin-top: 26px; font-size: 46px; font-weight: 700; color: #c9d1ee; }
      .gp { position: absolute; left: 0; top: 760px; width: 680px; height: 513px; background: rgba(18, 29, 69, .96); padding: 34px 40px 0; }
      .gt { font-size: 34px; font-weight: 800; color: #c9d1ee; }
      .bars { position: absolute; left: 40px; right: 40px; top: 120px; height: 300px; }
      .bb { position: absolute; bottom: 0; width: 230px; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; height: 100%; }
      .bb.a { left: 0; } .bb.b { right: 0; }
      .bb b { font-size: 60px; font-weight: 900; letter-spacing: -0.03em; color: #fff; line-height: 1.1; }
      .bb.b b { color: var(--mint); }
      .bb.e b { color: #6f7aa6; }
      .bb i { width: 100%; background: #6f7aa6; margin-top: 6px; border-radius: 6px 6px 0 0; min-height: 4px; }
      .bb.b i { background: var(--mint); }
      .bb span { position: absolute; bottom: -50px; font-size: 26px; font-weight: 700; color: #c9d1ee; white-space: nowrap; }
      .end { position: absolute; inset: 0; background: var(--navy); color: #fff; padding: 0 72px; display: flex; flex-direction: column; justify-content: center; }
      .ek { font-size: 44px; font-weight: 750; color: var(--mint); }
      .eh { margin-top: 20px; font-size: 118px; font-weight: 900; line-height: 1.14; letter-spacing: -0.055em; }
      .eh span { color: var(--mint); }
      .es { margin-top: 40px; font-size: 44px; font-weight: 650; color: #c9d1ee; line-height: 1.45; }
      .esrc { margin-top: 70px; font-size: 28px; color: #8f9ac2; }
      .ewm { position: absolute; left: 72px; top: 110px; font-size: 34px; }
    `,
    description: `
4번 다시 읽기 vs 1번 읽고 시험 3번, 1주일 뒤 기억은? #shorts

1주일 뒤 기억에 남은 양: 4번 다시 읽기 약 40%, 1번 읽고 시험 3번 약 61%.
다시 읽기보다 스스로 시험 보기(문제 풀기, 백지에 써 보기)가 오래 남습니다.

자료: Roediger, H. L., & Karpicke, J. D. (2006). Test-enhanced learning. Psychological Science, 17(3), 249–255.

#통합사회 #공부법 #고1 #고3 #수능`,
  };
}
