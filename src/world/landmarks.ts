import * as T from 'three'
import {binary} from '../asset.js'
import {common} from '../light.js'
import {LENGTH,PAVE,EXTRA,roadPoint,heading,terrainHeight,ranges,towns,bridges,tunnels,blend,random,creekExtent} from '../route.js'
import {world,original} from './active.ts'

export interface Site{name:string;d:number;l:number;yaw:number;scale:number;y?:number}
// Half width across the road and half length along it, for spacing and slope.
const size:Record<string,[number,number]>={
  adobe_a:[6.5,6],adobe_b:[6.5,6],station:[13,10],barn:[7,10],silo:[5,4],house_a:[5.5,7],house_b:[5.5,7],
  tower_a:[9,11],tower_b:[10,10],tower_c:[8,14],villa_a:[6,6],villa_b:[6,6],villa_c:[6,6],chapel:[8,5],
  cabin_a:[6,6],mill:[7,11],lighthouse:[7,7],watertower:[3,3],pump:[2,4],turbine_tower:[3,3],pylon:[4,4],billboard:[2,5]
}
/** Half sizes used for spacing and slope checks. */
export const footprint=(name:string):[number,number]=>size[name]??[1,1]

/** Deterministic placement for the active world. No model data is needed. */
export function landmarkSites(id=world.id):Site[]{
  const out:Site[]=[],rng=random(0x1a4d^id.length*7919^id.charCodeAt(0)*131)
  const u=(a:number,b:number)=>a+(b-a)*rng(),pick=<A>(list:A[])=>list[Math.floor(rng()*list.length)]
  const edge=PAVE+world.open
  const busy=(d:number,pad=0)=>!!(ranges(d,bridges,14+pad)||ranges(d,tunnels,14+pad))
  /** Highest ground under the footprint, or null if it is too steep. */
  function level(name:string,d:number,l:number,limit:number){
    const [w,b]=footprint(name);let lo=1e9,hi=-1e9
    for(const x of [-w,0,w])for(const z of [-b,0,b]){const y=terrainHeight(d+z,l+x);lo=Math.min(lo,y);hi=Math.max(hi,y)}
    return hi-lo>limit||world.sea&&lo<1.5?null:hi-.12-(hi-lo)*.12
  }
  function add(name:string,d:number,l:number,{slope=2.9,turn=0,scale=1,y}:{slope?:number;turn?:number;scale?:number;y?:number}={}){
    if(d<-120||d>LENGTH+420)return false
    const [w,b]=footprint(name)
    if(Math.abs(l)-w*scale<edge+.8)return false
    if(out.some(o=>{const [ow,ob]=footprint(o.name);return Math.abs(o.d-d)<ob+b+1&&Math.abs(o.l-l)<ow+w+1}))return false
    const at=y??level(name,d,l,slope)
    if(at==null)return false
    // Models face -X, which is the road from the right-hand side.
    out.push({name,d,l,yaw:-heading(d)+(l<0?Math.PI:0)+turn,scale,y:at});return true
  }
  function street(kinds:string[],gap:[number,number],back:[number,number],rows=1){
    for(const [a,b] of towns)for(const s of [-1,1])for(let r=0;r<rows;r++)
      for(let d=a+u(4,14);d<b;){
        const name=pick(kinds),[w,h]=footprint(name)
        d+=h
        if(!busy(d)&&rng()>.1)add(name,d,s*(edge+w+u(...back)+r*24))
        d+=h+u(...gap)
      }
  }
  function along(name:string|string[],step:number,off:[number,number],{sides=[-1,1],from=0,to=LENGTH,chance=1,turn=()=>0,slope=2.9,scale=()=>1,town=false}:any={}){
    for(let d=from;d<to;d+=step)for(const s of sides){
      const at=d+u(-.3,.3)*step*(step>100?1:0)
      if(rng()>chance||busy(at)||!town&&ranges(at,towns,20))continue
      const n=Array.isArray(name)?pick(name):name
      add(n,at,s*(edge+footprint(n)[0]+u(...off)),{turn:turn(),slope,scale:scale()})
    }
  }
  const spin=()=>rng()*Math.PI*2
  if(id==='desert'){
    for(const d of [540,480,600,440])if(add('station',d,edge+17,{slope:7}))break
    street(['adobe_a','adobe_b','adobe_a'],[7,20],[1,7])
    for(const d of [660,3780,11300])for(const s of [1,-1])if(add('watertower',d,s*(edge+9)))break
    along('billboard',1500,[2,4],{from:900,chance:.8,turn:()=>.5*Math.PI*0-.35})
    along('pump',86,[14,60],{from:7700,to:8760,chance:.55,turn:spin})
    along('pump',120,[10,46],{from:9640,to:11200,chance:.4,turn:spin})
    along('pole',46,[2,2.4],{sides:[1],to:4600,town:true});along('pole',46,[2,2.4],{sides:[1],from:7700,to:8780,town:true})
    for(let i=0;i<5;i++)along(['saguaro_a','saguaro_b','saguaro_c','saguaro_a'],37,[0,105],{chance:.42*(i<2?1:.7),turn:spin,slope:3.4,scale:()=>u(.75,1.2)})
  }
  if(id==='highway'){
    for(const d of [1180,7820,12480])for(const s of [1,-1])if(add('station',d,s*(edge+17)))break
    for(const [a] of towns.slice(0,1))for(const s of [-1,1])for(let d=a;d<a+260;d+=24)add(pick(['house_a','house_b']),d,s*(edge+u(9,14)))
    for(const s of [-1,1])for(let r=0;r<3;r++)for(let d=14300+u(0,20);d<16250;){
      const n=pick(['tower_a','tower_b','tower_c','tower_c']),[w,b]=footprint(n);d+=b
      if(!busy(d))add(n,d,s*(edge+w+7+r*34+u(0,9)),{slope:9})
      d+=b+u(5,16)
    }
    along('turbine_tower',235,[85,260],{from:7700,to:12600,chance:.85,slope:9,turn:()=>0})
    along('pylon',250,[30,31],{sides:[-1],from:200,to:7600,slope:6,town:true})
    along('barn',700,[22,60],{to:7600,chance:.75,slope:4})
    for(const b of out.filter(o=>o.name==='barn'))add('silo',b.d+17,b.l+Math.sign(b.l)*3,{slope:4})
    along(['house_a','house_b'],420,[14,40],{to:7600,chance:.5,slope:4})
    along('billboard',1150,[3,6],{from:700,to:13800,chance:.7})
  }
  if(id==='coastal'){
    street(['villa_a','villa_b','villa_c','villa_a'],[2.5,9],[1.5,6],2)
    for(const d of [4470,300,10730])for(const s of [1,-1])if(add('chapel',d,s*(edge+36),{slope:6})||add('chapel',d+20,s*(edge+13),{slope:6}))break
    along(['villa_a','villa_b'],230,[8,44],{chance:.45,slope:4.6})
    // Two lights: one over the harbour, one at the finish. Take the outermost
    // ground on the seaward side that is level enough to build on.
    for(const [d0,dir] of [[1560,-1],[LENGTH-90,-1]]){
      search:for(let k=0;k<20;k++)for(let l=-46;l<-(edge+8);l+=3)if(!busy(d0+k*12*dir)&&add('lighthouse',d0+k*12*dir,l,{slope:7}))break search
    }
    if(out.filter(o=>o.name==='lighthouse').length<2)for(const d of [1560,LENGTH-90])if(!out.some(o=>o.name==='lighthouse'&&Math.abs(o.d-d)<400))for(let l=edge+9;l<90;l+=4)if(add('lighthouse',d,l,{slope:7}))break
    for(const [a,b,n] of [[60,2000,26],[4100,4900,9],[10300,11950,20]] as const)for(let i=0;i<n;i++){
      const d=u(a,b),l=-u(95,300)
      if(terrainHeight(d,l)<-2.2)add('boat',d,l,{y:-.12,turn:spin(),scale:u(.8,1.25)})
    }
    along('pole',44,[1.2,1.6],{sides:[1],chance:.95})
  }
  if(id==='forest'){
    add('mill',9420,edge+19,{slope:6})||add('mill',9400,-(edge+19),{slope:6})
    street(['cabin_a','logs','cabin_a'],[8,18],[3,10])
    along('cabin_a',410,[9,20],{chance:.7,slope:4.2});along('logs',330,[1.4,4],{chance:.5,slope:1.6})
  }
  if(id==='snow'){
    search:for(const d of [11700,11640,11580,11520])for(const s of [1,-1])if(add('station',d,s*(edge+17),{slope:9}))break search
    street(['house_a','cabin_a','house_a'],[7,16],[2,9])
    along('cabin_a',520,[10,42],{chance:.6,slope:4.4});along('logs',470,[2,6],{chance:.4,slope:1.8})
    along('pole',50,[2.5,3],{sides:[1],chance:.97,town:true,slope:4});along('pylon',260,[46,47],{sides:[-1],slope:9})
  }
  return out.sort((a,b)=>a.d-b.d)
}

const vertexShader=/*glsl*/`
attribute vec4 color;
varying vec3 P,N,tone;varying vec2 kind;varying float seed;
void main(){
  tone=color.rgb;kind=vec2(uv.x,uv.y);
  vec4 at=instanceMatrix*vec4(position,1.);
  P=(modelMatrix*at).xyz;N=mat3(instanceMatrix)*normal;
  seed=fract(instanceMatrix[3].x*.137+instanceMatrix[3].z*.0713);
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`
const fragmentShader=/*glsl*/`
varying vec3 P,N,tone;varying vec2 kind;varying float seed;
void main(){
  vec3 V=safeNorm(cameraPosition-P),n=safeNorm(N);
  if(dot(n,V)<0.)n=-n;
  vec4 wear=texture2D(fields,(P.xz+P.y*vec2(.61,-.73))*.061,-.3);
  vec3 col=tone*mix(.86+.24*wear.y,1.,step(.5,kind.x));
  #ifdef W_SNOW
    col=mix(col,vec3(.80,.845,.90),smoothstep(.42,.8,n.y+.16*wear.g));
  #else
    col=mix(col,vec3(.80,.845,.90),settled*.85*smoothstep(.45,.85,n.y+.2*wear.g));
  #endif
  float shadow=surfaceLight(P,n),direct=max(0.,dot(n,sun))*shadow;
  vec3 result=col*(ambientLight(n,P)*1.04+keyLight*(.03+.64*direct));
  if(kind.x>.2){
    vec3 r=reflect(-V,n);
    float fresnel=.05+.62*pow(1.-max(0.,dot(n,V)),4.);
    result+=kind.x*fresnel*mix(bounce*.55,mist,smoothstep(-.1,.4,r.y));
    result+=kind.x*keyLight*pow(sat(dot(n,safeNorm(sun+V))),60.)*shadow*.8;
  }
  // Windows come on one by one as the light goes.
  float lit=smoothstep(.38,.9,max(night,dusk*.8+rainCloud*.18))*kind.y;
  if(lit>.01){
    // The kit stores a brightness per pane. Whole houses go dark by seed.
    vec3 glow=mix(vec3(1.,.63,.30),vec3(.93,.88,.76),step(.86,kind.y)*step(.5,kind.x)*step(.5,seed));
    result+=glow*lit*(kind.x>.5?.95*step(.24,seed):1.4);
  }
  gl_FragColor=vec4(aerial(result,P),1.);
}`

/** Minimal reader for the attribute layout art/landmarks.py exports. */
export function readKit(data:ArrayBuffer):Map<string,T.BufferGeometry>{
  const view=new DataView(data)
  if(view.getUint32(0,true)!==0x46546c67)throw Error('Landmark kit is not a GLB file')
  const n=view.getUint32(12,true),json=JSON.parse(new TextDecoder().decode(new Uint8Array(data,20,n))),base=28+n
  const kinds:any={5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},width:any={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}
  const read=(i:number)=>{
    const a=json.accessors[i],b=json.bufferViews[a.bufferView],w=width[a.type]
    if(b.byteStride&&b.byteStride!==w*kinds[a.componentType].BYTES_PER_ELEMENT)throw Error('Interleaved landmark kit')
    return new T.BufferAttribute(new kinds[a.componentType](data,base+(b.byteOffset||0)+(a.byteOffset||0),a.count*w),w,!!a.normalized)
  }
  const out=new Map()
  for(const m of json.meshes){
    const p=m.primitives[0],g=new T.BufferGeometry()
    for(const [from,to] of [['POSITION','position'],['NORMAL','normal'],['TEXCOORD_0','uv'],['COLOR_0','color']])g.setAttribute(to,read(p.attributes[from]))
    g.setIndex(read(p.indices));out.set(m.name,g)
  }
  return out
}
const FAR:Record<string,number>={turbine_tower:3600,turbine_rotor:3600,tower_a:3000,tower_b:3000,tower_c:3000,lighthouse:3000,pylon:1800,saguaro_a:900,saguaro_b:700,saguaro_c:500,logs:500,pole:900}
export class Landmarks{
  root=new T.Group();list:{mesh:T.InstancedMesh;sites:{d:number;m:T.Matrix4}[];far:number;near:number;name:string}[]=[]
  tile=NaN;rotors:{at:T.Vector3;yaw:number;phase:number;speed:number}[]=[];boats:{at:T.Vector3;yaw:number;scale:number}[]=[]
  spin?:T.InstancedMesh;fleet?:T.InstancedMesh
  constructor(kit:Map<string,T.BufferGeometry>,u:any,sites=landmarkSites()){
    this.root.name='Landmarks'
    const material=new T.ShaderMaterial({uniforms:u,vertexShader,fragmentShader:common+fragmentShader,side:T.DoubleSide})
    const groups=new Map<string,Site[]>()
    for(const s of sites){const g=groups.get(s.name);if(g)g.push(s);else groups.set(s.name,[s])}
    const up=new T.Vector3(0,1,0),q=new T.Quaternion()
    const mesh=(name:string,count:number)=>{
      const g=kit.get(name)
      if(!g)throw Error('Missing landmark '+name)
      const m=new T.InstancedMesh(g,material,count)
      m.name=name;m.frustumCulled=false;m.count=0
      // Main view, sun shadow and environment probe.
      m.layers.set(1);m.layers.enable(0);this.root.add(m);return m
    }
    for(const [name,all] of groups){
      const placed=all.map(s=>{
        const p=roadPoint(s.d,s.l,0,new T.Vector3());p.y=s.y??terrainHeight(s.d,s.l)
        return {d:s.d,at:p,yaw:s.yaw,scale:s.scale,m:new T.Matrix4().compose(p,q.setFromAxisAngle(up,s.yaw),new T.Vector3(s.scale,s.scale,s.scale))}
      })
      if(name==='boat'){this.boats=placed;this.fleet=mesh(name,placed.length);continue}
      const lite=kit.has(name+'_far')
      this.list.push({mesh:mesh(name,placed.length),sites:placed,near:-300,far:lite?450:FAR[name]??1500,name})
      if(lite)this.list.push({mesh:mesh(name+'_far',placed.length),sites:placed,near:450,far:FAR[name],name:name+'_far'})
      if(name==='turbine_tower'){
        // Every rotor faces the same prevailing wind.
        this.rotors=placed.map((s,i)=>({at:s.at.clone().add(new T.Vector3(0,79,0)),yaw:.5,phase:i*2.4,speed:.9+.25*((i*7)%5)/5}))
        this.spin=mesh('turbine_rotor',placed.length)
        for(const s of placed)s.m.compose(s.at,q.setFromAxisAngle(up,.5),new T.Vector3(1,1,1))
      }
    }
  }
  update(d:number,time:number,wind=.3){
    const tile=Math.floor(d/80)
    if(tile!==this.tile){
      this.tile=tile
      for(const {mesh,sites,near,far} of this.list){
        let n=0
        for(const s of sites)if(s.d-d>near&&s.d-d<=far)mesh.setMatrixAt(n++,s.m)
        mesh.count=n;mesh.visible=n>0;mesh.instanceMatrix.needsUpdate=true
      }
    }
    if(this.spin){
      let n=0
      for(const r of this.rotors)if(r.at.distanceToSquared(roadPoint(d,0,0,here))<FAR.turbine_rotor**2){
        turn.set(0,r.yaw,r.phase+time*r.speed*(.7+wind),'YXZ');pose.makeRotationFromEuler(turn).setPosition(r.at);this.spin.setMatrixAt(n++,pose)
      }
      this.spin.count=n;this.spin.visible=n>0;this.spin.instanceMatrix.needsUpdate=true
    }
    if(this.fleet){
      this.boats.forEach((b,i)=>{
        const k=time*.7+i*1.9
        turn.set(.028*Math.sin(k),b.yaw,.05*Math.sin(k*.83+1),'YXZ');pose.makeRotationFromEuler(turn).scale(one.setScalar(b.scale)).setPosition(b.at.x,b.at.y+.09*Math.sin(k*1.1),b.at.z)
        this.fleet!.setMatrixAt(i,pose)
      })
      this.fleet.count=this.boats.length;this.fleet.instanceMatrix.needsUpdate=true
    }
  }
}
const here=new T.Vector3(),one=new T.Vector3(),turn=new T.Euler(),pose=new T.Matrix4()
export async function loadLandmarks(u:any):Promise<Landmarks|{root:T.Group;update():void}>{
  if(original)return {root:new T.Group(),update(){}}
  const response=await binary('./models/landmarks-'+world.id+'.glb')
  if(!response.ok)throw Error('Could not load the landmarks for '+world.name)
  return new Landmarks(readKit(await response.arrayBuffer()),u)
}
