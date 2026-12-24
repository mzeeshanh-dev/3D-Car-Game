// Keeps every game file on the device after its first download. The build
// fills in FILES (path to content hash), so an update only fetches changes.
const FILES=__FILES__,CACHE='shahrah-files'
const base=new URL('./',self.location).href
const address=name=>base+(name==='index.html'?'':name)
const key=name=>base+name+'?h='+FILES[name]
async function keep(name){
  const response=await fetch(address(name),{cache:'no-cache'})
  if(response.status===200)try{await (await caches.open(CACHE)).put(key(name),response.clone())}catch{} // Storage full: play from the network.
  return response
}
const saved=async name=>(await caches.open(CACHE)).match(key(name))
self.addEventListener('install',event=>event.waitUntil(Promise.all(
  Object.keys(FILES).filter(n=>n==='index.html'||n.startsWith('assets/')).map(async n=>{
    if(!await saved(n)&&!(await keep(n)).ok)throw Error('Could not save '+n)
  }))))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  const cache=await caches.open(CACHE),live=new Set(Object.keys(FILES).map(key))
  for(const request of await cache.keys())if(!live.has(request.url))await cache.delete(request)
  await self.clients.claim()
})()))
// Music players ask for byte ranges. Cut them from the saved file.
async function part(response,range){
  const data=await response.arrayBuffer(),[,a,b]=/bytes=(\d*)-(\d*)/.exec(range)||[]
  const start=a?+a:Math.max(0,data.byteLength-Number(b)),end=a&&b?Math.min(+b,data.byteLength-1):data.byteLength-1
  if(!(start<=end))return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+data.byteLength}})
  return new Response(data.slice(start,end+1),{status:206,headers:{'Content-Type':response.headers.get('Content-Type')||'audio/mpeg',
    'Content-Range':'bytes '+start+'-'+end+'/'+data.byteLength,'Content-Length':String(end-start+1),'Accept-Ranges':'bytes'}})
}
self.addEventListener('fetch',event=>{
  const {request}=event,url=new URL(request.url)
  if(request.method!=='GET'||!url.href.startsWith(base))return
  const name=(url.origin+url.pathname).slice(base.length)||'index.html'
  if(!Object.hasOwn(FILES,name))return
  event.respondWith((async()=>{
    const response=await saved(name)||await keep(name),range=request.headers.get('range')
    return range&&response.status===200?part(response,range):response
  })())
})
self.addEventListener('message',event=>{
  if(event.data==='use')self.skipWaiting()
  if(event.data?.type!=='fill')return
  // One file at a time, so the download never competes with the game.
  event.waitUntil((async()=>{
    const {phone}=event.data,names=Object.keys(FILES).filter(n=>{
      if(FILES[n+'.z'])return false
      const small='surface/phone/'+n.split('/').pop().replace(/\.png$/,'.webp')
      return n.startsWith('surface/phone/')?phone:!(phone&&n.startsWith('surface/')&&FILES[small])
    })
    let fresh=0
    for(const name of names)try{if(!await saved(name)){if(!(await keep(name)).ok)return;fresh++}}catch{return}
    event.source?.postMessage({type:'filled',files:names.length,fresh})
  })())
})
