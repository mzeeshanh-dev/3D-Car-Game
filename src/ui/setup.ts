import {worlds,worldById} from '../world/registry.ts'
import {world} from '../world/active.ts'
import {weatherPresets,timeNames} from '../world/conditions.ts'
import {challengeInfo} from '../gameplay/challenges.ts'
import type {Kind} from '../gameplay/challenges.ts'

export const modes=[
  {id:'drive',name:'Free drive',note:'Open road with traffic. No clock.'},
  {id:'race',name:'Road race',note:'Six cars, one finish line.'},
  {id:'trial',name:'Time trial',note:'The whole route against the clock and your ghost.'},
  ...(['sprint','drift','traffic'] as Kind[]).map(id=>({id,name:challengeInfo[id].name,note:challengeInfo[id].brief}))
]
export const modeName=(id:string)=>modes.find(m=>m.id===id)?.name??modes[0].name
export const isChallenge=(id:string):id is Kind=>id in challengeInfo

/** What the setup screen is holding. Nothing is applied until Start. */
export class Setup{
  world=world.id;mode='drive'
  get place(){return worldById(this.world)}
  shift(key:string,step:number,prefs:any){
    if(key==='world'){
      const i=worlds.findIndex(w=>w.id===this.world)
      this.world=worlds[(i+step+worlds.length)%worlds.length].id
      // Offer the conditions this place was lit for. Both stay editable.
      prefs.weather=this.place.weather;prefs.sky=this.place.time
    }
    if(key==='mode'){
      const i=modes.findIndex(m=>m.id===this.mode)
      this.mode=modes[(i+step+modes.length)%modes.length].id
    }
  }
}
export function placeCard(setup:Setup,prefs:any,imperial:boolean):string{
  const w=setup.place,k=imperial?.621371:1,unit=imperial?' mi':' km'
  const weather=weatherPresets[prefs.weather]
  const facts=[['Length',(w.length/1000*k).toFixed(1)+unit],['Lanes',w.lanes>1?'2 + 2':'1 + 1'],['Surface',w.surface],
    ['Grip',w.grip<.7?'Very low':w.grip<.99?'Medium':'High'],['Off-road',w.open?'Open ground':'Guarded road']]
  return '<aside class="placeCard"><div class="kicker">'+w.region+'</div><h2>'+w.name+'</h2><p>'+w.blurb+'</p><dl>'+
    facts.map(([a,b])=>'<div><dt>'+a+'</dt><dd>'+b+'</dd></div>').join('')+'</dl><p class="placeNote">'+
    weather.name+', '+timeNames[prefs.sky].toLowerCase()+'. '+weather.note+'.</p></aside>'
}
export const placeShot=(id:string)=>'./worlds/'+id+'.webp'
