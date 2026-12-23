// Weather and time-of-day presets. Indices are stored in saved preferences,
// so append new rows instead of reordering. 0-3 are the upstream choices.
export interface WeatherPreset{
  name:string;note:string
  rain:number;cover:number;wet:number   // 0..1, same meaning as upstream
  fog:number      // extra extinction, 1/m
  snow:number     // falling snow rate
  dust:number     // airborne sand
  cloud:number    // multiplier for the baked cloud volume
  thunder:boolean
  wind:number
}
const row=(name:string,note:string,p:Partial<WeatherPreset>={}):WeatherPreset=>({
  name,note,rain:0,cover:0,wet:0,fog:0,snow:0,dust:0,cloud:1,thunder:false,wind:.3,...p})
export const weatherPresets:readonly WeatherPreset[]=Object.freeze([
  row('Changing','Fronts pass as you drive'),
  row('After rain','Dry sky, standing water',{wet:1}),
  row('Heavy rain','Deep puddles, long braking',{rain:1,cover:.974,wet:1,wind:.7}),
  row('Clear','Full grip',{cloud:.25}),
  row('Partly cloudy','Full grip',{cloud:1}),
  row('Overcast','Flat light, dry road',{cover:.8,wet:.06,fog:.0004}),
  row('Light rain','Damp road',{rain:.4,cover:.72,wet:.72,wind:.45}),
  row('Thunderstorm','Lightning and flooded lanes',{rain:1,cover:1,wet:1,thunder:true,fog:.0014,wind:1}),
  row('Fog','Sight down to about 120 m',{cover:.62,wet:.4,fog:.0205,wind:.08}),
  row('Snowfall','Snow settles on the road',{cover:.78,snow:1,fog:.0034,wind:.5}),
  row('Dust storm','Blowing sand, gusts',{cover:.36,dust:1,fog:.0092,wind:1})
])
export interface TimePreset{
  name:string
  dusk:number     // position between the two baked cloud lightings
  night:number
  height:number   // sun elevation, rad
  key:[number,number,number];bounce:[number,number,number];mist:[number,number,number]
}
type RGB=[number,number,number]
const time=(name:string,dusk:number,night:number,height:number,key:RGB,bounce:RGB,mist:RGB):TimePreset=>({name,dusk,night,height,key,bounce,mist})
const day:RGB=[1.09,.94,.71]
// null rows keep the upstream curve: 0 follows the route, 1 and 2 are fixed.
export const timePresets:readonly(TimePreset|null)[]=Object.freeze([
  null,null,null,
  time('Morning',.3,0,.15,[1.12,.89,.66],[.43,.47,.545],[.77,.8,.83]),
  time('Golden hour',.68,0,.105,[1.22,.79,.46],[.41,.395,.44],[.81,.69,.62]),
  time('Night',1,1,.42,[.21,.26,.37],[.118,.145,.212],[.066,.084,.128])
])
export const timeNames=['Follow the route','Afternoon','Sunset','Morning','Golden hour','Night']
export const dayKey=day

/** Ice sits where the road stays in shade. Mirrored in GLSL as iceMask(). */
export function iceMask(d:number,l:number):number{
  const v=Math.sin(d*.0131)+.6*Math.sin(d*.0317+1.7)+.35*Math.sin(d*.083+l*.42)
  const t=Math.min(1,Math.max(0,(v-.42)/.62))
  return t*t*(3-2*t)
}
