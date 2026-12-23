import {altitude,bank,groundOffset,clamp,smooth} from '../route.js'
import {original} from '../world/active.ts'

// The upstream chassis is planar: it solves motion along and across the road
// and assumes the wheels are on it. This adds the missing vertical axis for
// open ground and fast crests, as one body under gravity above the surface.
const G=9.81
const DROOP=.055            // m of suspension droop before the tyres unload
export function resetGround(s:any){
  s.bodyY=null;s.bodyV=0;s.lift=0;s.gap=0;s.air=0;s.airTime=0
  s.groundPitch=0;s.groundRoll=0;s.groundY=0
}
export function stepGround(s:any,cfg:any,dt:number){
  if(original)return
  const cy=Math.cos(s.yaw),sy=Math.sin(s.yaw)
  const half=cfg.wb*.5,track=.78
  const at=(f:number,r:number)=>groundOffset(s.d+f*cy-r*sy,s.l+f*sy+r*cy)
  const fl=at(half,-track),fr=at(half,track),rl=at(-half,-track),rr=at(-half,track)
  const target=(fl+fr+rl+rr)*.25
  const plane=altitude(s.d)+s.l*bank(s.d)
  const ground=plane+target
  if(s.bodyY==null||Math.abs(ground-s.bodyY)>6){s.bodyY=s.groundY=ground;s.bodyV=0}
  const rise=clamp((ground-s.groundY)/dt,-16,16)
  s.groundY=ground
  s.bodyV-=G*dt
  s.bodyY+=s.bodyV*dt
  const flying=s.airTime
  if(s.bodyY<=ground){
    const hit=rise-s.bodyV
    s.bodyY=ground;s.bodyV=Math.min(rise,11)
    if(flying>.12&&hit>.9){
      s.heaveRate-=Math.min(1.1,hit*.12)
      s.event?.('landing',{speed:hit,time:flying})
      // Beyond about 5 m/s the dampers bottom out and the links take it.
      if(hit>5.2){
        const k=Math.min(.3,(hit-5.2)*.055)*(s.car?.tread?.55:1)
        s.suspension=1-(1-(s.suspension||0))*(1-k)
        s.bodyWear+=(1-s.bodyWear)*k*.3
      }
    }
    s.airTime=0
  }
  s.gap=s.bodyY-ground
  s.air=smooth(DROOP*.5,DROOP*2.6,s.gap)
  if(s.air>.5)s.airTime+=dt
  s.lift=target+Math.max(0,s.gap-DROOP*.4)
  const follow=1-Math.exp(-dt*(s.air>.5?1.2:15))
  const pitch=Math.atan2((fl+fr-rl-rr)*.5,cfg.wb),roll=Math.atan2((fr+rr-fl-rl)*.5,2*track)
  s.groundPitch+=(clamp(pitch,-.5,.5)-s.groundPitch)*follow
  s.groundRoll+=(clamp(roll,-.45,.45)-s.groundRoll)*follow
}
