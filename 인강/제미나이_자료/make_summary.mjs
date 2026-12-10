// MINIMAP 개념 계획(_cc)으로 제미나이에게 줄 '30강 개념 요약'을 만든다
// 쓰는 법: node 인강/제미나이_자료/make_summary.mjs "$(pwd)/textbook/content/_cc" 인강/제미나이_자료/30강_개념요약.md
import { writeFileSync } from 'node:fs';
const root = process.argv[2], out = process.argv[3];
const BOOKS = [
  ['t1-1', 'Ⅰ 통합적 관점', 0], ['t1-2', 'Ⅱ 인간, 사회, 환경과 행복', 0], ['t1-3', 'Ⅲ 자연환경과 인간', 0],
  ['t1-4', 'Ⅳ 문화와 다양성', 0], ['t1-5', 'Ⅴ 생활공간과 사회', 0],
  ['t2-1', 'Ⅰ 인권 보장과 헌법', 14], ['t2-2', 'Ⅱ 사회 정의와 불평등', 14], ['t2-3', 'Ⅲ 시장경제와 지속가능발전', 14],
  ['t2-4', 'Ⅳ 세계화와 평화', 14], ['t2-5', 'Ⅴ 미래와 지속가능한 삶', 14],
];
const TITLES = ['인간, 사회, 환경을 바라보는 다양한 관점','인간, 사회, 환경의 통합적 탐구','행복의 기준과 의미','행복한 삶을 실현하기 위한 조건','자연환경과 인간 생활','인간과 자연의 관계','환경 문제 해결을 위한 노력','다양한 문화권의 특징','문화 변동과 전통문화','문화 상대주의와 보편 윤리','다문화 사회와 문화 다양성','산업화와 도시화에 따른 변화','교통·통신 및 과학기술의 발달에 따른 변화','지역의 공간 변화','인권의 의미와 현대 사회의 인권','인권 보장을 위한 헌법의 역할과 시민 참여','인권 문제의 양상과 해결 방안','정의의 의미와 실질적 기준','다양한 정의관의 특징과 적용','사회 및 공간 불평등 현상과 개선 방안','자본주의 시장경제의 발전','경제 주체의 합리적 선택과 역할','미래 준비를 위한 자산 관리와 금융 생활 설계','국제 무역과 지속가능발전','세계화의 양상과 미래','국제 사회의 모습과 평화를 위한 노력','남북 분단 및 동아시아 역사 갈등과 세계 평화를 위한 노력','인구 문제의 양상과 해결 방안','자원 소비와 지속가능한 발전','미래 사회와 세계시민으로서의 삶'];
const STAR = { 1: '★ 기본 개념', 2: '★★ 빈출', 3: '★★★ 최다 빈출' };
const plain = s => String(s || '').replace(/\*\*/g, '');
let md = `# MINIMAP 개념강의 30강 개념 요약 (제미나이 참고 자료)

승민T의 MINIMAP 개념서에서 뽑은 30강의 개념 목록, 출제 빈도, 한 장 정리, '이렇게 나온다' O/X 예시다.
- 30강 관련 작업에서는 개념 이름·범위·용어를 이 파일에 맞춘다. 여기 없는 개념은 '개념서 밖'이라고 표시한다.
- 출제 빈도: 2028 수능 예시문항 + 2025~2026 고1·고2 학평 8회(200문항)에서 그 개념을 직접 물은 횟수. ★★★ = 3번 이상, ★★ = 1~2번, ★ = 직접 출제 없음(바탕 개념).
- O/X 문장은 기출 선지 모양을 본떠 새로 쓴 것이다. X 뒤의 설명이 틀린 이유다.
- 판매용 개념서의 요약이므로 다른 곳에 옮기거나 공개하지 않는다.
`;
for (const [book, unit, off] of BOOKS) {
  const cc = (await import(root + '/' + book + '.js')).default;
  md += `\n## ${book.startsWith('t1') ? '통합사회1' : '통합사회2'} ${unit}\n`;
  for (const key of Object.keys(cc).sort()) {
    const n = Number(key) + off, u = cc[key];
    md += `\n### ${String(n).padStart(2, '0')}강 ${TITLES[n - 1]}\n\n`;
    if (u.summary?.core) md += `**한 장 정리**: ${plain(u.summary.core)}\n\n`;
    (u.concepts || []).forEach((c, i) => {
      const sc = (u.summary?.concepts || []).find(x => x.title === c.title) || (u.summary?.concepts || [])[i];
      md += `- 개념 ${String(i + 1).padStart(2, '0')} ${plain(c.title)} (${STAR[c.stars] || ''})\n`;
      for (const l of sc?.lines || []) md += `  - ${plain(l)}\n`;
      for (const p of c.pattern || []) md += `  - [${p[1]}] ${plain(p[0])}${p[2] ? ' → ' + plain(p[2]) : ''}\n`;
    });
  }
}
writeFileSync(out, md);
console.log('글자 수', md.length);
