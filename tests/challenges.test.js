import {test} from 'node:test'
import assert from 'node:assert/strict'
const store=new Map()
globalThis.localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)}
const {Challenge,parTime,driftStart}=await import('../src/gameplay/challenges.ts')
const {LENGTH,curve}=await import('../src/route.js')
const car=(o={})=>({started:true,d:0,vel:25,sideVel:0,...o})
const run=(c,s,t)=>{for(let i=0;i<t*120;i++)c.tick(s,1/120)}

test('The clock waits for the driver and ends the run once',()=>{
  const c=new Challenge('traffic');run(c,car({started:false}),5);assert.equal(c.left,120)
  run(c,car(),121);assert.ok(c.done);assert.equal(c.reason,'Time');c.end('again');assert.equal(c.reason,'Time')
})
test('Sprint gates add time in order and leftover seconds score',()=>{
  const c=new Challenge('sprint'),s=car();assert.equal(c.gates.length,10);assert.ok(c.gates.at(-1)<LENGTH)
  for(const g of c.gates){assert.equal(c.next,g);const before=c.left;s.d=g;c.tick(s,1/120);if(!c.done)assert.ok(c.left>before)}
  assert.equal(c.reason,'All gates cleared');assert.ok(c.score>1000);assert.equal(c.cleared,10)
})
test('Par time grows with distance and shrinks with grip',()=>{
  assert.ok(parTime(0,1600)>parTime(0,800));assert.ok(parTime(800,1600,.5)>parTime(800,1600,1)*1.15)
})
test('Drift points need speed and angle, bank when straight, and vanish on a hit',()=>{
  const c=new Challenge('drift'),s=car()
  run(c,s,1);assert.equal(c.combo,0)
  s.sideVel=9;run(c,s,2);assert.ok(c.combo>200&&c.multiplier>=2);assert.equal(c.score,0)
  s.sideVel=0;run(c,s,1);assert.ok(c.score>200);assert.equal(c.combo,0)
  const had=c.score;s.sideVel=9;run(c,s,1);c.event('impact',{critical:false},s);assert.equal(c.combo,0);run(c,car(),1);assert.equal(c.score,had)
  s.vel=4;s.sideVel=3;run(c,s,1);assert.equal(c.combo,0)
})
test('Traffic passes score by closeness, chain, and a wreck ends the run',()=>{
  const near=new Challenge('traffic'),far=new Challenge('traffic'),s=car({vel:30})
  near.event('pass',2,s);far.event('pass',3.7,s);assert.ok(near.score>far.score*3)
  for(let i=0;i<3;i++)near.event('pass',2.4,s);assert.ok(near.multiplier>=2)
  near.event('impact',{critical:false},s);assert.equal(near.multiplier,1);assert.ok(!near.done)
  near.event('impact',{critical:true},s);assert.equal(near.reason,'Wrecked')
})
test('Best scores persist per mode',()=>{
  const c=new Challenge('traffic');c.score=99999;c.end('Time');assert.ok(c.record);assert.equal(c.medal,'Gold')
  const d=new Challenge('traffic');assert.equal(d.best,99999);d.score=10;d.end('Time');assert.ok(!d.record)
})
test('The drift stage starts on the bendiest part of the road',()=>{
  const bend=a=>{let n=0;for(let k=0;k<2400;k+=30)n+=Math.min(.02,Math.abs(curve(a+k)));return n}
  const d=driftStart();for(let x=200;x<LENGTH-3200;x+=700)assert.ok(bend(d)>=bend(x)-1e-9)
})
