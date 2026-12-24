import {DataTexture,Matrix4} from 'three'
import {absent} from './stubs.ts'
// Sea and sky reflections only need the far-shore atlas on the original lake.
// An empty transparent texel makes the shared water shader reflect pure sky.
export function openWater(u:any){
  const empty=new DataTexture(new Uint8Array(4),1,1)
  empty.name='Empty far shore';empty.needsUpdate=true
  u.attabadMap={value:empty}
  u.attabadVP={value:new Matrix4()}
  return absent('far shore')
}
