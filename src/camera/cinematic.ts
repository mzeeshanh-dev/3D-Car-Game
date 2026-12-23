import {mix,smooth} from '../route.js'
// A short edit of tracking shots around the moving car. Each entry drifts
// from one orbit pose to the next, then cuts. Returned objects use the orbit
// camera, so rails, tunnels and streaming behave exactly as in photo mode.
type Pose=[azimuth:number,pitch:number,radius:number,height:number,fov:number]
const shots:{from:Pose;to:Pose;time:number}[]=[
  {from:[-.42,.14,6.6,.72,36],to:[.3,.2,7.4,.8,38],time:8},
  {from:[1.32,.07,5.4,.62,44],to:[1.75,.1,5.2,.6,40],time:6.5},
  {from:[2.75,.09,7.2,.7,33],to:[3.5,.15,6.2,.74,36],time:7.5},
  {from:[-.12,.42,12.5,.6,37],to:[.16,.3,9.4,.7,40],time:8.5},
  {from:[-1.95,.06,4.9,.5,41],to:[-1.35,.12,5.5,.66,43],time:6.5}
]
const orbit={azimuth:0,pitch:0,radius:6,height:.7,fov:40,cinematic:true,cut:false}
let shot=0,start=-1
export function cinematicPose(time:number){
  if(start<0||time<start){start=time;shot=0;orbit.cut=true}
  else orbit.cut=false
  let s=shots[shot]
  if(time-start>s.time){start=time;shot=(shot+1)%shots.length;s=shots[shot];orbit.cut=true}
  const t=smooth(0,1,(time-start)/s.time)
  orbit.azimuth=mix(s.from[0],s.to[0],t);orbit.pitch=mix(s.from[1],s.to[1],t)
  orbit.radius=mix(s.from[2],s.to[2],t);orbit.height=mix(s.from[3],s.to[3],t);orbit.fov=mix(s.from[4],s.to[4],t)
  return orbit
}
export const resetCinematic=()=>{start=-1}
