// 계산여고 통합사회2 기말 — 시험 전날 보는 A4 한 장 정리 (2026-12-06, 강사 요청)
//
//   node 기출변형/주간지/content/gyesan/final/onepage.mjs
//   → final/out/계산여고-시험전날-한장정리.pdf · .png
//
// 내용은 계산여고 학습지(Ⅰ-3, Ⅱ-3, Ⅲ-3·4 + 환율·무역 이론 활동지, Ⅳ-2·3, Ⅴ-2·3)에서 되풀이해 강조된 것,
// 계산여고 학습지에만 있는 것, 백지테스트 직보에서 강사가 더하라고 한 것만 새 문장으로 줄여 씀(학습지 문장을 옮기지 않음).
// A4 한 쪽(앞면) · 3단 · 본문 8pt 이상 · 흑백 인쇄 고려(대단원 색은 옅게, 글자는 검정). 넘치면 빌드가 경고한다.
import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = (() => { try { return require('playwright'); } catch { return require('/opt/node-tools/node_modules/playwright'); } })();
const ROOT = dirname(fileURLToPath(import.meta.url));
const OUT = join(ROOT, 'out');
mkdirSync(join(OUT, 'html'), { recursive: true });

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const inl = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');

// 대단원 색(시안 H, 옅게만 씀)
const COL = { 'Ⅰ': ['#1d6c74', '#e3eeef'], 'Ⅱ': ['#7d3566', '#f2e5ee'], 'Ⅲ': ['#3c7a37', '#e7f0e5'], 'Ⅳ': ['#b5651d', '#f6ebe0'], 'Ⅴ': ['#234e8a', '#e3e9f3'] };

// 블록: { u: 대단원, h: 제목, rows: [[머리, 내용], …] } | { u, h, list: [...] } | { u, h, table: { head, rows } }
const BLOCKS = [
  { u: 'Ⅰ', h: 'Ⅰ-3 인권 문제', rows: [
    ['사회적 소수자', '신체·문화적 특징으로 구별·**차별** + 차별받는 집단에 속한다는 **인식(의식)**. 수가 적다는 뜻 ×, 상황에 따라 **상대적**'],
    ['해결', '개인: 입장 이해·**다양성** 존중 / 사회: 인권 교육, 차별 금지 **법률**(양성평등 기본법·다문화 가족 지원법·장애인 차별 금지법)'],
    ['청소년 노동권', '**근로 계약서** 꼭 작성, 최저 임금 성인과 같음, 위험·유해한 일 금지, **밤 10시** 이후 금지 → 침해 시 **고용 노동부**·노동 위원회·법률 구조 공단'],
    ['근로 기준법', '43조 **통화·직접·전액**(법령·단체 협약 있으면 예외) / 54조 4시간→**30분 이상**, 8시간→**1시간 이상** 휴게를 **도중**에 / 66조 18세 미만: 가족 관계 증명서 + **친권자(후견인) 동의서** / 69조 **15세 이상 18세 미만** **1일 7·1주 35시간**(합의 시 +1·+5)'],
    ['세계 인권 문제', '원인: **정치적**(전쟁·독재 → **난민**) · 빈곤·기아 · 종교·문화의 잘못된 **관습** / 해결: 사회적(국가 협력, **UN** 의제·선언·조약, **NGO** 실상 알림·구호) · 개인적(**세계시민** 의식)'],
  ] },
  { u: 'Ⅰ', h: '인권 지수 ★', table: { head: ['지수', '만든 곳 · 재는 것'], rows: [
    ['언론 자유 지수', '**국경 없는 기자회**(RSF) 설문'],
    ['HDI', '**UNDP** — 기대 수명·**교육 기간**·1인당 국민 총소득'],
    ['IHDI', 'HDI + 불평등 → 불평등 클수록 **↓**. 순위는 오르는 나라도(독일 9→8)'],
    ['GGPI', '**UN Women + UNDP**, 4영역 남녀 **상대적** 격차'],
    ['WEI', '4영역 + **폭력으로부터의 자유** = 5영역, 여성 권리 **절대적** 수준'],
  ] }, note: '지수는 기준에 따라 달라짐 → 절대적 인권 수준 그대로 × · 노동 권리(국제 노동조합 총연맹)·자유(프리덤 하우스)·평화(경제 평화 연구소)·기아(국제 식량 정책 연구소)' },
  { u: 'Ⅱ', h: 'Ⅱ-3 사회 및 공간 불평등', rows: [
    ['양극화', '**중간층↓**, 상·하층↑ / 원인 **경제적** 격차(재산·소득) → 위화감·갈등'],
    ['공간 불평등', '선진국-개도국, **수도권-비수도권**, 도시-촌락 / 원인: 생산 요소 분포, **성장 거점** 개발'],
    ['사회적 약자 차별', '원인: 성별·나이·국적 등에 대한 **선입견·편견**'],
    ['사회 보험', '**보험** 방식으로 미리 대비: 국민연금·건강·**고용**·**산재** 보험'],
    ['공공 부조', '**최저 생활** 보장·자립: **기초 생활 보장**·**기초 연금**·의료 급여'],
    ['사회 서비스', '상담·재활·**돌봄**: 노인 돌봄, 장애인 **활동 지원**'],
    ['완화 정책', '복지 제도 → 소득 **재분배** / 소외 지역 **균형 개발**: 공공 기관 지방 이전(**혁신 도시**)'],
    ['적극적 우대', '장애인 **의무 고용**, 여성 할당제, 기회균등·농어촌 전형 → **실질적** 기회 평등, **역차별** → 사회적 합의'],
    ['싱어', '지구촌 기아·질병 돕기 = **도덕적 의무**(공리주의)'],
  ] },
  { u: 'Ⅲ', h: 'Ⅲ-3 금융 생활', rows: [
    ['금융 자산', '예금(요구불 < **저축성** 이자) · 채권(정부·기업·은행 증서: **이자 + 시세 차익**) · 주식(**배당금** + 시세 차익, **주주**로 경영 참여) · 펀드(**간접** 투자) · 보험 · 연금(노후)'],
    ['원칙', '수익성 예금 < 채권·주식 / 유동성 **예금** 최고 / 안전성 **예금 > 채권 > 주식** / 수익성 ↔ 안전성 **상충** / 포트폴리오 = **분산** 투자 목록'],
    ['설계 순서', '**목표 수립**(단기·중장기) → **계획 수립**(소득 예측, 소비·저축·투자 규모) → **실행** → **검토 및 평가**(바뀌면 계획 **수정**)'],
    ['환경 변화', '금리↑ 대출↓·**예금↑** / 금리↓ 예금↓·주식 / 물가↑ **실물 자산** / 물가↓ 유동성 자산 / 금융 위기 자산 가격↓, 전쟁·원자재 → 물가↑, 팬데믹 소비·투자 위축'],
  ] },
  { u: 'Ⅲ', h: '환율 ★ (계산여고 활동지)', rows: [
    ['표기', '**자국 통화** 표시 $1 = ₩1,200(대부분, \'달러값\') / **외국 통화** 표시 £1 = $1.25(영국) → 이때 숫자↓ = **파운드 가치↓**'],
    ['환율↑', '원화 가치↓ = **평가 절하** → 달러 표시 수출 가격↓ **수출↑**, 원화 표시 수입 가격↑ 수입↓, 한국인 미국 여행·유학↓, 미국인 한국 여행↑, 한국인 외화 자산(예금·임금·배당금)의 **원화 환산 가치↑**'],
    ['환율↓', '원화 가치↑ = **평가 절상** → 위와 모두 반대'],
  ] },
  { u: 'Ⅲ', h: 'Ⅲ-4 국제 무역 · 계산 공식', rows: [
    ['우위', '절대 우위(**애덤 스미스**, 생산 **비용** 적음) / 비교 우위(**리카도**, **기회비용** 적음) / 절대 우위론 한계: 두 재화 모두 우위인 나라의 무역 설명 ×'],
    ['리카도 가정', '2국·2재화, 생산 요소는 **노동**뿐(질 같음), 생산 가능 곡선 **직선**'],
    ['공식', '비용(노동자 수) 표: X 기회비용 = **X 비용 ÷ Y 비용** / 생산량 표: X 기회비용 = **Y 생산량 ÷ X 생산량** / 두 재화 기회비용은 **역수**'],
    ['무역 이익', '경제 전체 **후생↑**, 소비자 싸고 다양, 기업 **규모의 경제**, 자원·기술 부족 해결'],
    ['지속가능 무역', '문제: 이익 분배 불평등, 아동·강제 노동, 환경 오염 / 정부 환경 **규제 강화**·노동 법, 기업 **사회적 책임**, 소비자 **공정 무역** 상품'],
  ] },
  { u: 'Ⅳ', h: 'Ⅳ-2 평화와 국제 사회', rows: [
    ['평화', '**소극적** = 직접적 폭력(범죄·테러·전쟁) 없음 / **적극적** = + **구조적**(빈곤·억압·착취) + **문화적**(종교·사상·언어·예술) 폭력까지 없음'],
    ['갈퉁', '현대 **평화학 창시자**, 『평화적 수단에 의한 평화』, 세 폭력은 **서로 이어짐**, 간접 폭력은 **의도 없이도**, 평화는 **평화적 수단**으로만'],
    ['손무', '『손자병법』, **싸우지 않고 이김** = 진정한 승리, 성 공격은 최악 / 갈퉁이 손무를 \'평화학의 창시자\'라 말함'],
    ['갈등 지도', '이스라엘-팔레스타인(**유대교↔이슬람교**·영토) · 카슈미르(**인도↔파키스탄**, 힌두교↔이슬람교) · 에티오피아 내전(**민족** 차별·종교 갈등) · 포클랜드(**영국↔아르헨티나**)'],
    ['남극 조약', '**1959, 12개국** → 어느 나라도 영유권 주장 ×, **과학 연구**·교류 등 평화적 목적만'],
    ['행위 주체', '국가(영토·국민·**주권**, 가장 기본, **자국 이익** 최우선) / 정부 간 국제기구(UN, **유니세프**) / NGO(**국경 없는 의사회**·앰네스티·그린피스, 보편적 가치) / 기타(개인·**다국적 기업**·지방 정부)'],
    ['바람직한 역할', '국가 **대화·타협**·원조 / 국제기구·NGO **중재**·인도주의 구호 / 개인 **세계시민**(캠페인·기부·봉사)'],
    ['미얀마', '군부 통치 → 2020 총선 민주 정권 압승 → **2021.2.1 쿠데타** → 비폭력 시위 무력 진압 → 내전'],
  ] },
  { u: 'Ⅳ', h: 'Ⅳ-3 분단 · 동아시아', rows: [
    ['분단', '국제 **냉전**(미↔소) / 국내 **신탁 통치** 찬반·이념 갈등 / 38도선 분할(1945.8) → 모스크바 3국 외상 회의(1945.12) → UN 총선거 방안 **소련·북한 거부**(1947) → **남한만** 5·10 총선거(1948) → 6·25(1950)'],
    ['통일', '북한 주민 삶·**이산가족**·군사 비용↓·평화 / 남북 **교류와 협력**, 우호적 국제 환경'],
    ['영토 분쟁', '쿠릴(북방 도서) **러↔일** · 센카쿠(댜오위다오) **중↔일** · 시사·난사 군도(남중국해) / 1970년대 이후 해양 자원'],
    ['역사 갈등', '**동북공정**: 고조선·부여·고구려·발해 → 지방사, 목적 **소수 민족 분리 독립 막기** / 일본 교과서: 침략 미화, **독도**, \'위안부\'·\'징용\'으로 뜻 흐림 → 한·중·일 **공동 역사 교재**'],
    ['우리나라', '**개발 원조 위원회(DAC)** 회원국 / **반도국** = 대륙·태평양 잇는 **요충지** → 갈등 중재·소통, 기술 지원·재해 구호·평화 유지'],
  ] },
  { u: 'Ⅴ', h: 'Ⅴ-2 에너지 자원', rows: [
    ['자원 특성', '**유한성**(가채 연수 = 매장량 ÷ 연간 생산량) / **편재성** / **가변성**(과학기술·사회·문화)'],
    ['석탄', '**고생대**, 고르게 분포, 산업 혁명 증기 기관, **제철**·화력 발전 / 수출 **인도네시아·오스트레일리아** → 중·인·일·한'],
    ['석유', '**신생대 배사 구조**, 매장 절반 **서남아시아**, 소비 1위, **수송**·석유 화학 / 수출 사우디·미·러'],
    ['천연가스', '석유 매장지 주변, **냉동 액화**(LNG선)·**파이프라인**, **가정용**·화력 발전, 오염 적음 / 수출 **카타르**·오스트레일리아·미국'],
  ] },
  { u: 'Ⅴ', h: '화석 에너지 순위(학습지 필기)', table: { head: ['', '소비량', '편재성·이동량', '오염 배출'], rows: [
    ['석탄', '2', '3', '**1**'], ['석유', '**1**', '**1**', '2'], ['천연가스', '3', '2', '3'],
  ] }, note: '신에너지 = 수소·연료 전지·석탄 액화 / 재생 = 수력·태양·풍력·지열·해양(조력·파력) / 신·재생 공통: 친환경, 효율 **낮음**, 국가별 차이 / 원자력: **방사능**, 입지 제약' },
  { u: 'Ⅴ', h: '기후변화 · 지속가능한 발전', rows: [
    ['문제', '고갈 · 생산지↔소비지 불일치(**자원 민족주의**, **OPEC** → 물가↑) · 환경 오염·기후변화 · 소비 격차(**상위 5개국**이 절반 이상)'],
    ['협약', '기후변화 협약 **1992** / 교토 **1997 선진국** / 파리 **2015 모든 국가**, 1.5℃'],
    ['용어', '**기후 정의**(불평등 바로잡기) · **탄소 중립**(순배출 0) · SDGs(**UN, 2030, 17개**)'],
    ['노력', '제도: 지속가능발전 기본법, 신·재생 **공급 의무화**, **배출권 거래제**(남으면 판매·모자라면 구매), ODA, **적정 기술**(소켓·솔라 쿠커) / 개인: 절약·대중교통, **윤리적 소비**(로컬 푸드·공정 무역)'],
  ] },
  { u: 'Ⅴ', h: 'Ⅴ-3 미래 사회와 세계시민', rows: [
    ['예측', '**델파이** = 전문가 설문 **반복** → 합의 / **시나리오** = **3~4개** 복수 미래'],
    ['과학기술', '교통·통신(자율 주행·드론·우주 / **오작동**) · 지능 정보(**초연결**·AI / **개인 정보**·감시·일자리 경쟁) · 생명·유전(식량·수명 / **생명 윤리**)'],
    ['생태환경', '생물 다양성↓ → 친환경 교통·신재생, **스마트팜**·**수직 농장**'],
    ['생태 협약', '람사르 **1971** 습지 → 몬트리올 **1987** 오존층 → 바젤 **1989** 유해 폐기물 → 사막화 방지 **1994** → 교토 **1997** → 파리 **2015** 신기후 체제'],
    ['세계시민', '**지구촌** / 세계시민 의식 = 보편 가치를 **집단 이익보다** 중시'],
  ] },
];

// 함정 선지(틀린 문장 → 바른 문장): 기출·학습지 단원평가·직보 시험지에서 자주 나온 것
const TRAPS = [
  ['사회적 소수자는 수가 적은 집단', '수와 관계없음 — 차별 + 집단 인식(의식)'],
  ['청소년은 짧게 일하면 근로 계약서 생략 가능', '청소년도 반드시 작성'],
  ['GGPI는 절대적 수준, WEI는 상대적 격차', 'GGPI 상대적 격차, WEI 절대적 수준'],
  ['환율 상승 → 수출 불리, 해외여행 늘어남', '수출 유리, 한국인 해외여행 줄어듦'],
  ['비교 우위 = 더 많이(싸게) 만드는 나라', '기회비용이 더 작은 나라 · 공식 역수 주의'],
  ['공공 기관 지방 이전 = 성장 거점 개발', '균형 개발(성장 거점은 불평등의 원인)'],
  ['유니세프 = 비정부 기구', '정부 간 국제기구(NGO: 국경 없는 의사회·앰네스티·그린피스)'],
  ['교토 의정서 = 모든 국가 감축 의무', '교토 = 선진국, 파리 = 모든 국가'],
  ['동북공정 목적 = 일본 견제 · 센카쿠 = 러↔일', '소수 민족 분리 독립 막기 · 센카쿠 중↔일, 쿠릴 러↔일'],
];

function blockHtml(b) {
  const [c, soft] = COL[b.u];
  let body = '';
  if (b.rows) body = b.rows.map(([k, v]) => `<p class="r"><b class="k">${inl(k)}</b> ${inl(v)}</p>`).join('');
  if (b.table) body = `<table><thead><tr>${b.table.head.map((h) => `<th>${inl(h)}</th>`).join('')}</tr></thead><tbody>${b.table.rows.map((r) => `<tr>${r.map((x) => `<td>${inl(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  if (b.note) body += `<p class="note">${inl(b.note)}</p>`;
  const tag = b.h.startsWith(b.u) ? '' : `<i>${b.u}</i>`;
  return `<section class="blk" style="--c:${c};--s:${soft}"><h3>${tag}${inl(b.h)}</h3>${body}</section>`;
}
const mapHtml = `<section class="blk" style="--c:#234e8a;--s:#e3e9f3"><h3><i>Ⅴ·Ⅳ</i>지도 읽기</h3><p class="r"><b class="k">화석 에너지 이동</b> 인도네시아·오스트레일리아에서 출발해 중·인·일·한으로 = <b>석탄</b> / 서남아시아에서 사방으로 = <b>석유</b> / 러시아 → 유럽 파이프라인, 카타르 → 동아시아 LNG선 = <b>천연가스</b></p><p class="r"><b class="k">분쟁 지도</b> 지중해 동쪽 끝 = 이스라엘-팔레스타인 · 아프리카 동부 = 에티오피아 · 인도 북부 = 카슈미르 · 남아메리카 남쪽 바다 = 포클랜드 · 남극 = 남극 조약</p></section>`;
const trapHtml = `<section class="blk trap"><h3><i>!</i>자주 나온 함정 — 틀린 문장 → 바른 문장</h3><ol>${TRAPS.map(([x, o]) => `<li><span class="x">× ${inl(x)}</span> → <b>${inl(o)}</b></li>`).join('')}</ol></section>`;

const html = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>계산여고 시험 전날 한 장 정리</title>
<link rel="stylesheet" href="../../../../../../../textbook/node_modules/font-kopubworld/css.local/all.css">
<style>
@page { size: A4; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: 210mm; height: 297mm; background: #fff; }
body { font-family: 'KoPubWorld Dotum', sans-serif; color: #111; font-size: 8.2pt; line-height: 1.24; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.page { width: 210mm; height: 297mm; padding: 6mm 6.5mm 5mm; display: flex; flex-direction: column; }
header { display: flex; align-items: flex-end; justify-content: space-between; border-bottom: 1.4pt solid #111; padding-bottom: 1.2mm; margin-bottom: 1.6mm; }
header h1 { font: 700 13pt/1.1 'KoPubWorld Dotum'; letter-spacing: -.02em; }
header h1 small { font-weight: 500; font-size: 8.5pt; margin-left: 2mm; color: #333; }
header .r { font-size: 8pt; color: #333; text-align: right; }
.cols { column-count: 3; column-gap: 2.8mm; column-rule: .5pt solid #bbb; flex: 1; overflow: hidden; column-fill: auto; }
.blk { margin-bottom: 1.3mm; border-left: 1.6pt solid var(--c); padding-left: 1.3mm; }
.blk h3 { break-after: avoid; }
.r { break-inside: avoid; word-break: keep-all; margin-bottom: .35mm; }
.r .k { background: var(--s); padding: 0 .6mm; margin-right: .3mm; }
table, .trap li { break-inside: avoid; }
.blk h3 { font: 700 8.6pt/1.25 'KoPubWorld Dotum'; background: var(--s); padding: .3mm 1mm; margin-bottom: .5mm; display: flex; gap: 1.2mm; align-items: baseline; }
.blk h3 i { font-style: normal; color: var(--c); font-weight: 700; }
dl { display: grid; grid-template-columns: auto 1fr; column-gap: 1.2mm; row-gap: .35mm; }
dt { font-weight: 700; white-space: nowrap; }
dd { word-break: keep-all; }
b { font-weight: 700; }
table { width: 100%; border-collapse: collapse; margin: .3mm 0; }
th, td { border: .4pt solid #888; padding: .2mm .8mm; text-align: center; word-break: keep-all; }
th { background: var(--s); font-weight: 700; }
td:first-child { font-weight: 700; white-space: nowrap; }
.note { margin-top: .4mm; word-break: keep-all; }
.trap { --c: #111; --s: #e6e6e6; }
.trap ol { padding-left: 3.6mm; }
.trap li { margin-bottom: .3mm; word-break: keep-all; }
.trap .x { color: #111; }
footer { font-size: 8pt; color: #444; border-top: .5pt solid #999; padding-top: .8mm; margin-top: 1mm; }
</style></head><body><div class="page">
<header><h1>계산여고 통합사회2 기말 — 시험 전날 한 장 정리<small>학교 학습지 핵심만 · ★ = 학습지 강조</small></h1><div class="r">MINT · 승민T<br>Ⅰ-3 · Ⅱ-3 · Ⅲ-3·4 · Ⅳ-2·3 · Ⅴ-2·3</div></header>
<div class="cols">${BLOCKS.map(blockHtml).join('')}${mapHtml}${trapHtml}</div>

</div></body></html>`;

const htmlPath = join(OUT, 'html', 'onepage.html');
writeFileSync(htmlPath, html);
const browser = await chromium.launch();
const pg = await browser.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 2 });
await pg.goto(pathToFileURL(htmlPath).href);
await pg.evaluate(() => document.fonts.ready);
// 넘침 검사: 3단 칸 밖으로 나간 블록이 있으면 경고
const over = await pg.evaluate(() => {
  const box = document.querySelector('.cols').getBoundingClientRect();
  const bad = [];
  document.querySelectorAll('.r, .trap li, table, .note, h3').forEach((b) => { for (const r of b.getClientRects()) if (r.right > box.right + 1 || r.bottom > box.bottom + 1) { bad.push(b.textContent.slice(0, 20)); break; } });
  const minFont = Math.min(...[...document.querySelectorAll('body *')].filter((e) => e.childNodes.length && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())).map((e) => parseFloat(getComputedStyle(e).fontSize)));
  const rs = [...document.querySelectorAll('.trap li')].pop().getClientRects(); const last = rs[rs.length - 1];
  return { bad, minPt: (minFont * 0.75).toFixed(2), room: Math.round(box.bottom - last.bottom) };
});
if (over.bad.length) console.warn('넘침(칸 밖):', over.bad.join(', '));
console.log(`가장 작은 글씨 ${over.minPt}pt · 마지막 블록 아래 남은 높이 ${over.room}px(마지막 단 기준)`);
await pg.pdf({ path: join(OUT, '계산여고-시험전날-한장정리.pdf'), preferCSSPageSize: true, printBackground: true });
await pg.screenshot({ path: join(OUT, '계산여고-시험전날-한장정리.png'), fullPage: false });
await browser.close();
console.log('→ final/out/계산여고-시험전날-한장정리.pdf · .png');
