// Component damage readout. Stays out of the way until something is hurt.
const rows:[string,(s:any)=>number][]=[
  ['Engine',s=>s.engineDamage||0],
  ['Tyres',s=>Math.max(...(s.tyreDamage||[0]))],
  ['Suspension',s=>s.suspension||0],
  ['Brakes',s=>Math.max(s.brakeDamage||0,s.ride?.frontFade||0)],
  ['Body',s=>s.bodyWear||0]
]
export class Condition{
  root:HTMLElement;bars:HTMLElement[]=[];last=''
  constructor(root:HTMLElement){
    this.root=root
    root.innerHTML=rows.map(([name])=>'<div><span>'+name+'</span><i><b></b></i></div>').join('')
    this.bars=Array.from(root.querySelectorAll('b'))
  }
  update(s:any){
    const v=rows.map(([,f])=>Math.round(Math.min(1,f(s))*20)/20),key=v.join()
    if(key===this.last)return
    this.last=key
    this.root.hidden=!v.some(x=>x>.08)
    v.forEach((x,i)=>{
      const b=this.bars[i]
      b.style.transform='scaleX('+(1-x)+')'
      b.style.background=x>.6?'#ff6246':x>.25?'#ffc552':'#b9d7cf'
    })
  }
}
