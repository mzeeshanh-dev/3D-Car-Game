"""Badges and number plates. Hides the lettering a model was built with and
writes the new letters into the same vertices, so a plate that breaks off in a
crash takes its letters along.

    python art/badges.py            every body in public/models
    python art/badges.py 10 11      only these
"""
import struct,sys,numpy as np
from pathlib import Path
from collections import defaultdict
ROOT=Path(__file__).resolve().parents[1]/'public/models'
# Strokes on a 4 x 6 grid.
F={'A':['0,0 2,6 4,0','.8,2.2 3.2,2.2'],'B':['0,0 0,6 3,6 3.8,5 3,3.2 0,3.2','3,3.2 4,2 3,0 0,0'],'E':['4,0 0,0 0,6 4,6','0,3.1 3.2,3.1'],'F':['0,0 0,6 4,6','0,3.1 3.2,3.1'],'G':['4,5 3,6 1,6 0,5 0,1 1,0 3,0 4,1 4,2.8 2.4,2.8'],
 'H':['0,0 0,6','4,0 4,6','0,3 4,3'],'I':['2,0 2,6'],'K':['0,0 0,6','4,6 0,2.6','1.4,3.6 4,0'],'L':['0,6 0,0 4,0'],'M':['0,0 0,6 2,2.6 4,6 4,0'],'N':['0,0 0,6 4,0 4,6'],'O':['1,0 0,1 0,5 1,6 3,6 4,5 4,1 3,0 1,0'],'P':['0,0 0,6 3,6 4,5 4,3.8 3,2.8 0,2.8'],
 'R':['0,0 0,6 3,6 4,5 4,3.8 3,2.8 0,2.8','2,2.8 4,0'],'S':['4,5 3,6 1,6 0,5 0,4 1,3.2 3,2.8 4,2 4,1 3,0 1,0 0,1'],'T':['0,6 4,6','2,6 2,0'],'V':['0,6 2,0 4,6'],'W':['0,6 1,0 2,3.6 3,0 4,6'],'D':['0,0 0,6 2.8,6 4,4.8 4,1.2 2.8,0 0,0'],'C':['4,5 3,6 1,6 0,5 0,1 1,0 3,0 4,1'],'X':['0,0 4,6','0,6 4,0'],'Y':['0,6 2,3 4,6','2,3 2,0'],'Z':['0,6 4,6 0,0 4,0'],'U':['0,6 0,1 1,0 3,0 4,1 4,6'],
 '0':['1,0 0,1 0,5 1,6 3,6 4,5 4,1 3,0 1,0'],'1':['1,5 2.2,6 2.2,0'],'2':['0,5 1,6 3,6 4,5 4,4 0,0 4,0'],'3':['0,5 1,6 3,6 4,5 4,3.8 3,3.1 1.4,3.1','3,3.1 4,2.2 4,1 3,0 1,0 0,1'],'4':['3,0 3,6 0,2 4,2'],'5':['4,6 0,6 0,3.6 3,3.6 4,2.6 4,1 3,0 1,0 0,1'],
 '6':['3.6,6 1,5 0,3 0,1 1,0 3,0 4,1 4,2.4 3,3.4 0,3.2'],'7':['0,6 4,6 1.4,0'],'8':['1,3.2 0,4 0,5 1,6 3,6 4,5 4,4 3,3.2 1,3.2 0,2.2 0,1 1,0 3,0 4,1 4,2.2 3,3.2'],' ':[]}
#      badge row, name row, plate
CARS={'0':('SHAHRAH','SHAHEEN 6','PES 518'),'1':('SHAHRAH','BAAZ R','GLT 702'),'2':('SHAHRAH','TEER 82','LHR 362'),'3':(None,None,'SWT 114'),'4':(None,None,'HNZ 786'),'5':(None,None,'SKD 471'),
 '6':(None,None,'ISB 440'),'7':(None,None,'CHT 718'),'8':(None,None,'KHI 300'),'9':(None,None,'SKD 404'),'10':(None,'ZARB W16','ISB 016'),'11':(None,'KHYBER V8','PSH 008')}
NAMES={'0':(.535,.59),'1':(.52,.58),'2':(.60,.645)}
FLAT=('10','11')
def calipers(v,d):
    """First vertex of the four calipers. Same walk as src/calipers.js."""
    half,rr,rf,rear,front,_=struct.unpack('<6f',d[4:28]);first=len(v);part=3
    while first:
        x,y,z=v[first-1,:3]/12000.
        if v[first-1,6] not in (11,15,16,17):break
        y-=rf if z<0 else rr;dz=z-(front if z<0 else rear)
        if abs(abs(x)-half)>.116 or y*y+dz*dz>.0635:break
        wheel=(2 if z<0 else 0)+(x>0)
        if wheel!=part:
            if wheel!=part-1:return len(v)
            part=wheel
        first-=1
    return first if part==0 else len(v)
def run(path):
    key=path.stem.split('-')[0];badge,name,plate=CARS[key];d=path.read_bytes();n,m=struct.unpack('<II',d[28:36])
    v=np.frombuffer(d,'<i2',n*8,36).reshape(-1,8).copy();x=np.frombuffer(d,'<u4',m,36+n*16).reshape(-1,3).copy();rest=d[36+n*16+m*4:]
    ids={};rep=np.array([ids.setdefault(p,len(ids)) for p in map(tuple,v[:,:3].tolist())]);par=list(range(len(ids)))
    def find(a):
        while par[a]!=a:par[a]=par[par[a]];a=par[a]
        return a
    for a,b,c in rep[x].tolist():
        a,b,c=find(a),find(b),find(c);par[b]=a;par[c]=a
    comp=defaultdict(list)
    for k,a in enumerate(rep[x][:,0].tolist()):comp[find(a)].append(k)
    P=v[:,:3]/12000.;C=[]
    for ts in comp.values():
        vi=np.unique(x[ts]);lo,hi=P[vi].min(0),P[vi].max(0);C.append((vi,int(v[vi[0],6]),lo,hi,hi-lo,(lo+hi)/2))
    V,I,free=[],[],[];hidden=0;gone=set()
    def add(row):
        if free:k=free.pop(0);v[k]=row;return k
        V.append(row);return n+len(V)-1
    def write(text,xs,y,h,z,tag,end,w,weight):
        """xs: centre x. end: +1 tail, -1 nose. Letters read from outside."""
        adv=h*.88;x0=-(len(text)*adv-(adv-h*4/6*w))/2
        for i,ch in enumerate(text):
            for line in F[ch]:
                q=[tuple(map(float,p.split(','))) for p in line.split()]
                for (a,b),(c,e) in zip(q,q[1:]):
                    ax,ay,bx,by=[t for t in (a*h/6*w,b*h/6,c*h/6*w,e*h/6)];L=max(1e-6,np.hypot(bx-ax,by-ay));ux,uy=(bx-ax)/L*weight,(by-ay)/L*weight
                    quad=[(ax-ux+uy,ay-uy-ux),(bx+ux+uy,by+uy-ux),(bx+ux-uy,by+uy+ux),(ax-ux-uy,ay-uy+ux)];base=[]
                    for s,t in quad:
                        px=x0+i*adv+s;base.append(add([round((xs+px*end)*12000),round((y-h/2+t)*12000),round(z(xs+px*end)*12000),0,0,32000*end,tag,255]))
                    I.extend([base[:3],[base[0],base[2],base[3]]])
    def surface(rows,end):
        q=np.array([(c[5][0],c[3][2] if end>0 else c[2][2]) for c in rows]);k=np.polyfit(np.abs(q[:,0]),q[:,1],2 if len(q)>4 and np.ptp(np.abs(q[:,0]))>.05 else 0);return lambda t:float(np.polyval(k,abs(t)))+.0012*end
    def hide(rows):
        nonlocal hidden
        for c in rows:v[c[0],:3]=v[c[0][0],:3];hidden+=1;gone.update(c[0].tolist())
        free[:]=sorted({k for c in rows for k in c[0].tolist()})
    for end in (1,-1):
        near=[c for c in C if c[5][2]*end>1.55 and c[4][2]<.03]
        let=[c for c in near if c[1]==3 and .035<c[4][1]<.095 and .006<c[4][0]<.056 and abs(c[5][0])<.24 and .2<c[5][1]<.85]
        groups=[[c for c in let if abs(c[5][1]-b[5][1])<.06] for b in let];g=max(groups,key=len,default=[])
        if len(g)>=5:
            lo=min(c[2][1] for c in g);hi=max(c[3][1] for c in g);z=surface(g,end);old=list(g)
            # The country bands stay as crash supports, painted white by the shader.
            for c in near:
                if abs(c[5][1]-(lo+hi)/2)<.05 and .2<abs(c[5][0])<.27:
                    if c[1]!=12 and c[4][0]<.03 and c[4][1]<.03 and not any(c is b for b in old):old.append(c)
            # and so does the dash between the old letters and numbers
            old+=[c for c in near if c[1]==3 and c[3][1]<hi and c[2][1]>lo and abs(c[5][0])<.24 and c[4].max()<.06 and not any(c is b for b in old)]
            hide(old)
            if key in FLAT and end<0:
                # These noses are too curved for the letters: bolt a flat plate on.
                y0=(lo+hi)/2;zf=min(c[2][2] for c in g)-.012;base=[]
                for q,r in ((-.255,-.054),(.255,-.054),(.255,.054),(-.255,.054)):base.append(add([round(q*12000),round((y0+r)*12000),round(zf*12000),0,0,-32000,11,255]))
                I.extend([base[:3],[base[0],base[2],base[3]]]);z=lambda t:zf-.0015
            write(plate,0,(lo+hi)/2,.074,z,3,end,.93,.0052)
        if not badge and name and end>0:
            q=[c for c in near if c[1]==0 and abs(c[5][0])<.6];write(name,0,{'10':.84,'11':.70}[key],.036,lambda t:max(c[3][2] for c in C if c[3][2]<2.6 and c[2][1]<{'10':.84,'11':.70}[key]<c[3][1] and c[2][0]<=t<=c[3][0])+.003,5,1,1.1,.003)
        if badge and end>0:
            row=[c for c in near if c[1]==11 and .026<c[4][1]<.037 and abs(c[5][0])<.28 and .64<c[5][1]<.72]
            if len(row)>=5:y=float(np.mean([c[5][1] for c in row]));z=surface(row,1);hide(row);write(badge,0,y,.034,z,11,1,1.15,.0026)
            a,b=NAMES[key];row=[c for c in near if a<c[5][1]<b and c[4][1]<.055 and c[4][0]<.09 and abs(c[5][0])<.21 and c[1] in(2,4,11,13,15,16)]
            if len(row)>=5:z=surface(row,1);hide(row);write(name,0,(a+b)/2,.032,z,11,1,1.,.0024)
    # The game splits the brake calipers off the end of a full body, so the
    # letters go in just before them.
    k=n if path.stem.endswith('-lite') else calipers(v,d);old=x[~np.isin(x,list(gone)).any(1)];A=np.array(V,'<i2').reshape(-1,8);T=np.array(I,'<u4').reshape(-1,3)
    moved=np.where(old>=k,old+len(A),old).astype('<u4');T=np.where(T>=n,T-n+k,np.where(T>=k,T+len(A),T));brake=(old>=k).any(1)
    v=np.vstack([v[:k],A,v[k:]]).astype('<i2');x=np.vstack([moved[~brake],T,moved[brake]]).astype('<u4')
    assert not brake.any() or brake[brake.argmax():].all()
    q=v[x][:,:,:3].astype(np.int64);x=x[np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0]).any(1)] # drop the hidden pieces
    path.write_bytes(d[:28]+struct.pack('<II',len(v),x.size)+v.tobytes()+x.tobytes()+rest);print(path.name,'hidden',hidden,'added',len(I),'triangles')
def compact(path):
    """Traffic bodies keep no per-vertex records, so unused vertices can go."""
    d=path.read_bytes();n,m=struct.unpack('<II',d[28:36]);v=np.frombuffer(d,'<i2',n*8,36).reshape(-1,8);x=np.frombuffer(d,'<u4',m,36+n*16);rest=d[36+n*16+m*4:]
    used,x=np.unique(x,return_inverse=True);path.write_bytes(d[:28]+struct.pack('<II',len(used),x.size)+v[used].tobytes()+x.astype('<u4').tobytes()+rest);print(path.name,n,'to',len(used),'vertices')
if __name__=='__main__':
  for f in sorted(ROOT.glob('*.car')):
    if f.stem.split('-')[0] in (set(sys.argv[1:])&set(CARS) or CARS):
      run(f)
      if f.stem in ('3-lite','4-lite','5-lite'):compact(f)
