import {world,PAVE,groundOffset,tunnels,bridges,ranges} from '../route.js'
import {iceMask} from './conditions.ts'

/** Height of the crowned carriageway relative to its centreline plane. */
export const crown=(l:number)=>{const x=Math.min(Math.abs(l),PAVE+.33);return -.00117*x*x}

export interface Surface{grip:number;drag:number;rough:number;kind:'asphalt'|'grass'|'sand'|'gravel'|'snow'|'ice'}
const loose={
  grass:{grip:.6,drag:.52,rough:.5},
  sand:{grip:.62,drag:1.15,rough:.42},
  gravel:{grip:.66,drag:.4,rough:.7},
  snow:{grip:.78,drag:1.35,rough:.35}   // relative to the already slick snow road
} as const
/** What a tyre at (d,l) stands on. grip multiplies the dry-asphalt value. */
export function surfaceAt(d:number,l:number,settled=0,out:any={}):Surface{
  const a=Math.abs(l)-PAVE
  const covered=ranges(d,tunnels,4)
  out.kind='asphalt';out.drag=0;out.rough=0
  out.grip=covered?1:world.grip
  if(world.ground==='snow'&&!covered){
    const ice=iceMask(d,l)*(ranges(d,bridges)?1:.9)
    out.kind=ice>.5?'ice':'snow'
    out.grip=world.grip*(1-.46*ice)
    out.rough=.06*(1-ice)
  }else if(settled>0&&!covered){
    out.kind='snow'
    out.grip*=1-.4*settled
  }
  if(a>.12&&world.open){
    const t=loose[world.loose],k=Math.min(1,(a-.12)/.5)
    out.kind=world.loose
    out.grip*=1+(t.grip-1)*k
    out.drag=t.drag*k;out.rough=t.rough*k
  }
  return out
}
export const wheelLift=(d:number,l:number)=>groundOffset(d,l)
