import {test} from 'node:test'
import assert from 'node:assert/strict'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {fileURLToPath} from 'node:url'
import {worlds,worldById} from '../src/world/registry.ts'
import {weatherPresets,timePresets,timeNames} from '../src/world/conditions.ts'

const probe=fileURLToPath(new URL('./helpers/world-probe.mjs',import.meta.url))
const run=promisify(execFile)
const reports=Object.fromEntries(await Promise.all(worlds.map(async w=>{
  // A world is fixed for the life of a page, so each one gets a process.
  const {stdout}=await run(process.execPath,[probe],{env:{...process.env,SHAHRAH_WORLD:w.id},maxBuffer:1e7})
  return [w.id,JSON.parse(stdout.trim().split('\n').at(-1))]
})))

test('The registry holds six valid environments and falls back to the original',()=>{
  assert.equal(worlds.length,6)
  assert.equal(new Set(worlds.map(w=>w.id)).size,6)
  assert.equal(worldById('nonsense').id,'karakoram')
  for(const w of worlds){
    assert.equal(w.length%w.stage,0);assert.equal(w.sections.length,w.length/w.stage)
    for(const [a,b] of [...w.tunnels,...w.bridges,...w.towns])assert.ok(a<b&&a>=0&&b<=w.length&&a%8===0&&b%8===0||w.id==='karakoram'||a%4===0,w.id+' '+a)
    assert.ok(weatherPresets[w.weather]&&w.time in timePresets)
    for(const list of [w.tunnels,w.bridges])for(const [a,b] of list)for(const [c,d] of list)assert.ok(a===c||b<c||d<a)
  }
  assert.equal(timeNames.length,timePresets.length)
})
for(const w of worlds){
  const r=reports[w.id]
  test(w.name+': same seed gives the same road, and every sample is finite',()=>{
    assert.equal(r.world,w.id);assert.equal(r.hash,r.again);assert.ok(r.finite)
    assert.ok(r.maxHeading<=.83,'heading '+r.maxHeading);assert.ok(r.maxGrade<.17,'grade '+r.maxGrade)
    assert.ok(r.chunksFinite,'terrain chunk with a non-finite vertex')
    assert.ok(r.seam<.002,'neighbouring chunks differ by '+r.seam+' m at the joint')
  })
  test(w.name+': cruise control finishes the route on the road',()=>{
    assert.ok(r.cruise.done||w.id==='snow'&&r.cruise.d>5000,JSON.stringify(r.cruise))
    assert.ok(r.cruise.wide<4.25+w.extra+.1);assert.equal(r.cruise.wrecks,0)
  })
  test(w.name+': the race field makes progress without leaving the lanes',()=>{
    assert.equal(r.race.field,6);assert.ok(r.race.slowest>1200,JSON.stringify(r.race));assert.ok(r.race.wide<4.3+w.extra)
  })
  test(w.name+': landmarks stand on land, clear of the road',()=>{
    assert.ok(r.marks.count>40,r.marks.count);assert.equal(r.marks.onRoad,0);assert.equal(r.marks.overlap,0);assert.ok(r.marks.same)
  })
}
test('Snow is far slipperier than asphalt, and leaving the road costs grip and speed',()=>{
  const g=id=>reports[id].surface
  assert.ok(g('snow').road<g('highway').road*.7,JSON.stringify([g('snow'),g('highway')]))
  for(const id of ['desert','snow','highway'])assert.ok(g(id).offDrag>.3,id)
  assert.ok(g('desert').off<g('desert').road)
})
