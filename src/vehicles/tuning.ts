import {lineup} from '../motor.js'
// Garage upgrades. Each saved kit is [engine, tyres, brakes, spoiler].
// The first three change the numbers the physics reads. The spoiler is
// bodywork only and the garage says so.
export const kitNames=['Engine','Tyres','Brakes','Spoiler']
export const kitOptions=[['Stock','Stage 1','Stage 2'],['Road','Sport','Winter'],['Stock','Vented','Track'],['None','Ducktail','Wing']]
const power=[1,1.08,1.17],fade=[1,.68,.42]
export type Kit=number[]
/** The Shaheen has an active wing; the Baaz, Markhor and Pahari 4x4 are fixed. */
export const takesSpoiler=(slot:number)=>[2,3,5].includes(slot)
export const kitFor=(saved?:any):Kit=>kitOptions.map((o,i)=>{const v=saved?.[i];return Number.isInteger(v)&&v>=0&&v<o.length?v:0})
const cache=new Map<string,any>()
export function tuned(slot:number,kit?:Kit):any{
  const car:any=lineup[slot]
  if(!kit||!(kit[0]||kit[1]||kit[2]))return car
  const key=slot+':'+kit.slice(0,3)
  let out=cache.get(key)
  if(!out){
    const base=car.tread??{loose:1,snow:1,drag:1}
    out={...car,power:Math.round(car.power*power[kit[0]]),fade:fade[kit[2]],
      grip:car.grip*(kit[1]===1?1.045:kit[1]===2?.955:1),
      tread:kit[1]===2?{loose:base.loose*1.08,snow:base.snow*1.32,drag:base.drag*.9}:kit[1]===1?{loose:base.loose*.93,snow:base.snow*.88,drag:base.drag}:car.tread}
    cache.set(key,out)
  }
  return out
}
