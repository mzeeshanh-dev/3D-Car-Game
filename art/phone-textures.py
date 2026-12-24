"""Half-size copies of the large textures for phones, in public/surface/phone.
Data maps stay lossless. Run again after changing a texture in public/surface."""
from pathlib import Path
from PIL import Image
import numpy as np
root=Path(__file__).resolve().parents[1]/'public/surface';out=root/'phone';out.mkdir(exist_ok=True)
LOSSLESS=('weather','chip','fields','beads','bark','schist','slate','groves','botany')
for name in LOSSLESS+('treeline','skyday','skydusk','skypeaks','villages','shangrila','bridges','shigar','tunnels'):
    src=next(p for p in (root/(name+'.png'),root/(name+'.webp')) if p.exists());im=Image.open(src)
    # Average 2 x 2 texels per channel. Alpha holds data, so no premultiplying.
    a=np.asarray(im).astype(np.uint16);h,w=a.shape[0]//2,a.shape[1]//2
    half=((a[:h*2,:w*2].reshape(h,2,w,2,-1).sum((1,3))+2)//4).astype(np.uint8)
    path=out/(name+'.webp');Image.fromarray(half,im.mode).save(path,lossless=name in LOSSLESS,quality=88,exact=True,method=6)
    print(name,(w,h),src.stat().st_size//1000,'to',path.stat().st_size//1000,'kB')
