import * as T from 'three'
import {roadPoint,heading,EXTRA} from '../route.js'
// Checkpoint for the sprint: two lit posts and a translucent banner, one mesh
// moved from gate to gate.
const vertexShader=`attribute float tone;varying float vTone;varying vec3 P;varying vec2 q;
void main(){vTone=tone;q=uv;P=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*(modelViewMatrix*vec4(position,1.));}`
const fragmentShader=`varying float vTone;varying vec3 P;varying vec2 q;uniform float clock;
void main(){
  vec3 c=vec3(1.,.72,.2);float a=.92;
  if(vTone>.5){
    float chevron=step(.5,fract(q.x*9.+abs(q.y-.5)*1.1-clock*.8));
    a=mix(.2,.62,chevron);c=mix(c,vec3(1.,.95,.82),chevron*.5);
  }
  gl_FragColor=vec4(c,a);
}`
export class Gate{
  mesh:T.Mesh
  constructor(scene:T.Scene,u:any,blending:object){
    const pos:number[]=[],uv:number[]=[],tone:number[]=[]
    const quad=(x0:number,y0:number,x1:number,y1:number,z:number,t:number)=>{
      for(const [x,y,a,b] of [[x0,y0,0,0],[x1,y0,1,0],[x1,y1,1,1],[x0,y0,0,0],[x1,y1,1,1],[x0,y1,0,1]]){pos.push(x,y,z);uv.push(a,b);tone.push(t)}
    }
    const w=5.1+Math.max(0,EXTRA)
    for(const s of [-1,1]){quad(s*w-.09,-.4,s*w+.09,5.6,0,0)}
    quad(-w,4.75,w,5.6,0,1)
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('tone',new T.Float32BufferAttribute(tone,1))
    const m=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:{clock:u.clock},side:T.DoubleSide,...(blending as any)})
    m.depthTest=true
    this.mesh=new T.Mesh(g,m)
    this.mesh.name='Checkpoint';this.mesh.layers.set(2);this.mesh.renderOrder=201;this.mesh.visible=false;this.mesh.frustumCulled=false
    scene.add(this.mesh)
  }
  place(d?:number){
    this.mesh.visible=d!==undefined
    if(d===undefined)return
    roadPoint(d,0,0,this.mesh.position)
    this.mesh.rotation.y=-heading(d)
  }
}
