#!/usr/bin/env bash
# 홍보물 글꼴 받기 (한 번만). 글꼴 파일은 저장소에 올리지 않는다.
#  - 페이퍼로지(Paperlogy): SIL OFL 1.1
#  - G마켓 산스: G마켓 무료 글꼴(상업 이용 가능, 글꼴 자체 판매 금지)
#  - 나눔손글씨 펜·검은고딕(Black Han Sans)·도현: SIL OFL 1.1
#  - 에스코어 드림: 에스코어 무료 글꼴(상업 이용 가능)
set -e
cd "$(dirname "$0")" && mkdir -p fonts && cd fonts
get() { [ -s "$2" ] || curl -sfL -o "$2" "$1"; }
for w in 4Regular 5Medium 6SemiBold 7Bold 8ExtraBold 9Black; do get "https://cdn.jsdelivr.net/gh/projectnoonnu/2408-3@1.0/Paperlogy-$w.woff2" "Paperlogy-$w.woff2"; done
for w in Light Medium Bold; do get "https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_2001@1.1/GmarketSans$w.woff" "GmarketSans$w.woff"; done
get "https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/nanumpenscript/NanumPenScript-Regular.ttf" "NanumPenScript-Regular.ttf"
for w in 4Regular 5Medium 6Bold 7ExtraBold 8Heavy 9Black; do get "https://cdn.jsdelivr.net/gh/projectnoonnu/noonfonts_six@1.2/S-CoreDream-$w.woff" "S-CoreDream-$w.woff"; done
get "https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/blackhansans/BlackHanSans-Regular.ttf" "BlackHanSans-Regular.ttf"
get "https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/dohyeon/DoHyeon-Regular.ttf" "DoHyeon-Regular.ttf"
echo "글꼴 준비 완료: $(ls | wc -l)개"
