// Runs inside its own process with MERIDIAN_WORLD set. Prints one JSON line.
import {createHash} from 'node:crypto'
const route=await import('../../src/route.js')
const {world,LENGTH,PAVE,roadPoint,heading,grade,terrainHeight,EXTRA}=route
const {roadData}=await import('../../src/road.js'),{scatter}=await import('../../src/scatter.js')
const {surfaceAt}=await import('../../src/world/ground.ts'),{landmarkSites,footprint}=await import('../../src/world/landmarks.ts')
const {Drive}=await import('../../src/drive.js')
function survey(){
  const h=createHash('sha1'),r={finite:true,maxHeading:0,maxGrade:0}
  for(let d=0;d<=LENGTH;d+=20){
    const p=roadPoint(d,0),t=[-60,-12,12,60].map(l=>terrainHeight(d,l))
    if(![p.x,p.y,p.z,...t].every(Number.isFinite))r.finite=false
    r.maxHeading=Math.max(r.maxHeading,Math.abs(heading(d)));r.maxGrade=Math.max(r.maxGrade,Math.abs(grade(d)))
    h.update([p.x,p.y,p.z,...t].map(v=>v.toFixed(5)).join())
  }
  return {...r,hash:h.digest('hex')}
}
const a=survey(),b=survey()
let chunksFinite=true,seam=0
for(let i=0;i<LENGTH/80;i+=Math.ceil(LENGTH/80/12)){
  for(const p of roadData(i*80))for(const v of p.packet.position)if(!Number.isFinite(v)){chunksFinite=false;break}
  for(const v of scatter(i))if(!Number.isFinite(v)){chunksFinite=false;break}
  // The same station evaluated from either side of the joint.
  for(const l of [-40,-8,0,8,40]){const e=1e-7,d=(i+1)*80;seam=Math.max(seam,Math.abs(terrainHeight(d-e,l)-terrainHeight(d+e,l)))}
}
const surface={road:surfaceAt(300,1.9,0,{}).grip??0,off:surfaceAt(300,PAVE+4,0,{}).grip??0,offDrag:surfaceAt(300,PAVE+4,0,{}).drag??0}
const cruise={done:false,wide:0,wrecks:0,d:0}
{
  const s=new Drive(t=>{if(t==='impact')cruise.wrecks++});s.weather=world.weather;s.reset(0);s.toggleCruise()
  while(s.d<LENGTH-5&&s.time<1000){if(!s.autopilot)s.toggleCruise();s.tick();cruise.wide=Math.max(cruise.wide,Math.abs(s.l))}
  cruise.d=s.d;cruise.done=s.d>=LENGTH-5
}
const race={}
{
  const s=new Drive();s.weather=world.weather;s.reset(0,'race');s.tick({throttle:1})
  let wide=0
  for(let i=0;i<120*70;i++){s.tick({});if(i%12===0)for(const o of s.race.order)if(o.car)wide=Math.max(wide,Math.abs(o.car.l))}
  race.field=s.race.order.length;race.wide=wide;race.slowest=Math.min(...s.race.order.filter(o=>o.car).map(o=>o.car.d))
}
const sites=landmarkSites(),marks={count:sites.length,onRoad:0,overlap:0,same:JSON.stringify(sites)===JSON.stringify(landmarkSites())}
for(const s of sites)if(Math.abs(s.l)-footprint(s.name)[0]*s.scale<PAVE+.5)marks.onRoad++
for(let i=0;i<sites.length;i++)for(let j=i+1;j<sites.length&&sites[j].d-sites[i].d<30;j++){
  const [w,l]=footprint(sites[i].name),[x,y]=footprint(sites[j].name)
  if(sites[j].d-sites[i].d<l+y&&Math.abs(sites[i].l-sites[j].l)<w+x)marks.overlap++
}
console.log(JSON.stringify({world:world.id,...a,again:b.hash,chunksFinite,seam,surface,cruise,race,marks}))
