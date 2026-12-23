import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {Vector3} from 'three'
import {vehicleData,lineup} from '../src/motor.js'
import {setup} from '../src/chassis.js'
import {added,modelKey,driveOf,donorOf} from '../src/vehicles/roster.ts'
import {contactFrame,DentSolver} from '../src/damage-core.js'
import {Drive} from '../src/drive.js'

const fetch0=globalThis.fetch
globalThis.fetch=async p=>new Response(await readFile(new URL('../public/'+p,import.meta.url)))
const cars=[]
for(const [i,v] of added.entries())cars.push({v,slot:i+3,full:await vehicleData(modelKey(i+3)),lite:await vehicleData(modelKey(i+3),true)})
globalThis.fetch=fetch0
const near=(a,b,t,m='')=>assert.ok(Math.abs(a-b)<t,m+' '+a+' vs '+b)

test('Every added car has its own body, a lighter LOD and a donor cockpit',()=>{
  const seen=new Set()
  for(const {v,slot,full,lite} of cars){
    const tris=m=>(m.body.index.count+4*m.wheel.index.count)/3
    assert.equal(full.variant,slot+3);assert.equal(full.id,v.donor);assert.equal(donorOf(slot+3),v.donor)
    assert.equal(full.label,v.info.name);assert.equal(lineup[slot].name,v.info.name)
    assert.ok(tris(lite)>9000&&tris(lite)<=16000&&tris(full)>tris(lite)*1.5,v.id+' '+tris(full)+' '+tris(lite))
    seen.add(full.body.attributes.position.count)
  }
  assert.equal(seen.size,added.length)
})
test('Model geometry agrees with the physics envelope',()=>{
  for(const {v,slot,full,lite} of cars)for(const m of [full,lite]){
    const cfg=setup[slot],[hub,f,r]=v.hub
    near(m.offset,hub,1e-4);near(m.front,f,1e-4);near(m.rear,r,1e-4)
    near(m.radius,cfg.radius,1e-4);near(m.rear-m.front,cfg.wb,.01,v.id)
    m.body.computeBoundingBox();const b=m.body.boundingBox
    near(-b.min.z,cfg.nose,.16,v.id+' nose');near(b.max.z,cfg.tail,.22,v.id+' tail')
    assert.ok(b.max.x<v.info.edge+.17&&b.min.y>.1)
    let tread=0;const p=m.wheel.attributes.position
    for(let i=0;i<p.count;i++)tread=Math.max(tread,Math.hypot(p.getY(i),p.getZ(i)))
    near(tread,m.radius,1e-3)
  }
})
test('Triangles are indexed, non-degenerate and lamps sit at the right ends',()=>{
  const a=new Vector3(),b=new Vector3(),c=new Vector3()
  for(const {v,full,lite} of cars)for(const m of [full,lite]){
    for(const g of [m.body,m.wheel]){
      const p=g.attributes.position,ix=g.index.array
      assert.ok(p.array.every(Number.isFinite))
      for(let i=0;i<ix.length;i+=3){
        a.fromBufferAttribute(p,ix[i]);b.fromBufferAttribute(p,ix[i+1]).sub(a);c.fromBufferAttribute(p,ix[i+2]).sub(a)
        assert.ok(b.cross(c).lengthSq()>0,v.id)
      }
    }
    const {position:p,finish:f}=m.body.attributes,seen=new Set()
    for(let i=0;i<p.count;i++){
      const t=f.getX(i),z=p.getZ(i),x=p.getX(i),side=x>0?'R':'L'
      if(t===8||t===9){assert.ok(z>1.4,v.id+' rear lamp at '+z);seen.add((t===8?'brake':'tail')+side)}
      if(t===10&&Math.abs(x)>.3)seen.add((z<-.7?'head':z>.7?'reverse':'roof')+side)
      if(t===12)assert.ok(z>1.8)
    }
    for(const lamp of ['brake','tail','head','reverse'])for(const s of 'LR')assert.ok(seen.has(lamp+s),v.id+' lacks '+lamp+s)
  }
})
test('Impacts dent the added bodies without touching the shared geometry',()=>{
  for(const {v,full} of cars){
    const {position,normal,finish}=full.body.attributes,rest=position.array.slice()
    const solver=new DentSolver({rest:position.array,normal:normal.array,ids:finish.array,idx:full.body.index.array,scale:32767,front:full.front,rear:full.rear})
    assert.ok(solver.strike(contactFrame({point:[-.2,.62,-setup[3].nose+.1],normal:[0,0,-1],speed:24,deltaV:17,traffic:true})),v.id)
    assert.deepEqual(position.array,rest)
  }
})
function run(slot,seconds,input,prep){
  const s=new Drive();s.trafficEnabled=false;s.wetness=0;s.select(slot);s.reset(0);s.wetness=0;prep?.(s)
  let to100=null
  for(let t=0;t<seconds;t+=1/120){s.tick(typeof input==='function'?input(s,t):input);if(to100==null&&s.kmh>=100)to100=s.time}
  return {s,to100}
}
test('Classes accelerate in the expected order',()=>{
  const time=Object.fromEntries(added.map((v,i)=>[v.id,run(i+3,10,{throttle:1}).to100]))
  assert.ok(Object.values(time).every(t=>t>2.5&&t<9.5),JSON.stringify(time))
  assert.ok(time.tarn<time.aldera&&time.kestrel<time.aldera&&time.kestrel<time.ridgeback,JSON.stringify(time))
})
test('Driven axle follows the configuration',()=>{
  assert.deepEqual(added.map((_,i)=>driveOf(i+3)),['RWD','AWD','FWD','AWD'])
  const pull=slot=>{const {s}=run(slot,.8,{throttle:1});const w=s.ride.wheels;return [w[0].fx+w[1].fx,w[2].fx+w[3].fx]}
  const [mf,mr]=pull(3),[sf,sr]=pull(5),[rf,rr]=pull(6)
  assert.ok(mr>1&&Math.abs(mf)<.4,'muscle '+mf+' '+mr)
  assert.ok(sf>1&&Math.abs(sr)<.4,'saloon '+sf+' '+sr)
  assert.ok(rf>.6&&rr>.6,'suv '+rf+' '+rr)
})
function stopping(slot,abs,damage=0){
  const s=new Drive();s.trafficEnabled=false;s.select(slot);s.reset(0);s.wetness=0;s.absOn=abs
  while(s.kmh<100)s.tick({throttle:1})
  const from=s.d;s.brakeDamage=damage
  while(s.vel>.05)s.tick({brake:1})
  return s.d-from
}
test('Locked wheels stop later than ABS, and damaged brakes later still',()=>{
  for(const slot of [0,4,6]){
    const on=stopping(slot,true),off=stopping(slot,false)
    assert.ok(on>25&&on<75&&off>on*1.02,slot+': ABS '+on.toFixed(1)+' m, locked '+off.toFixed(1)+' m')
  }
  assert.ok(stopping(3,true,.9)>stopping(3,true)*1.15)
})
test('Traction control limits wheelspin on a powerful rear-drive launch',()=>{
  const peak=tc=>{let p=0;run(3,2,s=>{p=Math.max(p,s.spinR);return {throttle:1}},s=>{s.tcOn=tc;s.wetness=1});return p}
  assert.ok(peak(false)>.4,'spin '+peak(false))
})
const {tuned,kitOptions}=await import('../src/vehicles/tuning.ts'),{spoilerGeometry}=await import('../src/vehicles/spoiler.ts')
test('Upgrades change what the physics does, and stock is the untouched car',()=>{
  assert.equal(tuned(3,[0,0,0,2]),lineup[3])
  const time=kit=>{const s=new Drive();s.kits=[];s.kits[3]=kit;s.trafficEnabled=false;s.select(3);s.reset(0);s.wetness=0;while(s.kmh<140&&s.time<30)s.tick({throttle:1,turn:s.pace(1/120).turn});return s.time}
  const stock=time([0,0,0,0]),stage2=time([2,0,0,0])
  assert.ok(stage2<stock-.1,stock+' '+stage2)
  assert.ok(tuned(4,[0,2,0]).tread.snow>lineup[4].tread.snow&&tuned(4,[0,2,0]).grip<lineup[4].grip)
  assert.ok(tuned(0,[0,0,2]).fade<.5)
  assert.ok(kitOptions.every(o=>o.length===3))
})
test('Spoilers sit on the boot lid of the cars that take them',()=>{
  const {full}=cars[0]
  for(const kind of [1,2]){
    const g=spoilerGeometry(full.body,full.tail,kind);g.computeBoundingBox();const b=g.boundingBox
    assert.ok(b.max.z<full.tail+.05&&b.min.z>full.tail-.5&&b.min.y>.8&&b.max.y<1.45,JSON.stringify(b))
    assert.ok(Array.from(g.attributes.normal.array).every(Number.isFinite))
  }
  assert.equal(spoilerGeometry(full.body,full.tail,0),null)
})
test('Bent suspension costs cornering grip',()=>{
  const corner=bent=>{const s=new Drive();s.trafficEnabled=false;s.select(3);s.reset(0);s.wetness=0;while(s.kmh<90)s.tick({throttle:1,turn:s.pace(1/120).turn});s.suspension=bent;let g=0;for(let i=0;i<90;i++){s.tick({throttle:.3,turn:1});g=Math.max(g,Math.abs(s.ay))}return g}
  const ok=corner(0),bad=corner(1)
  assert.ok(ok>0&&bad<ok*.95,ok+' '+bad)
})
