import {test} from 'node:test'
import assert from 'node:assert/strict'
import {MotorSynth,engineBank} from '../src/engine.js'
import {SonicState} from '../src/sonic-state.js'
import {Drive} from '../src/drive.js'
import {lineup} from '../src/motor.js'

const rate=48000,bank=engineBank(rate)
function render(slot,seconds,levels,camera=0){
  const s=new Drive();s.trafficEnabled=slot%2===0;s.select(slot);s.reset(0)
  const state=new SonicState(),synth=new MotorSynth(rate,bank);if(levels)synth.set(levels)
  let sum=0,peak=0,n=0,edge=0,last=0
  const L=new Float32Array(128),R=new Float32Array(128)
  for(let q=0;q<seconds*375;q++){
    s.tick({throttle:1},128/rate)
    if(q%6===0)synth.set(state.sample(s,camera).slice())
    synth.process(L,R)
    for(const v of L){if(!Number.isFinite(v))return {bad:q};sum+=v*v;peak=Math.max(peak,Math.abs(v));edge+=Math.abs(v-last);last=v;n++}
  }
  return {rms:Math.sqrt(sum/n),peak,bright:edge/n/Math.sqrt(sum/n)}
}
test('Every engine renders finite, audible, unclipped sound outside and in the cabin',()=>{
  const tone=[]
  for(let i=0;i<lineup.length;i++)for(const camera of [0,4]){
    const r=render(i,2.2,null,camera)
    assert.ok(!('bad' in r)&&r.rms>.004&&r.peak<1,lineup[i].name+' '+JSON.stringify(r));if(!camera)tone.push(r.bright.toFixed(4))
  }
  assert.equal(new Set(tone).size,lineup.length)
})
test('Engine and environment levels work separately',()=>{
  const full=render(3,1.5,null),quiet=render(3,1.5,{engine:0,ambient:1}),dry=render(3,1.5,{engine:1,ambient:0}),none=render(3,1.5,{engine:0,ambient:0})
  assert.ok(quiet.rms<full.rms&&dry.rms<=full.rms*1.1&&none.rms<full.rms*.2,JSON.stringify({full,quiet,dry,none}))
})
test('Every engine has a finite gear-change sound and keeps shifting through its gears',async()=>{
  const {AcousticCues}=await import('../src/sonic-cues.js'),{setup}=await import('../src/chassis.js')
  for(let i=0;i<lineup.length;i++){
    const s=new Drive();s.trafficEnabled=false;s.select(i);s.reset(0);s.wetness=0
    const p=new SonicState().sample(s,0),heard=[]
    for(const delta of [1,-1])AcousticCues.prototype.shift.call({contact:(...a)=>heard.push(...a.slice(1)),rng:()=>.5},delta,p)
    assert.ok(heard.length>10&&heard.every(Number.isFinite),lineup[i].name)
    let top=1;for(let k=0;k<120*30;k++){s.tick({throttle:1,turn:s.pace(1/120).turn});top=Math.max(top,s.gear)}
    assert.ok(top>=Math.min(3,setup[i].gears.length),lineup[i].name+' reached gear '+top)
  }
})
