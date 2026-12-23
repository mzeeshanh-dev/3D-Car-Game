import {smooth,tunnelShade,LENGTH} from './route.js'
import {weatherPresets} from './world/conditions.ts'

// Distance fixes each rain band to the landscape. The player can double
// back through a front, or jump to a sector without waiting for a fade.
export const weatherNames=weatherPresets.map(p=>p.name)
const front=(x,a,b,c,d)=>smooth(a,b,x)*(1-smooth(c,d,x))

export function climate(out,mode,d){
  let rain=0,cover=0,damp=1
  const preset=weatherPresets[mode]
  const station=d
  if(mode===0){
    // The fronts are surveyed on the 24 km route. Shorter ones scale them.
    d=d*24000/LENGTH
    // Cool air gathers beneath the canopy and again on the upper climb.
    // Mist arrives before the first drops. Pavement takes longer to dry.
    rain=.867*front(d,4440,4690,4970,5310)
       +.56*front(d,5760,6010,6510,6900)
       +front(d,12370,12910,13725,14310)
       +.39*front(d,18510,18780,19150,19660)
    cover=.912*front(d,4110,4700,5150,5790)
         +.665*front(d,5530,5950,6570,7380)
         +.966*front(d,11580,12870,13750,14920)
         +.475*front(d,18020,18610,19130,19890)
    damp=1-.725*front(d,7800,9250,11450,12520)-.822*front(d,14370,16600,17900,18670)
  }else if(mode===2){
    rain=1
    cover=.974
  }else if(preset&&mode>2){
    rain=preset.rain
    cover=preset.cover
    damp=preset.wet
  }
  out.wetness=damp
  out.rain=rain*(1-tunnelShade(station))
  out.cover=cover
  out.fog=preset?.fog??0
  out.snow=preset?.snow??0
  out.dust=preset?.dust??0
  return out
}
