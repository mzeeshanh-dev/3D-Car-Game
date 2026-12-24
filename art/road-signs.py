"""Merge the overlays drawn by road-signs.mjs into the surface atlases."""
import sys,numpy as np
from pathlib import Path
from PIL import Image
root=Path(__file__).resolve().parents[1]/'public/surface';rng=np.random.default_rng(11)
for name in ('bridges','tunnels','shangrila','villages'):
    path=root/(name+'.webp');im=Image.open(path);atlas=np.asarray(im).copy()
    if name=='villages':  # clear plaster over the old motto below the sundial
        x,y=7*384,6*384;atlas[y+302:y+342,x+60:x+330]=atlas[y+342:y+382,x+60:x+330]
    ink=np.asarray(Image.open(Path(sys.argv[1])/(name+'.png')).convert('RGBA'),np.float32)
    a=ink[:,:,3:]/255;tone=ink[:,:,:3]+rng.normal(0,3,(*ink.shape[:2],1))
    rgb=atlas[:,:,:3]*(1-a)+tone*a
    atlas[:,:,:3]=np.clip(rgb+.5,0,255).astype(np.uint8)
    Image.fromarray(atlas,im.mode).save(path,quality=92,method=6)
    print(name,path.stat().st_size)
