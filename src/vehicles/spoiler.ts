import * as T from 'three'
// Bolt-on rear spoilers. Built against the actual boot lid of each body, with
// the attributes the coach shader expects, so paint and lighting match.
export function spoilerGeometry(body:T.BufferGeometry,tail:number,kind:number):T.BufferGeometry|null{
  if(!kind)return null
  const p=body.attributes.position,deck=(z0:number,z1:number,x0:number,x1:number)=>{
    let y=-1
    for(let i=0;i<p.count;i++){const x=Math.abs(p.getX(i)),z=p.getZ(i);if(z>=z0&&z<=z1&&x>=x0&&x<=x1)y=Math.max(y,p.getY(i))}
    return y
  }
  const z=tail-.2,y=deck(tail-.42,tail-.1,0,.45),side=deck(tail-.42,tail-.1,.45,.72)
  if(y<0)return null
  const pos:number[]=[],nor:number[]=[],fin:number[]=[]
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
  const face=(q:number[][],tag:number)=>{
    a.set(q[0][0],q[0][1],q[0][2]);b.set(q[1][0],q[1][1],q[1][2]).sub(a);c.set(q[2][0],q[2][1],q[2][2]).sub(a)
    const n=b.cross(c).normalize()
    for(const i of [0,1,2,0,2,3]){pos.push(...q[i]);nor.push(n.x,n.y,n.z);fin.push(tag,245)}
  }
  // Extrude a closed profile in (z, y) between two half widths.
  const run=(profile:number[][],x0:number,x1:number,tag:number,drop=0)=>{
    const at=(x:number,[pz,py]:number[])=>[x,py-drop*(x/.75)**2,pz],n=6
    for(let s=0;s<n;s++){
      const u=x0+(x1-x0)*s/n,v=x0+(x1-x0)*(s+1)/n
      profile.forEach((q,i)=>{const r=profile[(i+1)%profile.length];face([at(u,q),at(u,r),at(v,r),at(v,q)],tag)})
    }
    for(const [x,flip] of [[x0,true],[x1,false]] as const)for(let i=1;i<profile.length-1;i++){
      const t=[at(x,profile[0]),at(x,profile[i]),at(x,profile[i+1])];if(flip)t.reverse();face([t[0],t[1],t[2],t[2]],tag)
    }
  }
  const drop=Math.max(0,Math.min(.06,y-side))
  if(kind===1)run([[z-.17,y-.02],[z+.1,y-.03],[z+.13,y+.075],[z+.1,y+.082],[z-.02,y+.028]],-.72,.72,0,drop)
  else{
    const h=y+.24
    run([[z-.12,h-.012],[z+.02,h-.02],[z+.16,h+.034],[z+.158,h+.046],[z+.02,h+.012]],-.78,.78,0)
    for(const x of [-.79,.775])run([[z-.15,h-.09],[z+.19,h-.07],[z+.19,h+.09],[z-.13,h+.03]],x,x+.015,3)
    for(const x of [-.42,.395])run([[z-.05,y-.03],[z+.06,y-.03],[z+.08,h],[z-.02,h]],x,x+.025,3)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3))
  g.setAttribute('finish',new T.Uint8BufferAttribute(fin,2))
  return g
}
export function fitSpoiler(car:any,kind=0){
  if(car.spoiler?.kind===kind)return
  if(car.spoiler){car.spoiler.removeFromParent();car.spoiler.geometry.dispose();car.spoiler=null}
  const g=spoilerGeometry(car.data.body,car.data.tail,kind)
  if(!g)return
  car.spoiler=new T.Mesh(g,car.material);car.spoiler.kind=kind;car.spoiler.name='Spoiler'
  car.spoiler.layers.mask=car.shell.layers.mask
  car.shell.add(car.spoiler)
}
