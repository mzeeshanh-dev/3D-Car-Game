import * as T from 'three'
import {quad,preserveTags} from '../weather.js'
import {random,heading,grade} from '../route.js'
import {weatherPresets} from '../world/conditions.ts'

// Snow and blown sand share one instanced draw. Positions are periodic around
// the eye like the upstream rain, so the count never depends on route length.
const vertex=/*glsl*/`
  uniform float clock,snowRate,dustRate,resolutionY;
  uniform vec3 windApparent,viewerCell,gust;
  attribute vec4 seed;
  varying vec2 uv0;varying float intensity;varying float sandy;
  const vec3 dimensions=vec3(26.,13.,26.);
  void main(){
    sandy=step(snowRate,dustRate);
    float size=fract(seed.x*84.227);
    vec3 v=mix(vec3(.35,-1.15-.7*seed.w,.2),vec3(5.5+3.*seed.w,-.25,2.),sandy)+gust;
    vec3 sway=mix(vec3(sin(clock*1.7+seed.w*40.),0.,cos(clock*1.3+seed.y*9.))*.32,vec3(0.),sandy);
    vec3 offset=fract((seed.xyz+v*clock+sway-viewerCell)/dimensions+.5)-.5;
    vec3 local=offset*dimensions;
    float dist=length(local);
    vec3 center=mat3(viewMatrix)*local;
    vec3 flow=mat3(viewMatrix)*(v-windApparent);
    float pix=2.*max(.5,-center.z)/(projectionMatrix[1].y*resolutionY);
    float r=max(mix(.011+size*.013,.007+size*.012,sandy),pix*.85);
    // Stretch by the distance covered in one short exposure.
    vec2 dir=flow.xy;float len=length(dir);dir=len>.01?dir/len:vec2(0.,1.);
    float trail=r+min(.5,len*mix(.0052,.0085,sandy));
    vec2 q=dir*position.y*trail+vec2(-dir.y,dir.x)*position.x*r;
    intensity=(1.-smoothstep(7.5,13.,dist))*smoothstep(.7,1.9,dist)*mix(.85,.34,sandy)*min(1.,r*2.6/trail+.25);
    gl_Position=projectionMatrix*vec4(center+vec3(q,0.),1.);
    uv0=position.xy;
  }`
const fragment=/*glsl*/`
  varying vec2 uv0;varying float intensity;varying float sandy;
  uniform vec3 mist,bounce;uniform float headlamps;
  void main(){
    float r=dot(uv0,uv0);
    if(r>1.)discard;
    vec3 c=mix(mist*.62+bounce*.5+.1,mist*1.02,sandy)+headlamps*vec3(.2,.19,.16)*(1.-sandy);
    gl_FragColor=vec4(c,intensity*(1.-r)*(1.-.4*r));
  }`
export class Flakes{
  mesh:T.Mesh;uniforms:any;capacity=9000
  constructor(scene:T.Scene,u:any){
    const g=quad() as T.InstancedBufferGeometry,rnd=random(90817)
    const seeds=new Float32Array(this.capacity*4)
    for(let i=0;i<seeds.length;i+=4){seeds[i]=rnd()*26;seeds[i+1]=rnd()*13;seeds[i+2]=rnd()*26;seeds[i+3]=rnd()}
    g.setAttribute('seed',new T.InstancedBufferAttribute(seeds,4))
    this.uniforms={...u,windApparent:{value:new T.Vector3()},viewerCell:{value:new T.Vector3()},gust:{value:new T.Vector3()},resolutionY:{value:1}}
    const m=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,uniforms:this.uniforms,side:T.DoubleSide,...(preserveTags as any)})
    m.forceSinglePass=true
    const mesh=this.mesh=new T.Mesh(g,m)
    mesh.name='Snow and sand';mesh.layers.set(2);mesh.frustumCulled=false;mesh.renderOrder=203;mesh.visible=false
    scene.add(mesh)
  }
  update(s:any,cam:T.Camera,h:number,density=1){
    const u=this.uniforms,rate=Math.max(u.snowRate.value,u.dustRate.value)
    this.mesh.visible=rate>.01
    if(!this.mesh.visible)return
    const a=heading(s.d)+s.yaw,b=Math.sin(a),c=Math.cos(a),v=s.vel||0,t=s.sideVel||0
    u.windApparent.value.set(b*v+c*t,grade(s.d)*v,-c*v+b*t)
    const w=weatherPresets[s.weather]?.wind??.3
    // A constant drift only. A varying gust times absolute time would jump.
    u.gust.value.set(w*1.6,0,w*.5)
    const p=cam.position
    u.viewerCell.value.set(p.x%26,p.y%13,p.z%26)
    u.resolutionY.value=h
    ;(this.mesh.geometry as T.InstancedBufferGeometry).instanceCount=Math.floor(this.capacity*rate*Math.min(1,density))
  }
}
