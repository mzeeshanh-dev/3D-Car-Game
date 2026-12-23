"""Meridian landmark kit: one GLB per environment, built entirely from code.

    python art/landmarks.py                    (with the bpy module), or
    blender -b --factory-startup --python art/landmarks.py

Axes: X across, Y along the road, Z up, metres. A building faces -X, which is
the road when it stands on the right. Every object sits at the origin with its
base sunk below z=0 so it can stand on a slope.
Vertex colour is linear albedo. UV0.x is gloss, UV0.y marks glass and lamps
that light up at night.
"""
import bpy,math,random
from math import sin,cos,pi
from pathlib import Path
OUT=Path(__file__).resolve().parent.parent/'public/models'
TAU=2*pi

class Kit:
    def __init__(s,name,seed=1):
        s.name=name;s.v=[];s.f=[];s.c=[];s.uv=[];s.smooth=[];s.r=random.Random(seed)
    def face(s,pts,c,gloss=.06,glow=0.,smooth=False):
        n=len(s.v);s.v+=pts;s.f.append(tuple(range(n,n+len(pts))))
        s.c.append(c);s.uv.append((gloss,glow));s.smooth.append(smooth)
    def box(s,x,y,z,w,d,h,c,yaw=0,gloss=.06,glow=0.,top=None,taper=1.):
        """Centre x,y; base z."""
        def p(i,j,k):
            t=taper if k else 1.;a,b=i*w/2*t,j*d/2*t
            return (x+a*cos(yaw)-b*sin(yaw),y+a*sin(yaw)+b*cos(yaw),z+k*h)
        q=[p(-1,-1,0),p(1,-1,0),p(1,1,0),p(-1,1,0),p(-1,-1,1),p(1,-1,1),p(1,1,1),p(-1,1,1)]
        for i in ((0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)):s.face([q[k] for k in i],c,gloss,glow)
        s.face([q[k] for k in (4,5,6,7)],top or c,gloss,glow)
        s.face([q[k] for k in (3,2,1,0)],c,gloss,glow)
    def tube(s,pts,r,c,n=8,gloss=.06,glow=0.,cap=True):
        """Loft circles through points. r is a number or one per point."""
        from mathutils import Vector
        P=[Vector(p) for p in pts];R=[r]*len(P) if isinstance(r,(int,float)) else r
        rings=[]
        side=None
        for i,p in enumerate(P):
            t=(P[min(i+1,len(P)-1)]-P[max(i-1,0)]).normalized()
            if side is None:side=t.cross(Vector((0,0,1)) if abs(t.z)<.9 else Vector((0,1,0))).normalized()
            side=(side-t*side.dot(t)).normalized();up=t.cross(side)
            rings.append([tuple(p+(side*cos(TAU*k/n)+up*sin(TAU*k/n))*R[i]) for k in range(n)])
        for a,b in zip(rings,rings[1:]):
            for k in range(n):s.face([a[k],a[(k+1)%n],b[(k+1)%n],b[k]],c,gloss,glow,True)
        if cap:
            s.face(rings[0][::-1],c,gloss,glow);s.face(rings[-1],c,gloss,glow)
    def gable(s,x,y,z,w,d,h,c,over=.35,thick=.14,wall=None):
        """Ridge along Y."""
        a,b=w/2+over,d/2+over;drop=h*over/(w/2)
        for k in (-1,1):
            e=[(x+k*a,y-b,z-drop),(x+k*a,y+b,z-drop),(x,y+b,z+h),(x,y-b,z+h)]
            if k<0:e=e[::-1]
            up=[(p[0],p[1],p[2]+thick) for p in e]
            s.face(up,c);s.face(e[::-1],[v*.6 for v in c])
            for i in range(4):s.face([e[i],e[(i+1)%4],up[(i+1)%4],up[i]],[v*.8 for v in c])
        if wall:
            for k in (-1,1):
                t=[(x-w/2,y+k*d/2,z),(x+w/2,y+k*d/2,z),(x,y+k*d/2,z+h)]
                s.face(t if k<0 else t[::-1],wall)
    def hip(s,x,y,z,w,d,h,c,over=.4):
        a,b=w/2+over,d/2+over;m=max(0,b-a)
        q=[(x-a,y-b,z),(x+a,y-b,z),(x+a,y+b,z),(x-a,y+b,z)];r=[(x,y-m,z+h),(x,y+m,z+h)]
        s.face([q[0],q[1],r[0]],c);s.face([q[1],q[2],r[1],r[0]],c);s.face([q[2],q[3],r[1]],c);s.face([q[3],q[0],r[0],r[1]],c)
        s.face(q[::-1],[v*.55 for v in c])
    def window(s,face,x,y,z,w,h,frame=(.6,.58,.52),lit=1.,shutter=None):
        """Recessed glass on a wall. face: 'x-','x+','y-','y+'."""
        k=-1 if face[1]=='-' else 1
        def box(u,zz,ww,hh,t,off,c,g=.06,l=0.):
            if face[0]=='x':s.box(x+k*off,y+u,zz,t,ww,hh,c,0,g,l)
            else:s.box(x+u,y+k*off,zz,ww,t,hh,c,0,g,l)
        box(0,z-h/2,w,h,.05,.012,(.045,.06,.075),.9,lit)
        t=.09
        for u in (-1,1):box(u*(w/2+t/2),z-h/2-t,t,h+2*t,.1,.03,frame)
        for q in (z+h/2,z-h/2-t):box(0,q,w,t,.1 if q>z else .2,.03 if q>z else .07,frame)
        if w>1:box(0,z-h/2,.06,h,.07,.03,frame)
        if shutter:
            for u in (-1,1):box(u*(w/2+t+.3),z-h/2-.05,.5,h+.1,.06,.03,shutter)
    def door(s,face,x,y,c,w=1.05,h=2.15,z=0):
        s.window(face,x,y,z+h/2,w,h,lit=0.)
        k=-1 if face[1]=='-' else 1
        if face[0]=='x':s.box(x+k*.045,y,z,.06,w*.96,h*.98,c)
        else:s.box(x,y+k*.045,z,w*.96,.06,h*.98,c)
    def finish(s):
        me=bpy.data.meshes.new(s.name);me.from_pydata(s.v,[],s.f)
        col=me.color_attributes.new('Color','FLOAT_COLOR','CORNER');uv=me.uv_layers.new(name='UVMap')
        for p in me.polygons:
            p.use_smooth=s.smooth[p.index]
            for li in p.loop_indices:
                z=me.vertices[me.loops[li].vertex_index].co.z
                # Contact darkening where walls meet the ground.
                g=.66+.34*max(0,min(1,(z+.1)/1.3))
                col.data[li].color=(*[min(1,v*g) for v in s.c[p.index]],1)
                uv.data[li].uv=(s.uv[p.index][0],1-s.uv[p.index][1])
        ob=bpy.data.objects.new(s.name,me);bpy.context.collection.objects.link(ob)
        import bmesh
        bm=bmesh.new();bm.from_mesh(me)
        # Weld only inside smooth surfaces, so boxes stay hard edged.
        verts={v for f in bm.faces if f.smooth for v in f.verts}
        bmesh.ops.remove_doubles(bm,verts=list(verts),dist=.0004)
        bmesh.ops.triangulate(bm,faces=bm.faces[:]);bm.to_mesh(me);bm.free()
        return ob

stucco=(.71,.66,.57);white=(.80,.79,.75);tile=(.47,.17,.085);wood=(.27,.155,.08);dark=(.10,.075,.055)
steel=(.42,.44,.45);galv=(.52,.54,.55);rust=(.33,.13,.055);clay=(.60,.335,.2);slate=(.105,.12,.14)

# ---------------------------------------------------------------- desert
def saguaro(name,arms,h,seed):
    k=Kit(name,seed);g=(.115,.19,.085)
    def rib(pts,r):
        n=len(pts);k.tube(pts,[r*(.86 if i==0 else 1 if i<n-2 else .86 if i==n-2 else .3) for i in range(n)],g,9)
    rib([(0,0,-.6),(0,0,h*.3),(.03,0,h*.6),(0,.02,h*.9),(0,0,h*.97),(0,0,h)],.26)
    for a,z,out,up in arms:
        c,s=cos(a),sin(a)
        rib([(c*.1,s*.1,z),(c*out*.7,s*out*.7,z+.05),(c*out,s*out,z+.42),(c*out,s*out,z+up*.7),(c*out,s*out,z+up*.95),(c*out,s*out,z+up)],.17)
    return k
def adobe(name,two):
    k=Kit(name)
    k.box(0,0,-3,9,11,6.5,clay,taper=.985);k.box(0,0,3.42,8.5,10.5,.5,[v*1.08 for v in clay])
    if two:k.box(1.2,-1.6,3.4,5.6,6.4,3.0,[v*.95 for v in clay],taper=.985);k.window('x-',-1.55,-1.6,5,1.1,1.2,wood)
    for y in range(-4,5):k.box(-4.65,y*1.12,2.75,.7,.17,.17,wood)
    k.door('x-',-4.47,.4,(.08,.23,.26))
    for y in (-3,3.2):k.window('x-',-4.45,y,1.6,1.15,1.15,wood)
    for y in (-5.45,5.45):k.window('y-' if y<0 else 'y+',.6,y,1.6,1.0,1.1,wood)
    # Porch on peeled posts
    for y in (-2.4,.3,3.):k.tube([(-7,y,-2),(-7,y,2.55)],.11,wood,7)
    k.box(-5.75,.3,2.55,2.9,6.2,.16,wood);k.box(-5.75,.3,-.7,2.9,6.6,.72,[v*.8 for v in clay])
    return k
def pump():
    k=Kit('pump');c=(.42,.16,.045)
    k.box(0,.6,-1,2.2,6.4,1.25,(.4,.39,.36))
    for y in (-.5,1.1):
        for x in (-.7,.7):k.tube([(x,y,.2),(x*.18,.3,3.9)],.085,c,6)
    k.box(0,.2,3.85,.36,5.9,.5,c);k.box(0,-2.85,3.2,.42,.55,1.7,c,taper=.8)
    k.tube([(0,-2.95,3.3),(0,-2.95,.1)],.03,steel,5);k.tube([(0,-2.95,-.5),(0,-2.95,.9)],.16,steel,8)
    for x in (-.55,.55):k.box(x,2.75,.9,.16,1.7,1.5,(.13,.13,.13));k.tube([(x,2.7,1.4),(x,2.85,3.95)],.05,c,6)
    k.box(0,3.1,.2,.9,1.3,.95,(.2,.24,.24))
    return k
def telegraph():
    k=Kit('pole');k.tube([(0,0,-1.5),(0,0,8.6)],[.15,.105],wood,8)
    for z,w in ((8.1,2.3),(7.35,1.8)):
        k.box(0,0,z,w,.11,.13,wood)
        for i in (-1,-.55,.55,1):k.tube([(i*w*.46,0,z+.12),(i*w*.46,0,z+.3)],.04,(.32,.46,.43),6,.8)
    return k
def billboard(name,ink,ground):
    k=Kit(name)
    for y in (-3.2,3.2):k.tube([(0,y,-1.5),(0,y,3.4)],.16,steel,8)
    k.box(.12,0,3,.24,9.6,4.1,(.23,.24,.25));k.box(-.03,0,3.15,.08,9.2,3.8,ground,0,.12)
    # An abstract sun-and-road device. No real brand.
    k.box(-.085,-2.6,3.5,.03,2.9,3.,ink);k.box(-.11,-2.6,3.7,.03,2.2,2.4,ground)
    for i,w in enumerate((4.2,3.3,3.8)):k.box(-.085,1.7+(w-4.2)/2,5.9-i*.8,.03,w,.36,ink)
    for y in (-2.6,0,2.6):k.box(-1.1,y,7.25,2.1,.06,.06,steel);k.box(-2.05,y,7.05,.35,.6,.16,(1,.86,.6),0,.1,1.)
    return k
def tank():
    k=Kit('watertower')
    for a in range(4):
        c,s=cos(pi/4+a*pi/2),sin(pi/4+a*pi/2);k.tube([(c*2.6,s*2.6,-1.5),(c*1.7,s*1.7,9)],.11,steel,6)
    for z in (3,6):
        q=2.6-.0857*(z+1.5)
        for a in range(4):
            c,s=cos(pi/4+a*pi/2)*q,sin(pi/4+a*pi/2)*q;k.tube([(c,s,z),(-s,c,z)],.05,steel,5)
    k.tube([(0,0,8.9),(0,0,9.1),(0,0,12.6),(0,0,14)],[1.2,2.5,2.5,.12],rust,16)
    k.tube([(0,0,0),(0,0,9)],.14,rust,8)
    return k
# ---------------------------------------------------------------- highway
def turbine():
    k=Kit('turbine_tower');w=(.80,.81,.81)
    k.tube([(0,0,-3),(0,0,0),(0,0,40),(0,0,78)],[2.3,2.2,1.7,1.15],w,16,.25);k.box(0,.9,77.6,2.6,7.4,2.9,w,0,.25)
    return k
def rotor():
    k=Kit('turbine_rotor');w=(.80,.81,.81)
    k.tube([(0,-4.6,0),(0,-3.9,0),(0,-2.9,0)],[.35,1.1,1.25],w,12,.25)
    for b in range(3):
        a=b*TAU/3;c,s=cos(a),sin(a);P=[]
        for r,ch,t in ((1,1.4,.75),(6,2.7,.3),(18,1.75,.16),(30,.95,.09),(38,.22,.04)):
            tw=.36*(1-r/38);P.append([(u*cos(tw)-v*sin(tw),-3.6+u*sin(tw)+v*cos(tw),r) for u,v in ((-ch*.35,0),(0,t),(ch*.65,0),(0,-t))])
        rot=lambda p:(p[0]*c+p[2]*s,p[1],-p[0]*s+p[2]*c)
        for A,B in zip(P,P[1:]):
            for i in range(4):k.face([rot(A[i]),rot(A[(i+1)%4]),rot(B[(i+1)%4]),rot(B[i])],w,.25,0,True)
    return k
def lattice():
    k=Kit('pylon')
    def half(z):return 3.4*(1-z/27)**1.15+.55
    zs=[-1.5,5,10.5,15,19,22.5,26,29.5]
    for a,b in zip(zs,zs[1:]):
        p,q=half(max(0,min(27,a))),half(min(27,b))
        for i in range(4):
            c,s=[(1,1),(-1,1),(-1,-1),(1,-1)][i];u,v=[(1,1),(-1,1),(-1,-1),(1,-1)][(i+1)%4]
            k.tube([(c*p,s*p,a),(c*q,s*q,b)],.085,galv,4,.3,cap=False)
            k.tube([(c*p,s*p,a),(u*q,v*q,b)],.045,galv,3,.3,cap=False);k.tube([(u*p,v*p,a),(c*q,s*q,b)],.045,galv,3,.3,cap=False)
    for z,w in ((19.5,6.6),(23,5.4),(26.5,4.2)):
        for y in (-.4,.4):k.tube([(-w,0,z),(0,y,z+1)],.06,galv,4,.3);k.tube([(w,0,z),(0,y,z+1)],.06,galv,4,.3)
        k.box(0,0,z-.05,2*w,.1,.1,galv,0,.3)
        for x in (-w,w):k.tube([(x,0,z),(x,0,z-1.5)],.09,(.24,.31,.3),6,.6)
    return k
def station():
    k=Kit('station');red=(.55,.06,.03)
    k.box(4.5,0,-2.5,8,16,6.2,white);k.box(4.5,0,3.7,8.6,16.6,.75,red)
    for y in (-5.2,-1.7,1.7,5.2):k.window('x-',.5,y,1.55,2.9,2.3,(.2,.21,.22))
    for y in (-4,4):
        k.box(-8,y,0,.4,.4,4.8,galv);k.box(-8,y,-.7,1.6,5.4,.86,(.45,.44,.41))
        for v in (-1.2,1.2):k.box(-8,y+v,.15,.62,.85,1.65,white,0,.3);k.box(-8,y+v,1.15,.66,.6,.42,(.04,.05,.05),0,.9,1.)
    k.box(-8,0,4.8,7.4,17,.85,white,0,.2);k.box(-8,0,4.95,7.5,17.1,.3,red,0,.2)
    for y in (-6,-2,2,6):k.box(-8,y,4.76,3.2,.7,.06,(1,.93,.78),0,.1,1.)
    k.box(-15,10,-1,.5,.5,8.5,galv);k.box(-15,10,5.2,.5,3.2,3.2,red,0,.3,.6);k.box(-15,10,5.6,.54,2.5,.7,white,0,.3,.8)
    return k
def barn():
    k=Kit('barn');red=(.38,.065,.04)
    k.box(0,0,-2.5,11,17,7,red);k.gable(0,0,4.5,11,17,4.1,slate,.7,.18,red)
    k.box(-5.53,0,0,.1,4.6,3.9,white);k.box(-5.58,0,.15,.1,4.2,3.6,red)
    for s in (-1,1):k.box(-5.64,0,1.85,.06,5.2,.2,white,0)
    for y in (-6,6):k.window('x-',-5.5,y,2.2,1.1,1.1,white)
    for s in (-8.52,8.52):k.box(0,s,5.4,1.7,.1,1.8,white)
    return k
def silo():
    k=Kit('silo')
    for x,h in ((0,14.5),(6.2,11.5)):
        k.tube([(x,0,-2),(x,0,h),(x,0,h+1.7)],[2.6,2.6,.25],galv,18,.4)
        for z in range(2,int(h),2):k.tube([(x,0,z),(x,0,z+.12)],2.66,[v*.8 for v in galv],18,.4)
    k.box(2.9,-2.8,-1,1,1,13,steel,0,.3);return k
def house(name,wall,roof):
    k=Kit(name)
    k.box(0,0,-3,8.6,12,5.8,wall);k.gable(0,0,2.8,8.6,12,2.9,roof,.5,.16,wall)
    k.box(-2.9,3.4,2.4,3.6,3.4,1.1,wall);k.gable(-2.9,3.4,3.5,3.6,3.4,1.2,roof,.2)
    k.box(2.2,-3.2,3,.8,.8,3.3,(.36,.17,.12))
    k.door('x-',-4.3,-.6,(.19,.05,.035))
    for y in (-3.8,3.4):k.window('x-',-4.3,y,1.45,1.5,1.25,white)
    for y in (-6,6):
        for x in (-2,2):k.window('y-' if y<0 else 'y+',x,y,1.45,1.2,1.25,white)
    k.box(-5.2,-.6,-1.6,1.9,2.6,1.7,(.42,.4,.37));k.box(-5.2,-.6,2.45,2,3,.14,roof)
    for y in (-1.9,.7):k.box(-6,y,0,.14,.14,2.5,white)
    return k
def block(name,floors,w,d,wall,band,seed):
    k=Kit(name,seed);h=floors*3.4+1
    k.box(0,0,-4,w,d,h+4,wall,0,.15);k.box(0,0,h,w+.3,d+.3,.8,[v*.7 for v in wall]);k.box(1,2,h+.8,w*.4,d*.3,2.2,steel)
    for f in range(floors):
        z=f*3.4+1.05
        for q,n,axis in ((w/2,int(d/2.5),'x'),(d/2,int(w/2.5),'y')):
            for s in (-1,1):
                for i in range(n):
                    u=(i-(n-1)/2)*(d if axis=='x' else w)/n*.97;lit=k.r.uniform(.35,.98) if k.r.random()<.42 else 0
                    c=(.05,.075,.1)
                    if axis=='x':k.box(s*(q+.015),u,z,.05,1.85,2.05,c,0,1.,lit)
                    else:k.box(u,s*(q+.015),z,1.85,.05,2.05,c,0,1.,lit)
        if band:k.box(0,0,f*3.4+.62,w+.16,d+.16,.24,band)
    k.box(-w/2-1,0,3.35,2.4,d*.5,.25,steel);return k
def far(name,floors,w,d,wall):
    # Beyond 450 m the window grid is smaller than a pixel.
    k=Kit(name+'_far');h=floors*3.4+1;c=[v*.62+.03 for v in wall]
    k.box(0,0,-4,w,d,h+4.8,c,0,.3,.22,top=[v*.7 for v in wall]);return k
# ---------------------------------------------------------------- coast
def villa(name,floors,roof,wall,shut):
    k=Kit(name);h=floors*3.1
    k.box(0,0,-3.5,8.2,10.4,h+3.5,wall);k.hip(0,0,h,8.2,10.4,2.1,roof)
    k.door('x-',-4.1,.2,shut)
    for f in range(floors):
        z=f*3.1+1.65
        for y in (-3.3,3.3)+((0,) if f else ()):k.window('x-',-4.1,y,z,.95,1.45,white,1.,shut)
        for x in (-1.9,1.9):
            for y in (-5.2,5.2):k.window('y-' if y<0 else 'y+',x,y,z,.95,1.4,white,1.,shut)
    if floors>1:
        k.box(-4.8,0,2.95,1.5,4.4,.16,stucco)
        for i in range(12):k.box(-5.48,-2.1+i*.382,3.1,.05,.05,.95,(.07,.08,.085))
        k.box(-5.48,0,4.05,.09,4.4,.07,(.07,.08,.085))
    k.box(5.6,-1,-3.5,3.2,6.2,6.,wall);k.hip(5.6,-1,2.5,3.2,6.2,.9,roof,.25)
    k.box(2,3,h+.6,.7,.7,1.9,wall);k.box(-6.4,0,-2,.3,11,2.85,white)
    return k
def chapel():
    k=Kit('chapel')
    k.box(1.5,0,-3.5,12,7.4,8.6,white);
    # Nave roof runs away from the road
    a=Kit('');a.gable(0,0,5.1,7.4,12,2.5,tile,.35,.14,white)
    for f,c,uv in zip(a.f,a.c,a.uv):k.face([(a.v[i][1]+1.5,-a.v[i][0],a.v[i][2]) for i in f],c,*uv)
    k.box(-5.6,0,-3.5,3.6,3.6,14.6,white);k.box(-5.6,0,11.1,4,4,.3,stucco)
    for y in (-1,1):
        k.box(-5.6,y*1.45,11.4,3.3,.5,2.4,white)
    k.box(-5.6,0,13.8,3.7,3.7,.25,stucco);k.hip(-5.6,0,14.05,3.6,3.6,2.4,tile,.1)
    k.tube([(-5.6,0,11.7),(-5.6,0,12.7),(-5.6,0,13.2)],[.72,.42,.2],(.36,.25,.09),10,.7)
    k.box(-5.6,0,16.3,.09,.09,1.5,dark);k.box(-5.6,0,17.1,.09,.8,.09,dark)
    k.door('x-',-7.4,0,wood,1.6,2.9)
    k.window('x-',-7.4,0,5.4,.9,1.6)
    for x in (-1.5,1.8,5.1):
        for y in (-3.7,3.7):k.window('y-' if y<0 else 'y+',x,y,2.7,.75,2.1)
    return k
def lighthouse():
    k=Kit('lighthouse')
    k.tube([(0,0,-4),(0,0,.6),(0,0,1.)],[4.4,4.2,3.6],stucco,16)
    n=6
    for i in range(n):
        a,b=1+i*3.6,1+(i+1)*3.6
        k.tube([(0,0,a),(0,0,b)],[3-.2*i,3-.2*(i+1)],white if i%2==0 else (.52,.055,.035),20,.12,cap=False)
    z=1+n*3.6
    k.tube([(0,0,z),(0,0,z+.35)],2.7,slate,20)
    for i in range(20):
        c,s=cos(i*TAU/20)*2.55,sin(i*TAU/20)*2.55;k.box(c,s,z+.35,.05,.05,1.,dark)
    k.tube([(0,0,z+1.32),(0,0,z+1.4)],2.6,dark,20)
    k.tube([(0,0,z+.35),(0,0,z+3.)],1.45,(.1,.13,.14),12,1.,0);k.tube([(0,0,z+.9),(0,0,z+2.5)],1.49,(1,.87,.58),12,.9,1.)
    k.tube([(0,0,z+3.),(0,0,z+3.2),(0,0,z+4.6),(0,0,z+5.6)],[1.85,1.8,.2,.05],(.45,.05,.03),14)
    for zz,a in ((6,0),(12,.3),(18,-.2)):
        r=3.02-.0556*zz;k.box(-r*cos(a),-r*sin(a),zz,.12,.6,1.1,(.05,.06,.07),a,.9,1.)
    k.box(7.5,2,-4,6.5,9,7.2,white);k.gable(7.5,2,3.2,6.5,9,2,tile,.35,.14,white)
    for y in (-.6,4.6):k.window('x-',4.25,y,1.6,1.,1.3,white)
    k.door('x-',4.25,2,(.05,.16,.24));return k
def boat():
    k=Kit('boat');hull=(.78,.79,.78);L=9.5
    st=[(-.5,.92),(-.32,1.35),(-.05,1.55),(.2,1.32),(.4,.62),(.5,.04)]
    for s in (-1,1):
        for (a,p),(b,q) in zip(st,st[1:]):
            m=[(s*p*.45,a*L,-.5),(s*q*.45,b*L,-.5),(s*q,b*L,.95+.35*(b+.5)),(s*p,a*L,.95+.35*(a+.5))]
            k.face(m if s>0 else m[::-1],hull,.5,0,True)
            d=[(0,a*L,.9+.35*(a+.5)),(s*p,a*L,.95+.35*(a+.5)),(s*q,b*L,.95+.35*(b+.5)),(0,b*L,.9+.35*(b+.5))]
            k.face(d if s>0 else d[::-1],(.4,.27,.15))
    k.face([(-.92,-.5*L,.95),(.92,-.5*L,.95),(.41,-.5*L,-.5),(-.41,-.5*L,-.5)],hull,.5)
    k.box(0,-.6,1,1.7,3.,.72,hull,0,.5,taper=.86);k.box(0,-.6,1.18,1.74,2.4,.26,(.03,.04,.05),0,1.,.5,taper=.95)
    k.tube([(0,.75,1),(0,.75,13)],[.09,.05],galv,7,.6);k.tube([(0,.7,2.25),(0,-3.5,2.2)],.07,galv,6,.6)
    k.tube([(0,.5,2.5),(0,-3.3,2.42)],.17,(.05,.12,.27),7)
    for p in ((0,4.6,1.3),(0,-4.6,1.25),(1.45,.6,1.2),(-1.45,.6,1.2)):k.tube([(0,.75,12.9),p],.014,steel,3,.5,cap=False)
    return k
# ---------------------------------------------------------------- forest, snow
def cabin(name,snow):
    k=Kit(name);roof=(.80,.84,.88) if snow else (.13,.115,.095)
    for i in range(9):
        for x in (-3.5,3.5):k.tube([(x,-4.9,.17+i*.3),(x,4.9,.17+i*.3)],.165,wood,7)
        for y in (-4.5,4.5):k.tube([(-3.9,y,.02+i*.3),(3.9,y,.02+i*.3)],.165,[v*1.08 for v in wood],7)
    k.box(0,0,-3,7.4,9.4,3.05,(.27,.26,.245));k.box(0,0,0,6.8,8.8,2.8,dark)
    for s in (-1,1):
        t=[(-3.6,s*4.5,2.72),(3.6,s*4.5,2.72),(0,s*4.5,5.7)];k.face(t if s<0 else t[::-1],wood)
    k.gable(0,0,2.75,7.2,9,3.1,roof,.75,.34 if snow else .16)
    k.box(2,2.4,3,.9,.9,3.9,(.29,.275,.26));
    if snow:k.box(2,2.4,6.9,1,1,.22,roof)
    k.door('x-',-3.66,1,(.20,.07,.035))
    for y in (-2.3,3.4):k.window('x-',-3.66,y,1.5,1.15,1.05,(.5,.44,.33))
    for y in (-4.66,4.66):k.window('y-' if y<0 else 'y+',0,y,1.6,1.2,1.05,(.5,.44,.33));k.window('y-' if y<0 else 'y+',0,y,3.8,.8,.8,(.5,.44,.33))
    k.box(-4.9,0,-1.5,2.4,9,1.6,wood)
    for y in (-4.2,-1.2,1.9,4.2):k.box(-5.9,y,.1,.15,.15,2.35,wood)
    k.box(-4.75,0,2.4,2.8,9.6,.13,roof);return k
def logs():
    k=Kit('logs',5);bark=(.17,.11,.07);cut=(.52,.36,.19)
    for row,n in ((0,6),(1,5),(2,4),(3,2)):
        for i in range(n):
            x=(i-(n-1)/2)*.62;z=.29+row*.53;a,b=-3.1+k.r.uniform(-.25,.25),3.1+k.r.uniform(-.25,.25);r=k.r.uniform(.26,.32)
            k.tube([(x,a,z),(x,b,z)],r,bark,9,cap=False)
            for y,s in ((a,-1),(b,1)):
                e=[(x+cos(TAU*j/9)*r,y,z+sin(TAU*j/9)*r) for j in range(9)];k.face(e if s<0 else e[::-1],cut)
    for x in (-2.1,2.1):
        for y in (-2,2):k.box(x,y,-1,.14,.14,2.6,wood)
    return k
def mill():
    k=Kit('mill')
    k.box(2,0,-3,.3,20,8.2,wood);k.box(-1.5,9.9,-3,7,.3,8.2,wood);k.box(-1.5,-9.9,-3,7,.3,8.2,wood)
    for y in (-9.6,-4.8,0,4.8,9.6):k.box(-5,y,-2,.3,.3,7.1,wood)
    k.gable(-1.5,0,5.1,7.4,20.2,2.2,(.36,.38,.38),.8,.12,wood)
    k.box(-1.5,0,-2,7,20,2.02,(.25,.23,.2))
    k.box(-1.6,0,0,1.3,11,.85,(.28,.31,.29));k.tube([(-1.6,.0,1.1),(-1.52,0,1.1)],.72,steel,18,.8)
    for i in range(5):k.box(-1.5,-7+i*.02,.1+i*.2,2.4,4,.17,(.55,.4,.22))
    k.tube([(5,6,-2),(5,6,11.5)],.32,rust,10);return k
def hut():
    k=Kit('station');c=(.50,.10,.05)
    k.box(0,0,-3,7,15,6.4,c);k.box(0,0,3.4,7.6,15.6,.45,(.80,.84,.88))
    for y in (-5.2,-1.8,1.8,5.2):k.window('x-',-3.5,y,1.75,1.5,1.2,white)
    k.door('x-',-3.5,0,(.12,.13,.14))
    k.tube([(2,4,-2),(2,4,3.6),(2,4,4.6)],[2.2,2.2,2.2],galv,14)
    import itertools
    R=2.7;rows=[(R*sin(a),6.2-R*cos(a)) for a in (.75,1.2,1.65,2.1,2.55,3.0)]
    for (r0,z0),(r1,z1) in zip(rows,rows[1:]):k.tube([(2,4,z0),(2,4,z1)],[r0,r1],(.78,.80,.81),12,.2,cap=False)
    k.tube([(-1,-6,3.6),(-1,-6,16)],[.1,.05],galv,6,.4)
    for z in (8,12):k.tube([(-1,-6,z),(1.8,-3.6,3.7)],.015,steel,3,cap=False)
    k.box(-1,-6,16,.22,.22,.3,(1,.12,.05),0,.1,1.);return k

KITS={
 'desert':lambda:[saguaro('saguaro_a',((.2,2.1,.85,2.4),(3.3,2.7,.75,1.9),(1.7,3.3,.6,1.2)),6.2,1),saguaro('saguaro_b',((2.6,1.7,.7,1.7),),4.6,2),saguaro('saguaro_c',(),3.,3),
   adobe('adobe_a',False),adobe('adobe_b',True),pump(),telegraph(),billboard('billboard',(.62,.17,.04),(.72,.62,.43)),tank(),station()],
 'highway':lambda:[turbine(),rotor(),lattice(),station(),billboard('billboard',(.03,.16,.3),(.72,.73,.69)),barn(),silo(),house('house_a',(.66,.62,.53),slate),house('house_b',(.34,.40,.43),(.25,.11,.075)),
   block('tower_a',9,16,20,(.44,.40,.34),(.6,.56,.49),3),block('tower_b',15,18,18,(.19,.22,.25),None,4),block('tower_c',6,14,26,(.42,.19,.12),(.58,.54,.47),5),
   far('tower_a',9,16,20,(.44,.40,.34)),far('tower_b',15,18,18,(.19,.22,.25)),far('tower_c',6,14,26,(.42,.19,.12))],
 'coastal':lambda:[lighthouse(),villa('villa_a',2,tile,white,(.06,.19,.27)),villa('villa_b',1,tile,(.75,.65,.48),(.10,.21,.11)),villa('villa_c',3,tile,(.74,.72,.66),(.30,.10,.05)),chapel(),boat(),telegraph()],
 'forest':lambda:[cabin('cabin_a',False),logs(),mill(),telegraph()],
 'snow':lambda:[cabin('cabin_a',True),logs(),hut(),telegraph(),house('house_a',(.42,.08,.045),(.80,.84,.88)),lattice()]
}
for world,make in KITS.items():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    tris=0
    for k in make():
        ob=k.finish();tris+=len(ob.data.polygons);print(f'  {k.name:15} {len(ob.data.polygons)}')
    path=OUT/f'landmarks-{world}.glb'
    bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_materials='NONE',export_vertex_color='ACTIVE',export_all_vertex_colors=False,export_yup=True,export_normals=True,export_texcoords=True)
    print(world,tris,'triangles',path.stat().st_size//1024,'KB')
