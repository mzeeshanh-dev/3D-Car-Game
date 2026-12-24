"""Shahrah garage. Six original bodies on the Bodywork panel toolkit.

    python art/garage.py            (with the bpy module), or
    blender -b --factory-startup --python art/garage.py
    options after "--":  dry, blend, and any of 6 to 11 to pick a model

    6  Toofan 440   muscle coupe      7  Markhor RX       rally hatchback
    8  Ravi 300    saloon            9  Pahari 4x4     off-road SUV
   10  Zarb W16    hypercar         11  Khyber V8      luxury SUV

Run art/badges.py <n> afterwards for the plates. Motorbikes: art/bikes.py.

Writes public/models/<n>.car (garage and player) and <n>-lite.car (traffic,
rivals, reflections). Axes: X across, +Y forward, Z up, metres.
"""
from pathlib import Path
SOURCE=(Path(__file__).resolve().parent/'bodywork.py').read_text(encoding='utf8')
def patch(a,b):
    global SOURCE
    assert SOURCE.count(a)==1,(SOURCE.count(a),a)
    SOURCE=SOURCE.replace(a,b)
patch("if 'validate' in ARGS:validate()\nelse:main()\n",'')
patch("z=(.428,.457,.475)[body.i] if rear else (.389,.426,.398)[body.i]",'z=body.plate[0] if rear else body.plate[1]')
patch("text=('LV731SG','RQ825LP','BF084VE')[body.i]",'text=body.reg')
patch("y=(.662,.753,.677)[body.i]\n    z=(1.092,1.175,1.156)[body.i]",'y,z=body.mirror')
patch("x,z=(front+.516,.642) if i!=1 else (front+.547,.727)",'x,z=front+body.marker[0],body.marker[1]')
patch("filler=(-1.566,.879) if i!=1 else (-1.683,.949)",'filler=body.filler')
patch("    assert np.all(nonzero) and not np.any(bad|flip)\n    kept=packed\n",
"""    good=nonzero&~bad
    # A twisted quad can fold against its averaged normal: light it flat.
    fold=flip&good
    assert fold.sum()<=16,Counter(codes[fold].tolist())
    flat=area[fold]/np.linalg.norm(area[fold],axis=1,keepdims=True)
    packed[np.repeat(fold,3),3:6]=np.rint(np.repeat(flat,3,axis=0)*32000)
    assert (~good).sum()<=.01*len(good),'too many slivers'
    kept=packed[np.repeat(good,3)]
""")
exec(compile(SOURCE,'bodywork.py','exec'))

CARS={
 6:dict(name='Toofan 440',style=0,paint=(.42,.05,.02),header=(.838,.352,.345,1.30,-1.45,2.42),nose=2.40,
   width=.985,sill=.182,gap=.052,roof=1.352,glass=(-1.74,-1.02,.02,.72),slope=.225,shoulder=.082,round=.088,crown=.038,
   pillars=(-1.50,-1.43,-1.12,-1.06,-1.0,-.96,-.66,-.60,-.54,-.50,.50,.60),
   rise=((-1,.955),(-2.0,.985),(-1.45,1.004),(-1.05,.985),(-.35,.935),(.72,.948),(1.45,.935),(1.95,.898),(2.2,.868),(1,.835)),
   sweep=((-1,.90),(-2.1,.945),(-1.5,.982),(-1.05,.972),(-.35,.935),(.5,.938),(1.1,.962),(1.5,.972),(1.95,.95),(2.2,.915),(1,.87)),
   flare=.018,rocker=.05,recess=.02,doors=(.62,-.62,None),plate=(.50,.405),reg='KS440VA'.replace('K','F'),mirror=(.50,1.03),marker=(.60,.60),filler=(-1.52,.86),
   tyre=(.138,.225),spokes=(5,.030,.052,0)),
 7:dict(name='Markhor RX',style=0,paint=(.03,.09,.34),header=(.832,.334,.334,1.24,-1.29,2.02),nose=2.07,
   width=.965,sill=.205,gap=.062,roof=1.432,glass=(-1.93,-1.55,.13,.90),slope=.185,shoulder=.066,round=.076,crown=.040,
   pillars=(-1.66,-1.59,-1.20,-1.13,-1.05,-1.01,-.44,-.39,-.31,-.27,.68,.77),
   rise=((-1,.965),(-1.7,1.01),(-1.25,1.005),(-.5,.972),(.4,.955),(.90,.945),(1.3,.915),(1.7,.855),(1,.775)),
   sweep=((-1,.885),(-1.7,.925),(-1.24,.945),(-.75,.918),(-.1,.905),(.6,.912),(1.29,.945),(1.7,.92),(1,.845)),
   flare=.046,rocker=.03,recess=.016,doors=(.70,-.35,-.92),plate=(.455,.37),reg='RA718RC',mirror=(.63,1.07),marker=(.52,.64),filler=(-1.52,.86),
   tyre=(.124,.236),spokes=(8,.020,.030,1)),
 8:dict(name='Ravi 300',style=0,paint=(.10,.13,.16),header=(.806,.346,.346,1.48,-1.42,2.44),nose=2.38,
   width=.948,sill=.178,gap=.052,roof=1.448,glass=(-1.92,-1.16,.14,1.00),slope=.205,shoulder=.074,round=.082,crown=.040,
   pillars=(-1.60,-1.53,-1.24,-1.17,-1.10,-1.06,-.40,-.345,-.27,-.23,.74,.84),
   rise=((-1,.975),(-2.1,1.032),(-1.5,1.035),(-.9,1.004),(0.,.972),(1.0,.955),(1.45,.925),(1.95,.852),(2.2,.80),(1,.755)),
   sweep=((-1,.845),(-2.1,.905),(-1.5,.934),(-.8,.922),(0.,.915),(.8,.922),(1.42,.934),(1.95,.905),(2.2,.86),(1,.79)),
   flare=.008,rocker=.045,recess=.017,doors=(.78,-.31,-1.02),plate=(.60,.40),reg='AL300BR',mirror=(.70,1.085),marker=(.58,.62),filler=(-1.62,.86),
   tyre=(.120,.244),spokes=(10,.014,.022,0)),
 9:dict(name='Pahari 4x4',style=1,paint=(.13,.16,.09),header=(.872,.405,.405,1.43,-1.45,2.34),nose=2.30,
   width=1.015,sill=.335,gap=.078,roof=1.828,glass=(-2.24,-2.09,.44,.86),slope=.125,shoulder=.066,round=.074,crown=.040,
   pillars=(-2.0,-1.93,-1.27,-1.20,-1.12,-1.08,-.40,-.355,-.275,-.23,.66,.755),
   rise=((-1,1.235),(-1.9,1.25),(-1.0,1.235),(0.,1.215),(.86,1.205),(1.4,1.19),(1.9,1.165),(1,1.115)),
   sweep=((-1,.945),(-1.9,.965),(-1.4,.975),(-.8,.958),(0.,.952),(.8,.958),(1.45,.975),(1.9,.965),(1,.93)),
   flare=.034,rocker=.02,recess=.012,doors=(.72,-.315,-.86),plate=(.66,.60),reg='RB4004V',mirror=(.70,1.31),marker=(.63,.93),filler=(-1.70,1.08),
   tyre=(.146,.232),spokes=(6,.034,.052,0)),
 10:dict(name='Zarb W16',style=0,paint=(.02,.06,.22),header=(.890,.362,.352,1.40,-1.34,2.30),nose=2.26,
   width=1.018,sill=.150,gap=.046,roof=1.212,glass=(-1.66,-.62,.26,1.12),slope=.235,shoulder=.088,round=.096,crown=.044,
   pillars=(-1.22,-1.16,-.94,-.88,-.82,-.78,-.50,-.44,-.38,-.34,.80,.90),
   rise=((-1,.865),(-1.95,.915),(-1.4,.955),(-.9,.945),(-.2,.862),(.7,.846),(1.34,.858),(1.8,.752),(2.05,.672),(1,.585)),
   sweep=((-1,.935),(-1.95,.985),(-1.4,1.010),(-.9,.985),(-.25,.950),(.6,.952),(1.34,.996),(1.8,.958),(2.05,.905),(1,.80)),
   flare=.020,rocker=.055,recess=.034,doors=(.78,-.52,None),plate=(.455,.32),reg='LV731SG',mirror=(.70,.985),marker=(.58,.50),filler=(-1.30,.80),
   tyre=(.150,.258),spokes=(10,.020,.030,1)),
 11:dict(name='Khyber V8',style=1,paint=(.60,.58,.52),header=(.862,.392,.392,1.50,-1.48,2.44),nose=2.42,
   width=1.0,sill=.285,gap=.066,roof=1.742,glass=(-2.26,-1.98,.36,1.02),slope=.165,shoulder=.080,round=.086,crown=.044,
   pillars=(-1.94,-1.87,-1.29,-1.22,-1.14,-1.10,-.42,-.37,-.285,-.24,.74,.84),
   rise=((-1,1.13),(-2.0,1.165),(-1.0,1.135),(0.,1.10),(1.02,1.075),(1.5,1.055),(2.0,1.01),(1,.935)),
   sweep=((-1,.925),(-2.0,.958),(-1.5,.972),(-.8,.955),(0.,.945),(.8,.952),(1.48,.972),(2.0,.955),(1,.90)),
   flare=.022,rocker=.030,recess=.018,doors=(.78,-.32,-.98),plate=(.80,.46),reg='RB4004V',mirror=(.74,1.20),marker=(.62,.80),filler=(-1.72,1.0),
   tyre=(.142,.262),spokes=(12,.014,.024,0)),
}

class Pressing(Stamp):
    """Stamp with its tables taken from a car definition."""
    def __init__(self,car,fine):
        c=self.car=car;self.i=c['style'];self.fine=fine
        self.hub,self.wr,self.wf,rear,front,tail=c['header']
        self.axes=((-rear,self.wr),(-front,self.wf))
        self.low=-tail+.048;self.high=c['nose']-.045
        for k in ('width','sill','gap','roof','shoulder','round','crown','pillars','plate','reg','mirror','marker','filler'):setattr(self,k,c[k])
        self.side_slope=c['slope']
        self.r0,self.r1,self.f1,self.f0=c['glass']
        def ends(t):return [(self.low if y==-1 and j==0 else self.high if j==len(t)-1 else y,v) for j,(y,v) in enumerate(t)]
        self.rise=ends(c['rise']);self.sweep=ends(c['sweep'])
        self.side_steps=(0.,.042,.104,.21,.321,.46,.61,.70,.785,.86,.927,1.) if fine else (0.,.042,.104,.321,.61,.785,.927,1.)
        self.window_steps=(0.,.051,.078,.19,.304,.46,.626,.75,.853,.913,.945,1.) if fine else (0.,.051,.078,.304,.626,.853,.913,.945,1.)
        d=(.12,.24,.36,.51,.656,.782,.87,.919,.962,1.) if fine else (.36,.656,.782,.919,.962,1.)
        self.deck_steps=tuple(-x for x in d[::-1])+(0.,)+d
        self.stations=self.knots();self.make()
    def knots(self):
        rows=super().knots()
        if not self.fine:return rows
        out=[]
        for a,b in zip(rows,rows[1:]):
            out.append(a)
            if b-a>.05:out.extend(seq(a,b,2 if b-a<.1 else 3)[1:-1])
        return out+[rows[-1]]
    def rail(self,y):return self.roof-self.crown-.026*((y-.5*(self.r1+self.f1))/1.4)**2
    def outer(self,y,h):
        c=self.car
        d=curve(y,self.rise)-self.round
        radius=min(sqrt((y-a)**2+max(0.,h-r)**2)-r-self.gap for a,r in self.axes)
        flare=smooth(.15,.012,radius)
        t=clamp((h-self.sill)/(d-self.sill))
        width=curve(y,self.sweep)-c['recess']*sin(t*pi)**2-.012*t**9
        return min(self.width,width+c['flare']*flare-c['rocker']*smooth(.3,0.,t)*(1-.86*flare))
    def glass_finish(self,y,j):
        n=len(self.window_steps)-1
        a,b,c,d,e,f,g,h,i,k,l,m=self.pillars
        if not a<y<m or j==0 or j==n-1:return BODY
        if j==1:return BLACK if self.i==1 else CHROME if self.car['name'][0] in 'KA' else BLACK
        if j==n-2:return BLACK
        if b<y<c or f<y<g or k<y<l:return GLASS
        if d<y<e:return BODY
        return BLACK
    def canopy_finish(self,y,u):
        for a,b in ((self.r0,self.r1),(self.f1,self.f0)):
            if a<y<b:return BODY if u>.966 else BLACK if u>.925 else GLASS
        return BODY
    def cap(self,part,y):
        # Fan the closing plate over whatever deck resolution is in use.
        side=self.door(1,y);n=self.deck_steps;d=curve(y,self.rise);last=None
        third=[0]+[min(range(len(n)),key=lambda q:abs(n[q]-t)) for t in (-.656,.656)]+[len(n)-1]
        for i,(w,_,z) in enumerate(side):
            row=[self.warp(u*w,y,z+(1.-abs(u)**2.5)*.019*smooth(d-self.round,d,z)) for u in n]
            if last:
                if i==1:
                    for a,b in zip(third,third[1:]):part.face([last[a],last[b],*row[a:b+1][::-1]],TRIM)
                else:part.skin(last,row,BODY)
            last=row

def closures(body,s,side):
    part=Part('11 · '+('Left' if s<0 else 'Right')+' closures')
    front,mid,rear=body.car['doors'];z0=body.sill+.1
    waist=lambda y:curve(y,body.rise)-.014
    def seam(p):strip(part,side,p,.008,DARK,.007)
    cut=[(front,waist(front)),(front+.004,waist(front)-.2),(front-.03,z0+.12),(front-.09,z0),(mid,z0)]
    seam(cut);seam([(mid,waist(mid)),(mid-.004,waist(mid)-.25),(mid,z0+.1),(mid,z0)])
    grips=[front-.98 if rear is None else mid+.13]
    if rear is not None:
        y,r=body.axes[0];a=r+body.gap+.05
        path=[(mid,z0),(y+a+.05,z0)] if y+a+.05<mid-.1 else [(mid,z0)]
        path+=[(y+a*cos(t),r+a*sin(t)) for t in seq(.12,1.05,6)]+[(rear,waist(rear))]
        path=[p for p in path if p[1]>body.sill+.06]
        seam(path);grips.append(rear+.14)
    for y in grips:
        z=waist(y)-.10
        flange(part,side,rect(y,z,.19,.036,.015,1),BLACK,.010)
        flange(part,side,rect(y,z+.006,.17,.021,.009,1),CHROME if body.car['name'][0]=='K' else BODY,.026,STEEL,.02)
    foot=[(y,body.sill+.05) for y in seq(-.72,.68,9)]
    strip(part,side,foot,.05,TRIM,.009)
    if body.i==1:
        # Tubular side step on two brackets, clear of the sill.
        x=s*(body.width+.005)
        beam(part,(x,-.80,body.sill-.02),(x,.80,body.sill-.02),.075,.05,TRIM)
        for y in (-.6,.6):beam(part,(s*.86,y,body.sill+.03),(x,y,body.sill-.02),.05,.03,BLACK)
    part.build(False)
    mirrors(body,s,side)

def cowl(body):
    top=Surface(body,2);part=Part('13 · Cowling')
    for s in (-1,1):
        rail=[(s*mix(.66,.55,t),mix(body.f0+.03,body.high-.15,t)) for t in seq(0,1,14)]
        strip(part,top,rail,.008,DARK,.005)
    strip(part,top,[(u*.62,body.f0-.02+.035*(1-u*u)) for u in seq(-1,1,13)],.045,BLACK,.008)
    for x in (-.31,.26):wiper(top,part,x,body.f0-.07,.56,-.037)
    part.build(False)
    return top

def lamps_round(part,face,s,x,z,r,depth=.02):
    optics(part,face,s*x,z,r,r,((1.12,CHROME,-.004),(1.10,CHROME,.012),(1.0,BLACK,.014),(.93,STEEL,.02),(.72,GLASS,.026),(.55,LAMP,.03)),depth-.01,20,1.)

def toofan(body,nose,tail):
    g=Part('20 · Grille')
    panel(g,nose,[(.70,.60,.0),(.735,.66,.0),(.735,.73,.0),(.70,.79,-.004)],BLACK,.016,18)
    for j in range(4):horizontal(g,nose,.36,.632+.042*j,0,.008,STEEL,.021)
    for w,z in ((.74,.592),(.71,.799)):horizontal(g,nose,w,z,0,.016,CHROME,.026,18)
    shield(g,nose,0,.697,.05,.03)
    g.build(False)
    l=Part('21 · Twin headlamps')
    for s in (-1,1):
        for x in (.465,.62):lamps_round(l,nose,s,x,.695,.062,.026)
        flange(l,nose,rect(s*.62,.50,.15,.045,.012,1),AMBER,.02,BLACK,.02)
    l.build()
    b=Part('22 · Front bumper and air dam')
    panel(b,nose,[(.80,.52,.0),(.83,.55,.0),(.80,.575,.0)],[CHROME,CHROME],.034,18)
    panel(b,nose,[(.70,.245,.006),(.74,.30,.004),(.70,.34,.0)],BLACK,.014,14)
    b.build()
    r=Part('30 · Tail panel')
    panel(r,tail,[(.76,.70,0),(.79,.75,0),(.79,.82,0),(.76,.86,0)],BLACK,.013,18)
    for s in (-1,1):
        for k in range(3):
            x=s*(.40+.145*k)
            flange(r,tail,rect(x,.78,.118,.098,.012,1),RED,.026,CHROME,.018)
            flange(r,tail,rect(x,.80,.096,.03,.008,1),TAIL,.029)
            flange(r,tail,rect(x,.762,.096,.028,.008,1),STOP,.029)
        flange(r,tail,rect(s*.27,.78,.07,.07,.012,1),LAMP,.026,CHROME,.018)
    shield(r,tail,0,.782,.045,.026)
    r.build()
    v=Part('31 · Rear bumper')
    panel(v,tail,[(.80,.585,0),(.83,.615,0),(.80,.65,0)],[CHROME,CHROME],.034,18)
    panel(v,tail,[(.70,.22,.008),(.74,.29,.004),(.72,.35,.0)],BLACK,.012,14)
    for s in (-1,1):
        for x in (.44,.55):pipe(v,tail,s,x,.27,.043,.036)
    v.build()
    top=cowl(body)
    e=Part('15 · Bonnet scoop, stripes and spoiler')
    old=None
    for y in seq(1.02,1.62,10):
        q=(y-1.02)/.6;h=.062*smooth(0,.75,q)*smooth(1.06,.93,q)+.002;w=mix(.17,.24,q)
        row=[top(-w,y,-.01),top(-w*.82,y,h),top(0,y,h*1.08),top(w*.82,y,h),top(w,y,-.01)]
        if old:e.skin(old,row,BODY)
        old=row
    # Front mouth of the scoop.
    y=1.56;e.face([top(-.19,y+.062,.008),top(.19,y+.062,.008),top(.175,y+.05,.05),top(-.175,y+.05,.05)][::-1],BLACK)
    old=None
    for u in seq(-1,1,18):
        x=u*.80;y=-2.24+.045*u*u;z=top(x*.98,y+.05)[2]
        row=[(x,y+.10,z-.01),(x,y+.02,z+.05),(x,y-.045,z+.075),(x,y-.05,z+.055),(x,y+.02,z-.012)]
        if old:e.skin(old,row,[BODY,BODY,BLACK,BODY],loop=False)
        else:e.face(row,BODY,True)
        old=row
    e.face(old,BODY)
    e.build(sharp=.7)

def markhor(body,nose,tail):
    g=Part('20 · Intakes')
    panel(g,nose,[(.46,.60,.006),(.49,.64,.006),(.44,.685,.002)],BLACK,.016,12)
    panel(g,nose,[(.50,.265,.004),(.52,.36,.004),(.46,.50,.0)],BLACK,.016,14)
    for j in range(5):horizontal(g,nose,.47,.295+.042*j,.003,.007,STEEL,.020)
    horizontal(g,nose,.45,.642,.006,.012,RED,.024)
    for s in (-1,1):flange(g,nose,rect(s*.67,.40,.13,.13,.02,1),BLACK,.018,TRIM,.02)
    shield(g,nose,0,.645,.045,.03)
    g.build(False)
    l=Part('21 · Headlamps and rally pod')
    for s in (-1,1):
        ribbon(l,nose,s,[(.52,.60,.672),(.60,.592,.694),(.70,.60,.708),(.775,.63,.706)],GLASS,.02,BLACK)
        for x in (.595,.69):cartridge(l,nose,s*x,.648,.026,.026,1.1)
        strip(l,nose,[(s*x,z) for x,z in ((.54,.612),(.63,.606),(.74,.628))],.011,LAMP,.03)
        for x in (.13,.36):lamps_round(l,nose,s,x,.545,.078,.07)
    l.build()
    c=Part('22 · Splitter')
    panel(c,nose,[(.72,.205,.012),(.77,.235,.01),(.75,.262,.006)],[TRIM,RED],.03,18)
    c.build()
    r=Part('30 · Tailgate')
    panel(r,tail,[(.42,.70,.0),(.44,.75,.0),(.42,.80,.0)],BLACK,.013,12)
    for s in (-1,1):
        ribbon(r,tail,s,[(.50,.68,.84),(.60,.67,.87),(.70,.69,.885),(.765,.74,.875)],RED,.02,BLACK)
        strip(r,tail,[(s*x,z) for x,z in ((.53,.70),(.62,.695),(.72,.735),(.72,.845),(.60,.845))],.015,TAIL,.028)
        flange(r,tail,rect(s*.63,.79,.11,.03,.008,1),STOP,.029)
        flange(r,tail,rect(s*.585,.735,.05,.025,.006,1),LAMP,.029)
    r.build()
    v=Part('31 · Diffuser')
    panel(v,tail,[(.66,.215,.01),(.74,.28,.01),(.72,.36,.004)],TRIM,.016,16)
    for s in (-1,1):
        pipe(v,tail,s,.50,.29,.055,.045)
        for x in (.10,.25):flange(v,tail,rect(s*x,.27,.012,.10),ALLOY,.03,STEEL,.014)
    v.build()
    top=cowl(body)
    w=Part('15 · Roof wing and intake')
    z=body.roof+.10;y0=body.r1-.10
    old=None
    for u in seq(-1,1,20):
        x=u*.67
        row=[(x,y0+.15,z-.012),(x,y0+.10,z+.010),(x,y0-.09,z+.034),(x,y0-.10,z+.024),(x,y0+.08,z-.022)]
        if old:w.skin(old,row,[BODY,BODY,BLACK,BLACK,BLACK],loop=True)
        else:w.face(row,BODY,True)
        old=row
    w.face(old,BODY)
    for s in (-1,1):
        block(w,(s*.676,y0+.02,z-.02),(.014,.30,.13),BLACK)
        block(w,(s*.34,y0+.10,(z+body.roof)*.5-.03),(.018,.13,.13),BLACK)
    old=None
    for y in seq(-.42,-.02,7):
        q=(y+.42)/.4;h=.075*smooth(0,.8,q)+.002;b=mix(.10,.15,q)
        row=[top(-b,y,-.01),top(-b*.85,y,h),top(b*.85,y,h),top(b,y,-.01)]
        if old:w.skin(old,row,BODY)
        old=row
    w.face(old,BLACK)
    w.build(sharp=.7)
    f=Part('16 · Mud flaps')
    for y,r in body.axes:
        for s in (-1,1):block(f,(s*(body.hub+.0),y-r-body.gap-.028,.235),(.235,.012,.25),RED)
    f.build(False)

def ravi(body,nose,tail):
    g=Part('20 · Grille')
    panel(g,nose,[(.34,.50,.004),(.375,.56,.004),(.39,.64,.002),(.36,.70,.0)],BLACK,.016,14)
    for k in range(-7,8):
        x=k*.046;strip(g,nose,[(x,.515),(x*1.05,.60),(x*1.0,.688)],.010,CHROME,.022)
    for s in (-1,1):strip(g,nose,[(s*x,z) for x,z in ((0,.492),(.33,.496),(.378,.56),(.395,.64),(.365,.706),(0,.712))],.014,CHROME,.026)
    panel(g,nose,[(.60,.235,.008),(.64,.275,.008),(.58,.335,.004)],BLACK,.014,16)
    shield(g,nose,0,.60,.046,.032)
    g.build(False)
    l=Part('21 · Headlamps')
    for s in (-1,1):
        ribbon(l,nose,s,[(.435,.635,.70),(.53,.618,.715),(.64,.622,.728),(.735,.65,.732)],GLASS,.02,BLACK)
        for x in (.52,.61):cartridge(l,nose,s*x,.668,.024,.026,1.2)
        strip(l,nose,[(s*x,z) for x,z in ((.45,.645),(.55,.63),(.66,.638),(.725,.66))],.010,LAMP,.03)
        flange(l,nose,rect(s*.64,.37,.12,.05,.015,1),BLACK,.018,CHROME,.018)
        flange(l,nose,rect(s*.64,.37,.09,.022,.008,1),LAMP,.021)
    l.build()
    r=Part('30 · Tail lamps')
    for s in (-1,1):
        ribbon(r,tail,s,[(.36,.78,.86),(.50,.775,.875),(.64,.785,.89),(.75,.82,.888)],RED,.02,BLACK)
        strip(r,tail,[(s*x,z) for x,z in ((.38,.845),(.52,.856),(.66,.868),(.73,.868))],.014,TAIL,.028)
        strip(r,tail,[(s*x,z) for x,z in ((.40,.805),(.52,.803),(.66,.814))],.016,STOP,.028)
        flange(r,tail,rect(s*.43,.825,.06,.012),LAMP,.03)
    horizontal(r,tail,.34,.868,.0,.012,CHROME,.022)
    shield(r,tail,0,.80,.042,.024)
    r.build()
    v=Part('31 · Valance')
    panel(v,tail,[(.62,.22,.010),(.70,.28,.008),(.68,.345,.004)],TRIM,.014,16)
    horizontal(v,tail,.66,.36,.004,.010,CHROME,.02,14)
    for s in (-1,1):pipe(v,tail,s,.50,.285,.075,.035,True)
    v.build()
    top=cowl(body)
    a=Part('15 · Aerial and boot lip')
    y=body.r1+.10;block(a,top(0,y,-.002),(.07,.13,.024),BLACK);beam(a,top(0,y-.03,.006),top(0,y+.02,.055),.036,.03,BODY)
    for s in (-1,1):strip(a,top,[(s*.66,q) for q in seq(body.r0-.03,body.low+.16,8)],.008,DARK,.005)
    old=None
    for u in seq(-1,1,14):
        x=u*.66;q=body.low+.10+.03*u*u;z=top(x,q)[2]
        row=[(x,q+.07,z-.006),(x,q+.01,z+.016),(x,q-.02,z+.02),(x,q-.015,z-.01)]
        if old:a.skin(old,row,BODY)
        old=row
    a.build(sharp=.7)

def pahari(body,nose,tail):
    g=Part('20 · Grille')
    panel(g,nose,[(.50,.77,.0),(.52,.84,.0),(.52,.96,.0),(.49,1.02,.0)],BLACK,.018,14)
    for k in range(-3,4):flange(g,nose,rect(k*.125,.895,.062,.20,.02,1),DARK,.024,BODY,.022)
    horizontal(g,nose,.52,1.028,0,.02,BODY,.03)
    g.build(False)
    l=Part('21 · Headlamps')
    for s in (-1,1):
        lamps_round(l,nose,s,.68,.90,.10,.03)
        flange(l,nose,rect(s*.68,.765,.15,.04,.012,1),AMBER,.022,BLACK,.02)
    l.build()
    b=Part('22 · Winch bumper')
    y=nose(0,.62)[1]
    for a,z,h,d in ((.80,.60,.17,.16),):
        block(b,(0,y+.02,z),(1.62,.20,h),TRIM)
        for s in (-1,1):beam(b,(s*.78,y+.02,z),(s*.93,y-.16,z+.01),.18,h*.9,TRIM)
    block(b,(0,y+.125,.60),(.34,.02,.10),STEEL)
    panel(b,nose,[(.50,.405,.0),(.56,.45,.0),(.58,.51,.0)],STEEL,.05,8)
    for s in (-1,1):
        beam(b,(s*.34,y+.07,.68),(s*.34,y+.07,.93),.045,.045,BLACK)
        block(b,(s*.52,y+.125,.60),(.05,.035,.07),RED)
        lx=s*.58;block(b,(lx,y+.10,.72),(.15,.07,.085),BLACK);block(b,(lx,y+.137,.72),(.125,.01,.06),LAMP)
    beam(b,(-.36,y+.07,.93),(.36,y+.07,.93),.045,.045,BLACK)
    b.build(False)
    # The registration mounts on the bumper beam, not the grille behind it.
    r=Part('30 · Tail lamps and carrier')
    for s in (-1,1):
        flange(r,tail,rect(s*.80,1.02,.13,.30,.02,1),BLACK,.02,TRIM,.02)
        for z,h,m in ((1.11,.085,AMBER),(1.02,.085,RED),(.935,.06,LAMP)):flange(r,tail,rect(s*.80,z,.105,h,.012,1),m,.027,STEEL,.006)
        flange(r,tail,rect(s*.80,1.03,.085,.022),STOP,.03);flange(r,tail,rect(s*.80,1.005,.085,.018),TAIL,.03)
    strip(r,tail,[(-.70,.78),(-.70,1.17)],.010,DARK,.012);strip(r,tail,[(.68,.78),(.68,1.17)],.010,DARK,.012)
    ty=tail(0,1.0)[1]-.13
    def ring(y,rad,n=28):return [(rad*cos(a),y,1.10+rad*sin(a)) for a in cosine(n)]
    prof=[(ty+.10,.23,BLACK),(ty+.11,.33,RUBBER),(ty+.08,.385,RUBBER),(ty,.395,RUBBER),(ty-.08,.385,RUBBER),(ty-.115,.33,RUBBER),(ty-.10,.235,RUBBER),(ty-.09,.225,ALLOY),(ty-.05,.20,ALLOY)]
    old=None
    for yy,rad,m in prof:
        row=ring(yy,rad)
        if old:r.skin(old,row,m,loop=True)
        else:r.face(row,TRIM,True)
        old=row
    r.face(old,STEEL)
    r.build(sharp=.8)
    v=Part('31 · Rear bumper')
    y=tail(0,.60)[1]
    block(v,(0,y-.03,.57),(1.80,.17,.15),TRIM)
    for s in (-1,1):
        block(v,(s*.62,y-.118,.57),(.18,.014,.05),RED);block(v,(s*.40,y-.12,.555),(.05,.04,.06),STEEL)
    pipe(v,tail,1,.62,.44,.04,.04)
    v.build(False)
    top=cowl(body)
    k=Part('14 · Expedition rack')
    z=body.roof+.095
    for s in (-1,1):
        beam(k,(s*.62,-1.75,z),(s*.62,.18,z),.045,.04,BLACK)
        for y in (-1.6,-.75,.08):
            f=top(s*.60,y);beam(k,(s*.60,y,f[2]-.005),(s*.62,y,z),.05,.03,BLACK)
    for y in seq(-1.72,.16,9):beam(k,(-.62,y,z-.004),(.62,y,z-.004),.035,.022,TRIM)
    beam(k,(-.60,.26,z+.02),(.60,.26,z+.02),.07,.075,BLACK)
    for x in seq(-.5,.5,6):block(k,(x,.302,z+.02),(.13,.012,.05),LAMP)
    n=Part('17 · Snorkel')
    x=body.width-.12
    beam(n,(x,.92,1.15),(x-.09,.55,1.62),.07,.07,TRIM);beam(n,(x-.09,.55,1.60),(x-.11,.50,1.86),.07,.07,TRIM);block(n,(x-.11,.53,1.87),(.10,.13,.10),TRIM)
    k.build(False);n.build(False)

def zarb(body,nose,tail):
    g=Part('20 · Intakes')
    # A tall arch in the middle, after the gateways of Mughal forts.
    panel(g,nose,[(.17,.215,.0),(.205,.30,.0),(.205,.42,.0),(.15,.50,.0),(.05,.555,.0)],BLACK,.018,12)
    for s in (-1,1):
        strip(g,nose,[(s*x,z) for x,z in ((.18,.21),(.218,.30),(.218,.425),(.16,.51),(.04,.572))],.013,CHROME,.028)
        ribbon(g,nose,s,[(.30,.20,.36),(.44,.195,.405),(.60,.21,.425),(.74,.25,.415)],BLACK,.018,TRIM)
        for j in range(3):strip(g,nose,[(s*x,z) for x,z in ((.33,.245+.05*j),(.50,.248+.052*j),(.69,.275+.05*j))],.008,STEEL,.024)
    for j in range(5):horizontal(g,nose,.185-.008*j,.255+.048*j,0,.007,STEEL,.024,10)
    g.build(False)
    l=Part('21 · Headlamps')
    for s in (-1,1):
        ribbon(l,nose,s,[(.40,.545,.592),(.53,.55,.612),(.66,.565,.63),(.765,.59,.632)],GLASS,.02,BLACK)
        for x in (.49,.58,.67):cartridge(l,nose,s*x,.585+.1*(x-.49),.017,.020,1.2)
        strip(l,nose,[(s*x,z) for x,z in ((.41,.607),(.53,.626),(.66,.645),(.755,.647))],.009,LAMP,.03)
    l.build()
    c=Part('22 · Splitter')
    panel(c,nose,[(.74,.176,.014),(.80,.196,.012),(.79,.216,.006)],BLACK,.034,18)
    for s in (-1,1):block(c,(s*.70,nose(s*.70,.2)[1]+.0,.205),(.014,.16,.09),BLACK)
    c.build()
    r=Part('30 · Light bar and outlet')
    panel(r,tail,[(.80,.60,0),(.85,.66,0),(.85,.755,0),(.80,.80,0)],BLACK,.013,20)
    horizontal(r,tail,.80,.752,0,.017,TAIL,.028,24)
    for s in (-1,1):
        strip(r,tail,[(s*x,z) for x,z in ((.46,.712),(.62,.712),(.79,.716))],.022,STOP,.028)
        flange(r,tail,rect(s*.36,.70,.10,.026,.008,1),LAMP,.028)
    for j in range(3):horizontal(r,tail,.74,.625+.026*j,0,.007,STEEL,.022,14)
    r.build()
    v=Part('31 · Diffuser')
    panel(v,tail,[(.70,.185,.012),(.80,.26,.010),(.80,.37,.004)],BLACK,.016,18)
    for x in (-.56,-.40,.40,.56):flange(v,tail,rect(x,.235,.012,.13),TRIM,.05,TRIM,.014)
    for s in (-1,1):
        for x in (.09,.21):pipe(v,tail,s,x,.30,.052,.048)
    v.build()
    top=cowl(body)
    k=Part('15 · Spine and active wing')
    # One raised spine runs from the bonnet, over the roof, to the tail.
    for a,b,n in ((1.16,2.02,14),(-1.62,.24,34)):
        old=None
        for y in seq(a,b,n):
            q=(y-a)/(b-a);h=.024*smooth(0,.12,q)*smooth(1,.88,q)+.003;w=.034
            row=[top(-w,y,-.004),top(-w*.35,y,h),top(w*.35,y,h),top(w,y,-.004)]
            if old:k.skin(old,row,BODY)
            old=row
    # Engine louvres either side of the spine.
    for s in (-1,1):
        for y in seq(-1.52,-.86,7):strip(k,top,[(s*.10,y),(s*.28,y-.018),(s*.44,y-.05)],.030,BLACK,.012)
        strip(k,top,[(s*.42,1.92),(s*.50,1.62),(s*.52,1.30)],.05,BLACK,.008)
    old=None
    for u in seq(-1,1,22):
        x=u*.82;y=-2.07+.05*u*u;z=1.035
        row=[(x,y+.13,z-.012),(x,y+.05,z+.012),(x,y-.10,z+.030),(x,y-.115,z+.018),(x,y+.04,z-.016)]
        if old:k.skin(old,row,[BODY,BODY,BLACK,BLACK,BLACK],loop=True)
        else:k.face(row,BODY,True)
        old=row
    k.face(old,BODY)
    for s in (-1,1):beam(k,(s*.42,-2.0,.90),(s*.42,-2.05,1.03),.028,.09,BLACK)
    k.build(sharp=.7)
    a=Part('16 · Side bows')
    for s in (-1,1):
        side=Surface(body,0,s)
        # The crescent moon behind each door feeds the four turbochargers.
        arc=[(-.68+.20*cos(t),.51+.27*sin(t)) for t in seq(-1.25,1.25,16)];inner=[(-.60+.17*cos(t),.51+.21*sin(t)) for t in seq(1.12,-1.12,12)]
        strip(a,side,arc,.022,CHROME,.024)
        strip(a,side,[(-.655+.18*cos(t),.51+.23*sin(t)) for t in seq(-1.1,1.1,14)],.055,BLACK,.012)
    a.build(False)

def khyber(body,nose,tail):
    g=Part('20 · Grille')
    panel(g,nose,[(.40,.60,.0),(.45,.70,.0),(.45,.86,.0),(.42,.925,.0)],BLACK,.016,16)
    # Twelve pointed arches, like the arcade of a fort.
    for k in range(-6,7):
        x=k*.066;strip(g,nose,[(x,.62),(x,.78),(x+.018,.86),(x+.033,.905)],.012,CHROME,.026)
        if k<6:strip(g,nose,[(x+.066,.78),(x+.048,.86),(x+.033,.905)],.010,CHROME,.026)
    for s in (-1,1):strip(g,nose,[(s*x,z) for x,z in ((0,.588),(.40,.592),(.46,.70),(.46,.865),(.43,.94),(0,.945))],.016,CHROME,.030)
    panel(g,nose,[(.62,.36,.0),(.68,.42,.0),(.62,.52,.0)],BLACK,.014,16)
    g.build(False)
    l=Part('21 · Headlamps')
    for s in (-1,1):
        ribbon(l,nose,s,[(.50,.79,.90),(.60,.79,.91),(.72,.80,.91),(.82,.83,.90)],GLASS,.02,BLACK)
        for x in (.57,.68):cartridge(l,nose,s*x,.85,.028,.03,1.1)
        strip(l,nose,[(s*x,z) for x,z in ((.815,.90),(.72,.912),(.60,.912),(.505,.90),(.505,.80))],.011,LAMP,.03)
        flange(l,nose,rect(s*.70,.60,.10,.10,.02,1),BLACK,.018,TRIM,.018);flange(l,nose,rect(s*.70,.60,.07,.03,.008,1),LAMP,.024)
    l.build()
    b=Part('22 · Skid plate')
    panel(b,nose,[(.46,.30,.004),(.54,.335,.002),(.56,.37,.0)],STEEL,.030,12)
    b.build(False)
    r=Part('30 · Tail lamps')
    for s in (-1,1):
        ribbon(r,tail,s,[(.46,.93,1.02),(.60,.925,1.03),(.74,.92,1.04),(.83,.93,1.04)],RED,.02,BLACK)
        strip(r,tail,[(s*x,z) for x,z in ((.48,1.005),(.62,1.015),(.80,1.02))],.015,TAIL,.028)
        strip(r,tail,[(s*x,z) for x,z in ((.48,.955),(.62,.955),(.80,.955))],.018,STOP,.028)
        flange(r,tail,rect(s*.55,.982,.07,.014),LAMP,.03)
    horizontal(r,tail,.44,.985,.0,.026,CHROME,.022)
    r.build()
    v=Part('31 · Rear bumper')
    panel(v,tail,[(.72,.36,.004),(.80,.43,.002),(.80,.56,.0)],TRIM,.016,16)
    panel(v,tail,[(.40,.34,.004),(.44,.37,.002),(.42,.41,.0)],STEEL,.028,10)
    for s in (-1,1):pipe(v,tail,s,.60,.42,.075,.036,True);flange(v,tail,rect(s*.70,.52,.12,.03,.008,1),RED,.024)
    v.build()
    top=cowl(body)
    k=Part('14 · Roof rails and spoiler')
    z=body.roof+.03
    for s in (-1,1):
        beam(k,(s*.60,-1.72,z+.012),(s*.60,.16,z+.012),.032,.028,CHROME)
        for y in (-1.70,-.78,.14):
            f=top(s*.60,y);beam(k,(s*.60,y,f[2]-.006),(s*.60,y,z+.01),.04,.034,BLACK)
    old=None
    for u in seq(-1,1,16):
        x=u*.60;y=body.r1-.02;zz=top(x*.96,y+.12)[2]
        row=[(x,y+.12,zz+.002),(x,y+.02,zz+.020),(x,y-.17,zz-.002),(x,y-.17,zz-.022),(x,y+.04,zz-.02)]
        if old:k.skin(old,row,[BODY,BODY,BLACK,BLACK,BLACK],loop=True)
        else:k.face(row,BODY,True)
        old=row
    k.face(old,BODY)
    for x in seq(-.5,.5,6):strip(k,top,[(x,1.16),(x,1.62),(x*.96,2.1)],.010,BODY,.012) if abs(x)>.3 else None
    k.build(sharp=.7)

def road_wheel(body):
    n=44 if body.fine else 20
    w,bead=body.car['tyre'];r=body.wr
    tyre=Part('60 · Radial and rim')
    def ring(x,rad,k=n):return [(x,rad*cos(a),rad*sin(a)) for a in cosine(k)]
    section=[(-w*.86,bead,BLACK),(-w,.89*r,RUBBER),(-w*.80,.985*r,RUBBER),(-w*.60,r,RUBBER),
             (w*.60,r,RUBBER),(w*.86,r*.978,RUBBER),(w,r*.896,RUBBER),(w*.985,bead+.012,RUBBER),(w*1.0,bead-.002,SILVER),(w*.95,bead-.014,ALLOY),(w*.42,bead-.024,BLACK)]
    old=None
    for x,rad,m in section:
        row=ring(x,rad)
        if old:tyre.skin(old,row,m,loop=True)
        else:tyre.face(row,TRIM,True)
        old=row
    tyre.face(old,DARK);tyre.build(sharp=.955)
    rot=Part('62 · Rotor');rot.face(ring(w*.47,bead-.05),STEEL);rot.face(ring(w*.50,.09),ALLOY);rot.build(False)
    count,root,tip,split=body.car['spokes'];rim=Part('61 · Spokes')
    def at(a,off,rad,t):return (off*w,rad*cos(a)-t*sin(a),rad*sin(a)+t*cos(a))
    R=bead-.012
    for a in cosine(count):
        arms=((-1,.0),(1,.0)) if split else ((0,.0),)
        for side,_ in arms:
            c0=side*root*.5;c1=side*tip*1.5
            hw0,hw1=(root*.42,tip*.42) if split else (root,tip)
            f=[at(a,.86,.05,c0-hw0),at(a,.93,.5*R,(c0+c1)/2-(hw0+hw1)/2),at(a,.97,R,c1-hw1),
               at(a,.97,R,c1+hw1),at(a,.93,.5*R,(c0+c1)/2+(hw0+hw1)/2),at(a,.86,.05,c0+hw0)]
            b=[(x-w*.30,y,z) for x,y,z in f]
            rim.face([f[0],f[1],f[4],f[5]],SILVER);rim.face([f[1],f[2],f[3],f[4]],SILVER)
            for i,j in ((0,1),(1,2)):rim.face([f[i],b[i],b[j],f[j]],ALLOY)
            for i,j in ((3,4),(4,5)):rim.face([f[i],b[i],b[j],f[j]],ALLOY)
    hub=20 if body.fine else 10
    rim.skin(ring(w*.55,.062,hub),ring(w*.90,.060,hub),ALLOY,loop=True);rim.skin(ring(w*.90,.060,hub),ring(w*.94,.030,hub),SILVER,loop=True);rim.face(ring(w*.94,.030,hub),BLACK)
    rim.build(sharp=.6)

def carriers(body):
    part=Part('18 · Calipers')
    for y,r in body.axes:
        for s in (-1,1):
            x=s*(body.hub+body.car['tyre'][0]*.55);q=-.729 if y>0 else .701
            u,v=y+q*.165,r+.637*.165
            beam(part,(x,u-.04,v+.054*sign(q)),(x,u+.04,v-.054*sign(q)),.022,.052,BRAKE)
    part.build(False)

def make(key,fine):
    global palette,batch
    car=CARS[key];root=collection(SCENE.collection,car['name']+(' full' if fine else ' lite'))
    palette=finishes(car['style'])
    batch=body_c=collection(root,root.name+' / Body')
    body=Pressing(car,fine)
    nose,tail=Surface(body,1,1),Surface(body,1,-1)
    for s in (-1,1):
        side=Surface(body,0,s)
        closures(body,s,side);mouldings(body,s,side)
        if not(key==9 and s==1):registration(body,Surface(body,1,s))
    (toofan,markhor,ravi,pahari,zarb,khyber)[key-6](body,nose,tail)
    glass_seals(body);carriers(body)
    batch=wheels=collection(root,root.name+' / Wheel');road_wheel(body)
    a,n=packet(body_c);b,t=packet(wheels)
    print(root.name,'triangles',n+4*t,flush=True)
    return struct.pack('<4s6f',b'STR1',*car['header'])+a+b,root

keys=sorted({int(a) for a in ARGS if a.isdigit()}) or list(CARS)
for key in keys:
    for fine in ((False,) if 'lite' in ARGS else (True,False)):
        data,root=make(key,fine)
        root.hide_render=not fine
        if not DRY:(ROOT/'public'/'models'/f"{key}{'' if fine else '-lite'}.car").write_bytes(data)
if 'blend' in ARGS and not DRY:bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'art'/'Garage.blend'),compress=True)
