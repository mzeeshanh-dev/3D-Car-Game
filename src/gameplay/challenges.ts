import {LENGTH,clamp,curve,smooth} from '../route.js'
import {world} from '../world/active.ts'
import {storageKey} from '../world/storage.ts'

export type Kind='sprint'|'drift'|'traffic'
export const challengeInfo:Record<Kind,{name:string;short:string;brief:string;unit:string}>={
  sprint:{name:'Checkpoint sprint',short:'Beat the clock to each gate',unit:'pts',
    brief:'Each gate adds time. Clear them all before the clock runs out. Seconds left over become points.'},
  drift:{name:'Drift challenge',short:'90 seconds of slides',unit:'pts',
    brief:'Hold a slide to build points and a multiplier. Straighten up to bank them. A hit loses the slide. Traffic and stability control are off.'},
  traffic:{name:'Traffic challenge',short:'Overtake close and fast',unit:'pts',
    brief:'Two minutes in heavy traffic. Close, fast overtakes score more and build a multiplier. A hit resets it. A wreck ends the run.'}
}
const GATE=820,GATES=10
const medals:Record<Kind,[number,number,number]>={sprint:[1000,1900,2700],drift:[2500,6500,13000],traffic:[1500,4500,10000]}

/** Fair time for a stretch: brisk cornering speed, capped by the surface. */
export function parTime(from:number,to:number,grip=world.grip):number{
  let t=0,v=from<30?0:22
  const g=6.4*Math.min(1,grip)
  for(let d=from;d<to;d+=10){
    let limit=44
    for(let k=0;k<=90;k+=15)limit=Math.min(limit,Math.sqrt(g/Math.max(.0008,Math.abs(curve(d+k)))+2*g*.55*k))
    v=v<limit?Math.min(limit,Math.sqrt(v*v+2*Math.min(4.2,g*.6)*10)):limit
    t+=10/Math.max(6,v)
  }
  return t
}
/** Twistiest stretch of the route, clear of the last kilometres. */
export function driftStart():number{
  let best=0,score=-1
  for(let d=200;d<LENGTH-3200;d+=100){
    let bend=0
    for(let k=0;k<2400;k+=30)bend+=Math.min(.02,Math.abs(curve(d+k)))
    if(bend>score){score=bend;best=d}
  }
  return best
}
export class Challenge{
  kind:Kind;start:number;score=0;combo=0;multiplier=1;left:number;total:number
  gates:number[]=[];gate=0;done=false;reason='';best=0;record=false;hold=0;calm=0;notice='';passes=0;cleared=0
  constructor(kind:Kind){
    this.kind=kind
    this.start=kind==='drift'?driftStart():0
    if(kind==='sprint'){
      const step=Math.min(GATE,(LENGTH-300)/GATES)
      for(let i=1;i<=GATES;i++)this.gates.push(Math.round(step*i))
      this.left=Math.ceil(parTime(0,this.gates[0])*1.12+6)
    }else this.left=kind==='drift'?90:120
    this.total=this.left
    try{this.best=Number(localStorage.getItem(storageKey('best-'+kind,true)))||0}catch{}
  }
  get next(){return this.kind==='sprint'?this.gates[this.gate]:undefined}
  /** Vehicle and traffic settings this mode depends on. */
  configure(s:any){
    s.trafficDensity=this.kind==='traffic'?(world.lanes>1?.62:Math.min(1,150/world.traffic.same)):1
    s.trafficEnabled=this.kind==='traffic'
    if(this.kind==='drift'){s.assist='sport';s.scOn=false}
  }
  tick(s:any,dt:number){
    if(this.done||!s.started)return
    this.left-=dt
    this.notice=''
    if(this.kind==='sprint')this.sprint(s)
    else if(this.kind==='drift')this.drift(s,dt)
    else if(this.combo&&(this.calm+=dt)>7){this.multiplier=1;this.combo=0}
    if(s.finished)this.end('Route complete')
    if(this.left<=0){this.left=0;this.bank();this.end(this.kind==='sprint'?'Out of time':'Time')}
  }
  private sprint(s:any){
    if(s.d<this.gates[this.gate])return
    const from=this.gates[this.gate++]
    this.cleared++
    this.score+=100
    if(this.gate>=this.gates.length){this.score+=Math.round(this.left*20);this.end('All gates cleared');return}
    // Later gates give a little less slack.
    const add=parTime(from,this.gates[this.gate])*(1.1-.022*this.gate)
    this.left+=add
    this.notice='Gate '+this.gate+' of '+this.gates.length+'   +'+add.toFixed(1)+' s'
  }
  private drift(s:any,dt:number){
    const speed=Math.hypot(s.vel,s.sideVel)
    const angle=s.vel>2?Math.abs(Math.atan2(s.sideVel,s.vel)):0
    if(speed>9&&angle>.105&&!s.wrecked&&!(s.air>.5)){
      this.hold+=dt;this.calm=0
      this.multiplier=Math.min(5,1+Math.floor(this.hold/1.6))
      this.combo+=dt*speed*smooth(.08,.5,angle)*26*this.multiplier
    }else if(this.combo&&(this.calm+=dt)>.85)this.bank()
  }
  private bank(){
    const n=Math.round(this.combo)
    if(this.kind==='drift'&&n>0){
      this.score+=n
      if(n>60)this.notice='Slide banked   +'+n
    }
    if(this.kind==='drift'){this.combo=0;this.hold=0;this.multiplier=1}
  }
  event(type:string,data:any,s:any){
    if(this.done)return
    if(type==='impact'){
      if(this.kind==='drift'&&this.combo){this.combo=0;this.hold=0;this.multiplier=1;this.notice='Slide lost'}
      if(this.kind==='traffic'){
        this.multiplier=1;this.combo=0
        if(data.critical)this.end('Wrecked')
      }
    }
    if(type==='pass'&&this.kind==='traffic'){
      // data is the lateral distance between body centres. 1.9 m is a touch.
      const close=1-smooth(2,3.7,data)
      const points=Math.round((40+160*close)*clamp(s.vel/30,.4,2)*this.multiplier)
      this.score+=points;this.passes++
      this.combo++;this.calm=0
      this.multiplier=Math.min(6,1+Math.floor(this.combo/3))
      this.notice=(close>.6?'Close pass':'Overtake')+'   +'+points
    }
  }
  end(reason:string){
    if(this.done)return
    this.done=true;this.reason=reason
    if(this.score>this.best){
      this.record=true;this.best=this.score
      try{localStorage.setItem(storageKey('best-'+this.kind,true),String(this.score))}catch{}
    }
  }
  get medal(){
    const [b,s,g]=medals[this.kind]
    return this.score>=g?'Gold':this.score>=s?'Silver':this.score>=b?'Bronze':'No medal'
  }
  get goals(){return medals[this.kind]}
}
