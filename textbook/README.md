# 승민T 통합사회 개념서 만들기

수능 대비 개념서를 **내용**과 **디자인**으로 나눠서 만듭니다.
내용은 한 번만 쓰고, 디자인(시안 A·B·C)은 바꿔 끼울 수 있습니다.
같은 내용으로 학생용(빈칸)·교사용(채움) PDF와 한글 파일(.hwpx)을 만듭니다.

## 폴더 구성
| 위치 | 하는 일 |
|---|---|
| `content/t1-1.js` | 통합사회1 Ⅰ단원 내용 (개념, 개념 확인, 수능형 문제, 해설) |
| `themes/a.css` | 시안 A · 날개형 (본문 옆 날개 메모, 글자 칸 빈칸, 보라색) |
| `themes/b.css` | **시안 B · 카드형 (강사 선택)** — 넓은 한 단, 청록·남색, 밑줄 빈칸 |
| `themes/c.css` | 시안 C · 2단 노트형 (칠판 머리, 2단, 주황색, 손글씨 한마디) |
| `themes/d.css` | **시안 D · 교과서형 (강사 확정, 기본값)** — B를 바탕으로 대단원별 색, 엄지 색인 |
| `themes/e.css` | 시안 E · 시험지와 판서 (견본, 강사 확인 대기) — D 위에 덮어씀. 제목·원문·자료·수능형 문제는 명조(Hahmlet), 설명은 고딕. 상자 대신 괘선, 대단원 색 형광펜, 단원 첫 쪽만 크게. `node build.mjs t2-2 e student png` |
| `themes/f.css`·`g.css`·`h.css` | 견본(강사 확인 대기). F: 기출 데이터형(개념 카드·별점·이렇게 나온다·한 장 정리, 진한 색). G: F의 구조 + 차분한 겉모습 + 회독 체크·스티커. H: 편집 디자인형(KoPub World 글꼴, 본문+바깥 날개 단 격자, 모서리 잘린 네모 상징, 인쇄용 차분한 색, 알약 이름표·아이콘 없음). 견본 내용은 `content/z-sample-f.js` → `node build.mjs z-sample-f h student png` |
| `themes/i.css` | 시안 I · 시중 교재형 (견본, 2026-11-30, 강사 확인 대기) — H 위에 덮어씀. 짜임은 H 그대로, 겉모습만 시중 교재 문법: 본고딕(Noto Sans KR, 자간 -2.5%)·굵은 제목, 숫자는 Barlow Semi Condensed, 문제·원전은 KoPub 바탕. 개념 머리 = 단원 색 번호 칸 + 옅은 띠, 표 머리 채움, 이름표 탭, 말풍선 한마디, 개념 목록에 쪽 번호, 둥근 따옴표, 설명 문단은 글자 단위 줄바꿈. 렌더러는 시안 i일 때만 다르게 그림(`render.js`의 `isI()`). `node build.mjs z-sample-i i both png`. 제본판(MINIMAP 완성본)과 같은 길로는 `node build-book.mjs mm t2 i png` |
| `themes/j.css`·`k.css`·`l.css` | **디자인 후보 3안(2026-12-12, 강사 확인 대기)** — 강사: "클로드 느낌, 인터넷의 다른 AI 교재와 비슷 → 내지 구성·글꼴·디자인 요소 모두 새로". 셋 다 i.css 위에 덮어씀(짜임은 그대로). **J 판서형**: 칠판 첫머리·띠 제목, 손그림 형광펜·펜 동그라미·물결 밑줄·테이프·포스트잇(`assets/deco/*.svg`), 도장 빈출, 글꼴 에스코어 드림 + G마켓 산스 + 나눔손글씨 펜. **K 정통 교과서형**: 단원 사진 두 톤 첫머리(날개 사진은 거기서 빼고 싣지 않음), 나눔명조 제목, 고딕 A1 본문, 전통 표, 중요도 ●●○, 한 장 정리 = 단원 마무리 표. **L 시중 문제집형**: 마스코트 '미니'(지도 핀, `assets/deco/mascot*.svg`), 리본 개념 머리·동그란 도장, 폴더 탭 상자, 색색 카드, 주아 + 페이퍼로지. 견본: `node build-book.mjs mm sn t2 only=04 j`(k, l) → `out/수능MINIMAP-통합사회2-04-시안J-학생용.pdf`. 내려받는 글꼴은 `bash tools/get-fonts.sh`(→ `fonts-ext/`, 저장소에 안 올림, `themes/fonts-ext.css`) |
| `themes/o.css` | **시안 O · 밤하늘(2026-12-14 견본, 강사 선택 대기)** — 새 표지 '유성우'에 맞춘 내지. 시안 N의 짜임(쪽 나누기·문항 순서 `order-n-*.json`·오답 분석표) 그대로, n.css 위에 덮어씀(MINT가 n·mix·l을 쓰므로 그 파일은 고치지 않음). 단원 첫머리·띠 제목·사상가 머리 = 표지 색 밤하늘(통합사회1 남색, 2 보라: body `subj-1`·`subj-2`) + 별 + 별똥별 + 별 지구(`assets/deco/star-globe.png`, `night-stars.svg` ← `node tools/deco-night.mjs`), 포인트 금빛, 대단원 색 유지, 제목 마루 부리 Bold('O Disp'), 본문 LINE Seed, 마스코트·스티커·노란 그림자 없음. 견본 `node build-book.mjs mm sn t2 only=04 o png`, `mm sn t1 only=08 o png`. |
| `themes/pq.css`·`p.css`·`q.css` | **시안 P·Q(2026-12-14 견본, 강사 선택 대기)** — 강사: "꾼 통합사회처럼 AI가 만든 티가 난다" → 강사가 보낸 시중 개념서 두 권의 느낌(①깔끔·심플 = P, ②디자인 많이 = Q, 문장·이름·그림 소재는 따라 하지 않음). 공통 `pq.css`(n.css 위): 영어 이름표·마스코트·스티커·형광펜·알약·'STEP'·'PICK' 빼기, 가짜 굵기 금지(`font-synthesis: none`). **문제 파트 = 실제 시험지 모양**: 수능·모평은 유료 한양신명조·견명조·HY헤드라인이라 무료 대체 — 함초롬바탕(`@noonnu/han-batang`, 고1 학평 실제 글꼴) 본문·선지, 나눔명조 ExtraBold 굵은 글씨, 검은고딕(Black Han Sans) 제목, KoPub 돋움 굵게 '1.' 번호, 가운데 세로줄, `< 보 기 >` 테두리 위 가운데, 난이도·관련 개념·유형은 문제 끝 회색 한 줄(`isPQ()`). P = KoPub 돋움 본문, 등고선 띠 첫머리(`assets/deco/contour-N.svg`), 작은 네모 번호, 위아래 괘선 표, 살구색 자료. Q = 에스코어 드림 본문, 큰 번호 + 선 지구본(`globe-N.svg`), '관련 수능 예시문항' 칸(`opRelated`), 옅은 대단원 색 띠, 흰 아이콘 탭(`ic-*.svg` ← `node tools/deco-paper.mjs`). 견본 `node build-book.mjs mm sn t2 only=04 p|q png`, `mm sn t1 only=08 p|q`. 쪽수 N 13·18 → P 14·17, Q 14·18. 문항 순서는 아직 시안 N 것(`order-n-*.json`) — 고르면 `order` 다시. PDF에 그림 글꼴(Type 3)이 남은 곳: P 개념 쪽 KoPub 굵게 일부, Q 에스코어 드림 전부(CFF 글꼴), LINE Seed(지도, 시안 N과 같음) — 전체 적용 때 정리. **2차(12-14) 시험지 글자 맞추기**: 실제 시험지 PDF를 재어(학평 한컴바탕 글자 폭 0.84em·글자 사이 0.91em, 수능 한양신명조 0.88em·0.90em, 줄 간격 148%) 내신판 = 함초롬바탕 장평 93%, 수능판(`ed-sn`) = KoPub 바탕 Light 장평 95%로 맞춤 — 장평은 글꼴 파일을 고치지 않고 글 덩어리를 `scaleX`로 줄이고 폭을 1/장평만큼 넓혀 둠(줄바꿈·쪽 나누기도 줄인 폭으로 계산). 발문·자료·보기·선지 같은 크기, 문항 번호 굵은 명조, 〈보 기〉(수능)·<보 기>(학평) 보통 굵기, 사람 이름 뒤 쌍점(`갑:`, 렌더러 `isPQ()`), 밑줄 검정, 글자 단위 줄바꿈+양쪽 맞춤. 시안 N 결과 그대로. |
| `themes/r.css` | **시안 R(2026-12-14 견본, 강사 확인 대기)** — 강사: P·Q는 MINIMAP 특성이 사라짐, P 탈락·Q가 낫다, 핵심 질문·수능 포인트·관련 수능 예시문항 빼고 개념 파트 심플하게, 사상가 사진 동그라미 정중앙, 지도가 따로 논다. 강사 선택: 시안 N의 형광펜·펜 동그라미 + 표지 '유성우'의 판타지 밤하늘 색, 차분한 지도, 얼굴 가운데 사진, 단원 첫머리 = 번호·제목 + 개념 목록. q.css 위에 덮어씀(문제 파트는 pq.css 시험지 그대로). 밤하늘(표지 색, body `subj-1`·`subj-2`)은 단원 첫머리·개념 번호·띠 제목·사상가 머리에만, 금빛 형광펜(`hl-gold.svg`)·펜 동그라미(`circle-pen.svg`·`circle-night.svg`), 아이콘 이름표·알약 없음. 글꼴 에스코어 드림을 TrueType으로(`tools/otf2ttf-ext.py`, 'R Sans·R Disp·R Semi') → PDF 그림 글꼴(Type 3) 없앰(지도 글씨 테두리만 남음, 시안 N과 같음). 렌더러 `isR()`: 핵심 질문·수능 포인트 안 그림, 사상가 사진 = `assets/photos/face/<id>.jpg`(얼굴 가운데 정사각형, `tools/photos/face-crop.py` — OpenCV 얼굴 찾기 + `face/manual.json` 직접 지정), 그림 색 = `lib/calm.js`(바다·육지·강 차분한 색, 진한 색 채도 낮춤) + `themes/r-fig.css`(base.css 그림 색을 바꾼 자동 생성 파일 ← `node tools/calm-css.mjs`), 그림 속 글씨도 본문 글꼴. 견본 `node build-book.mjs mm sn t2 only=04 r png`(14쪽), `mm sn t1 only=08 r`(18쪽). 시안 N·Q 결과 HTML 그대로 확인. 2차(12-14): 단원 첫머리 개념 목록 뺌, 세계 지도는 네모 틀(밀러 도법·경위도 틀 밖·범례 아래, `maps.js` `setFlatWorld`, `build-book.mjs`가 시안 r이면 켬), 지도 면 색은 `r.css` 끝 파스텔.
| `qf=` 문제 글꼴 후보 | **2026-12-12 강사: 문제집형(L)으로 기울어짐, "문제 글꼴이 클로드 자료와 다 똑같다"** → 시안 L의 수능형 문제(발문·자료·보기·선지)와 개념 확인 문장 글꼴만 바꾸는 `qf=` 인자: `node build-book.mjs mm sn t2 only=04 l qf=maru`(hcr, line) → `out/수능MINIMAP-통합사회2-04-시안L-글꼴maru-학생용.pdf`. maru = 마루 부리(네이버, OFL, 발문 Bold), hcr = 함초롬바탕(한컴, 출판물 무료, 굵은 글꼴 파일이 없어 발문도 보통 굵기 — 굵은 글씨는 크롬이 흉내 냄 → 쓰게 되면 강사 PC 한글의 함초롬바탕 굵은 글꼴 파일이 필요), line = LINE Seed Sans KR(OFL, `tools/otf2ttf-ext.py`가 TrueType으로 바꿔 `fonts-ext/`에). 글꼴 npm: `@kfonts/maruburi`, `@noonnu/han-batang`, `@kfonts/line-seed-sans-kr`. CSS는 `themes/l.css` 끝(body.qf-이름), 렌더러 `QF_FONTS`. 구글 폰트(AI 자료에 흔한 Noto·나눔·고운 등)는 일부러 뺐다 |
| `themes/mix.css`·`m.css`·`n.css` | **혼합 시안(2026-12-12, 강사 확인 대기)** — 강사: 문제 글꼴 LINE Seed 확정, 문제 파트는 문제집형, "개념 파트는 판서형과 문제집형을 섞어 보자". 강사가 고른 요소: 판서형의 형광펜·펜 동그라미·칠판 첫머리 + 문제집형의 마스코트·리본 제목·동그란 도장·색 탭 상자·색색 한 장 정리, 본문 LINE Seed(손글씨 필기·포스트잇·테이프는 뺌). `mix.css`(l.css 위: 칠판 첫머리·한 장 정리 칠판 띠·자료 해석 연습 띠, 삐뚤한 형광펜·물결 밑줄, 단원 개념 목록·핵심 질문 펜 동그라미, 문제 속 표 제목은 문제 글꼴) → **M 판서 느낌 많이**(`m.css`: 제목·번호 G마켓 산스 굵게('Gmarket Disp'로 400도 굵게, 문제 파트 띠 제목도), 분필 단원 숫자, 흰 바탕 상자 + 색 테두리, 펜 동그라미 더 많이, 개념 제목 형광펜 + 파란 물결 밑줄), **N 문제집 느낌 많이**(`n.css`: 주아·색 면 그대로). body 클래스 `theme-l theme-mx theme-m|n qf-line`(문제 글꼴 LINE Seed 자동), 렌더러 `isL()`(l·m·n). 견본: `node build-book.mjs mm sn t2 only=04 m`(n). **강사가 N을 고름**(2026-12-12) → 04 단원 견본 다듬기: 개념 머리와 같은 제목의 표 제목 빼기(`LAST_CC`, isL만), 본문·그림·문제 글씨 모두 LINE Seed(I Punct·Pretendard 빼고 한자는 KoPub 돋움), ✓는 글꼴에 없어 그림(`.ck-mark`, 목록 체크 원), 주아 가짜 굵기 막기, 좁은 칸·사상가 핵심 주장은 왼쪽 맞춤, `text-wrap: pretty`, 수능형 문제가 끝나는 쪽 빈 곳은 **오답 분석표**(`paginate.js`의 `wrongTable`, `LAYOUT.wrongTable` = m·n: 번호·난이도·다시 볼 개념(쪽)·유형·채점·틀린 까닭·다시 푼 날), 문제 속 표 아래 선 닫기(l.css). 14쪽, 넘침 없음, PDF Type 3은 지도 이름(흰 테두리 글씨)만. 수능형 문제 촘촘하게(2026-12-12): 내신판 M·N은 `content/_book/order-<시안>-<t1|t2>.json`의 문항 순서를 쓴다 — `node build-book.mjs mm t1 n order`로 다시 만든다(문항 높이를 재서 단마다 꽉 차게 묶음, 정답과 해설도 같은 순서). 개념 쪽도 촘촘하게(줄 간격 1.6, 블록 사이 2.6mm, 그림 88%), 사상가 카드는 쪽 아래가 30% 넘게 비면 나눠 싣는다(`LAYOUT.cardSplitMin`). **수능판도 시안 N**(2026-12-13): `node build-book.mjs mm sn t1 n teacher`(t2) → `out/수능MINIMAP-통합사회1-본문.pdf`·`-본문-교사용.pdf`(같은 쪽 배치, 빈칸·정답 빨간 글씨), 정답과 해설 `node build-book.mjs sn t1 answers n`. 수능판 문항 순서는 `_sn-<책>/order.json` 그대로(한글 파일·진행 기록과 번호가 같게) — `order`를 붙이면 `order-n-sn-<책>.json`을 만들 수 있지만(쌍둥이 문항 먼저 유지) 거의 줄지 않아 쓰지 않음. 머리글·표지 글씨는 '2028 수능 대비' → '수능 대비'(예비고2는 2029학년도 수능). LINE Seed에 없는 ≈·✕는 `themes/fonts-ext.css` 끝에서 DejaVu Sans 글자를 같은 글꼴 이름에 더해 찍는다(예전엔 ✕가 Unifont 비트맵으로 나옴). 표지·Paffy는 `기출변형`에서 `node cover/build-cover.mjs mmapsn` → `python3 cover/paffy.py sn` → `python3 cover/assemble.py sn1`(sn2). |
| `themes/base.css` | 모든 시안이 함께 쓰는 A4 쪽 뼈대 |
| `content/t1-2.js` | 통합사회1 Ⅱ단원 내용 |
| `content/t1-3.js` ~ `t1-5.js` | 통합사회1 Ⅲ~Ⅴ단원. 길어서 중단원마다 `_t1-3/u05.js`처럼 나눠 두고 여기서 모은다 (밑줄로 시작하는 폴더는 단원 목록에 안 잡힘) |
| `content/z-gallery.js` | 그림 기능 견본 (시험용, 기본 만들기에서 빠짐) |
| `lib/render.js` | 내용 → HTML 변환 |
| `lib/figures.js` | 그래프·지도·벤 다이어그램 그리기 (SVG) |
| `lib/paginate.js` | 브라우저에서 A4 쪽 나누기, 빈칸 번호·쪽 아래 정답 띠 |
| `build.mjs` | PDF·쪽 그림 만들기 |
| `hwpx_build.py` | 한글 파일(.hwpx) 만들기 — 시안 B 모양 |

## 만드는 법
```bash
cd textbook
npm install
node build.mjs                      # 모든 단원, 시안 H(기본), 학생용 PDF → out/
node build.mjs t1-2 b both png      # Ⅱ단원, 학생용+교사용, 쪽 그림(PNG)까지
node build.mjs z-gallery b          # 그림 기능 견본
```
Playwright(크롬)가 설치된 환경이 필요합니다.

## 중단원 구성
1. **단원 첫머리** — 번호, 제목, 핵심 질문, 수능 포인트
2. **개념 정리** (A, B, …) — 의미·특징·탐구 방법·예시 표, 날개 메모(개념 더하기), 헷갈리는 개념, 자료 읽기
3. **수능 자료 해석 연습** — 수능 자료를 푸는 순서를 STEP으로
4. **승민T 한마디** — 함정 포인트
5. **개념 확인** — OX, 빈칸
6. **수능형 문제** — 5지선다 (난이도 하·중·상)
7. **정답과 해설** — 책 끝에 모음

## 쪽 나눔 규칙 (`lib/paginate.js`)
- 사상가 카드는 한 쪽에 **통째로** 들어간다. 카드가 한 쪽보다 길 때만 조각(핵심 주장 / 원전 읽기 / 기출 선지) 경계에서 나뉘고, 다음 쪽에 "(이어서)" 이름표가 붙는다.
- 조금 넘치면 그 쪽만 간격을 줄여(.tight) 맞춘다.
- 쪽 아래가 조금 남으면 블록 사이를 고르게 벌리고, 많이 남으면(쪽의 10% 이상) **정리 노트** 칸으로 채운다. 문제 쪽은 두 단 높이를 맞추고 아래에 **오답 노트** 칸을 넣는다.
- 쪽마다 남는 공간을 재 보려면 PNG를 만들어 확인한다. 카드가 한 쪽에 안 들어가면 내용을 조금 줄이거나 순서를 바꾼다.

## 내용 쓰는 법 (`content/*.js`)
문장 안에서 이렇게 표시합니다.
- `[[낱말]]` 빈칸 (학생용은 비우고 쪽 아래 정답 띠에, 교사용은 채워서)
- `**낱말**` 굵게, `==낱말==` 형광펜, `__낱말__` 밑줄

모든 문장은 교재를 옮기지 않고 새로 씁니다. (저작권)

## 그림 자료 (그래프·지도·벤 다이어그램·표)
숫자 데이터로 직접 그립니다. 예시는 `content/z-gallery.js`에 다 있습니다.
| 블록 | 쓰임 |
|---|---|
| `{ t: 'chart', kind: 'bar' }` | 세로 막대 (여러 계열) |
| `kind: 'hbar'` | 가로 막대, 순위 비교 (`highlight`로 강조) |
| `kind: 'stack100'` | 100% 누적 막대 (응답 비율) |
| `kind: 'line'` | 꺾은선, `schematic: true`면 숫자 없는 개념도 (`smooth`, `dash`, `end` 이름표(겹치면 `endDy`로 위아래 이동), `vlines` 기준선, `notes` 그래프 안 글씨) |
| `kind: 'scatter'` | 산점도 (`trend: true` 추세선) |
| `kind: 'pie'` | 원그래프 (`donut: true`) |
| `kind: 'climate'` | 기후 그래프 (월평균 기온 + 월 강수량) |
| `{ t: 'venn' }` | 벤 다이어그램 (A 왼쪽만, B 공통, C 오른쪽만) |
| `{ t: 'map', view: 'world' }` | 세계 지도 / `view: [서경, 남위, 동경, 북위]` 지역 지도. 나라 색칠(`highlight`), 지점(`markers`), 화살표(`arrows`), 이름표(`labels`). 자세한 설정은 아래 '지도' |
| `{ t: 'figrow', items: [그림, 그림] }` | 그림 나란히 놓기 (기후 그래프 비교 등). 기후 그래프는 `compact: true`. 한글 파일에는 줄 전체가 그림 한 장으로 들어감 |
| `{ t: 'table' }` | 칸 합치기 `{ text, rs, cs }`, 여러 줄 머리, 열 정렬 `align`, 강조 칸 `cls: 'hl'`, 빗금 빈칸 `cls: 'hatch'` |

공통: `title`(제목), `source`(출처), `note`(설명), `width`(폭 %), `h`(높이), `w`(좁은 단에서 글자를 키우려면 420 정도), `keepNext: true`(다음 블록과 같은 쪽에 두기 — 지도와 그 표 등).
- `kind: 'line'`의 `between: { a, b, pos: { label, x, y }, neg: {…}, rate: { end } }`: 두 선 사이를 a > b면 초록, a < b면 빨강으로 칠하고, `rate`를 주면 a − b 값을 점선으로(인구 변천 모형). `y.min`이 음수면 0 기준선.
- `kind: 'hbar'`의 `labW`(이름 칸 폭을 맞춰 여러 그래프의 막대 시작점 맞추기), `digits`(값 소수 자리, 6 → 6.0).

개념서에만 적용되는 모양(그림 아래 설명 글씨·출처 크기, 개념어 한 줄 묶기, 개념 더하기 가운데 정렬)은 `themes/h.css` 끝의 `.tb` 규칙이다.
`<body class="… tb">`는 개념서 렌더러(`renderBook`, `renderFull`)만 붙이므로 같은 CSS를 쓰는 문제집(기출변형)에는 적용되지 않는다.
한글 파일도 같은 이유로 `hwpx_build.py`의 `TEXTBOOK`(직접 실행할 때만 참)으로 나눈다.
출처를 확인한 숫자만 실제 자료로 쓰고, 나머지는 "개념도"나 "가상 자료"라고 적습니다.

## 지도 (2026-11 새 방식, `lib/maps.js`)
| 설정 | 모양 |
|---|---|
| `style: 'terrain'` | 지형도: 실제 고도로 산지·평야 색과 음영, 바다 깊이. `palette: 'soft'`면 베이지 한 톤의 옅은 음영(기후·분포도 바탕) |
| `style: 'political'` | 나라마다 다른 색(이웃 나라는 다른 색) |
| `style: 'thematic'`(기본) | 옅은 땅 + 주제 색칠(문화권·종교 분포 같은 개념도) |
| `choro: { data: { ISO3: 값 }, breaks, colors, title, labels }` | 단계 구분도(실제 통계로 나라별 색칠) |
| `center: 150` | 세계 지도 가운데 경도(태평양 중심) |
| `seas`, `labels[].cls` | 바다 이름(파란 기울임), `cls: 'country'·'river'·'terr'(산맥)·'region'·'strong'`, `rot` 기울기 |
| `rivers`, `lakes`, `riverEmph: ['Mekong']` | 강·호수 표시 등급, 강조할 강 |
| `provinces: true`, `krRivers` | 우리나라 시·도 경계, 우리나라 하천(최소 유역 km²) |
| `plates: true` | 판의 경계(Bird 2003) |
| `borders: false`, `deg: false`, `north: false`, `scale: false` | 국경·경위도 숫자·방위표·축척 끄기 |
| `legend: [{ pin }, { line: 'border'·'river'·'prov'·'mdl'·'plate'·'warm'·'cold'·'wind' }, { fill }]`, `legendV`, `legendAt` | 범례 모양·세로 배치·위치 |

- 바탕 자료는 `data/geo/` (Natural Earth 강·호수, **우리나라 정부 시각의 국경**(Natural Earth 'KOR' 판: `countries-kor-10m/50m.json`, 군사 분계선 등 `ne-special-lines.json`), 통계청 시·도 경계(2023 군위군 대구 편입 반영), 판의 경계, 고도 자료로 계산한 우리나라 하천). 다시 만들 때는 `tools/geo-prep.mjs`.
- 나라 이름은 ISO3 코드(`KOR`, `JPN` …)로 쓴다. 예전 이름('South Korea' 등)은 `lib/maps.js`의 `ALIAS`로 바꿔 준다.
- 지형도 바탕 그림은 `assets/terrain/<번호>.jpg`. 지도 설정(범위·크기)을 바꾸면 빌드할 때 `lib/terrain.js`가 고도 타일(AWS Terrain Tiles)을 내려받아 새로 만든다(인터넷 필요, 타일은 `~/.cache/terrain-tiles`).
- 우리나라 하천은 `tools/terrain/mosaic.py` + `tools/terrain/rivers.mjs`로 고도 자료에서 물길을 계산한 것(작은 지류는 실제와 조금 다를 수 있음).

## 시안 H와 개념 계획 (2026-11 강사 확정)
기본 디자인은 **시안 H(편집 디자인형, `themes/h.css`)**입니다. 중단원은 '개념 01, 02 …' 한 가지로만 나눕니다.
- 내용 파일(`content/_t2-2/u04.js` 등)은 그대로 두고, 책마다 **개념 계획** `content/_cc/<책>.js`를 따로 적습니다. 책 파일이 `withCC(book, cc)`로 빌드할 때 붙입니다(`content/_cc/apply.js`).
  - `concepts`: 개념이 시작하는 블록(`at`), 제목, 출제 빈도(`stars` 1 기본 개념 · 2 빈출 · 3 최다 빈출, 근거 `hits`), 개념 끝 '이렇게 나온다' O/X(`pattern`)
  - `summary`: 중단원 끝 '한 장 정리'(한 줄 요약, 개념별 핵심, 헷갈리지 말자, 시험 전 체크) — 한 쪽에 들어가야 함
  - `exam`: 수능형 문제마다 [관련 개념 번호, 문제 유형]
  - A·B·C 큰 묶음 제목은 빠지고, '수능 자료 해석 연습' 묶음만 글자 없이 남습니다.
- 출제 빈도는 `참고/기출분류.json`(2028 수능 예시문항 + 2025~2026 고1·고2 학평 8회)에서 그 개념을 직접 물은 문항 수입니다.
- 계획을 짤 때: `node tools/cc-outline.mjs t2-2 04` (원래 블록 순서, 개념 나누기 결과, 문제, 그 대단원의 기출 분류)
- 글꼴: KoPub World 돋움·바탕(npm `font-kopubworld`, 한국출판인회의 약관: 출판물 사용 무료, 서체 판매 금지). 본문 + 바깥쪽 날개 단 격자, 모서리 잘린 네모가 상징 모양입니다.
- 예전 디자인으로 만들려면 `node build.mjs t2-2 d`, `node build-book.mjs d`.

## 인포그래픽 도식 (`lib/diagrams.js`, 2026-11)
`{ t: 'diagram', kind, title, width, note }` — 아이콘(Tabler Icons, MIT)과 대단원 색으로 그리는 개념 도식. 견본은 `content/z-diagrams.js`.
| `kind` | 모양 |
|---|---|
| `cycle` | 순환 고리 (`nodes: [{ title, text, icon }]`, `center`) |
| `concentric` | 동심원 + 옆 설명 (`rings: [{ short, title, text }]`, 안쪽부터) |
| `triangle` | 삼각형 꼭짓점 셋 (`corners`, `split: ['위', '아래']` 점선, `center`) |
| `stairs` | 왼쪽→오른쪽으로 높아지는 계단 (`steps`, `arrow`) |
| `timeline` | 연표 (`events: [{ year, title, text, icon }]`) |
| `cards` | 아이콘 카드 여러 장 (`items: [{ title, text, icon, tag }]`, `cols`) |
| `layers` | 피라미드(`shape: 'pyramid'`)·쌓기(`'stack'`) (`layers`는 아래에서부터) |
| `econflow` | 가계·기업(·정부) 경제 순환 (`gov: true`) |
| `cultchange` | 문화 변동 세 양상(동화·병존·융합) (`items`) |
| `venn3` | 세 원 겹치기 (`sets`, `texts`, `center`) |
- `hub`·`chain`·`flow` 블록에도 `icon: '이름'`을 줄 수 있다. 아이콘 이름은 https://tabler.io/icons (outline).

## 사진 (`lib/photos.js`, 위키미디어 공용)
- `{ t: 'photo', title, h, items: [{ src: 'ph-…', caption, flex, pos }] }`. 사상가 카드는 `photo: 'pt-…'`(정사각형 초상).
- 사진 파일은 `assets/photos/<id>.jpg`, 출처는 `assets/photos/credits.json`(제목·저작자·라이선스·원본 주소). 사진마다 아래에 저작자·라이선스를 적고, 단원 끝과 통합본 끝에 '사진 출처' 쪽이 자동으로 붙는다.
- 자유 라이선스(CC BY, CC BY-SA, CC0, 퍼블릭 도메인)만 쓴다. 사진 파일이 없으면 그 사진 블록은 건너뛴다(빌드는 그대로 됨).
- 내려받기: upload.wikimedia.org는 요청 제한(429)이 심해서 `commons.wikimedia.org/w/thumb.php?f=파일이름&w=960`으로 받는다(주소 끝 `?utm_…`는 떼야 함).

## 한글 파일
`hwpx_build.py`가 같은 내용으로 시안 B 모양의 한글 파일(.hwpx)을 만듭니다.
색 띠·표·상자는 모두 한글 "표"라서 한글에서 바로 고칠 수 있습니다.
PDF와 다른 점:
- 한글이 쪽을 스스로 나누므로, 빈칸 정답은 쪽 아래가 아니라 개념 부분 끝에 모읍니다.
- 둥근 모서리는 없고, 작은 이름표(A, 개념 더하기 등)는 형광펜으로 만듭니다.
- 글꼴은 맑은 고딕(Windows 기본). Pretendard를 설치했다면 파일 위쪽 `FONT`를 바꿉니다.
- 표 안에 표를 넣지 않습니다(한글에서 깨질 수 있어서).
- 그래프·지도는 PDF와 같은 그림을 PNG로 찍어 넣습니다(제목·출처는 글자로).
**시안 R(2026-12-15~, 지금 쓰는 디자인)**: 끝에 `r`을 붙인다. 책 PDF와 같은 밤하늘·금빛·대단원 색, 단원 첫머리는 번호·제목만,
개념 머리는 번호 칸 + 출제 빈도 점(●○○), 굵은 핵심어는 금빛 형광펜, '기출 선지 O/X', 사상가 사진은 흑백 동그라미(`assets/photos/face/`),
문제는 시험지 모양(번호 '1.', 보통 굵기 발문, 〈보 기〉, 끝 줄에 난이도·개념·유형). 문제·개념 확인 글꼴은 한글에 딸린 실제 시험지 글꼴 이름을 적는다
(수능판 한양신명조, 내신판 한컴바탕 — PDF에는 못 넣는 글꼴이지만 한글 파일은 강사 PC의 한글이 그린다). 내신판은 책과 같은 문항 순서(`content/_book/order-r-t1|t2.json`).
```bash
node build.mjs r nopdf            # 내신판 10개 대단원: out/<책>.json + 시안 R 그림(out/fig/<책>/) — PDF는 건너뜀
node build.mjs sn r nopdf         # 수능판 10개 대단원
python3 hwpx_build.py out/t1-3.json "out/한글/MINIMAP-통합사회1-Ⅲ-학생용.hwpx" student r
python3 hwpx_build.py out/sn-t1-3.json "out/한글/수능MINIMAP-통합사회1-Ⅲ-교사용.hwpx" teacher r
```
예전 시안 B 모양:
```bash
pip install python-hwpx==6.11.0
node build.mjs t1-2 b        # out/t1-2.json 과 그림(out/fig/t1-2/*.png)을 먼저 만든다
python3 hwpx_build.py out/t1-2.json out/t1-2-B-학생용.hwpx
python3 hwpx_build.py out/t1-2.json out/t1-2-B-교사용.hwpx teacher
```

## 통합본 (한 권으로 묶기)

```bash
node build-book.mjs          # 학생용 개념서 + 교사용 개념서 + 별책 정답과 해설 (PDF 3개)
node build-book.mjs png      # 쪽 그림(out/png/book-*.png)도 저장
node build-book.mjs t2       # 통합사회2 통합본 (content/_book/t2.js, 기본은 통합사회1)
```

- 묶을 대단원과 간지 문구는 `content/_book/t1.js`에 있다. 디자인은 `themes/book.css`.
- 순서: 표지 → 이 책의 주인 → 차례 → 이 책의 구성 → (간지 → 학습 계획표 → 중단원) × 대단원 → 뒤표지.
- 양면 인쇄용: 간지는 늘 오른쪽(홀수) 쪽, 뒤표지는 왼쪽(짝수) 쪽에 온다. 모자라면 앞에 '메모' 쪽이 들어간다.
- 개념서에는 해설을 싣지 않는다(빈칸 정답 띠는 그대로). 수능형 문제 번호는 대단원마다 01부터, 해설은 별책에 있다.
- 교사용은 빈칸·O/X·정답 선지가 채워져 있고, 쪽 번호가 학생용과 같다.
