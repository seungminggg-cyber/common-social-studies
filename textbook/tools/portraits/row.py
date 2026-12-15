import sys, glob, os
from PIL import Image, ImageDraw
od = sys.argv[1]; names = sys.argv[3:]; out = sys.argv[2]
D = 260; pad = 14
ims = []
for n in names:
    im = Image.open(f'{od}/{n}.png').convert('RGB').resize((D, D), Image.LANCZOS)
    m = Image.new('L', (D * 4, D * 4), 0); ImageDraw.Draw(m).ellipse([0, 0, D * 4 - 1, D * 4 - 1], fill=255); m = m.resize((D, D), Image.LANCZOS)
    t = Image.new('RGB', (D, D), 'white'); t.paste(im, (0, 0), m)
    ImageDraw.Draw(t).ellipse([1, 1, D - 2, D - 2], outline=(0xB0, 0x86, 0x34), width=3)
    ims.append(t)
cols = int(os.environ.get('COLS', 7)); rows = (len(ims) + cols - 1) // cols
sh = Image.new('RGB', (cols * (D + pad), rows * (D + pad)), 'white')
for i, t in enumerate(ims): sh.paste(t, ((i % cols) * (D + pad), (i // cols) * (D + pad)))
sh.save(out); print(sh.size)
