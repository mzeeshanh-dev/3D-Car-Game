import {Group} from 'three'
// Stand-in for a landmark that is surveyed against the original route only.
// Every upstream landmark exposes a root and an optional per-frame update.
export function absent(name:string){
  const root=new Group()
  root.name=name+' (not on this route)'
  root.visible=false
  return {root,update(){},repair(){}} as any
}
