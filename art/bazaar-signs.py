"""Merge the cells drawn by bazaar-signs.mjs into the village atlas."""
import sys,numpy as np
from pathlib import Path
from PIL import Image
path=Path(__file__).resolve().parents[1]/'public/surface/villages.webp'
atlas=Image.open(path).convert('RGBA');new=Image.open(sys.argv[1]).convert('RGB');n,pad=376,4
rng=np.random.default_rng(7)
slots=[*range(24,40),44,45,41,40,56,42]
for i,slot in enumerate(slots):
    c=np.asarray(new.crop((i%4*n,i//4*n,i%4*n+n,i//4*n+n)),np.float32)
    soft=np.asarray(Image.fromarray(rng.integers(0,255,(24,24),np.uint8)).resize((n,n),3),np.float32)/255
    c=c*(.86+.2*soft[:,:,None])+rng.normal(0,3.2,(n,n,1))
    c=np.pad(np.clip(c,0,255).astype(np.uint8),((pad,pad),(pad,pad),(0,0)),mode='edge')
    atlas.paste(Image.fromarray(c).convert('RGBA'),(slot%8*(n+2*pad),slot//8*(n+2*pad)))
atlas.save(path,quality=90,method=6)
