// The page side of tools/sw.js. Game files are downloaded once and then read
// from the device. localStorage only holds settings, it is far too small.
// @ts-ignore Vite replaces this with true in a build.
const built:boolean=!!import.meta.env?.PROD
const able=()=>built&&'serviceWorker' in navigator&&!(globalThis as any).__shahrahFiles
const wait=(ms:number)=>new Promise<void>(resolve=>setTimeout(resolve,ms))
const takeover=()=>new Promise<void>(resolve=>navigator.serviceWorker.addEventListener('controllerchange',()=>resolve(),{once:true}))
/** True when this start reads its files from the device. */
export let onDevice=false
export async function openOffline(){
  if(!able())return
  try{
    const workers=navigator.serviceWorker
    onDevice=!!workers.controller
    const change=takeover(),known=await workers.getRegistration()
    if(known?.waiting&&onDevice){
      // An update finished downloading last time. Start with it.
      known.waiting.postMessage('use')
      await Promise.race([change.then(()=>location.reload()),wait(3000)])
      return
    }
    workers.register('./sw.js').catch(()=>{})
    if(!onDevice)await Promise.race([change,wait(2500)])
  }catch{}
}
/** Fetch the other environments in the background, unless data is metered. */
export function saveAll(phone:boolean,done:()=>void){
  if(!able())return
  const net=(navigator as any).connection
  navigator.storage?.persist?.().catch(()=>{})
  if(net?.saveData||net?.type==='cellular')return
  navigator.serviceWorker.addEventListener('message',e=>{if(e.data?.type==='filled'&&e.data.fresh)done()})
  navigator.serviceWorker.ready.then(r=>r.active?.postMessage({type:'fill',phone}))
}
