# PDF 여러 개를 쪽 범위대로 이어 붙이기 (서운고 최종 직보: 내용 답지 + 백지도 정답 → 내용 테스트 + 백지도 학생용, 강사 2026-12-13)
#   python3 -I 합치기.py <결과.pdf> <파일.pdf[:시작-끝]> ...   (쪽 번호는 1부터, 범위를 안 쓰면 전부)
import sys
from pypdf import PdfReader, PdfWriter

out, parts = sys.argv[1], sys.argv[2:]
w = PdfWriter()
for p in parts:
    f, _, rng = p.partition(':')
    r = PdfReader(f)
    a, b = (map(int, rng.split('-')) if rng else (1, len(r.pages)))
    for i in range(a - 1, b):
        w.add_page(r.pages[i])
with open(out, 'wb') as fp:
    w.write(fp)
print(out, len(w.pages), '쪽')
