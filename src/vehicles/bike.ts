import * as T from 'three'
// Two-wheeled bodies. The frame carries the shell and both wheels, so a lean
// turns everything about the line where the tyres touch the road. Rider and
// handlebar move in the vertex shader, by the finish tags from art/bikes.py.
export interface BikeSpec{lean:number;agile:number;hip:number;bar:[number,number];eye:[number,number];low:number}
export const bikeVertex=/*glsl*/`
#ifdef BIKE
uniform vec4 bikeState,bikeAxis; // steer, shift, tuck, hide · front y z, rake sin cos
uniform vec2 bikeSeat;           // hip height, bar z
void bikePose(inout vec3 p,inout vec3 n){
  float t=floor(finish.x+.5);
  if(t<20.5)return;
  if(t>22.5&&t<26.5){
    vec3 u=vec3(0.,bikeAxis.w,bikeAxis.z),q=p-vec3(0.,bikeAxis.xy);
    float c=cos(bikeState.x),s=-sin(bikeState.x);
    p=q*c+cross(u,q)*s+u*dot(u,q)*(1.-c)+vec3(0.,bikeAxis.xy);
    n=n*c+cross(u,n)*s+u*dot(u,n)*(1.-c);
    return;
  }
  if(t>27.5&&p.y<bikeSeat.x+.45&&p.z<bikeSeat.y-.02)return; // the windscreen
  float w=smoothstep(0.,.46,p.y-bikeSeat.x)*smoothstep(bikeSeat.y,bikeSeat.y+.26,p.z);
  p.x+=bikeState.y*w;
  p.yz+=vec2(-.10,-.085)*bikeState.z*w;
  if(bikeState.w>.5&&t<26.5||bikeState.w>.5&&t>27.5)p=vec3(0.,.6,.1);
}
#endif
`
export const bikeFinish=/*glsl*/`
#ifdef BIKE
int bikeTag(int m){
  if(m==21||m==26)return 0;
  if(m==22||m==27)return 18;
  if(m==23)return 6;
  if(m==24)return 4;
  if(m==25)return 3;
  if(m==28)return 1;
  return m;
}
#endif
`
export function attachBike(car:any,spec:BikeSpec){
  const {data,params}=car,rake=.40
  const state=params.bikeState={value:new T.Vector4()}
  params.bikeAxis={value:new T.Vector4(data.frontRadius,data.front,Math.sin(rake),Math.cos(rake))}
  params.bikeSeat={value:new T.Vector2(spec.hip,spec.bar[1])}
  const frame=car.frame=new T.Group(),pivot=new T.Vector3()
  car.add(frame);frame.add(car.shell,...car.rims)
  // Tyres on the centre line: one drawn wheel at each end.
  car.rims.forEach((r:T.Mesh,i:number)=>{r.visible=i%2===1;r.position.x=0;if(i>1)r.scale.x=.72})
  car.hideRider=(on:boolean)=>{state.value.w=on?1:0}
  car.motion={lean:0,wheelie:0,tuck:0,shift:0}
  return function updateBike(steer:number){
    const {lean,wheelie,tuck,shift}=car.motion,turn=Math.max(-.42,Math.min(.42,steer))
    state.value.x=turn;state.value.y=shift;state.value.z=tuck
    car.rims[3].rotation.y=-turn
    pivot.set(0,0,wheelie<0?data.front:data.rear)
    frame.rotation.set(wheelie,0,-lean)
    frame.position.copy(pivot).applyEuler(frame.rotation).negate().add(pivot)
    // A bike on its side rests on bars and pegs, not on the centre line.
    const over=Math.max(0,Math.min(1,(Math.abs(lean)-.95)/.4))
    frame.position.y+=over*spec.low
  }
}
/** Copy the pose from the simulation, or estimate it for a remote rider. */
export function readBike(car:any,s:any){
  const m=car.motion;if(!m)return
  m.lean=s.lean??Math.max(-.9,Math.min(.9,(s.roll||0)*9));m.wheelie=s.wheelie??0
  m.tuck=s.tuck??0;m.shift=Math.max(-.13,Math.min(.13,m.lean*.17))*(s.wrecked?0:1)
}
