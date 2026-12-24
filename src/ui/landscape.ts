// Phones play sideways. Android turns the screen itself once the page is full
// screen. iPhones do not allow that, so the notice asks the player to turn it.
const phone=()=>matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<=600
async function turn(){
  try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen({navigationUI:'hide'})}catch{}
  try{await (screen.orientation as any).lock('landscape')}catch{}
}
export function landscape(){
  const notice=document.getElementById('turn')
  if(!notice||!phone())return
  try{if(sessionStorage.getItem('shahrah-portrait'))notice.hidden=true}catch{}
  notice.querySelector('#turnNow')?.addEventListener('click',turn)
  notice.querySelector('#turnSkip')?.addEventListener('click',()=>{
    notice.hidden=true
    try{sessionStorage.setItem('shahrah-portrait','1')}catch{}
  })
  // Full screen needs a tap, so the first one anywhere asks for it.
  document.addEventListener('click',()=>{if(!notice.hidden)turn()},{once:true})
}
