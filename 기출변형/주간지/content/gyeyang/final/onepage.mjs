// 계양고 2학기 기말 — 시험 전날 보는 A4 한 장 정리 (2026-12-06, 조정 채팅 전달 강사 요청)
//
//   node 기출변형/주간지/content/gyeyang/final/onepage.mjs
//   → final/out/계양고-시험전날-한장정리.pdf · .png
//
// 근거: 계양고 학습지(Ⅲ 74~92쪽, Ⅳ 101~111쪽, Ⅴ-2 96~99쪽, Ⅴ-3 100쪽, 재화의 구분 표)에서 되풀이해 강조된 것,
// 계양고 학습지에만 있는 것, 백지테스트 직보 채팅에서 강사가 덧붙인 것. 학습지에 없는 개념은 넣지 않는다.
// 문장은 새로 쓴 요약. A4 세로 한 쪽, 3단, 본문 8pt. 넘치면 '넘침' 경고 → 내용을 줄인다.
import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join, relative } from 'node:path';

const ROOT = dirname(fileURLToPath(import.meta.url));
const REPO = join(ROOT, '../../../../..');
const OUT = join(ROOT, 'out');
mkdirSync(join(OUT, 'html'), { recursive: true });
const require = createRequire(import.meta.url);
const { chromium } = (() => { try { return require('playwright'); } catch { return require('/opt/node-tools/node_modules/playwright'); } })();
const up = relative(join(OUT, 'html'), REPO).split('\\').join('/') + '/';

// 대단원 색(옅게, 흑백 인쇄 때는 회색 띠로 보임)
const C = { 3: '#1f6f78', 4: '#5b4a8b', 5: '#3d7a3a' };

const body = `
<div class="top">
  <div class="ttl"><b>계양고 통합사회2 기말</b> 시험 전날 한 장 정리 <span>Ⅲ·Ⅳ 전체, Ⅴ-2·3 · 학교 학습지 중심</span></div>
  <div class="ck">함정 문장은 오른쪽 아래 상자</div>
</div>
<div class="cols">

<div class="u" style="--c:${C[3]}">Ⅲ 시장경제와 지속가능발전</div>
<h3>① 자본주의의 전개 <i>(74~77쪽)</i></h3>
<table class="t"><tr><th>단계</th><th>배경 → 특징</th></tr>
<tr><td>상업<br>16~18C</td><td>신항로, 절대 왕정 <b>중상주의</b> → <b>유통</b>으로 이윤(후추를 싸게 사 비싸게)</td></tr>
<tr><td>산업<br>18~19C</td><td><b>산업 혁명</b> → 대량 <b>생산</b>으로 이윤. <b>스미스</b>: 보이지 않는 손(=<b>시장 가격</b>), 자유방임, 야경국가</td></tr>
<tr><td>수정<br>20C</td><td>1929 <b>대공황</b> → <b>케인스</b>: <b>유효 수요 부족</b>, 정부 개입(예: 미국 뉴딜, 댐 → 일자리 → 수요), 큰 정부</td></tr>
<tr><td>신자유<br>주의</td><td>석유 파동(1973·1979) → <b>스태그플레이션</b>(침체+물가↑), <b>정부 실패</b> → <b>하이에크</b>, 대처리즘(감세·규제 완화·민영화·복지 축소), 효율↑ 빈부 격차↑</td></tr></table>
<p class="s"><b>2008 금융 위기</b>: 금리 인하 → 비우량 주택 담보 대출 → 금리↑·집값↓ → 은행 연쇄 파산 → 신자유주의에 의문</p>

<h3>② 합리적 선택 <i>(79~80쪽)</i></h3>
<p class="f">기회비용 = 명시적 비용(실제 낸 돈) + 암묵적 비용(포기한 대안의 가치, 예: 일당)<br>순편익 = 편익 − 기회비용 → <b>양(+)</b>이면 합리적 · <b>매몰 비용</b>(이미 내고 못 돌려받음)은 빼고 판단</p>

<h3>③ 시장 실패와 재화 <i>(81~82쪽)</i></h3>
<ul class="k"><li><b>불공정 경쟁</b>: 독과점(공급↓ 가격↑)·담합</li>
<li><b>공공재 부족</b>: 비배제·비경합 → <b>무임승차자</b> → <b>과소</b> 공급</li>
<li><b>외부 효과</b>: 대가 없이 이익·손해 — 긍정적(예방 접종=소비, 기술 무료 공개=생산) <b>과소</b> / 부정적(흡연=소비, 오염 물질=생산) <b>과다</b></li></ul>
<table class="t g"><tr><th></th><th>경합성</th><th>비경합성</th></tr>
<tr><td>배제성</td><td><b>사적 재화</b>: 물건 구매, 의료 서비스, 막히는 유료 도로</td><td><b>자연 독점</b>: 유료 케이블 방송, OTT, 한산한 유료 도로</td></tr>
<tr><td>비배제성</td><td><b>공유 자원</b>: 공해상 물고기, 막히는 무료 도로</td><td><b>공공재</b>: 국방·치안·가로등·태풍 경보, 한산한 무료 도로</td></tr></table>

<h3>④ 경제 주체의 역할 <i>(83~85쪽)</i></h3>
<ul class="k"><li><b>정부</b>: 공정 경쟁, 공공재 생산, 외부 효과 → <b>경제적 유인</b>(보조금 / 세금·배출 제한), 소득 재분배(사회 보장·누진세)</li>
<li><b>기업가 정신</b>: 위험 감수·혁신 — <b>슘페터</b> 창조적 파괴, <b>드러커</b> 새로운 가치 창출</li>
<li><b>ESG</b> = 환경(E)·사회적 책임(S)·<b>지배 구조(G)</b> / <b>RE100</b> = 2050년까지 전력 100% 재생 에너지</li>
<li><b>소비자 주권</b>(소비자가 생산을 결정), <b>윤리적 소비</b>(생산·유통 과정까지 판단)</li>
<li>탐구: 공동 주택 금연 구역=<b>소비 측면 외부 불경제</b> → 정부 / 가로등 LED 교체=<b>공공재</b> → 정부</li></ul>
<table class="t"><tr><th>헌법</th><th>법률 → 내용</th></tr>
<tr><td>32조 ③</td><td><b>근로 기준법</b> → 근로 계약·임금·근로 시간과 휴식·재해 보상의 <b>최저 기준</b></td></tr>
<tr><td>33조 ①</td><td><b>노동조합 및 노동관계조정법</b> → <b>노동 3권</b>, 집단적 노사 관계</td></tr></table>
<p class="s">노동 3권: <b>단결권</b>(노조 결성) · <b>단체 교섭권</b>(집단 교섭) · <b>단체 행동권</b>(파업 등)</p>

<h3>⑤ 금융 <i>(86~89쪽)</i></h3>
<ul class="k"><li><b>예금</b>(이자, 예금자 보호 O — 주식·채권·펀드 X) · <b>채권</b>(이자+시세 차익, 만기) · <b>주식</b>(배당+시세 차익, 경영 참여) · 펀드(간접 투자) · 보험 · 연금</li>
<li><b>수익성</b> 주식·채권 > 예금 / <b>유동성</b> 예금 > 주식·채권 / <b>안전성</b> 예금 > 채권 > 주식 · 수익성↔안전성 <b>상충</b> · <b>분산 투자</b>(토빈, 포트폴리오)</li></ul>
<p class="f">금융 생활 설계: <b>목표 수립</b>(단기·중장기) → <b>계획 수립</b>(소득 예측, 소비·저축·투자 방법) → <b>실행</b> → <b>검토 및 평가</b>(분석·수정)</p>
<table class="t"><tr><th></th><th>올라가면</th></tr>
<tr><td>금리</td><td>예금↑, 대출·소비·투자↓</td></tr>
<tr><td>물가</td><td>화폐 가치↓ → <b>실물 자산</b>(부동산 등) 선호</td></tr>
<tr><td>환율</td><td>원화 가치↓ → 미국 주식 원화 환산 <b>이익</b>, 수출 기업 유리 / 유학생 부모·해외여행 <b>손해</b></td></tr></table>
<p class="s">금융 위기 → 자산 가격↓ / 전쟁·원자재 → 물가↑·실물 자산 / 팬데믹 → 소비·투자 위축</p>

<h3>⑥ 국제 무역 <i>(90~92쪽)</i></h3>
<ul class="k"><li>생산비 차이 → <b>특화</b>·국제 분업 · <b>절대 우위</b>(스미스): 생산비 더 <b>적음</b> / <b>비교 우위</b>(리카도): <b>기회비용</b> 더 작음 — 한 나라가 둘 다 절대 우위여도 <b>둘 다 이익</b></li>
<li>노동량 표: 쌀 기회비용 = 쌀 노동량 ÷ 기계 노동량 → 작은 나라가 쌀에 비교 우위</li>
<li>무역 이익: 싼 가격·다양, 기업 <b>규모의 경제</b> · 문제: 분배 불평등 → <b>공정 무역</b>(WFTO: 공정한 가격, 아동·강제 노동 금지, 환경 보호) / 인권 → 감시 / 환경 → 대체 에너지·협약 · 정부 규제 / 기업 사회적 책임 / 소비자 공정 무역 소비</li></ul>

<div class="u" style="--c:${C[4]}">Ⅳ 세계화와 평화</div>
<h3>① 세계화·지역화 <i>(101~104쪽)</i></h3>
<ul class="k"><li><b>세계화</b>: 상호 의존성↑(교통·통신) / <b>지역화</b>: 지역 고유 특성이 세계적 가치 — <b>동시에, 상호 보완</b></li></ul>
<table class="t"><tr><th>지역화 전략</th><th>예</th></tr>
<tr><td>지역 브랜드<br><small>로고·슬로건·캐릭터</small></td><td>암스테르담 <b>I amsterdam</b></td></tr>
<tr><td>장소 마케팅<br><small>장소를 상품으로</small></td><td>화천 <b>산천어 축제</b>, 경복궁</td></tr>
<tr><td>지리적 표시제<br><small>생산지 환경 → 상표권</small></td><td><b>보성 녹차</b>, 다르질링 차, 보르도 와인</td></tr></table>
<ul class="k"><li><b>글로컬라이제이션</b> = 세계화+현지화(인도 맥도날드 소고기 뺀 메뉴, 한국 불고기 버거)</li>
<li><b>세계 도시</b>(뉴욕·런던·도쿄·파리): 본사·국제 금융·국제기구</li>
<li><b>공간적 분업</b>: 본사=본국 대도시 / 연구소=선진국 / 공장=개발 도상국 → 들어선 곳 일자리↑, 떠난 곳 실업↑</li>
<li>문제: 문화 다양성 소멸, 빈부 격차, <b>보편 윤리</b>(인권) ↔ <b>특수 윤리</b>(자국민 우선) — <b>브렉시트</b>(2016 투표→2020 탈퇴, 이민자·일자리)=특수 / <b>싱가포르 태형</b>(1994, 미국 항의=보편) → 해결: 세계시민 의식, 문화 다양성, 기술 이전·원조·공정 무역, 특수 윤리 존중+보편 가치 중시</li></ul>

<h3>② 평화와 분쟁 <i>(105~106쪽)</i></h3>
<p class="f"><b>소극적 평화</b> = 직접적(물리적) 폭력 없음 / <b>적극적 평화</b> = <b>간접적 폭력(구조적·문화적)</b>까지 없음 — <b>갈퉁</b></p>
<p class="s"><b>분쟁 지도 14곳</b> — 유럽: 러–우크라이나, 북아일랜드, 카탈루냐 / 서남아: 이스라엘–팔, 시리아·예멘 내전 / 아프리카: 말리, 에티오피아 내전 / 아시아: 카슈미르, 미얀마 내전, 남중국해 / 아메리카: 멕시코, 콜롬비아, 포클랜드</p>
<ul class="k"><li><b>이스라엘–팔</b>: 1948 건국 → 팔레스타인 난민, 영토 → 민족·종교 갈등</li>
<li><b>카슈미르</b>: 이슬람교 주민이 많은 지역이 힌두교 중심 인도에 편입 → 인도↔파키스탄</li>
<li><b>에티오피아</b>: 80여 민족, 종교·언어 차이, 경제·정치 차별 → 내전</li>
<li><b>포클랜드</b>: 영국↔아르헨티나, 1982 전쟁, 석유</li></ul>
<table class="t"><tr><th>주체</th><th>특징 · 평화를 위한 노력</th></tr>
<tr><td>국가</td><td>기본 주체, <b>주권은 국가만</b> · 힘의 논리 벗어나 대화·타협</td></tr>
<tr><td>정부 간</td><td>UN·EU·WTO·WHO·UNICEF · 조약, <b>중재</b>, <b>평화 유지군</b>, 재건</td></tr>
<tr><td>비정부</td><td>그린피스·앰네스티·국경 없는 의사회·세이브 더 칠드런 · <b>보편적 가치</b></td></tr>
<tr><td>개인</td><td>세계시민 · 후원·기부·봉사·시민 단체</td></tr></table>
<p class="s">국제기구·NGO: <b>중재</b> + <b>인도주의적 구호</b></p>

<h3>③ 남북 분단과 동아시아 <i>(107~111쪽)</i></h3>
<p class="s">배경: 국제적 <b>냉전</b> / 국내적 <b>모스크바 3국 외상 회의</b>(1945.12 <b>신탁 통치</b>) 찬반 → 과정: 38도선 분할 점령 → 모스크바 회의 → 1947 UN 남북 총선거 <b>결의</b>(소련·북한 거부) → 1948 <b>남한만 5·10 총선거</b> → 정부 수립 → 1950 6·25</p>
<table class="t"><tr><th>합의</th><th>배경 → 내용</th></tr>
<tr><td>7·4 공동 성명<br>1972</td><td>서울·평양 동시 발표 → 통일 3원칙 <b>자주·평화·민족 대단결</b></td></tr>
<tr><td>기본 합의서<br>1991</td><td>UN 동시 가입 뒤 → <b>상호 체제 인정·불가침</b>·교류 협력</td></tr>
<tr><td>6·15 공동 선언<br>2000</td><td>첫 정상 회담 → <b>통일 방안 공통점</b>, 이산가족, 교류</td></tr>
<tr><td>9·19 군사 합의<br>2018</td><td>판문점 선언 후속 → 적대 행위 중지, DMZ 평화 지대, 서해 평화 수역</td></tr></table>
<ul class="k"><li>영토 분쟁: <b>쿠릴</b> 러↔일(소련 지배) · <b>센카쿠</b> 일↔중(청일 전쟁 뒤 일본) · <b>시사</b> 중↔베트남 · <b>난사</b> 중·베트남·필리핀·말레이시아 등(석유·가스)</li>
<li><b>동북공정</b>(2002~2007, 동북 3성): 고조선·부여·<b>고구려·발해 = 중국 지방사</b> / 목적: <b>소수 민족 분리 독립 방지</b>·동북 국경 안정</li>
<li><b>백두산공정</b>(2006~): <b>창바이산</b>(만주족 성산), 세계 유산 등재 추진 / 발해 = 당의 지방 정권 ↔ 우리: 고구려 계승 독립국</li>
<li>일본: 교과서 왜곡, <b>야스쿠니</b>(A급 전범 합사 → 고위 정치인 참배 = 침략 미화), 위안부(1991 김학순)</li>
<li>독도: 삼국사기(512) · 세종실록 지리지 · 동국문헌비고 · <b>태정관 지령</b>(1877) · 칙령 41호(1900 석도) · 각서 677호(1946) / 해결: <b>공동 역사 교과서</b>·연구</li></ul>

<div class="u" style="--c:${C[5]}">Ⅴ-2·3 자원·지속가능한 발전·미래</div>
<table class="t"><tr><th></th><th>석탄</th><th>석유</th><th>천연가스</th></tr>
<tr><td>매장</td><td><b>고기 조산대</b></td><td>신기 조산대 <b>배사 구조</b></td><td>배사 구조(기체)</td></tr>
<tr><td>특징</td><td>산업 혁명 증기 기관, 제철·화력</td><td>소비 1위, 수송·석유 화학</td><td>오염 적음, <b>가정용</b></td></tr>
<tr><td>이동</td><td>고루 매장 → <b>적음</b></td><td>서남아 절반 → <b>활발</b></td><td><b>냉동 액화</b>·파이프라인 → 증가</td></tr></table>
<p class="s"><b>지도</b>: 석탄 = 인도네시아·오스트레일리아 → 중국·인도·일본 / 석유 = 페르시아만 → 사방 / 천연가스 = 카타르·오스트레일리아·미국 → 일본·중국·한국(배) + 러시아 → 유럽(관) · 소비 석유 > 석탄 > 천연가스 · 문제: 고갈, 자원 민족주의, 기후변화</p>
<table class="t"><tr><th>협약</th><th>내용</th></tr>
<tr><td>기후변화 협약 1992</td><td>배출 제한의 출발</td></tr>
<tr><td>교토 의정서 1997</td><td><b>선진국만</b> 감축, <b>배출권 거래제</b></td></tr>
<tr><td>파리 협정 2015</td><td><b>모든 국가</b>, <b>1.5℃</b> → 탄소 중립(우리 <b>2050</b>)</td></tr></table>
<ul class="k"><li>기후변화 대응: 에너지 전환, 예방책, <b>기후 정의</b> · <b>지속가능한 발전</b>(미래 세대, 환경·경제·사회 조화), <b>SDGs 17개</b> · 지속가능발전 기본법, 신재생 공급 의무화, 배출권 거래제, 폭염 지원, 개인 윤리적 소비</li>
<li><b>미래</b>: 교통·우주(무인 운송 / 오작동) · 지능 정보(<b>초연결</b>·AI / 정보 유출·일자리 경쟁) · 생명 공학(식량 / 유전자 조작 윤리) · 협력과 갈등 · <b>세계시민 의식</b></li></ul>

<div class="trap"><div class="trap-t">자주 나오는 함정 — ✗ 틀린 문장 → ○ 바른 것</div><ol>
<li>✗ 상업 자본주의 = <s>생산</s> 이윤 → ○ <b>유통</b> 이윤</li>
<li>✗ <s>케인스</s> = 자유방임 → ○ <b>스미스</b>(케인스는 정부 개입)</li>
<li>✗ 공공재는 시장에서 <s>과다</s> 공급 → ○ <b>과소</b></li>
<li>✗ 매몰 비용도 기회비용에 → ○ <b>빼고</b> 판단</li>
<li>✗ 노조 결성 = <s>단체 교섭권</s> → ○ <b>단결권</b></li>
<li>✗ 주식·채권도 예금자 보호 → ○ <b>보호 안 됨</b></li>
<li>✗ 환율↑ → 해외 주식 원화 수익 <s>감소</s> → ○ <b>증가</b></li>
<li>✗ 둘 다 절대 우위면 무역 이익 <s>없음</s> → ○ <b>둘 다 이익</b></li>
<li>✗ I amsterdam = <s>장소 마케팅</s> → ○ <b>지역 브랜드</b></li>
<li>✗ 체제 인정·불가침 = <s>6·15</s> → ○ <b>기본 합의서</b></li>
<li>✗ 교토 의정서 = <s>모든 국가</s> → ○ <b>선진국</b></li>
<li>✗ ESG의 G = <s>Green</s> → ○ <b>지배 구조</b></li></ol></div>
</div>`;

const html = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>계양고 시험 전날 한 장 정리</title>
<link rel="stylesheet" href="${up}textbook/node_modules/font-kopubworld/css.local/all.css">
<style>
@font-face { font-family: 'Pretendard Variable'; font-weight: 45 920; src: url('${up}textbook/node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2') format('woff2-variations'); }
@page { size: A4; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { background: #fff; }
body { width: 210mm; height: 297mm; padding: 7mm 7mm 6mm; font-family: 'KoPubWorld Dotum', 'Pretendard Variable', sans-serif; color: #1a1a1a; font-size: 8pt; line-height: 1.25; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.top { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 1.2pt solid #1a1a1a; padding-bottom: 1.2mm; margin-bottom: 1.6mm; }
.ttl { font: 700 12pt 'KoPubWorld Dotum', sans-serif; letter-spacing: -.2pt; }
.ttl b { font-weight: 800; }
.ttl span { font: 400 8pt 'KoPubWorld Dotum', sans-serif; color: #555; margin-left: 2mm; }
.ck { font-size: 8pt; color: #555; }
.cols { column-count: 3; column-gap: 4mm; column-rule: .4pt solid #bbb; column-fill: auto; height: 276mm; }
.u { break-after: avoid; background: var(--c); color: #fff; font: 700 9pt 'KoPubWorld Dotum', sans-serif; padding: .7mm 1.6mm; margin: 0 0 1mm; }
.u ~ .u { margin-top: 1.1mm; }
h3 { break-after: avoid; font: 700 8.6pt 'KoPubWorld Dotum', sans-serif; margin: .9mm 0 .35mm; padding-left: 1.2mm; border-left: 1.6pt solid #1a1a1a; }
h3 i { font-style: normal; font-weight: 400; color: #666; font-size: 8pt; }
b { font-weight: 700; }
small { font-size: 8pt; color: #555; }
.t { width: 100%; border-collapse: collapse; margin: .35mm 0 .5mm; break-inside: avoid; }
.t th, .t td { border: .4pt solid #888; padding: .1mm .7mm; vertical-align: top; text-align: left; }
.t th { background: #ececec; font-weight: 700; text-align: center; }
.t td:first-child { white-space: nowrap; font-weight: 700; background: #f6f6f6; text-align: center; }
.t.g td:first-child { width: 11mm; }
.k { list-style: none; margin: .3mm 0 .6mm; }
.k li { padding-left: 2.4mm; text-indent: -2.4mm; margin-bottom: .1mm; }
.k li::before { content: '▪ '; color: #777; }
p.s { margin: .2mm 0 .4mm; }
p.f { margin: .3mm 0 .5mm; padding: .5mm 1.1mm; background: #f1f1f1; border-left: 1.4pt solid #888; }
.trap { break-inside: avoid; border: .9pt solid #1a1a1a; padding: .8mm 1.2mm; margin-top: 1.4mm; }
.trap-t { font-weight: 700; font-size: 8.4pt; margin-bottom: .4mm; }
.trap ol { padding-left: 4mm; }
.trap li { margin-bottom: .15mm; }
s { text-decoration: line-through; color: #555; }
</style></head><body>${body}</body></html>`;

const htmlPath = join(OUT, 'html', '한장정리.html');
writeFileSync(htmlPath, html);
const browser = await chromium.launch();
const pg = await (await browser.newContext({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 2 })).newPage();
await pg.goto(pathToFileURL(htmlPath).href);
await pg.evaluate(() => document.fonts.ready);
const check = await pg.evaluate(() => {
  const c = document.querySelector('.cols');
  const last = c.lastElementChild.getBoundingClientRect();
  const box = c.getBoundingClientRect();
  return { over: c.scrollWidth > c.clientWidth + 2, lastRight: Math.round(last.right), boxRight: Math.round(box.right), lastBottom: Math.round(last.bottom), boxBottom: Math.round(box.bottom) };
});
if (check.over || check.lastRight > check.boxRight + 2) console.warn('넘침! 내용을 줄여야 함', check);
else console.log('한 쪽 안에 들어감', check);
await pg.pdf({ path: join(OUT, '계양고-시험전날-한장정리.pdf'), preferCSSPageSize: true, printBackground: true });
await pg.screenshot({ path: join(OUT, '계양고-시험전날-한장정리.png'), fullPage: false });
await browser.close();
console.log('→ final/out/계양고-시험전날-한장정리.pdf · .png');
