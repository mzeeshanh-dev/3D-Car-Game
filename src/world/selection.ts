import {worldById} from './registry.ts'
// The world picked in the menu survives the page load that applies it.
const key='meridian-session'
export interface Session{world:string;mode?:string;autostart?:boolean;at?:number}
export function readSession():Session{
  let saved:any={}
  try{saved=JSON.parse(localStorage.getItem(key)||'{}')}catch{}
  const params=new URLSearchParams(location.search)
  const world=worldById(params.get('world')??saved.world).id
  return {world,mode:saved.mode,autostart:!!saved.autostart,at:Number(saved.at)||0}
}
export function writeSession(s:Session){try{localStorage.setItem(key,JSON.stringify(s))}catch{}}
/** Consume the one-shot launch request so a later refresh opens the menu. */
export function takeLaunch():Session{
  const s=readSession()
  if(s.autostart)writeSession({world:s.world})
  return s
}
export function openWorld(world:string,mode='drive',at=0){
  writeSession({world,mode,at,autostart:true})
  const url=new URL(location.href)
  url.searchParams.delete('world')
  if(url.href===location.href)location.reload()
  else location.replace(url.href)
}
