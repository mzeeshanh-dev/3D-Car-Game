"""Hunza colours for the village houses: whitewash, stone and pastel lime on the
walls, painted corrugated tin on the roofs instead of clay tiles."""
import struct,numpy as np
from pathlib import Path
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]/'public'
wall=[(214,210,198),(196,206,200),(204,196,176),(186,204,208),(210,204,184),(188,180,164),(206,214,196)]
roof=[(70,128,104),(196,200,202),(150,66,52),(72,118,150),(186,190,190),(96,140,96)]
DT=np.dtype([('p','<i2',3),('u','<i2',2),('n','i1',3),('t','u1'),('c','u1',3),('f','u1')])
path=ROOT/'models/villages.bin';d=bytearray(path.read_bytes());n=struct.unpack('<I',d[4:8])[0];o=8;names=[]
for _ in range(n):
    name=bytes(d[o:o+32]).split(b'\0')[0].decode().split('.')[0];a,b=struct.unpack('<II',d[o+32:o+40])
    if name[0].isupper() and name not in('Masjid','Minar'):
        if name not in names:names.append(name)
        k=names.index(name);v=np.frombuffer(d,DT,a,o+40).copy();c=v['c'].astype(float);lum=c.max(1)
        warm=(v['t']==0)&(c[:,0]>c[:,2]*1.12)
        c[warm]=np.array(wall[k%7])*(lum[warm]/220)[:,None]
        tin=v['t']==4;c[tin]=np.array(roof[k%6])*np.clip(lum[tin]/210,.35,1)[:,None]
        v['c']=np.clip(c,0,255).astype(np.uint8);d[o+40:o+40+a*18]=v.tobytes()
    o+=40+a*18+b*2
path.write_bytes(d)
at=ROOT/'surface/villages.webp';im=Image.open(at).convert('RGBA');m,pad=376,4;rng=np.random.default_rng(3)
X,Y=np.meshgrid(np.arange(m)/m,np.arange(m)/m);rib=.5+.5*np.cos(X*2*np.pi*16);seam=(np.abs((Y*2)%1-.02)<.012)*.25+(np.abs((X*2)%1-.03)<.01)*.12
rust=np.asarray(Image.fromarray(rng.integers(0,255,(9,14),np.uint8)).resize((m,m),3),float)/255;g=(150+88*rib**.7)*(1-seam)+rng.normal(0,4,(m,m))
c=np.stack([g+14*(rust>.72),g-10*(rust>.72),g-22*(rust>.72)],2);c=np.pad(np.clip(c,0,255).astype(np.uint8),((pad,pad),(pad,pad),(0,0)),mode='wrap')
im.paste(Image.fromarray(c).convert('RGBA'),(4*(m+2*pad),0));im.save(at,quality=90,method=6)
