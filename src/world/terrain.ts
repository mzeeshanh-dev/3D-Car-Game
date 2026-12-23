import type {World,PathShape} from './types.ts'

interface Tools{
  noise(x:number,z:number):number
  smooth(a:number,b:number,x:number):number
  blend(d:number,list:any[],pad:number):number
  altitude(d:number):number
  bank(d:number):number
  creekExtent(d:number):number
  creekWidth(d:number):number
  creekHead(d:number):number
}
const {abs,max,min,sin,sign,PI}=Math
const mix=(a:number,b:number,t:number)=>a+(b-a)*t
const clamp=(x:number,a:number,b:number)=>min(b,max(a,x))

/** Heading nodes [distance, radians]. Deterministic in path.seed. */
export function headingNodes(path:PathShape,rng:()=>number,end:number):[number,number][]{
  const nodes:[number,number][]=[[-1700,0],[-600,0],[70,0]]
  let d=70,a=0
  while(d<end){
    // Swing across the axis most of the time. sidePoint extends the land
    // along world X, so the heading must stay well short of a quarter turn.
    const b=rng()>.76?a*.35:-sign(a||rng()-.5)*(.24+rng()*.76)*path.sweep
    d+=max(abs(a-b)*path.tightness,path.straight+rng()**2*path.variety)
    nodes.push([d,b]);a=b
    if(rng()<.3){d+=path.straight*(.4+rng()*.8);nodes.push([d,a])}
  }
  nodes.push([d+400,0],[d+900,0])
  return nodes
}
export function elevationAt(world:World,d:number):number{
  const e=world.elevation!
  let y=e.base
  // The grid and the finish straight stay level enough to launch and stop.
  const calm=1-.8*max(0,1-abs(d)/160)
  for(const w of e.waves)y+=w.height*(w.length<400?calm:1)*sin(2*PI*d/w.length+w.phase)
  return y
}

/** Ground height for the added worlds. d along the route, l to the right. */
export function makeTerrain(world:World,t:Tools){
  const {noise,smooth,blend}=t
  const pave=4.25+world.extra
  const floor=world.sea?-7:2.2
  const fbm=(x:number,z:number)=>noise(x,z)+.5*noise(x*2.03+7,z*2.03)+.25*noise(x*4.1,z*4.1+3)

  // Height above the road plane, at distance a outside the pavement.
  function sand(d:number,l:number,a:number){
    const flat=world.open
    const ripple=.11*noise(d*.13,l*.19)*smooth(1,6,a)
    const swell=.5*(1+noise(d*.0127,l*.017))
    const crest=1-abs(noise(d*.0081+l*.004,l*.0113))
    const dunes=smooth(flat*.7,flat+70,a)*(crest*crest*15+swell*5-6)
    let h=-.05-.012*min(a,20)+ripple+dunes*(1-blend(d,world.canyons,130))
    const canyon=blend(d,world.canyons,130)
    if(canyon>0){
      // Benched walls: a talus foot, then two near-vertical bands.
      const x=a-13-5.5*noise(d*.017,sign(l)*31)-3*noise(d*.061,sign(l)*17)
      const tall=34+15*noise(d*.0071,sign(l)*9)
      const wall=.13*smooth(-5,2,x)+.4*smooth(1,5,x)+.05*smooth(5,13,x)+.42*smooth(13,18.5,x)
      h+=canyon*(wall*tall+smooth(20,120,x)*9*fbm(d*.02,l*.03))
    }
    const mesa=smooth(.18,.27,noise(d*.0032+11,l*.0044))*smooth(110,170,a)
    return h+mesa*(1-canyon)*(38+13*noise(d*.012,l*.016))
  }
  function plain(d:number,l:number,a:number){
    const cut=noise(d*.0043,sign(l)*5.5)
    const side=cut*smooth(6,30,a)*5.4
    return -.05-.05*min(a,3)+side+.13*noise(d*.12,l*.16)*smooth(2,9,a)+smooth(40,330,a)*15*fbm(d*.0031,l*.0046)
  }
  function snowy(d:number,l:number,a:number){
    const lee=l>0?.34:-.3
    const slope=lee*max(0,a-world.open)*(.7+.5*noise(d*.0077,sign(l)*3))
    const lump=.55*noise(d*.09,l*.12)*smooth(3,12,a)+4.2*fbm(d*.012,l*.018)*smooth(14,60,a)
    const plough=.44*smooth(.35,1.1,a)*(1-smooth(1.7,3.4,a))*(.75+.4*noise(d*.11,sign(l)*8))
    return -.02+slope+lump+plough+smooth(90,300,a)*(l>0?22:30)*max(0,noise(d*.004,l*.006)+.35)
  }
  function wooded(d:number,l:number,a:number){
    const s=sign(l),roll=noise(d*.0091,s*21)
    const rough=(noise(d/19,l/9)+.5*noise(d/7,l/3))*min(1.9,.05+a*.11)
    let h=.02+max(0,a-1)*(s>0?.34+.24*roll:-.1+.26*roll)+rough+smooth(24,150,a)*9*fbm(d*.011,l*.014)
    const ext=s>0?t.creekExtent(d):0
    if(ext>0&&l<24){
      const end=t.creekWidth(d)
      const channel=smooth(pave+.78,pave+2.3,l)*(1-smooth(end-1.62,end+.57,l))
      const bed=t.creekHead(d)-t.altitude(d)-t.bank(d)*l-.44+rough*.2
      const bankside=mix(.11+max(0,l-end)*.8+rough*.6,h,smooth(end+2.3,22,l))
      h=mix(h,mix(bankside,bed,channel),ext*smooth(pave+.68,pave+1.26,l))
    }
    return h
  }
  function coast(d:number,l:number,a:number){
    if(l>0){
      const s=.42+.3*noise(d*.0083,15)
      const rough=(noise(d/21,l/9)+.5*noise(d/7,l/3))*min(2.4,.05+a*.12)
      return .02+max(0,a-1.2)*s*(1-.55*smooth(30,120,a))+rough+smooth(60,260,a)*22*fbm(d*.006,l*.008)
    }
    // Seaward: grass lip, broken cliff, then the wave-cut shelf.
    const head=t.altitude(d)
    const lip=3.4+7.5*smooth(-.15,.75,noise(d*.0096,71))+2*noise(d*.043,12)
    const x=a-lip,span=10+head*(.42+.22*noise(d*.013,40))
    const f=clamp(x/span,0,1)
    const rib=1-abs(noise(d*.045,x*.05))
    const drop=.62*smooth(0,.34,f)+.38*smooth(.3,1,f)
    const face=smooth(0,.12,f)*(1-smooth(.75,1,f))
    return -.03*max(0,min(a,lip))-(head+7)*drop+face*(rib*6-4+2.2*noise(d*.15,x*.2))
  }
  const profile={sand,plain,snow:snowy,wood:wooded,coast,alpine:wooded}[world.ground]

  return function height(d:number,l:number):number{
    const a=max(0,abs(l)-pave)
    const reach=clamp(l,-32,32)
    const plane=t.altitude(d)+t.bank(d)*reach
    let h=profile(d,l,a)
    const town=blend(d,world.towns,34)
    // Building plots are graded level with the road out to 34 m.
    if(town>0&&!(world.sea&&l<0))h=mix(h,-.04+max(0,a-34)*.3+.05*noise(d*.2,l*.2),town*(1-smooth(34,80,a)))
    const cover=blend(d,world.tunnels,30)
    if(cover>0){
      const inside=blend(d,world.tunnels,5)
      // On a coast the headland ends a short way out and drops to the sea.
      const headland=world.sea&&l<0?1-smooth(9,24,a):1
      h=mix(h,max(h,smooth(.7,5,a)*(8.6+3*noise(d*.05,l*.06))),cover*headland)
      h=mix(h,max(h,smooth(.5,1.8,a)*9.4+smooth(3,40,a)*9),inside*headland)
    }
    let y=plane-.038+smooth(0,.84,a)*h
    const span=blend(d,world.bridges,20+9*noise(d*.03,l*.09))
    if(span>0){
      const valley=world.sea?-4+max(0,l-14)*.42:max(floor,plane-24-4*noise(d*.03,l*.02))
      y=mix(y,min(y,valley),span)
    }
    return max(floor,y)
  }
}
