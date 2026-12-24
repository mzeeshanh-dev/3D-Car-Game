"""Shahrah landmark kit: one GLB per environment, built entirely from code.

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

# ---------------------------------------------------------------- Pakistan
green=(.015,.16,.07);cream=(.74,.68,.55);mud=(.46,.35,.24);turq=(.03,.36,.38);brick=(.45,.16,.075);gold=(.62,.42,.08);timber=(.17,.09,.045)
truck=[(.65,.04,.03),(.80,.42,.02),(.02,.28,.42),(.03,.33,.10),(.55,.05,.28),(.75,.66,.08)]
def dome(k,x,y,z,r,c,n=16,gloss=.3,tip=True):
    """Slightly bulbous dome with a finial."""
    q=[(.94,0),(1.03,.18),(1.02,.42),(.88,.72),(.62,.98),(.30,1.16),(.05,1.30)]
    k.tube([(x,y,z+h*r) for _,h in q],[a*r for a,_ in q],c,n,gloss)
    if tip:k.tube([(x,y,z+1.26*r),(x,y,z+1.72*r)],[.05*r,.015*r],gold,6,.8);k.tube([(x,y,z+1.42*r),(x,y,z+1.5*r)],.075*r,gold,8,.8)
def arch(k,side,x,y,z,w,h,c,glow=0.):
    """Pointed arch panel on the wall facing the road (x-) or its side walls."""
    pts=[(-.5,0),(.5,0),(.5,.58),(.36,.80),(0,1.),(-.36,.80),(-.5,.58)]
    if side=='x-':f=[(x,y-u*w,z+v*h) for u,v in pts]
    elif side=='y-':f=[(x+u*w,y,z+v*h) for u,v in pts]
    else:f=[(x-u*w,y,z+v*h) for u,v in pts]
    k.face(f,c,.3,glow)
def minaret(k,x,y,h,r,c,band):
    k.tube([(x,y,-3),(x,y,h*.62)],[r*1.12,r],c,10,.15)
    k.tube([(x,y,h*.62),(x,y,h*.62+.18),(x,y,h*.62+.4)],[r*1.5,r*1.7,r*1.7],band,12,.2)
    k.tube([(x,y,h*.62+.4),(x,y,h*.88)],[r*.8,r*.75],c,10,.15)
    k.tube([(x,y,h*.88),(x,y,h*.88+.2)],r*1.15,band,12,.2);dome(k,x,y,h*.88+.2,r*.9,band,10)
def mosque(name,c,band,d):
    k=Kit(name)
    k.box(2.5,0,-3,9,14,7.6,c,0,.1);k.box(2.5,0,4.6,9.4,14.4,.35,band,0,.25)
    for i in range(15):k.box(-2.1,-6.7+i*.957,4.95,.22,.42,.5,c)
    dome(k,3,0,5.0,3.1,d)
    for y in (-4.8,4.8):dome(k,3,y,4.9,1.5,d,12)
    # Tall centre portal, two side arches, then the walls to each side.
    k.box(-2.4,0,-3,.9,5,8.8,c,0,.1);k.box(-2.4,0,5.8,1.1,5.3,.3,band)
    arch(k,'x-',-2.87,0,0,3.4,4.9,band);arch(k,'x-',-2.89,0,0,2.7,4.2,(.05,.07,.08),.7)
    for y in (-4.7,4.7):arch(k,'x-',-2.02,y,.3,2.5,3.5,band);arch(k,'x-',-2.04,y,.4,1.9,2.9,(.05,.07,.08),.7)
    for s in (-1,1):
        for x in (.2,3.4,5.9):arch(k,'y-' if s<0 else 'y+',x,s*7.02,.6,1.5,2.8,band);arch(k,'y-' if s<0 else 'y+',x,s*7.04,.7,1.1,2.3,(.05,.07,.08),.7)
        minaret(k,-2,s*7.6,15.5,.62,c,band)
    k.box(-5.4,0,-2,6,16,2.12,[v*.8 for v in c]);
    for y in (-8,8):k.box(-5.4,y,.1,6,.16,.7,c)
    return k
def faisal():
    """Eight sloping concrete planes like a desert tent, four pencil minarets."""
    k=Kit('faisal');c=(.78,.78,.76);n=26
    k.box(0,0,-6,74,74,7,(.60,.60,.58));k.box(-44,0,-6,24,60,5.2,(.55,.55,.53))
    top=30.
    for q in range(4):
        a=q*pi/2;ca,sa=cos(a),sin(a);R=lambda x,y,z:(x*ca-y*sa,x*sa+y*ca,z)
        P=[(-n,-n,1),(n,-n,1)]
        # Two folded planes per side, meeting on a raised ridge.
        for f in ([(-n,-n,1.),(0,-n*.70,9),(0,0,top)],[(0,-n*.70,9),(n,-n,1.),(0,0,top)]):k.face([R(*v) for v in f],c,.2)
        k.face([R(-n,-n,1.02),R(0,-n*.70,1.02),R(0,-n*.70,9)],(.06,.12,.17),.9,.85);k.face([R(0,-n*.70,1.02),R(n,-n,1.02),R(0,-n*.70,9)],(.06,.12,.17),.9,.85)
        x,y=R(-n-5,-n-5,0)[:2];k.tube([(x,y,-5),(x,y,58),(x,y,76)],[1.75,1.55,.12],c,8,.2);k.tube([(x,y,50),(x,y,50.6)],2.2,c,8,.2);k.tube([(x,y,74),(x,y,80)],[.16,.05],gold,6,.8)
    k.tube([(0,0,top-1),(0,0,top+5)],[.22,.08],gold,8,.8);return k
def fort():
    """Baltit style: battered stone base, white upper floors, timber bands and balconies."""
    k=Kit('fort');st=(.43,.36,.28);wh=(.76,.73,.66)
    k.box(0,0,-7,17,24,11,st,taper=.93);k.box(.6,0,4,14,20.5,3.7,wh,taper=.985);k.box(1.6,-2.5,7.7,10.5,13,3.4,wh,taper=.985)
    for z,w,d,x,y in ((3.8,15.9,22.4,0,0),(5.6,14.2,20.7,.6,0),(7.55,14.5,21.,.6,0),(9.3,10.7,13.2,1.6,-2.5),(11.,11.2,13.7,1.6,-2.5)):k.box(x,y,z,w,d,.24,timber)
    for y in (-7,-2.4,2.4,7):
        k.box(-7.4,y,4.5,1.9,2.5,.2,timber)
        for u in (-1.05,0,1.05):k.box(-8.2,y+u,4.7,.12,.12,2.05,timber)
        k.box(-8.2,y,4.7,.1,2.4,.75,(.30,.16,.08));k.box(-7.5,y,6.75,2.2,2.8,.16,timber);k.window('x-',-6.42,y,5.75,1.2,1.3,timber)
    for y in (-6.5,-2.5,1.5):k.window('x-',-3.6,y,9.6,1.1,1.2,timber)
    for s in (-1,1):
        for x in (-3,1,5):k.window('y-' if s<0 else 'y+',x,s*10.25,5.9,.9,1.2,timber)
    k.box(3,5.5,7.7,4.4,5,3.,st);k.tube([(3,5.5,10.7),(3,5.5,16)],.06,timber,6);flagcloth(k,3,5.5,14.2,2.4);return k
def flagcloth(k,x,y,z,w):
    """The national flag: white hoist, green fly, crescent and star."""
    h=w*.66;n=8;A=lambda t:.10*w*sin(t*6.)*t
    for i in range(n):
        a,b=i/n,(i+1)/n;c=(.82,.82,.80) if b<=.26 else green
        f=[(x+A(a),y+a*w,z),(x+A(b),y+b*w,z),(x+A(b),y+b*w,z+h),(x+A(a),y+a*w,z+h)];k.face(f,c,.1)
    cx,cz=y+.63*w,z+h*.5;R=h*.29
    for off in (-.03,.03):
        X=lambda yy:x+A((yy-y)/w)+off
        P=[(cx+R*cos(t),cz+R*sin(t)) for t in [.75+i*(TAU-1.5+1.57)/12 for i in range(13)]]
        for i in range(12):
            t0,t1=.75+i*4.78/12,.75+(i+1)*4.78/12;w0,w1=[1-.42*sin(pi*j/12) for j in (i,i+1)]
            q=[(cx+R*cos(t0),cz+R*sin(t0)),(cx+R*cos(t1),cz+R*sin(t1)),(cx+R*w1*cos(t1)+.0,cz+R*w1*sin(t1)),(cx+R*w0*cos(t0),cz+R*w0*sin(t0))]
            if i in (0,11):q=q[:3] if i==0 else [q[0],q[1],q[3]]
            q=[(X(a),a,b) for a,b in q];k.face(q if off>0 else q[::-1],(.85,.85,.83),.1)
        sx,sz,r=cx+R*.55,cz+R*.42,R*.34
        for i in range(5):
            t=pi/2+i*TAU/5;q=[(sx+r*cos(t),sz+r*sin(t)),(sx+r*.42*cos(t+pi/5),sz+r*.42*sin(t+pi/5)),(sx,sz),(sx+r*.42*cos(t-pi/5),sz+r*.42*sin(t-pi/5))]
            q=[(X(a),a,b) for a,b in q];k.face(q if off>0 else q[::-1],(.85,.85,.83),.1)
def flagpole():
    k=Kit('flag');k.box(0,0,-1,1.3,1.3,1.5,white);k.tube([(0,0,.4),(0,0,11.4)],[.085,.05],galv,8,.5);k.tube([(0,0,11.4),(0,0,11.6)],.1,gold,8,.8);flagcloth(k,0,.06,8.9,3.6);return k
def dhaba():
    """Roadside chai hotel with charpoys, painted front and a string of bulbs."""
    k=Kit('dhaba',9)
    k.box(3.5,0,-3,6,12,6.3,cream);k.box(3.5,0,3.3,6.4,12.4,.3,(.5,.45,.36));k.box(.35,0,2.45,.25,12.2,1.35,(.03,.27,.33),0,.3)
    for i in range(12):k.box(.2,-5.6+i*1.02,2.55,.05,.8,.28,truck[i%6],0,.4);k.box(.2,-5.6+i*1.02,3.4,.05,.8,.28,truck[(i+3)%6],0,.4)
    k.box(.18,0,2.9,.05,7.5,.42,(.85,.80,.62),0,.3,.8)
    for y in (-3.8,0,3.8):k.box(.48,y,0,.05,3.,2.3,(.06,.05,.04),0,.3,.55);k.box(.3,y,-.2,.9,2.9,1.05,truck[int(y)%6])
    for y in (-5.8,-1.9,1.9,5.8):k.tube([(-4.6,y,-1.5),(-4.6,y,2.75)],.075,timber,6)
    k.box(-2.1,0,2.72,5.4,12.6,.1,(.45,.33,.16));k.box(-2.1,0,-2,6.4,13,2.05,mud)
    for x,y in ((-3.4,-4),(-3.4,0),(-3.4,4),(-1.2,-2),(-1.2,2.2)):
        for u in (-.45,.45):
            for v in (-.95,.95):k.box(x+u,y+v,.05,.08,.08,.5,timber)
        k.box(x,y,.45,.95,2.,.07,truck[(int(y)+5)%6])
    for i in range(14):k.box(-4.7,-6+i*.92,2.45-.18*abs(sin(i*.9)),.09,.09,.12,[(1,.75,.3),(1,.25,.12),(.3,1,.45)][i%3],0,.2,1.)
    # Tandoor and the samovar.
    k.tube([(-4.3,5.2,-.2),(-4.3,5.2,.9)],[.62,.5],clay,12);k.tube([(-.3,-5,.85),(-.3,-5,1.4),(-.3,-5,1.6)],[.24,.24,.08],(.55,.35,.14),10,.8)
    k.tube([(5,-4,3.3),(5,-4,5.2)],.13,rust,8);return k
def kiln():
    """Bhatta: oval brick kiln with a tall chimney and stacks of brick."""
    k=Kit('kiln',4);k.box(0,0,-3,16,34,5.2,brick,taper=.9);k.box(0,0,2.2,12,28,.5,(.32,.22,.15))
    k.tube([(0,0,2),(0,0,31)],[1.75,.85],brick,14);
    for z in (10,20,29.5):k.tube([(0,0,z),(0,0,z+.5)],1.85-.031*z+.12,(.62,.55,.45),14)
    for i in range(7):k.box(-11.5,-13+i*4.4,-1.5,2.2,3.4,2.9+k.r.uniform(-.4,.5),[v*k.r.uniform(.8,1.2) for v in brick])
    return k
def poplar(name,h,c,seed):
    k=Kit(name,seed);k.tube([(0,0,-1),(0,0,h*.2),(0,0,h*.7)],[.2,.16,.05],(.42,.38,.31),7,cap=False)
    # Narrow overlapping whorls read as a columnar tree.
    for j in range(9):
        z=h*(.12+j*.092);r=h*.075*(1.1-abs(j-3.2)*.115)*k.r.uniform(.88,1.12);x,y=k.r.uniform(-.12,.12),k.r.uniform(-.12,.12);t=k.r.uniform(.8,1.18)
        k.tube([(x,y,z),(x,y,z+h*.05),(x*.5,y*.5,z+h*.2)],[r*.55,r,r*.12],[v*t for v in c],7,.03)
    return k
def blossom(name,c,seed):
    k=Kit(name,seed);k.tube([(0,0,-1),(0,0,1.4),(.2,.1,2.6)],[.24,.18,.1],(.16,.11,.085),7,cap=False)
    for i in range(6):
        a=i*TAU/6+k.r.uniform(-.3,.3);k.tube([(0,0,1.3),(cos(a)*1.2,sin(a)*1.2,2.8)],[.1,.04],(.16,.11,.085),5,cap=False)
    for i in range(15):
        a=k.r.uniform(0,TAU);d=k.r.uniform(.1,1.75);r=k.r.uniform(.62,1.0);x,y,z=cos(a)*d,sin(a)*d,2.6+k.r.uniform(0,1.7)*(1-d/2.6);t=k.r.uniform(.84,1.12)
        k.tube([(x,y,z-r*.7),(x,y,z),(x,y,z+r*.65)],[r*.5,r,r*.35],[min(.95,v*t) for v in c],7,.02)
    return k
def shop():
    """Bazaar row: shutters, awnings and hand painted boards."""
    k=Kit('bazaar',6);k.box(3.5,0,-3,7,17,7,cream);k.box(3.5,0,4,7.4,17.4,.7,(.55,.42,.30))
    for i in range(4):
        y=-6.3+i*4.2;c=truck[i%6];k.box(-.03,y,0,.08,3.5,2.6,[v*.55 for v in truck[(i+2)%6]],0,.4)
        for z in range(9):k.box(-.09,y,.1+z*.28,.05,3.4,.05,(.3,.3,.3),0,.4)
        k.box(-.12,y,2.95,.18,3.8,.95,c,0,.35);k.box(-.24,y,3.2,.05,2.9,.42,(.86,.82,.68),0,.3,.75)
        f=[(-.05,y-1.9,2.9),(-1.7,y-1.9,2.25),(-1.7,y+1.9,2.25),(-.05,y+1.9,2.9)];k.face(f[::-1],truck[(i+4)%6]);k.face([(a,b,z-.04) for a,b,z in f],[v*.5 for v in truck[(i+4)%6]])
        k.window('x-',0,y,5.,1.,1.1) if False else None
    k.box(-.8,0,-2,3.4,17,2.06,(.42,.40,.37));return k
def lorry():
    """Parked jingle truck. Carved crown, painted panels, chains."""
    k=Kit('jingle',12)
    for y in (-2.9,-1.75,2.35):
        for x in (-1.05,1.05):k.tube([(x-.16,y,.52),(x+.16,y,.52)],.52,(.03,.03,.03),12);k.tube([(x*1.17-.02,y,.52),(x*1.17+.02,y,.52)],.26,truck[1],8,.5)
    k.box(0,-.4,.75,1.9,7.4,.25,(.05,.05,.06));k.box(0,-1.35,1.,2.44,5.3,2.5,truck[0],0,.35)
    for s in (-1,1):
        for i in range(8):
            for j in range(3):k.box(s*1.24,-3.72+i*.68,1.1+j*.8,.05,.58,.66,truck[(i*2+j*3+(s>0))%6],0,.45);k.box(s*1.275,-3.72+i*.68,1.28+j*.8,.03,.28,.3,truck[(i+j+3)%6],pi*.0,.5)
        for i in range(24):k.box(s*1.2,-3.95+i*.225,.62,.02,.05,.36,(.6,.6,.58),0,.7)
    k.box(0,2.15,.95,2.36,1.75,1.65,truck[3],0,.4);k.box(0,2.95,1.75,2.1,.12,.8,(.04,.06,.08),0,.95);k.box(0,3.05,1.,2.3,.14,.62,truck[1],0,.5)
    k.box(0,2.2,2.6,2.44,2.2,.45,truck[4],0,.4)
    # The taj over the cab.
    for i in range(9):k.box(-1.2+i*.3,3.0,3.,.27,.5,1.05+.55*sin(pi*i/8),truck[i%6],0,.45);k.box(-1.2+i*.3,3.27,3.2,.12,.04,.5+.4*sin(pi*i/8),truck[(i+3)%6],0,.6)
    for x in (-.85,.85):k.box(x,3.14,1.12,.36,.05,.3,(1,.93,.75),0,.9,1.)
    k.box(0,-4.05,1.1,2.3,.05,2.3,truck[2],0,.4);k.box(0,-4.09,1.6,1.3,.03,1.3,truck[5],pi*0,.5)
    for x in (-.9,.9):k.box(x,-4.1,.95,.3,.05,.16,(.9,.03,.02),0,.6,.8)
    return k
def milestone():
    k=Kit('milestone');k.box(0,0,-1,.28,.62,1.55,(.80,.78,.70));k.tube([(-.14,0,.55),(.14,0,.55)],.31,(.78,.55,.05),14);k.box(-.15,0,.16,.02,.44,.12,dark);k.box(-.15,0,.32,.02,.34,.06,dark);return k
def house_mud(name,c,two):
    k=Kit(name);k.box(0,0,-3,9,11,6.3,c,taper=.98);k.box(0,0,3.3,9.5,11.5,.28,(.33,.25,.17))
    if two:k.box(1.2,1.4,3.5,5.8,6.6,2.8,[v*1.06 for v in c]);k.box(1.2,1.4,6.3,6.3,7.1,.24,timber);k.window('x-',-1.72,1.4,4.9,1.5,1.2,turq)
    for y in range(-4,5):k.box(-4.8,y*1.15,2.95,.6,.17,.17,timber)
    k.door('x-',-4.45,-.6,turq);
    for y in (-3.5,3):k.window('x-',-4.45,y,1.6,1.2,1.15,turq)
    for y in (-5.45,5.45):k.window('y-' if y<0 else 'y+',.6,y,1.6,1.,1.1,turq)
    # Apricots drying on the roof, firewood by the door.
    k.box(-2.6,-3,3.58,2.4,3.2,.05,(.80,.33,.04));k.box(-5.,4.2,-1,.8,1.8,2.1,timber);k.box(-6.8,0,-2,.4,13,3.1,(.42,.38,.33));return k
def seaside(name,floors,wall,trim):
    k=Kit(name);h=floors*3.2;k.box(0,0,-3.5,8.4,10.4,h+3.5,wall);k.box(0,0,h,8.7,10.7,.75,wall);k.box(0,0,h-.12,9.,11.,.16,trim)
    k.door('x-',-4.2,.2,trim)
    for f in range(floors):
        for y in (-3.3,3.3)+((0,) if f else ()):arch(k,'x-',-4.22,y,f*3.2+.75,1.35,2.,trim);arch(k,'x-',-4.24,y,f*3.2+.85,.95,1.65,(.05,.07,.09),.8)
        for y in (-5.2,5.2):
            for x in (-1.9,1.9):k.window('y-' if y<0 else 'y+',x,y,f*3.2+1.7,.95,1.4,trim)
    k.tube([(2,2.6,h+.7),(2,2.6,h+2.1)],.8,(.10,.22,.36),12,.4);k.box(-6.4,0,-2,.3,11,2.95,wall);k.box(-6.4,0,.95,.4,11,.12,trim);return k
def toll():
    k=Kit('toll')
    k.box(0,0,5.3,5,44,1.2,green,0,.3);k.box(-2.55,0,5.5,.08,30,.75,(.85,.85,.80),0,.3,.8)
    for y in (-21.5,21.5):k.box(0,y,-2,1,1,7.4,white)
    return k

pop=(.12,.21,.045);fall=(.62,.40,.035);bloom=(.86,.52,.58)
TOWN=lambda:[mosque('mosque_a',(.80,.79,.74),(.03,.30,.20),(.05,.36,.24)),mosque('mosque_b',(.70,.60,.44),(.02,.30,.42),(.04,.38,.50)),shop(),dhaba(),flagpole(),lorry(),milestone()]
KITS={
 'karakoram':lambda:TOWN()+[fort(),poplar('poplar_a',13,pop,1),poplar('poplar_b',10,fall,2),blossom('blossom',bloom,3),house_mud('mud_a',(.52,.44,.34),True)],
 'desert':lambda:TOWN()+[fort(),house_mud('mud_a',mud,False),house_mud('mud_b',(.55,.46,.35),True),poplar('poplar_a',12,pop,1),poplar('poplar_b',9.5,fall,2),blossom('blossom',(.82,.66,.62),3),telegraph(),billboard('billboard',(.015,.20,.09),(.78,.76,.66)),tank(),station()],
 'highway':lambda:TOWN()+[faisal(),kiln(),lattice(),station(),poplar('poplar_a',12,pop,1),billboard('billboard',(.015,.20,.09),(.78,.78,.72)),house_mud('house_a',brick,False),house_mud('house_b',(.66,.62,.53),True),
   block('tower_a',9,16,20,(.44,.40,.34),(.6,.56,.49),3),block('tower_b',15,18,18,(.19,.22,.25),None,4),block('tower_c',6,14,26,(.42,.19,.12),(.58,.54,.47),5),
   far('tower_a',9,16,20,(.44,.40,.34)),far('tower_b',15,18,18,(.19,.22,.25)),far('tower_c',6,14,26,(.42,.19,.12))],
 'coastal':lambda:TOWN()+[lighthouse(),seaside('villa_a',2,(.78,.76,.70),(.03,.24,.34)),seaside('villa_b',1,(.72,.62,.46),(.05,.26,.16)),seaside('villa_c',3,(.74,.71,.64),(.30,.12,.05)),boat(),telegraph()],
 'forest':lambda:TOWN()+[cabin('cabin_a',False),logs(),mill(),telegraph()],
 'snow':lambda:TOWN()+[cabin('cabin_a',True),logs(),hut(),telegraph(),house_mud('house_a',(.46,.40,.33),True),lattice()]
}
for world,make in KITS.items():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    tris=0
    for k in make():
        ob=k.finish();tris+=len(ob.data.polygons);print(f'  {k.name:15} {len(ob.data.polygons)}')
    path=OUT/f'landmarks-{world}.glb'
    bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_materials='NONE',export_vertex_color='ACTIVE',export_all_vertex_colors=False,export_yup=True,export_normals=True,export_texcoords=True)
    print(world,tris,'triangles',path.stat().st_size//1024,'KB')
