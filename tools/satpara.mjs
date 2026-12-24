// Build the acceleration table from the same triangles as the road worker.
import {writeFile,readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {satparaSites,SITE} from '../src/satpara-sites.js'
import {version,decodeSatpara,capacity,period} from '../src/satpara-records.js'
const file=new URL('../public/models/satpara.bin',import.meta.url)
const lists=satparaSites(true)
const counts=lists.map(v=>v.length/SITE)
const packed=new ArrayBuffer(16+4*lists.reduce((a,b)=>a+b.length,0))
new Uint32Array(packed,0,4).set([version,...counts])
const output=decodeSatpara(packed)
for(const [i,source] of lists.entries()){
  const order=Array.from({length:counts[i]},(_,i)=>i*SITE)
  order.sort((a,b)=>source[a+17]-source[b+17])
  const field=output[i]
  for(const [j,k] of order.entries()){
    field.set(source.subarray(k,k+SITE),j*SITE)
    const station=source[k+17],code=source[k+7]
    assert(Math.abs((code-Math.floor(code)-.125)*4096-station%period)<.006)
  }
  assert(field.every(Number.isFinite))
  console.log(['Stone','Brush','Tree'][i],counts[i],'in route,',capacity(field,2200),'in largest window')
}
if(process.argv.includes('--check'))assert.deepEqual(await readFile(file),Buffer.from(packed))
else await writeFile(file,new Uint8Array(packed))
console.log('Shore data',packed.byteLength,'bytes')
