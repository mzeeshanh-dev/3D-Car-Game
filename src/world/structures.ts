import {Vector3} from 'three'
import {world,EXTRA,PAVE,LENGTH,roadPoint,heading,terrainHeight,altitude,ranges,tunnels,bridges,towns} from '../route.js'

// Civil works for the generated routes, written into the same per-chunk hard
// surface batch as the guardrails. Everything is keyed to even stations, so a
// structure is split cleanly wherever a streamed chunk ends.
const concrete=[.47,.455,.42],pale=[.6,.585,.545],dark=[.2,.2,.205],steel=[.33,.35,.37],lamp=[1,.86,.62],rust=[.36,.21,.13]
const V=Vector3
type B=any

function ribbon(b:B,d:number,l:number,h:number,l2:number,h2:number,tone:number[],glow=0,n=2){
  b.face(roadPoint(d,l,h),roadPoint(d,l2,h2),roadPoint(d+n,l2,h2),roadPoint(d+n,l,h),tone,0,glow)
}
function bridge(b:B,d:number,span:[number,number]){
  const w=PAVE+1.05
  for(const s of [-1,1]){
    ribbon(b,d,s*(PAVE+.3),-.05,s*w,-.02,concrete)
    ribbon(b,d,s*w,-.02,s*w,-.95,pale)
    ribbon(b,d,s*w,-.95,s*(w-1.5),-1.25,dark)
  }
  ribbon(b,d,-(w-1.5),-1.25,w-1.5,-1.25,dark)
  const k=d-span[0]
  if(k>6&&span[1]-d>6&&k%36===18){
    const a=heading(d),deck=altitude(d)-1.2,foot=terrainHeight(d,0)-1
    const h=Math.max(1,deck-foot)
    const p=roadPoint(d,0,0)
    if(world.ground==='wood'||world.ground==='snow'){
      for(const s of [-.62,.62]){const q=roadPoint(d,s*PAVE);q.y=foot+h/2;b.box(q,1.15,h,1.3,a,concrete)}
      p.y=deck-.45;b.box(p,2*PAVE,.9,1.5,a,concrete)
    }else{
      p.y=foot+h/2;b.box(p,PAVE*.95,h,1.9,a,concrete)
      p.y=deck-.6;b.box(p,2*PAVE-.6,1.2,2.3,a,pale)
    }
  }
}
// Horseshoe bore. Lit by the ceiling lamp model already in the road shader.
const arch=(()=>{
  const pts:[number,number][]=[]
  const w=PAVE+.62,wall=2.5,rise=4.1
  pts.push([w,-.1],[w,wall])
  for(let i=1;i<=7;i++){const t=i/8*Math.PI/2;pts.push([w*Math.cos(t),wall+rise*Math.sin(t)])}
  pts.push([0,wall+rise])
  return pts
})()
function tunnel(b:B,d:number,span:[number,number]){
  for(const s of [-1,1]){
    for(let i=1;i<arch.length;i++){
      const [l,h]=arch[i-1],[m,k]=arch[i]
      const tone=i===1?pale:dark
      ribbon(b,d,s*l,h,s*m,k,tone,i===1?.05:.015)
    }
    if(d%8===4){
      const p=roadPoint(d,s*2.42,6.05)
      b.box(p,.34,.09,1.9,heading(d),lamp,.1,1.5)
    }
    ribbon(b,d,s*(PAVE+.12),.1,s*(PAVE+.62),.1,concrete)
    ribbon(b,d,s*(PAVE+.12),-.05,s*(PAVE+.12),.1,concrete)
  }
  for(const [at,dir] of [[span[0],-1],[span[1]-2,1]] as const)if(d===at){
    // Portal: a ring of voussoirs out to a headwall that meets the cutting.
    const e=dir<0?d:d+2,out=e+dir*1.1
    for(const s of [-1,1])for(let i=1;i<arch.length;i++){
      const [l,h]=arch[i-1],[m,k]=arch[i]
      const grow=(x:number,y:number):[number,number]=>[Math.max(x*1.75,x+4.4)*(x>.01?1:0),i>1||y>1?y*1.36+1.1:y]
      const [gl,gh]=grow(l,h),[gm,gk]=grow(m,k)
      b.face(roadPoint(out,s*l,h),roadPoint(out,s*gl,gh),roadPoint(out,s*gm,gk),roadPoint(out,s*m,k),pale)
      b.face(roadPoint(out,s*l,h),roadPoint(e,s*l,h),roadPoint(e,s*m,k),roadPoint(out,s*m,k),concrete)
      b.face(roadPoint(out,s*gl,gh),roadPoint(e-dir*3,s*gl,gh),roadPoint(e-dir*3,s*gm,gk),roadPoint(out,s*gm,gk),concrete)
    }
  }
}
function overpass(b:B,d:number){
  const a=heading(d),reach=PAVE+7
  const top=roadPoint(d,0,6.7)
  b.box(top,2*reach+16,1.05,9.4,a,pale)
  for(const v of [-4.6,4.6]){
    const p=roadPoint(d+v,0,7.65);b.box(p,2*reach+16,.95,.24,a,concrete)
    const q=roadPoint(d+v,0,8.45);b.box(q,2*reach+16,.07,.07,a,steel,.6)
  }
  for(const s of [-1,1]){
    for(const v of [-3,0,3]){const p=roadPoint(d+v,s*(PAVE+1.9),2.9);b.box(p,.95,6.7,.95,a,concrete)}
    // Embankment block carrying the crossing road down to grade.
    const p=roadPoint(d,s*(reach+13),2.6);b.box(p,11,8,10.6,a,concrete)
    const plate=roadPoint(d-4.78,s*3.6,7.6);b.box(plate,.16,.5,.03,a,[.9,.55,.06],.2,.4)
  }
}
function streetlight(b:B,d:number,s:number){
  const a=heading(d)
  b.box(roadPoint(d,s*(PAVE+1.15),4.6),.15,9.4,.15,a,steel,.5)
  b.box(roadPoint(d,s*(PAVE-.25),9.2),2.9,.09,.11,a,steel,.5)
  b.box(roadPoint(d,s*(PAVE-1.6),9.12),.86,.1,.3,a,lamp,.1,1.1)
}
function gantry(b:B,d:number){
  const a=heading(d)
  for(const s of [-1,1])b.box(roadPoint(d,s*(PAVE+1),3.7),.34,7.6,.34,a,steel,.5)
  b.box(roadPoint(d,0,7.25),2*PAVE+2.2,.34,.5,a,steel,.5)
  for(const l of [2.15,5.9]){
    b.box(roadPoint(d-.32,l,7.35),3.3,1.9,.09,a,[.03,.2,.115],.12,.16)
    b.box(roadPoint(d-.38,l,7.85),2.4,.24,.02,a,[.85,.87,.84],.1,.3)
    b.box(roadPoint(d-.38,l-.4,7.4),1.6,.18,.02,a,[.85,.87,.84],.1,.3)
    b.box(roadPoint(d-.38,l,6.85),.16,.5,.02,a,[.85,.87,.84],.1,.3)
  }
}
export function structures(b:B,d:number){
  const span=ranges(d,bridges)
  if(span&&d<span[1])bridge(b,d,span)
  const bore=ranges(d,tunnels)
  if(bore&&d<bore[1])tunnel(b,d,bore)
  if(world.overpasses.includes(d))overpass(b,d)
  if(!bore){
    const lit=world.streetlights||!!ranges(d,towns)
    const step=world.streetlights?40:32
    if(lit&&!world.overpasses.some(o=>Math.abs(o-d)<8)){
      if(d%step===0)streetlight(b,d,1)
      if(d%step===step/2)streetlight(b,d,-1)
    }
  }
  if(world.streetlights&&d>0&&d<LENGTH-300&&d%world.stage===world.stage-600)gantry(b,d)
}
