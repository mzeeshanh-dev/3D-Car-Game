"""Shahrah motorbikes, with a rider. Needs only numpy.

    python art/bikes.py

    12  Bijli 1000    superbike        13  Kohistan 650   adventure bike
    14  Sitara 70     small commuter

Writes public/models/<n>.car and <n>-lite.car in the STR1 format. Axes as in
the game: X right, Y up, -Z forward, metres, origin on the road between the
axles. Tags 21 and up are read by src/vehicles/bike.ts: 23 to 26 turn with the
handlebar, 21, 22, 27 and 28 are the rider.
"""
import struct,sys,numpy as np
from math import *
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from badges import F
OUT=Path(__file__).resolve().parents[1]/'public/models'
BODY,BLACK,DARK,SILVER,CHROME,RUBBER,RED,STOP,TAIL,LAMP,ENAMEL,BLUE,AMBER,ALLOY,STEEL,TRIM=0,2,3,4,5,6,7,8,9,10,11,12,13,15,17,18
HELMET,SUIT,GLOVE,FORK,GRIP,FENDER,SLEEVE,SCREEN=21,22,23,24,25,26,27,28
TAU=2*pi
V=lambda *a:np.array(a,float)
class Mesh:
    def __init__(s,fine):s.fine=fine;s.v=[];s.i=[]
    def n(s,k):return k if s.fine else max(5,round(k*.55))
    def grid(s,P,N,tag,wrap=False):
        """Rows of points with outward normals."""
        P=np.asarray(P,float);N=np.asarray(N,float);r,c=P.shape[:2];o=len(s.v)
        for a in range(r):
            for b in range(c):
                m=N[a,b];m=m/(np.linalg.norm(m) or 1);s.v.append((P[a,b],m,tag))
        for a in range(r-1):
            for b in range(c if wrap else c-1):
                q=[o+a*c+b,o+a*c+(b+1)%c,o+(a+1)*c+(b+1)%c,o+(a+1)*c+b]
                for t in ((q[0],q[1],q[2]),(q[0],q[2],q[3])):s.tri(t)
    def tri(s,t):
        p=[np.rint(s.v[k][0]*12000) for k in t];n=np.cross(p[1]-p[0],p[2]-p[0])
        if not n.any():return
        s.i.append(t if n@sum(s.v[k][1] for k in t)>=0 else (t[0],t[2],t[1]))
    def poly(s,pts,tag):
        P=[V(*p) for p in pts];n=np.zeros(3)
        for k in range(1,len(P)-1):n+=np.cross(P[k]-P[0],P[k+1]-P[0])
        n/=np.linalg.norm(n) or 1;o=len(s.v);s.v+=[(p,n,tag) for p in P]
        for k in range(1,len(P)-1):s.tri((o,o+k,o+k+1))
    def tube(s,pts,r,tag,n=10,caps=True):
        """Round tube through points; r may be one radius per point."""
        P=[V(*p) for p in pts];R=[r]*len(P) if np.isscalar(r) else r;n=s.n(n);rows=[];nor=[];up=None
        for k,p in enumerate(P):
            d=P[min(k+1,len(P)-1)]-P[max(k-1,0)];d/=np.linalg.norm(d)
            if up is None:up=V(0,1,0) if abs(d[1])<.9 else V(1,0,0)
            a=np.cross(d,up);a/=np.linalg.norm(a);b=np.cross(a,d);up=b
            m=[a*cos(t)+b*sin(t) for t in np.arange(n)*TAU/n];rows.append([p+q*R[k] for q in m]);nor.append(m)
        s.grid(rows,nor,tag,True)
        if caps:s.poly(rows[0],tag);s.poly(rows[-1],tag)
    def ball(s,c,r,tag,n=14,lo=-1.,hi=1.):
        c=V(*c);r=V(*r) if not np.isscalar(r) else V(r,r,r);n=s.n(n);m=max(4,n//2);rows=[];nor=[]
        for a in np.linspace(asin(lo),asin(hi),m+1):
            q=[V(cos(a)*cos(t),sin(a),cos(a)*sin(t)) for t in np.arange(n)*TAU/n];rows.append([c+u*r for u in q]);nor.append([u/r for u in q])
        s.grid(rows,nor,tag,True)
    def loft(s,st,tag,n=22,arc=(0.,1.),caps=True,z0=None):
        """Superellipse sections. Station: z, centre y, half width, half height,
        power[, x]. `arc` keeps part of each section, from the top round."""
        n=s.n(n);full=arc==(0.,1.);T=[(arc[0]+(arc[1]-arc[0])*k/(n if full else n-1))*TAU for k in range(n)]
        if s.fine:
            dense=[]
            for a,b in zip(st,st[1:]):dense+=[tuple(np.array(a)*(1-t)+np.array(b)*t) for t in (0,.5)]
            dense.append(st[-1])
            for k in range(2,len(dense)-1,2):dense[k]=tuple(.75*np.array(dense[k])+.125*(np.array(dense[k-1])+np.array(dense[k+1])))
            st=dense
        rows=[]
        for q in st:
            z,y,w,h,p=q[:5];x=q[5] if len(q)>5 else 0;f=lambda v:copysign(abs(v)**(2/p),v)
            rows.append([V(x+w*f(sin(t)),y+h*f(cos(t)),z) for t in T])
        R=np.array(rows);du=np.gradient(R,axis=0) if len(R)>1 else R*0
        dv=np.roll(R,-1,1)-np.roll(R,1,1) if full else np.gradient(R,axis=1)
        N=np.cross(du,dv);c=np.array([[q[5] if len(q)>5 else 0,q[1],q[0]] for q in st])[:,None]
        N*=np.where((N*(R-c)).sum(2,keepdims=True)<0,-1,1);bad=np.linalg.norm(N,axis=2)<1e-12;N[bad]=(R-c)[bad]
        s.grid(R,N,tag,full)
        if caps and full:
            for k,z in ((0,-1),(-1,1)):s.poly(rows[k],tag)
    def box(s,c,d,tag):
        c,d=V(*c),V(*d)/2
        for a in range(3):
            for g in (-1,1):
                e=[k for k in range(3) if k!=a];q=[]
                for u,v in ((-1,-1),(1,-1),(1,1),(-1,1)):
                    p=c.copy();p[a]+=g*d[a];p[e[0]]+=u*d[e[0]];p[e[1]]+=v*d[e[1]];q.append(p)
                o=len(s.v);n=np.zeros(3);n[a]=g;s.v+=[(p,n,tag) for p in q];s.tri((o,o+1,o+2));s.tri((o,o+2,o+3))
    def lathe(s,prof,tag,n):
        """Profile (x, radius) round the axle."""
        n=s.n(n);A=np.arange(n)*TAU/n;P=np.array(prof,float);d=np.gradient(P,axis=0);rows=[];nor=[]
        for (x,r),(dx,dr) in zip(P,d):
            q=V(-dr,dx);q/=np.linalg.norm(q) or 1
            if q[1]*1+q[0]*np.sign(x or 1)*.2<0:q=-q
            rows.append([V(x,r*cos(a),r*sin(a)) for a in A]);nor.append([V(q[0],q[1]*cos(a),q[1]*sin(a)) for a in A])
        s.grid(rows,nor,tag,True)
    def disc(s,x,r0,r1,tag,n):
        n=s.n(n);A=np.arange(n)*TAU/n;s.grid([[V(x,r*cos(a),r*sin(a)) for a in A] for r in (r0,r1)],[[V(copysign(1,x),0,0)]*n]*2,tag,True)
    def text(s,t,c,h,tag,u=V(1,0,0),v=V(0,1,0)):
        adv=h*.86;x0=-(len(t)*adv-h*.2)/2;c=V(*c);nrm=np.cross(u,v)
        for i,ch in enumerate(t):
            for line in F[ch]:
                q=[tuple(map(float,p.split(','))) for p in line.split()]
                for (a,b),(e,f) in zip(q,q[1:]):
                    p0,p1=V(a*h/6,b*h/6),V(e*h/6,f*h/6);d=(p1-p0)/np.linalg.norm(p1-p0)*h*.055;m=V(-d[1],d[0]);o=len(s.v)
                    for w in (p0-d-m,p1+d-m,p1+d+m,p0-d+m):s.v.append((c+u*(x0+i*adv+w[0])+v*(w[1]-h/2),nrm,tag))
                    s.tri((o,o+1,o+2));s.tri((o,o+2,o+3))
    def pack(s,ground=True):
        n=len(s.v);a=np.zeros((n,8),'<i2')
        for k,(p,m,t) in enumerate(s.v):
            occ=255 if not ground else int(255*min(1,max(.42,.50+.55*p[1]+.16*m[1])))
            a[k]=[*np.rint(p*12000).astype(int),*np.rint(m*32000).astype(int),t,occ]
        used=np.unique(np.array(s.i).ravel());re=np.zeros(n,int);re[used]=np.arange(len(used))
        i=re[np.array(s.i)].astype('<u4');return struct.pack('<II',len(used),i.size)+a[used].tobytes()+i.tobytes()

BIKES={
 12:dict(name='BIJLI',plate='LEA 1000',wheel=(.318,.300,.695,-.715,.96),kind='sport',tyre=(.098,.215),spokes=5,bar=(.29,.925,-.47),hip=(.86,.24),axis=(.93,-.475)),
 13:dict(name='KOHISTAN',plate='GLT 650',wheel=(.340,.352,.770,-.790,1.08),kind='adventure',tyre=(.076,.238),spokes=0,bar=(.40,1.17,-.36),hip=(.94,.22),axis=(1.12,-.43)),
 14:dict(name='SITARA',plate='LEN 70',wheel=(.292,.292,.615,-.605,.92),kind='commuter',tyre=(.040,.232),spokes=0,bar=(.33,1.0,-.30),hip=(.80,.20),axis=(.94,-.35)),
}
def wheel(b,fine):
    m=Mesh(fine);w,bead=b['tyre'];R=b['wheel'][0];n=52
    prof=[(-w*.80,bead),(-w,bead+.35*(R-bead)),(-w*.86,bead+.68*(R-bead)),(-w*.5,bead+.93*(R-bead)),(0,R),(w*.5,bead+.93*(R-bead)),(w*.86,bead+.68*(R-bead)),(w,bead+.35*(R-bead)),(w*.80,bead)]
    m.lathe(prof,RUBBER,n);rim=ALLOY if b['spokes'] else CHROME
    m.lathe([(-w*.80,bead+.004),(-w*.80,bead-.016),(-w*.45,bead-.028),(w*.45,bead-.028),(w*.80,bead-.016),(w*.80,bead+.004)],rim,n)
    m.lathe([(-.055,.020),(-.055,.046),(.055,.046),(.055,.020)],rim,18)
    for g in (-1,1):m.disc(g*.055,.004,.046,rim,18);m.lathe([(g*.066,.075 if b['kind']!='commuter' else .05),(g*.066,.16 if b['kind']=='sport' else .13)],STEEL,n) if 0 else None
    if b['kind']!='commuter':
        for g in (-1,1):m.disc(g*.066,.082,.158 if b['kind']=='sport' else .135,STEEL,40);m.disc(g*.062,.158 if b['kind']=='sport' else .135,.082,STEEL,40)
    else:
        for g in (-1,1):m.disc(g*.048,.03,.075,SILVER,24)
    if b['spokes']:
        for k in range(b['spokes']):
            for g in (-1,1):
                a=k*TAU/b['spokes'];e=a+g*.17
                m.tube([(0,.04*cos(a),.04*sin(a)),(g*.012,.13*cos(a+g*.05),.13*sin(a+g*.05)),(0,(bead-.02)*cos(e),(bead-.02)*sin(e))],[.017,.013,.015],ALLOY,7,False)
    else:
        for k in range(36 if fine else 18):
            a=k*TAU/(36 if fine else 18);g=1 if k%2 else -1;e=a+(.42 if k%4<2 else -.42);r=.0022 if fine else .003
            m.tube([(g*.040,.042*cos(a),.042*sin(a)),(0,(bead-.02)*cos(e),(bead-.02)*sin(e))],r,CHROME,4,False)
    return m
def rider(m,b):
    k=b['kind'];hx,hy=b['bar'][0],b['bar'][1];hz=b['bar'][2];py,pz=b['hip']
    neck,head,elbow,knee,foot={'sport':((0,1.235,-.10),(0,1.385,-.235),(.36,.985,-.17),(.235,.745,-.135),(.165,.385,.20)),
      'adventure':((0,1.49,.06),(0,1.690,.005),(.40,1.20,-.06),(.225,.83,-.215),(.18,.415,-.01)),
      'commuter':((0,1.35,.07),(0,1.555,.03),(.36,1.08,-.02),(.20,.70,-.225),(.155,.355,-.05))}[k]
    hip=V(0,py+.035,pz);neck=V(*neck);head=V(*head);d=neck-hip
    st=[(0,.135,.105),(.18,.150,.112),(.42,.150,.112),(.70,.180,.118),(.90,.170,.100),(1.,.085,.075)]
    n=m.n(18);rows=[];side=V(1,0,0);up=np.cross(side,d/np.linalg.norm(d))
    for t,w,h in st:
        c=hip+d*t+up*(-.045 if k=='sport' else -.02)*sin(pi*t);rows.append([c+side*w*sin(a)+up*h*cos(a) for a in np.arange(n)*TAU/n])
    R=np.array(rows);N=np.cross(np.gradient(R,axis=0),np.roll(R,-1,1)-np.roll(R,1,1));C=R.mean(1,keepdims=True);N*=np.where((N*(R-C)).sum(2,keepdims=True)<0,-1,1)
    m.grid(R,N,SUIT,True);m.poly(rows[0],SUIT);m.poly(rows[-1],SUIT)
    u=d/np.linalg.norm(d)
    # A stripe down the back in the paint of the bike.
    back=[hip+d*t+up*((-.045 if k=='sport' else -.02)*sin(pi*t)+h*1.02) for t,_,h in st[1:5]];s0=[p-side*.022 for p in back];s1=[p+side*.022 for p in back];m.grid([s0,s1],[[up]*4]*2,HELMET)
    if k=='sport':m.ball(neck-d*.17+V(0,.10,.05),(.075,.045,.11),SUIT,10)
    m.tube([neck-d*.05,head-V(0,.06,0)],.055,SUIT,10)
    m.ball(head,(.122,.140,.150),HELMET,20);f=V(0,-.01,-.03) if k!='sport' else V(0,.015,-.03)
    a0,b0=(-.95,.95);rows=[];nor=[]
    for e in np.linspace(-.22,.42,m.n(7)):
        q=[V(sin(t)*cos(e),sin(e),-cos(t)*cos(e)) for t in np.linspace(a0,b0,m.n(14))];rows.append([head+f*.2+u*V(.127,.145,.156) for u in q]);nor.append(q)
    m.grid(rows,nor,SCREEN)
    m.tube([head+V(-.09,-.105,-.075),head+V(0,-.112,-.128),head+V(.09,-.105,-.075)],.022,HELMET,8)
    for g in (-1,1):
        q=lambda p:V(g*p[0],p[1],p[2]);sh=neck-d*.14+V(g*.175,0,0);el,kn,ft=q(elbow),q(knee),q(foot);ha=V(g*(hx-.045),hy+.018,hz+.012)
        m.ball(sh,.072,HELMET,10);m.ball(el+V(g*.012,0,0),.045,HELMET,8);m.tube([sh,(sh+el)/2+V(g*.01,0,0),el],[.064,.056,.047],SLEEVE,10,False);m.ball(el,.048,SLEEVE,10)
        m.tube([el,ha+(el-ha)*.13],[.046,.034],SLEEVE,10);m.ball(ha,(.052,.034,.046),GLOVE,10)
        hp=hip+V(g*.085,-.03,.0);m.tube([hp,(hp+kn)/2,kn],[.098,.088,.064],SUIT,12);m.ball(kn+V(g*.006,0,0),.068,SUIT,10);m.ball(kn+V(g*.028,.004,-.016),.052,HELMET,8)
        m.tube([kn,(kn+ft)/2+V(0,0,.015),ft+V(0,.05,0)],[.062,.058,.045],SUIT,10);m.tube([ft+V(0,.10,.0),ft+V(0,.02,.01)],[.052,.05],BLACK,10)
        m.tube([ft+V(0,0,.045),ft+V(0,-.005,-.06),ft+V(0,-.012,-.15)],[.043,.044,.030],BLACK,10)
        m.tube([ft+V(-g*.05,-.045,-.05),ft+V(g*.045,-.045,-.05)],.011,STEEL,6)
def body(b,fine):
    m=Mesh(fine);k=b['kind'];rr,rf,zr,zf,tail=b['wheel'];hx,hy,hz=b['bar'];ay,az=b['axis'];w=b['tyre'][0]
    # Fork, yokes, bars. Everything here turns with the front wheel.
    fx=.098 if k!='commuter' else .072;thin=.017 if k=='commuter' else .022
    for g in (-1,1):
        top=V(g*fx,ay,az);foot=V(g*fx,rf-.005,zf);mid=top+(foot-top)*.48
        m.tube([top+(top-foot)*.03,mid],thin*(1.25 if k!='commuter' else .9),AMBER+0 if 0 else FORK,12);m.tube([mid,foot+V(0,-.03,0)],thin*(.9 if k!='commuter' else 1.25),GRIP if k=='sport' else FORK,12)
        if k!='commuter':m.box(foot+V(-g*.012,.10,.075),(.034,.10,.055),GRIP)
        m.tube([(g*.045,hy-.005,hz+(-.02 if k=='sport' else -.03)),(g*(hx-.12),hy,hz)],.012,FORK,8);m.tube([(g*(hx-.13),hy,hz),(g*hx,hy-.004,hz+.02)],.018,GRIP,10)
        m.tube([(g*(hx-.13),hy-.006,hz-.028),(g*(hx-.02),hy-.008,hz-.050)],.006,FORK,6)
        # Mirrors
        a=V(g*(.23 if k=='sport' else hx-.13),hy+(.09 if k=='sport' else .02),hz-(.16 if k=='sport' else .0));c=a+V(g*.075,.12 if k!='sport' else .055,-.02)
        t=GRIP if k!='sport' else BLACK;m.tube([a,c],.007,t,6);m.ball(c+V(g*.03,.01,0),(.062,.034,.018),t if k!='commuter' else FORK,12)
    m.box((0,ay-.01,az),(fx*2+.05,.028,.07),FORK);m.box((0,ay-.17,az-.072 if k!='commuter' else az-.06),(fx*2+.05,.028,.07),FORK)
    # Front mudguard, an arc round the wheel.
    A=np.linspace(-.15,1.25,m.n(12)) if k!='commuter' else np.linspace(-.9,1.35,m.n(16));rows=[];nor=[];gap=.030 if k!='adventure' else .045
    if k!='adventure':
        for a in A:
            c=V(0,rf+(rf+gap)*cos(a),zf+(rf+gap)*sin(a));u=V(0,cos(a),sin(a));ww=.066 if k=='sport' else .048
            rows.append([c+V(x*ww,0,0)-u*.030*abs(x)**3 for x in np.linspace(-1,1,m.n(9))]);nor.append([u+V(.7*x**3,0,0) for x in np.linspace(-1,1,m.n(9))])
        m.grid(rows,nor,FENDER if k=='sport' else FORK)
    # Swinging arm and dampers.
    for g in (-1,1):
        off=max(.075,w+.022);m.tube([(g*.07,.40,.16),(g*off,.385,zr*.62),(g*off,rr,zr)],[.030,.026,.024] if k!='commuter' else .014,SILVER if k!='commuter' else BLACK,10);m.tube([(g*(off-.02),rr,zr),(g*(off+.022),rr,zr)],.020,STEEL,8)
        if k=='commuter':
            m.tube([(g*.09,rr+.02,zr-.01),(g*.09,.52,zr-.09)],.020,BLACK,8);m.tube([(g*.09,.52,zr-.09),(g*.09,.70,zr-.16)],.026,CHROME,10)
    if k!='commuter':m.tube([(0,.44,.20),(0,.70,.12)],.030,RED if k=='sport' else AMBER,10)
    m.tube([(-.092,rr,zr),(-.092,.37,.12)],.010,STEEL,6)
    # Engine.
    if k=='commuter':
        m.loft([(-.28,.40,.055,.055,2.6),(-.22,.40,.075,.075,2.6),(-.06,.39,.085,.085,2.6),(.08,.38,.085,.09,2.6),(.18,.38,.07,.075,2.6)],SILVER)
        for q in range(7):m.box((0,.425,-.30-.018*q),(.13,.115,.007),STEEL)
        m.ball((.085,.37,.02),(.022,.075,.075),CHROME,14);m.ball((-.085,.37,.02),(.022,.075,.075),SILVER,14)
        m.tube([(.03,.37,-.40),(.07,.26,-.40),(.085,.22,-.20),(.085,.235,.18)],.014,CHROME,8);m.tube([(.10,.24,.16),(.11,.275,.40),(.112,.31,.70)],[.024,.032,.030],CHROME,12)
    else:
        m.loft([(-.36,.50,.13,.10,3),(-.30,.52,.165,.16,4),(-.02,.47,.18,.18,4),(.14,.43,.16,.15,3.4),(.20,.42,.11,.11,3)],BLACK)
        for g in (-1,1):m.ball((g*.165,.42,.04),(.030,.095,.095),SILVER,16);m.ball((g*.17,.52,-.18),(.02,.06,.09),STEEL,12)
        if k=='adventure':
            for q in range(6):m.box((0,.60+.018*q,-.20),(.30,.007,.20),STEEL)
        e=[(.06,.46,-.36),(.09,.30,-.40),(.09,.235,-.20),(.11,.24,.12),(.165,.40,.34)];m.tube(e,.026,STEEL,10);m.tube([(-x,y,z) for x,y,z in e[:4]]+[(.09,.25,.14)],.024,STEEL,10)
        q=[(.165,.40,.34),(.185,.50,.50),(.19,.60,.70)] if k=='sport' else [(.165,.40,.34),(.20,.62,.46),(.205,.74,.80)]
        m.tube(q,[.034,.052,.047],SILVER if k=='adventure' else CHROME,14);m.tube([q[-1],(q[-1][0],q[-1][1]+.012,q[-1][2]+.03)],.030,DARK,12)
        m.box((0,.56,-.42),(.27,.24,.030),DARK)
    # Frame rails.
    for g in (-1,1):m.tube([(g*.05,ay-.08,az+.02),(g*.15,.74,-.18),(g*.135,.52,.14),(g*.10,.40,.18)] if k!='commuter' else [(0,ay-.06,az+.03),(g*.03,.72,-.05),(g*.07,.62,.20),(g*.08,.62,.60)],[.026,.030,.028,.024] if k!='commuter' else .016,ALLOY if k=='sport' else BLACK,10)
    if k=='sport':sport(m)
    elif k=='adventure':adventure(m)
    else:commuter(m)
    # Plates, front one only on the commuter as is the custom.
    z=tail-.04;y={'sport':.66,'adventure':.80,'commuter':.60}[k];lean=V(0,.94,.34);lean/=np.linalg.norm(lean);out=np.cross(V(1,0,0),lean)
    c=V(0,y,z);h,ww=.052,.115
    m.poly([c+V(1,0,0)*a*ww+lean*e*h-out*.004 for a,e in ((-1,-1),(1,-1),(1,1),(-1,1))],ENAMEL);m.text(b['plate'].replace(' ',''),c,.050,DARK,V(.80,0,0),lean)
    m.tube([(0,y+.03,z-.01),(0,y+.10,z-.13)],.012,BLACK,6)
    rider(m,b);return m
def lamps_rear(m,y,z,w,h=.022):
    m.box((0,y,z),(w*2,h*1.7,.02),RED);m.box((0,y+h*.35,z+.012),(w*1.8,h*.42,.006),TAIL);m.box((0,y-h*.4,z+.012),(w*1.5,h*.5,.006),STOP)
def sport(m):
    # Nose with a pointed arch over the intake, flanks open behind the wheel.
    m.loft([(-.945,.865,.035,.030,2.2),(-.90,.880,.105,.075,2.4),(-.80,.905,.175,.120,2.6),(-.66,.915,.215,.150,2.8),(-.54,.905,.225,.150,3.)],BODY,26)
    for g in (-1,1):
        P=[(-.70,.86,.70),(-.55,.83,.52),(-.40,.80,.36),(-.22,.76,.30),(-.04,.68,.31),(.10,.58,.36)];rows=[];nor=[]
        for z,t,l in P:
            r=[];q=[]
            for u in np.linspace(0,1,m.n(9)):
                y=t+(l-t)*u;x=.205+.035*sin(pi*min(1,u*1.15))-.085*smooth(.55,1,u)-.05*smooth(-.45,-.72,z)-.03*smooth(-.1,.12,z);r.append(V(g*x,y,z))
            rows.append(r)
        R=np.array(rows);N=np.cross(np.gradient(R,axis=0),np.gradient(R,axis=1));N*=np.where(N[...,:1]*g<0,-1,1);m.grid(R,N,BODY)
        inner=R-np.array([g*.012,0,0]);m.grid(inner,-N,DARK)
        # Dark vent with three louvres, and a wing like a small canard.
        for q in range(3):m.tube([(g*.243,.70-.075*q,-.40+.03*q),(g*.246,.67-.075*q,-.27+.03*q)],.010,BLACK,6)
        m.poly([(g*.225,.80,-.72),(g*.300,.775,-.68),(g*.302,.775,-.60),(g*.225,.80,-.58)],BLACK);m.poly([(g*.300,.775,-.68),(g*.302,.70,-.665),(g*.302,.70,-.61),(g*.302,.775,-.60)],BLACK)
        m.tube([(g*.040,.898,-.930),(g*.095,.915,-.893),(g*.150,.930,-.842)],[.011,.017,.010],LAMP,8);m.tube([(g*.030,.872,-.938),(g*.10,.885,-.902),(g*.160,.900,-.846)],[.012,.016,.010],BLACK,8);m.tube([(g*.045,.835,-.925),(g*.10,.825,-.885)],.014,BLACK,8)
        m.tube([(g*.09,.80,.72),(g*.15,.805,.75)],.008,BLACK,6);m.ball((g*.165,.806,.752),(.022,.014,.014),AMBER,8)
    # Belly pan.
    m.loft([(-.44,.335,.09,.05,2.4),(-.30,.300,.135,.085,2.6),(-.05,.285,.14,.09,2.6),(.16,.295,.10,.06,2.4),(.22,.30,.05,.03,2.2)],BODY,18)
    m.loft([(-.84,.985,.075,.02,2),(-.72,1.055,.135,.045,2),(-.58,1.120,.165,.065,2),(-.46,1.150,.160,.060,2)],SCREEN,16,(-.27,.27))
    m.box((0,1.0,-.50),(.17,.075,.018),BLACK);m.box((0,1.0,-.489),(.135,.052,.004),BLUE)
    m.loft([(-.44,.93,.09,.05,2.4),(-.36,.965,.155,.085,2.6),(-.18,.965,.175,.105,2.8),(.0,.90,.150,.105,2.8),(.13,.835,.105,.075,2.6)],BODY,24);m.ball((0,1.066,-.22),(.032,.010,.032),CHROME,12)
    m.loft([(.10,.835,.10,.040,2.6),(.24,.835,.135,.040,2.8),(.40,.862,.125,.036,2.8),(.47,.890,.10,.040,2.6)],TRIM,18)
    m.loft([(.36,.845,.10,.045,2.4),(.50,.905,.115,.060,2.4),(.70,.965,.085,.048,2.4),(.90,1.015,.040,.022,2.2)],BODY,20);m.loft([(.20,.73,.09,.06,3),(.50,.80,.085,.05,3),(.78,.90,.05,.035,3)],BLACK,14)
    lamps_rear(m,.968,.905,.050)
def adventure(m):
    # Beak, screen, tall tank, two-up seat and three aluminium boxes.
    m.loft([(-1.03,.93,.035,.010,2.2),(-.86,.975,.085,.020,2.4),(-.68,1.0,.115,.035,2.6),(-.50,1.02,.12,.05,2.6)],BODY,16)
    m.loft([(-.72,1.115,.09,.07,2.4),(-.64,1.13,.145,.105,2.8),(-.52,1.12,.15,.105,2.8)],BODY,20)
    for g in (-1,1):
        m.ball((g*.066,1.12,-.715),(.052,.052,.025),LAMP,14);m.ball((g*.066,1.12,-.705),(.062,.062,.022),CHROME,14)
        m.loft([(-.50,.92,.022,.14,2.6,g*.20),(-.30,.88,.040,.17,2.6,g*.205),(-.08,.86,.030,.12,2.6,g*.185)],BODY,16)
        m.tube([(g*.19,.40,-.36),(g*.235,.62,-.36),(g*.22,.82,-.34)],.014,STEEL,8);m.tube([(g*.19,.40,-.36),(g*.215,.36,-.08)],.014,STEEL,8);m.box((g*.235,.70,-.375),(.06,.06,.045),BLACK);m.box((g*.235,.70,-.40),(.046,.046,.006),LAMP)
        m.box((g*.335,.72,.62),(.20,.33,.40),SILVER);m.box((g*.335,.892,.62),(.21,.024,.41),STEEL)
        for y in (.62,.80):m.box((g*.437,y,.62),(.006,.018,.40),STEEL)
        m.tube([(g*.10,.90,.50),(g*.235,.86,.55)],.011,BLACK,6);m.ball((g*.205,.99,.80),(.022,.016,.016),AMBER,8)
    m.loft([(-.66,1.20,.10,.03,2),(-.56,1.34,.145,.06,2),(-.46,1.46,.15,.07,2)],SCREEN,16,(-.27,.27));m.box((0,1.20,-.45),(.16,.10,.018),BLACK);m.box((0,1.20,-.439),(.13,.075,.004),BLUE)
    m.loft([(-.40,1.0,.10,.06,2.4),(-.30,1.03,.17,.105,2.6),(-.12,1.02,.18,.12,2.8),(.04,.95,.13,.10,2.8),(.12,.92,.10,.07,2.6)],BODY,24)
    m.loft([(.02,.925,.10,.045,2.8),(.20,.925,.14,.045,3),(.34,.96,.145,.045,3),(.62,.975,.12,.040,3),(.70,.975,.08,.03,2.6)],TRIM,18);m.loft([(.10,.80,.09,.07,3),(.45,.86,.09,.06,3),(.80,.92,.06,.035,3)],BLACK,14)
    m.box((0,1.0,.80),(.24,.018,.28),BLACK);m.box((0,1.155,.84),(.40,.29,.33),SILVER);m.box((0,1.31,.84),(.41,.024,.34),STEEL)
    lamps_rear(m,.93,.955,.055)
def commuter(m):
    # The small bike every street knows: round lamp, slim tank, long seat, chrome.
    m.ball((0,.905,-.475),(.080,.080,.075),BODY,18);m.ball((0,.905,-.515),(.070,.070,.050),LAMP,18);m.tube([(0,.905,-.528),(0,.905,-.518)],.076,CHROME,18,False)
    m.ball((0,1.0,-.43),(.052,.030,.045),BLACK,12);m.box((0,1.027,-.42),(.05,.004,.05),ENAMEL)
    m.loft([(-.34,.80,.045,.04,2.2),(-.25,.825,.100,.085,2.4),(-.08,.82,.110,.090,2.6),(.05,.785,.075,.065,2.4)],BODY,22);m.ball((0,.915,-.17),(.026,.010,.026),CHROME,10)
    for g in (-1,1):
        m.loft([(-.24,.815,.008,.030,2.4,g*.103),(-.10,.815,.008,.034,2.4,g*.110),(.0,.80,.006,.020,2.4,g*.092)],CHROME,10)
        m.loft([(.02,.60,.018,.075,2.6,g*.085),(.14,.60,.026,.095,2.6,g*.09),(.27,.61,.016,.06,2.6,g*.085)],BODY,14)
        for z in (-.50,.70):m.tube([(g*.05,.86 if z<0 else .72,z*.9),(g*.115,.86 if z<0 else .72,z*.9)],.007,CHROME,6);m.ball((g*.135,.86 if z<0 else .72,z*.9),(.028,.028,.022),AMBER,10)
    m.loft([(.0,.805,.085,.035,2.8),(.12,.80,.125,.040,3),(.40,.815,.125,.040,3),(.62,.83,.105,.036,2.8),(.67,.83,.07,.025,2.4)],TRIM,18);m.loft([(.01,.768,.09,.008,2.4),(.40,.775,.13,.008,2.4),(.66,.795,.10,.008,2.4)],CHROME,12)
    rows=[];nor=[];r=.330
    for a in np.linspace(-1.1,1.35,m.n(16)):
        u=V(0,cos(a),sin(a));c=V(0,.292,.615)+u*r;q=np.linspace(-1,1,m.n(9));rows.append([c+V(x*.055,0,0)-u*.03*abs(x)**3 for x in q]);nor.append([u+V(.7*x**3,0,0) for x in q])
    m.grid(rows,nor,CHROME)
    m.tube([(-.10,.80,.52),(-.10,.86,.74),(.10,.86,.74),(.10,.80,.52)],.010,CHROME,8)
    # Truck-art tail: a painted panel with a star.
    lamps_rear(m,.70,.885,.045,.028);m.tube([(0,.70,.875),(0,.64,.80)],.018,CHROME,8)
def smooth(a,b,x):
    t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t)
if __name__=='__main__':
    for key,b in BIKES.items():
        for fine in (True,False):
            B,W=body(b,fine),wheel(b,fine);rr,rf,zr,zf,tail=b['wheel'];d=struct.pack('<4s6f',b'STR1',0,rr,rf,zr,zf,tail)+B.pack()+W.pack(False)
            (OUT/f"{key}{'' if fine else '-lite'}.car").write_bytes(d);P=np.array([v[0] for v in B.v]);print(key,b['name'],'full' if fine else 'lite',len(B.i)+2*len(W.i),'triangles',P.min(0).round(2),P.max(0).round(2))
