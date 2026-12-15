# 사상가 얼굴 다시 그리기 (2026-12-15 시안, 강사 확인 대기)

- 원본: 위키미디어 공용의 자유 라이선스 그림·사진(`src/<이름>.jpg`, 저장소에 올리지 않음). 받는 법은 CLAUDE.md의 위키미디어 항목.
- `ann.py` 얼굴 자리(두 눈 가운데·입 가운데), `draw.py` 얼굴 크기·위치 맞춤 + 펜 그림(1차 시안 '가'), `color.py` 컬러 시안 A·B·C, `illus.py` 부위별 면 색칠 그림체(2차).
- 모델(저장소 밖): 배경 지우기 isnet-general-use ONNX(`ISNET=`), 얼굴 부위 나누기 BiSeNet resnet18 ONNX(`FPARSE=`, yakhyo/face-parsing 릴리스).
- 실행 예: `FPARSE=… ISNET=… python3 illus.py <출력 폴더> aristotle kant …` → `python3 row.py <폴더> sheet.png <이름들>`
