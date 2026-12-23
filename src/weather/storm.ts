import {weatherPresets} from '../world/conditions.ts'

// Lightning on a fixed schedule derived from simulation time, so photos,
// replays and tests see the same strikes. Thunder follows at the speed of
// sound through onThunder(delaySeconds, strength).
const hash=(i:number)=>{let x=Math.imul(i^0x5bd1e995,0x27d4eb2d);x^=x>>>15;x=Math.imul(x,0x85ebca6b);return ((x^x>>>13)>>>0)/4294967296}
const SLOT=6.4
export class Storm{
  last=-1
  onThunder:((delay:number,strength:number)=>void)|null=null
  reduced=false
  static strike(slot:number){
    if(hash(slot)>.7)return null
    return {at:slot*SLOT+hash(slot+977)*(SLOT-1.2),distance:500+hash(slot+31)*4200}
  }
  update(time:number,weather:number,local:any):number{
    if(!weatherPresets[weather]?.thunder||!local)return 0
    const slot=Math.floor(time/SLOT),hit=Storm.strike(slot)
    if(!hit||time<hit.at)return 0
    const t=time-hit.at,power=1-hit.distance/6500
    if(this.last!==slot&&t<.5){this.last=slot;this.onThunder?.(hit.distance/343,power)}
    // Photosensitivity: at most two soft pulses, or a single slow glow.
    if(this.reduced)return power*.25*Math.exp(-t*3)*Math.min(1,t*8)
    return power*(Math.exp(-t*17)+.6*Math.exp(-Math.max(0,t-.16)*12)*(t>.16?1:0))
  }
}
