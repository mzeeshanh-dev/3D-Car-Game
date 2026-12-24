// Balance of a motorbike. A bike can only turn as hard as it is leaning, so
// the steering asks for a lean and the turn follows once the bike has rolled
// over. Hard drive lifts the front wheel, hard braking the rear.
const {abs,atan,tan,min,max}=Math
const smooth=(a:number,b:number,x:number)=>{const t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
export interface Balance{lean:number;leanRate:number;wheelie:number;wheelieRate:number;tuck:number}
export const upright=():Balance=>({lean:0,leanRate:0,wheelie:0,wheelieRate:0,tuck:0})
/** Turns the wanted yaw rate into the one the present lean can hold. */
export function leanInto(s:any,spec:{lean:number;agile:number},target:number,speed:number,dt:number){
  const limit=spec.lean*(1-.22*(s.wetness||0))
  let want=max(-limit,min(limit,atan(speed*target/9.81)))*smooth(1.2,6,speed)
  let w=(13-4.6*smooth(14,62,speed))*spec.agile,z=.95
  if(s.wrecked){want=(s.lean<0?-1:1)*1.40;w=5.2;z=.8}
  s.leanRate+=((want-s.lean)*w*w-2*z*w*s.leanRate)*dt
  s.lean+=s.leanRate*dt
  if(abs(s.lean)>1.42){s.lean=max(-1.42,min(1.42,s.lean));s.leanRate*=-.18}
  if(s.wrecked)return target
  const held=9.81*tan(max(-1.05,min(1.05,s.lean)))/max(4,speed)
  const t=smooth(4,9,speed)
  return target*(1-t)+held*t
}
/** Largest drive and brake accelerations that keep both wheels loaded. */
export function pitchLimits(cfg:any,free:boolean){
  const front=9.81*cfg.front*cfg.wb/cfg.height,rear=9.81*(1-cfg.front)*cfg.wb/cfg.height
  return [front*(free?1.06:.80),rear*.95]
}
export function balance(s:any,cfg:any,free:boolean,dt:number){
  const [drive,brake]=pitchLimits(cfg,free),v=abs(s.vel)
  let want=0
  if(!s.wrecked){
    if(s.ax>0)want=(free?smooth(.42,.80,s.ax/drive)*.46:smooth(.62,1.0,s.ax/drive)*.10)*smooth(.5,.95,s.throttle)*smooth(2,6,v)
    else want=-smooth(.42,.85,-s.ax/brake)*.085*smooth(4,12,v)
  }
  s.wheelieRate+=((want-s.wheelie)*30-2*.95*5.48*s.wheelieRate)*dt
  s.wheelie=max(-.12,min(.62,s.wheelie+s.wheelieRate*dt))
  const tuck=s.wrecked?0:smooth(24,55,v)*smooth(.35,.85,s.throttle)*(1-smooth(.25,.6,abs(s.lean)))
  s.tuck+=(tuck-s.tuck)*(1-Math.exp(-4.2*dt))
}
