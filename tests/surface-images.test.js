import assert from 'node:assert/strict'
import test from 'node:test'
import {SurfaceImages,handheld,mipSize} from '../src/surface-images.js'
import {renderPixelCap,profiles} from '../src/fidelity.js'

test('Only handheld Auto and Low cap the offscreen buffers below their desktop preset',()=>{
  assert.deepEqual(profiles.map(p=>renderPixelCap(p,false)),profiles.map(p=>p.pixels))
  assert.deepEqual(profiles.map(p=>renderPixelCap(p,true)),[1280000,960000,...profiles.slice(2).map(p=>p.pixels)])
})

test('Phone profiles leave signs, paint, road texture and instrument art intact',()=>{
  assert.equal(handheld(false,375,812),false)
  assert.equal(handheld(true,844,390),true)
  assert.equal(handheld(true,390,844),true)
  assert.equal(handheld(true,1400,1024),false)
  assert.deepEqual(mipSize('skyday.webp',6144,1536,true,8192),[3072,768])
  assert.deepEqual(mipSize('villages.webp',3072,3072,true,8192),[1536,1536])
  assert.deepEqual(mipSize('skypeaks.webp',8192,768,false,8192),[8192,768])
  assert.deepEqual(mipSize('skypeaks.webp',8192,768,false,4096),[4096,384])
  for(const name of ['beads.png','signs','cockpit','weather.png','botany.webp']){
    assert.deepEqual(mipSize(name,1536,1536,true,8192),[1536,1536])
  }
})

test('Upgrading an existing handheld source keeps the texture reference and frees its previous storage',async t=>{
  const previous=globalThis.createImageBitmap
  t.after(()=>{if(previous)globalThis.createImageBitmap=previous;else delete globalThis.createImageBitmap})
  const image={width:6144,height:1536}
  let closed=0,invalidated=0,disposed=0
  globalThis.createImageBitmap=async (original,flags)=>{
    assert.equal(original,image)
    assert.equal(flags.imageOrientation,'flipY')
    assert.equal(flags.premultiplyAlpha,'none')
    return {width:flags.resizeWidth,height:flags.resizeHeight,close:()=>closed++}
  }
  const bank=new SurfaceImages(true,0,8192,()=>invalidated++,{loadAsync:async url=>{if(url.includes('/phone/'))throw Error('no copy');return image}})
  const texture=await bank.load('skyday.webp')
  texture.addEventListener('dispose',()=>disposed++)
  assert.equal(texture.image.width,3072)
  assert.equal(texture.flipY,false)
  bank.select(4);clearTimeout(bank.timer);await bank.refresh()
  assert.equal(texture.image,image)
  assert.equal(texture.flipY,true)
  assert.equal(closed,1)
  assert.equal(invalidated,1)
  assert.equal(disposed,1)
  bank.select(1);clearTimeout(bank.timer);await bank.refresh()
  assert.equal(texture.image.width,3072)
  assert.equal(disposed,2)
  bank.source.loadAsync=async()=>{throw Error('offline')}
  bank.select(2);clearTimeout(bank.timer);await bank.refresh()
  assert.equal(texture.image.width,3072)
  assert.equal(closed,1)
  assert.equal(disposed,2)
})

test('Phones on Auto or Low load the half-size copy of every large texture, and the full one after an upgrade',async()=>{
  const {existsSync}=await import('node:fs'),{surfaceFiles}=await import('../src/light.js'),{materialImage}=await import('../src/surface-images.js')
  const asked=[],source={loadAsync:async url=>{asked.push(url);return {width:url.includes('/phone/')?512:1024,height:512}}}
  const bank=new SurfaceImages(true,0,8192,()=>{},source)
  for(const name of [...surfaceFiles,'botany.webp','villages.webp','shangrila.webp','bridges.webp','shigar.webp','tunnels.webp']){
    const file=name.includes('.')?name:name+'.png',texture=await materialImage(file,bank)
    assert.equal(texture.image.width,512)
    assert.match(asked.at(-1),/^\.\/surface\/phone\/\w+\.webp$/)
    assert.ok(existsSync(new URL('../public/'+asked.at(-1).slice(2),import.meta.url)),asked.at(-1))
  }
  bank.select(3);clearTimeout(bank.timer);await bank.refresh()
  assert.ok(bank.items.every(entry=>entry.texture.image.width===1024))
  assert.ok(asked.slice(-bank.items.length).every(url=>!url.includes('/phone/')))
})

test('Auto on a phone uses its own lighter view and a lower resolution floor, other presets are unchanged',async()=>{
  const {phone,viewFor,pixelBudget}=await import('../src/fidelity.js'),{resolutionPlan}=await import('../src/driving-resolution.js')
  assert.equal(viewFor(0,true),phone)
  assert.equal(viewFor(0,false),profiles[0])
  for(let i=1;i<profiles.length;i++)assert.equal(viewFor(i,true),profiles[i])
  for(const key of ['ahead','forest','crown','density','shadow','probe'])assert.ok(phone[key]<(profiles[0][key]||2560),key)
  const plan=resolutionPlan(phone,844,390,3)
  assert.ok(plan.floor<.6&&plan.initial===1)
  assert.equal(pixelBudget(0,plan.floor,false,true,true).view,phone)
})
