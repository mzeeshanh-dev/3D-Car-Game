// Loading pictures. One capture per environment, starting with the one being
// opened. Two decoded frames at most, and never a wait on the network.
import {asset} from './asset.js'
import {worlds} from './world/registry.ts'
import {world} from './world/active.ts'
export const plates=[world,...worlds.filter(w=>w!==world)].map(w=>({src:'./worlds/'+w.id+'.webp',name:w.name,region:w.region}))
export function showPlates(loader){
  const frames=loader.querySelectorAll('.plate')
  const name=loader.querySelector('#plateName'),place=loader.querySelector('#platePlace'),title=loader.querySelector('#routeName')
  if(frames.length!==2||!name)return ()=>{}
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  let front=1,index=0,timer,closed=false
  if(title)title.textContent=world.name
  const queue=ms=>{if(!closed)timer=setTimeout(advance,ms)}
  async function advance(){
    if(closed||loader.hidden||loader.classList.contains('done'))return
    if(document.hidden){queue(980);return}
    const frame=frames[1-front],plate=plates[index]
    index=(index+1)%plates.length
    frame.src=asset(plate.src)
    try{await frame.decode()}catch{queue(1600);return}
    if(closed)return
    frame.classList.add('visible');frames[front].classList.remove('visible')
    front=1-front
    name.textContent=plate.name;place.textContent=plate.region
    queue(index===1?9000:reduced?6300:5200)
  }
  queue(0)
  return ()=>{
    closed=true;clearTimeout(timer)
    setTimeout(()=>{for(const frame of frames)frame.removeAttribute('src')},580)
  }
}
