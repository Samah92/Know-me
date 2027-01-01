"""Rebuild storyboard-current.jpg. Any frames/frame-NN.jpg replaces that panel of the source grid."""
from pathlib import Path
from PIL import Image, ImageOps
D = Path(__file__).parent
src = Image.open(D/'frames/grid-v2-source.jpg').convert('RGB')
k = src.width/1500
X = [(32,366),(399,733),(767,1100),(1133,1468)]
Y = [(32,655),(688,1311),(1345,1968)]
W, H, G = 540, 960, 30
out = Image.new('RGB', (4*W+5*G, 3*H+4*G), 'white')
for n in range(12):
    r, c = divmod(n, 4)
    f = D/f'frames/frame-{n+1:02d}.jpg'
    im = Image.open(f).convert('RGB') if f.exists() else src.crop([round(v*k) for v in (X[c][0],Y[r][0],X[c][1],Y[r][1])])
    out.paste(ImageOps.fit(im, (W,H), Image.LANCZOS), (G+c*(W+G), G+r*(H+G)))
out.save(D/'storyboard-current.jpg', quality=90)
