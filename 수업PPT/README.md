# 수업 PPT (예비고1 통합사회 겨울 특강, 김포 너를위한메이트학원)

매주 일요일 10:00~13:00 수업에서 쓰는 PPT. 교재: MINIMAP 통합사회1·2(내신판, 시안 R) + 주간지 MINT.

## 만드는 순서
```bash
cd 수업PPT && npm install
# (처음 한 번) 개념서 쪽 그림: textbook에서 bash tools/get-fonts.sh && node build-book.mjs mm t1 r
#   → pdftoppm으로 필요한 쪽을 out/art/pages/에 (w01은 p6)
node art.mjs            # 아이콘·사상가 초상·지도 → out/art/
node build.mjs 1        # → out/승민T-통합사회-겨울특강-1주차.pptx (+ 노트 글 .txt)
python3 pdf.py "out/승민T-통합사회-겨울특강-1주차.pptx" "out/1주차-미리보기.pdf"   # 예비용 PDF
python3 board_preview.py --pdf out/1주차-미리보기.pdf --all --out 1주차-칠판          # 초록 칠판에 쏜 모습(대략)
```

## 디자인 규칙
- 겨울특강 OT와 같은 화면 환경: **초록 칠판에 빔**, 16:10, 바탕 검정(빛 안 쏨 = 칠판 색), 밝은 글자. 강조는 노랑.
- 글·그림은 왼쪽(약 63%), 오른쪽은 강사가 서는 자리(강사 답 2026-12-18). 큰 지도·표·흐름도만 화면 전체.
- 레퍼런스: 강사가 보낸 1타 강사 PPT 강의 영상 — 그림이 클릭마다 하나씩 나타나며 설명(지도 위 화살표, 사상가 말풍선 비교).
- 네온 빛 번짐·알약 이름표·이모지·별·마스코트 없음. 제목은 담백한 명사구, ' — 부제' 쓰지 않음.
- 화면 말투: '~함 / ~임', 강사가 학생에게 하는 말은 '~하자! / ~자!'. 말할 내용은 슬라이드 노트(맨 위에 '▶ 클릭 N번').
- 쪽 번호는 개념서 최종본(`textbook/out/MINIMAP-통합사회1-쪽.json`), 문제 번호는 `textbook/content/_book/order-r-t1.json` 순서(대단원마다 1번부터).
- 맨 아래 가는 선 = 오늘 수업 다섯 부분 중 지금 위치(노랑).

## 파일
| 파일 | 내용 |
|---|---|
| `w01.mjs` | 1주차 슬라이드(내용·배치·애니메이션) |
| `lib.mjs` | 공통 도구(글자·도형·말풍선·O/X·진행 표시) |
| `palette.mjs` | 색, 아이콘·초상·지도 목록 |
| `art.mjs` | 그림 만들기(Tabler 아이콘 MIT, 개념서 사상가 초상, Natural Earth 한국 관점 경계) |
| `anim.mjs` | PowerPoint 애니메이션 써 넣기(리브 OT 판: '복구' 메시지 대책 포함) |
| `pdf.py`, `board_preview.py` | 예비 PDF, 칠판 미리보기 |
