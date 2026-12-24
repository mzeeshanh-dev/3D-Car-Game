import {Vector3,Matrix4,Quaternion,Euler} from 'three'
import {world,EXTRA,PAVE,LENGTH,CHUNK,TAU,random,noise,blend,ranges,smooth,roadPoint,heading,grade,bank,bridges,tunnels,towns,forests,creekExtent,creekWidth,terrainHeight} from '../route.js'

// Species ids are the upstream instancing slots (see nature.js).
const OAK=0,MAPLE=1,BIRCH=2,FIR=3,CYPRESS=4,ROCK=5,SCREE=9,FERN=11,GRASS=12,FLOWER=13,SHRUB=14,SPURGE=15,LITTER=16,POSTER=17,MEADOW=23
const nominal=[17.37,17.39,20.26,20.5,14.92]
const crown=[[17.37,19.37],[18.54,19.09],[16.42,22.58],[11.125,22.224],[3.957,16.827]]

interface Palette{
  near:number;belt:number;far:number            // tree chance / counts per side per chunk
  species:(roll:number,wood:number)=>number
  height:[number,number]
  rocks:number;boulders:number;scree:number
  low:number;lowKind:(roll:number,wood:number)=>number
  meadow:number
  green:[number,number]                          // instance hue: <1 blue-green, >1 warm
  rockHue:number
  offset:number
}
const palettes:Record<string,Palette>={
  sand:{near:0,belt:0,far:0,species:()=>FIR,height:[8,12],rocks:.1,boulders:.05,scree:2,low:120,lowKind:r=>r<.36?SHRUB:r<.72?GRASS:SPURGE,meadow:.12,green:[1.35,1.75],rockHue:1.08,offset:2.2},
  plain:{near:.07,belt:.12,far:46,species:r=>r<.4?OAK:r<.6?MAPLE:BIRCH,height:[10,19],rocks:.02,boulders:0,scree:.5,low:330,lowKind:r=>r<.62?GRASS:r<.78?FLOWER:r<.9?SPURGE:SHRUB,meadow:.95,green:[.95,1.22],rockHue:1,offset:5},
  coast:{near:.1,belt:.16,far:60,species:(r,w)=>w>.3?(r<.75?FIR:OAK):r<.6?CYPRESS:r<.85?FIR:OAK,height:[9,17],rocks:.42,boulders:.2,scree:3,low:380,lowKind:r=>r<.3?SHRUB:r<.62?GRASS:r<.84?FLOWER:SPURGE,meadow:.8,green:[1,1.3],rockHue:1.06,offset:0},
  wood:{near:.82,belt:.95,far:205,species:r=>r<.56?FIR:r<.76?BIRCH:r<.9?OAK:MAPLE,height:[14,25],rocks:.34,boulders:.14,scree:3,low:470,lowKind:r=>r<.46?FERN:r<.66?SHRUB:r<.86?GRASS:SPURGE,meadow:.35,green:[.86,1.06],rockHue:.96,offset:0},
  snow:{near:.2,belt:.32,far:130,species:r=>r<.94?FIR:BIRCH,height:[10,19],rocks:.16,boulders:.12,scree:.6,low:46,lowKind:r=>r<.7?SHRUB:GRASS,meadow:0,green:[.8,.95],rockHue:.95,offset:2.6}
}
/** Deterministic plants and rocks for one 80 m section of a generated route. */
export function planting(index:number,STRIDE:number):Float32Array{
  const p=palettes[world.ground]
  const start=index*CHUNK,end=start+CHUNK
  const rng=random(index*359+(world.path!.seed^7878)),u=(a:number,b:number)=>a+(b-a)*rng()
  const out=new Float32Array(3600*STRIDE)
  let n=0
  const mat=new Matrix4(),q=new Quaternion(),e=new Euler(),dims=new Vector3()
  const ground=(d:number,l:number,h=0)=>{
    const c=Math.max(-32,Math.min(32,l)),v=roadPoint(d,c)
    v.x+=l-c;v.y=terrainHeight(d,l)+h
    return v
  }
  function put(id:number,at:Vector3,x:number,y:number,z:number,rot:number,bri=1,tint=1,tilt=0,roll=0,attr=0){
    if(n>=out.length)return
    q.setFromEuler(e.set(tilt,rot,roll,'YXZ'))
    mat.compose(at,q,dims.set(x,y,z)).toArray(out,n)
    out[n+3]=attr
    out[n+16]=bri*tint;out[n+17]=bri*(1.025-tint*.025);out[n+18]=bri*(1.18-.18*tint);out[n+19]=id
    n+=STRIDE
  }
  const built=(d:number,pad:number)=>ranges(d,bridges,pad)||ranges(d,tunnels,pad)
  const overpass=(d:number,pad:number)=>world.overpasses.some(o=>Math.abs(o-d)<pad)
  const sill=world.sea?.4:-1e9
  function tree(d:number,l:number,far:boolean,wood:number){
    if(ranges(d,towns,8)&&Math.abs(l)<44||ranges(d,tunnels,14)&&Math.abs(l)<PAVE+7||overpass(d,16)&&Math.abs(l)<PAVE+26)return
    if(l>0&&creekExtent(d)>.2&&l<creekWidth(d)+.4)return
    if(world.sea&&l<-PAVE-5)return
    const id=p.species(rng(),wood),h=u(...p.height)*(id===CYPRESS?.72:1)
    const at=ground(d,l,far?-.65:-.42)
    if(at.y<sill)return
    if(!far){
      const r=.9*h/nominal[id]
      at.y=Math.max(at.y-1.4,Math.min(at.y,Math.min(terrainHeight(d,l-r),terrainHeight(d,l+r))-.03))
    }
    const scale=h/nominal[id],girth=scale*u(.88,1.14),a=u(0,TAU)
    const bri=u(.76,1.08),hue=u(...p.green),phase=u(-3.7,3.7)
    if(!far)put(id,at,girth,scale,girth,a,bri,hue,0,0,phase)
    const view=roadPoint(d-60,1.3),yaw=Math.atan2(view.x-at.x,view.z-at.z)
    const tile=(Math.round((yaw-a)*4/TAU)+32)%4+4*id
    const j=n
    put(POSTER,at,girth*crown[id][0],scale*crown[id][1],scale,0,bri*.94,hue,0,0,phase)
    if(n>j){out[j+7]=tile;out[j+11]=far?1:0;out[j+15]=d}
  }
  function rock(d:number,s:number,w:number,h:number,z:number,away:number,small=false){
    const l=s*(PAVE+.46+away+w*1.1)
    if(world.sea&&l<-PAVE-7||l>0&&creekExtent(d)>.2&&l<creekWidth(d)+w)return
    const at=ground(d,l,-h*.42)
    if(at.y+h<sill)return
    put(small?SCREE+Math.floor(rng()*2):ROCK+Math.floor(rng()*4),at,w,h,z,-heading(d)+u(-.6,.6),u(.74,1.14),p.rockHue*u(.93,1.07),u(-.25,.25),u(-.2,.12))
  }
  for(const s of [-1,1]){
    for(let d=start+rng()*3;d<end;d+=u(2.2,5)){
      if(built(d,18)||ranges(d,towns,6))continue
      const wood=world.ground==='wood'?1:blend(d,forests,50)
      const more=world.ground==='wood'?1:1+wood*4.6
      const canyon=blend(d,world.canyons,60)
      if(rng()<p.rocks+canyon*.3)rock(d,s,u(.4,1.5),u(.5,1.9),u(.9,2.6),world.open?u(world.open*.75,world.open+16):u(.25,3.5))
      if(rng()<p.boulders+canyon*.25)rock(d,s,u(1.8,4.2),u(1.6,5),u(2.2,5.6),world.open?u(world.open+2,world.open+34):u(1.6,7))
      if(rng()<p.near*more)tree(d,s*(PAVE+u(2.3,5.6)+p.offset+(world.open?1.5:0)),false,wood)
      if(rng()<p.belt*more)tree(d,s*(PAVE+u(6.6,15)+p.offset),false,wood)
      for(let i=p.scree;rng()<i;i--){const b=u(.12,.5);rock(d+u(-1,1),s,b,b*.6,b*.8,world.open?u(1,world.open+8):u(0,1.4),true)}
    }
    for(let j=0;j<p.far;j++){
      const d=u(start,end),wood=world.ground==='wood'?1:blend(d,forests,40)
      if(built(d,20))continue
      const l=s*(PAVE+13+p.offset+Math.pow(rng(),1.35)*120)
      if(ranges(d,towns,8)&&Math.abs(l)<PAVE+world.open+46)continue
      // Groves instead of an even scatter outside the woods.
      if(world.ground!=='wood'&&noise(d*.012,l*.021)<.12-wood*.8)continue
      tree(d,l,true,wood)
    }
    for(let j=0;j<p.low;j++){
      const d=u(start,end)
      if(built(d,8)||ranges(d,towns,4)&&rng()<.7)continue
      const wood=world.ground==='wood'?1:blend(d,forests,50)
      const spread=world.open?world.open+26:6.4
      const l=s*(PAVE+.42+Math.pow(rng(),world.open?1.25:2)*spread)
      if(world.open&&noise(d*.09,l*.13)<-.12)continue
      if(l>0&&creekExtent(d)>.25&&l>PAVE+1.4&&l<creekWidth(d)-.3)continue
      const id=p.lowKind(rng(),wood)
      const h=id===SHRUB?u(.6,1.6):id===FERN?u(.35,.9):u(.22,.66)
      const at=ground(d,l,-h*.12)
      if(at.y<sill)continue
      const w=h*u(1,1.45)
      put(id,at,w,h,w,u(0,TAU),u(.7,1.12),u(...p.green),u(-.2,.2),u(-.2,.2))
    }
    if(world.ground==='wood')for(let j=0;j<46;j++){
      const d=u(start,end)
      if(built(d,6))continue
      const l=s*(PAVE-u(0,.42))
      put(LITTER,roadPoint(d,l,-.00117*l*l+.009),u(.5,1),1,u(.7,1.8),-heading(d),u(.76,1.13),1,grade(d),bank(d)-.00234*l)
    }
    for(let i=0;i<205*p.meadow;i++){
      const d=u(start,end)
      if(built(d,8)||ranges(d,towns,5))continue
      const l=s*(PAVE+.55+rng()**2*(world.open?5:1.8))
      if(l>0&&creekExtent(d)>.14&&l>PAVE+1.3)continue
      const w=.43+rng()*.5,h=.13+rng()*.28
      put(MEADOW,ground(d,l,-.03),w,h,w,rng()*TAU,.7+.44*rng(),p.green[0]*(.9+.3*rng()),0,0,noise(d*.18,l*.47)>.1?rng():0)
    }
  }
  return out.slice(0,n)
}
