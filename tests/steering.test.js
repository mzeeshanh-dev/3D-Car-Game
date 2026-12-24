import test from 'node:test'
import assert from 'node:assert/strict'
import {Drive} from '../src/drive.js'
const dt=1/120
// Same drive with and without the key, so bends in the road cancel out.
function tap(kmh,seconds,digital){
  const run=on=>{
    const s=new Drive();s.trafficEnabled=false;s.select(3);s.reset(600);s.wetness=0
    for(let i=0;i<7200&&s.kmh<kmh;i++)s.tick({throttle:1,turn:s.pace(dt).turn})
    const out=[]
    for(let i=0;i<144;i++){s.tick({throttle:.6,turn:on&&i<seconds*120?-1:0,digital});out.push([s.l,s.ay])}
    return out
  }
  const a=run(true),b=run(false),lat=a.map((x,i)=>x[1]-b[i][1])
  let snap=0;for(let i=1;i<lat.length;i++)snap=Math.max(snap,Math.abs(lat[i]-lat[i-1])/dt)
  return {moved:Math.abs(a.at(-1)[0]-b.at(-1)[0]),g:Math.max(...lat.map(Math.abs))/9.81,snap:snap/9.81}
}
test('A key tap at speed is a gentle lane change, not a jerk',()=>{
  const before=tap(150,.25,false),after=tap(150,.25,true)
  assert.ok(after.g<before.g*.75&&after.snap<before.snap*.75,JSON.stringify({before,after}))
  assert.ok(after.moved>.2,JSON.stringify(after))
})
test('Holding the key still reaches full steering',()=>{
  const s=new Drive();s.trafficEnabled=false;s.reset(600)
  for(let i=0;i<240;i++)s.tick({throttle:.4,turn:-1,digital:true})
  assert.ok(s.angle<-.97,s.angle);let last=s.angle
  for(let i=0;i<90;i++){s.tick({throttle:.4,turn:0,digital:true});assert.ok(s.angle<.02&&s.angle>=last-1e-6);last=s.angle}
  assert.ok(Math.abs(s.angle)<.05)
})
test('Reverse works from the start line in free drive',()=>{
  const s=new Drive();s.trafficEnabled=false;s.reset(0)
  for(let i=0;i<120*4;i++)s.tick({brake:1})
  assert.ok(s.gear===-1&&s.d<-12,s.d)
  for(let i=0;i<120*20;i++)s.tick({brake:1})
  assert.ok(s.d>=-90&&Number.isFinite(s.vel))
  for(let i=0;i<120*6;i++)s.tick({throttle:1})
  assert.ok(s.gear>0&&s.vel>5)
})
