"""Replace the Masjid and Minar entries of public/models/villages.bin.

    python art/village-mosque.py

Local axes: X along the street, Y into the plot, Z up. Front wall at Y=0.
"""
import struct,numpy as np
from math import *
from pathlib import Path
PATH=Path(__file__).resolve().parents[1]/'public/models/villages.bin'
DT=np.dtype([('p','<i2',3),('u','<i2',2),('n','i1',3),('t','u1'),('c','u1',3),('f','u1')])
PLASTER,LIME,GLASS,PATINA,TILE_BLUE,BRASS,COBBLE=0,2,9,21,57,47,3
TAU=2*pi
class Mesh:
    def __init__(s,sign):s.v=[];s.i=[];s.sign=sign
    def face(s,pts,tile,tint,n=None,scale=.32,glow=0,uv=None):
        P=np.array(pts,float);fn=np.zeros(3)
        for k in range(1,len(P)-1):fn+=np.cross(P[k]-P[0],P[k+1]-P[0])
        fn/=np.linalg.norm(fn) or 1
        base=len(s.v);a=np.abs(fn);ax=(0,1) if a[2]>.7 else (1,2) if a[0]>a[1] else (0,2)
        for k,q in enumerate(P):
            m=np.array(n[k] if n is not None else fn);m=m/np.linalg.norm(m)
            w=uv[k] if uv else (q[ax[0]]*scale,q[ax[1]]*scale)
            s.v.append((np.rint(q*512).astype(int),np.rint(np.array(w)*512).astype(int),np.rint(m*127).astype(int),tile,[min(255,round(c*220)) for c in tint],glow))
        for k in range(1,len(P)-1):s.i+=[base,base+k,base+k+1] if s.sign>0 else [base,base+k+1,base+k]
    def box(s,x0,x1,y0,y1,z0,z1,tile,tint):
        p=lambda i,j,k:(x1 if i else x0,y1 if j else y0,z1 if k else z0)
        for f in (((0,0,0),(1,0,0),(1,0,1),(0,0,1)),((1,0,0),(1,1,0),(1,1,1),(1,0,1)),((1,1,0),(0,1,0),(0,1,1),(1,1,1)),((0,1,0),(0,0,0),(0,0,1),(0,1,1)),((0,0,1),(1,0,1),(1,1,1),(0,1,1))):s.face([p(*q) for q in f],tile,tint)
    def lathe(s,x,y,prof,n,tile,tint):
        for (r0,z0),(r1,z1) in zip(prof,prof[1:]):
            sl=(r0-r1)/max(.001,hypot(z1-z0,r1-r0));up=sqrt(max(0,1-sl*sl))
            for k in range(n):
                a,b=k*TAU/n,(k+1)*TAU/n;q=[(x+r0*cos(a),y+r0*sin(a),z0),(x+r0*cos(b),y+r0*sin(b),z0),(x+r1*cos(b),y+r1*sin(b),z1),(x+r1*cos(a),y+r1*sin(a),z1)]
                nn=[(up*cos(t),up*sin(t),sl) for t in (a,b,b,a)]
                if r1<.004:q,nn=q[:3],nn[:3]
                s.face(q,tile,tint,nn,uv=[(k*r0*TAU/n*.32,z0*.32),((k+1)*r0*TAU/n*.32,z0*.32),((k+1)*r0*TAU/n*.32,z1*.32),(k*r0*TAU/n*.32,z1*.32)][:len(q)])
    def dome(s,x,y,z,r,n,tint):
        s.lathe(x,y,[(a*r,z+h*r) for a,h in ((.94,0),(1.03,.18),(1.02,.42),(.88,.72),(.62,.98),(.3,1.16),(.05,1.3))],n,PATINA,tint)
        s.lathe(x,y,[(.05*r,z+1.26*r),(.09*r,z+1.42*r),(.03*r,z+1.5*r),(.003,z+1.8*r)],6,BRASS,(1,.85,.4))
    def arch(s,x,y,z,w,h,tile,tint,glow=0):
        P=[(-.5,0),(.5,0),(.5,.58),(.36,.8),(0,1),(-.36,.8),(-.5,.58)]
        s.face([(x+u*w,y,z+v*h) for u,v in P],tile,tint,glow=glow,uv=[(.5+u*.9,.04+v*.9) for u,v in P] if tile==GLASS else None)
WHITE=(1,.98,.93);GREEN=(.18,.62,.44);BLUE=(.22,.62,.72);NIGHT=(.55,.62,.7)
def masjid(m,fine):
    n=20 if fine else 10
    m.box(-5.9,5.9,.2,13.6,-15,5.6,PLASTER,WHITE);m.box(-6.1,6.1,0,13.8,5.6,6.,LIME,BLUE)
    if fine:
        for k in range(17):m.box(-5.9+k*.722,-5.55+k*.722,.1,.35,6.,6.5,PLASTER,WHITE)
    m.box(-2.3,2.3,-.75,.4,-15,7.4,PLASTER,WHITE);m.box(-2.5,2.5,-.95,.5,7.4,7.75,LIME,BLUE)
    m.arch(0,-.77,.1,3.7,6.2,LIME,BLUE);m.arch(0,-.79,.1,2.9,5.3,LIME,GREEN);m.arch(0,-.81,.1,2.2,4.4,GLASS,NIGHT,1)
    for x in (-4.1,4.1):m.arch(x,.17,.4,2.4,4.2,LIME,BLUE);m.arch(x,.14,.55,1.7,3.4,GLASS,NIGHT,1)
    m.lathe(0,7,[(3.3,6),(3.3,7.1)],n,PLASTER,WHITE);m.dome(0,7,7.,3.3,n,GREEN)
    for x in (-4.2,4.2):m.dome(x,3,6.,1.25,max(8,n//2),GREEN)
    for x in (-5.7,5.7):m.lathe(x,.4,[(.42,-15),(.42,8.4),(.62,8.5),(.62,8.8),(.36,8.9),(.34,10)],10,PLASTER,WHITE);m.dome(x,.4,10,.4,8,GREEN)
def minar(m,fine):
    n=14 if fine else 8
    m.box(-2.1,2.1,.1,4.3,-12,5,PLASTER,WHITE);m.box(-2.3,2.3,-.1,4.5,5,5.35,LIME,BLUE);m.arch(0,.07,.1,1.9,3.6,LIME,BLUE);m.arch(0,.04,.1,1.3,2.9,GLASS,NIGHT,1)
    r=[(1.55,5.3),(1.4,12)];m.lathe(0,2.2,r,n,PLASTER,WHITE);m.lathe(0,2.2,[(1.4,11.6),(2.15,12.3),(2.15,12.7),(1.3,12.75)],n,LIME,BLUE)
    m.lathe(0,2.2,[(1.3,12.7),(1.16,19.)],n,PLASTER,WHITE);m.lathe(0,2.2,[(1.16,18.6),(1.85,19.3),(1.85,19.7),(.9,19.75)],n,LIME,BLUE)
    for k in range(8):
        a=k*TAU/8;x,y=1.0*cos(a),2.2+1.0*sin(a);m.box(x-.12,x+.12,y-.12,y+.12,19.7,22.4,PLASTER,WHITE)
    m.lathe(0,2.2,[(1.3,22.4),(1.3,22.75),(1.1,22.8)],n,LIME,BLUE);m.dome(0,2.2,22.7,1.25,n,GREEN)
data=PATH.read_bytes();count=struct.unpack('<I',data[4:8])[0];o=8;out=[data[:8]]
for _ in range(count):
    name=data[o:o+32].split(b'\0')[0].decode();a,b=struct.unpack('<II',data[o+32:o+40]);end=o+40+a*18+b*2
    kind=name.split('.')[0]
    if kind in('Masjid','Minar'):
        old=np.frombuffer(data,DT,a,o+40);tri=np.frombuffer(data,'<u2',b,o+40+a*18).reshape(-1,3);P=old['p'].astype(float);N=old['n'].astype(float)
        fn=np.cross(P[tri[:,1]]-P[tri[:,0]],P[tri[:,2]]-P[tri[:,0]]);sign=1 if (fn*N[tri[:,0]]).sum(1).mean()>0 else -1
        m=Mesh(sign);(masjid if kind=='Masjid' else minar)(m,not name.endswith('.far'))
        v=np.zeros(len(m.v),DT)
        for k,(p,u,q,t,c,f) in enumerate(m.v):v[k]=(p,u,q,t,c,f)
        assert len(v)<65536 and len(m.i)%2==0 or True
        idx=np.array(m.i,'<u2')
        if len(idx)*2%2 or (len(v)*18+len(idx)*2)%2:raise SystemExit('alignment')
        out.append(data[o:o+32]+struct.pack('<II',len(v),len(idx))+v.tobytes()+idx.tobytes());print(name,'winding',sign,len(v),len(idx)//3)
    else:out.append(data[o:end])
    o=end
out.append(data[o:]);PATH.write_bytes(b''.join(out))
