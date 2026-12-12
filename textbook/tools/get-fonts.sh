#!/usr/bin/env bash
# 개념서 디자인 후보(시안 J·K·L, 2026-12-12)에 쓰는 글꼴 받기. 글꼴 파일은 저장소에 올리지 않는다(textbook/fonts-ext/, .gitignore).
#  - 에스코어 드림(S-Core Dream): 에스코어 무료 글꼴, 상업 이용·인쇄 가능(글꼴 판매 금지)
#  - G마켓 산스: G마켓 무료 글꼴, 상업 이용·인쇄 가능(글꼴 판매 금지)
#  - 페이퍼로지(Paperlogy): SIL OFL 1.1
#  - (문제 글꼴 후보) LINE Seed Sans KR: SIL OFL 1.1 — npm 꾸러미의 OTF를 TTF로 바꿈
set -e
cd "$(dirname "$0")/.." && mkdir -p fonts-ext && cd fonts-ext
get() { [ -s "$2" ] || curl -sfL -o "$2" "$1" || echo "받기 실패: $2"; }
for w in 3Light 4Regular 5Medium 6Bold 7ExtraBold 8Heavy; do get "https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_six@1.2/S-CoreDream-$w.woff" "S-CoreDream-$w.woff"; done
for w in Light Medium Bold; do get "https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_2001@1.1/GmarketSans$w.woff" "GmarketSans$w.woff"; done
for w in 3Light 4Regular 5Medium 6SemiBold 7Bold 8ExtraBold 9Black; do get "https://cdn.jsdelivr.net/gh/projectnoonnu/2408-3@1.0/Paperlogy-$w.woff2" "Paperlogy-$w.woff2"; done
# 문제 글꼴 후보 LINE Seed(npm @kfonts/line-seed-sans-kr, OTF) → TrueType으로 바꿔 둔다(PDF에 Type 3으로 들어가지 않게)
(cd .. && python3 -I tools/otf2ttf-ext.py) || echo "LINE Seed 바꾸기 실패(fonttools 필요)"
echo "글꼴 준비 완료: $(ls | wc -l)개"
