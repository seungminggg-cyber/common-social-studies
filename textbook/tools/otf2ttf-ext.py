"""OTF(CFF 윤곽) 글꼴 → TTF(TrueType 윤곽) 바꾸기 — 문제 글꼴 후보 LINE Seed(2026-12-12).

크롬은 CFF 글꼴을 PDF에 'Type 3'으로 넣어 인쇄소 프로그램이 싫어할 수 있다(기출변형/cover/otf2ttf.py와 같은 방법).
원본: node_modules/@kfonts/line-seed-sans-kr/src/*.otf (SIL OFL 1.1) → fonts-ext/ (커밋하지 않음). 필요: pip install fonttools
    python3 tools/otf2ttf-ext.py
"""
import os
from fontTools.ttLib import TTFont, newTable
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.ttGlyphPen import TTGlyphPen

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
JOBS = [(f'node_modules/@kfonts/line-seed-sans-kr/src/LINESeedKR-{w}.otf', f'fonts-ext/LINESeedKR-{w}.ttf') for w in ('Rg', 'Bd')]
# 시안 R(2026-12-14) 본문·제목 글꼴 에스코어 드림(WOFF, CFF 윤곽 — tools/get-fonts.sh가 받음)도 같은 이유로 TTF로 바꾼다
JOBS += [(f'fonts-ext/S-CoreDream-{w}.woff', f'fonts-ext/S-CoreDream-{w}.ttf') for w in ('4Regular', '6Bold', '7ExtraBold')]


def convert(src, dst):
    font = TTFont(src)
    gs = font.getGlyphSet()
    glyf = newTable('glyf')
    glyf.glyphOrder = font.getGlyphOrder()
    glyf.glyphs = {}
    for name in font.getGlyphOrder():
        pen = TTGlyphPen(gs)
        gs[name].draw(Cu2QuPen(pen, max_err=1.0, reverse_direction=True))
        glyf[name] = pen.glyph()
    font['glyf'] = glyf
    font['loca'] = newTable('loca')
    maxp = font['maxp']
    maxp.tableVersion = 0x00010000
    for k in ('maxZones', 'maxTwilightPoints', 'maxStorage', 'maxFunctionDefs', 'maxInstructionDefs',
              'maxStackElements', 'maxSizeOfInstructions', 'maxComponentElements'):
        setattr(maxp, k, 0)
    maxp.maxZones = 1
    maxp.maxComponentDepth = 0
    font['head'].glyphDataFormat = 0
    font['post'].formatType = 3.0
    del font['CFF ']
    if 'VORG' in font:
        del font['VORG']
    font.sfntVersion = '\x00\x01\x00\x00'
    font.flavor = None  # WOFF로 읽은 글꼴도 보통 TTF로 저장
    font.save(dst)


os.makedirs(os.path.join(ROOT, 'fonts-ext'), exist_ok=True)
for s, d in JOBS:
    s, d = os.path.join(ROOT, s), os.path.join(ROOT, d)
    if not os.path.exists(s):
        print('원본 없음(npm install 먼저):', s)
    elif not os.path.exists(d):
        convert(s, d)
        print('만듦', os.path.basename(d))
