// Development performance panel (F3 or Settings, Video). Reads counters the
// renderer already keeps; it adds no GPU queries of its own.
export class PerformanceOverlay{
  root:HTMLElement;on=false;frames:number[]=[];physics=0;draw=0;next=0
  constructor(){
    this.root=document.getElementById('perf')??document.createElement('pre')
    this.root.id='perf';this.root.hidden=true
    document.body.append(this.root)
  }
  show(on:boolean){this.on=on;this.root.hidden=!on;this.frames.length=0}
  frame(ms:number,physics:number,draw:number){
    if(!this.on||ms<=0||ms>2000)return
    this.frames.push(ms);if(this.frames.length>240)this.frames.shift()
    this.physics+=(physics-this.physics)*.06;this.draw+=(draw-this.draw)*.06
  }
  update(now:number,app:any){
    if(!this.on||now<this.next||!this.frames.length)return
    this.next=now+400
    const f=[...this.frames].sort((a,b)=>a-b),q=(p:number)=>f[Math.min(f.length-1,Math.floor(p*f.length))]
    const mean=f.reduce((a,b)=>a+b,0)/f.length
    const g=app.game,i=g.r.info,s=app.state,l=g.landscape,heap=(performance as any).memory?.usedJSHeapSize
    const rows:[string,string][]=[
      ['FPS',(1000/mean).toFixed(1)],['Frame',mean.toFixed(1)+' ms  p95 '+q(.95).toFixed(1)+'  p99 '+q(.99).toFixed(1)+'  max '+f[f.length-1].toFixed(0)],
      ['Physics',this.physics.toFixed(2)+' ms'],['Submit',this.draw.toFixed(2)+' ms'],
      ['Draw calls',String(g.counts?.calls??i.render.calls)],['Triangles',((g.counts?.triangles??i.render.triangles)/1e6).toFixed(2)+' M'],
      ['Chunks',(l?.tiles?.size??l?.active?.size??g.chunks?.size??0)+' held'],['Vehicles',s.nearby.length+' near / '+s.traffic.length+' live'],
      ['Geometries',String(i.memory.geometries)],['Textures',String(i.memory.textures)],
      ['GPU est.',(estimate(g)/1048576).toFixed(0)+' MB'],['JS heap',heap?(heap/1048576).toFixed(0)+' MB':'n/a'],
      ['Render scale',g.scale.toFixed(2)+'  '+g.width+'x'+g.height],['Assets',app.ready?'loaded':'loading']
    ]
    this.root.textContent=rows.map(([a,b])=>a.padEnd(13)+b).join('\n')
  }
}
const sizes=new WeakMap<object,number>()
/** Vertex data plus render targets and textures, from their declared sizes. */
function estimate(g:any):number{
  let bytes=0;const seen=new Set<any>()
  g.scene.traverse((o:any)=>{
    const m=o.geometry
    if(!m||seen.has(m))return
    seen.add(m)
    let n=sizes.get(m)
    if(n===undefined){n=(m.index?.array?.byteLength??0);for(const k in m.attributes)n+=m.attributes[k].array?.byteLength??m.attributes[k].data?.array?.byteLength??0;sizes.set(m,n!)}
    bytes+=n!
  })
  for(const k in g){const t=g[k];if(t?.isWebGLRenderTarget)bytes+=t.width*t.height*(t.depthBuffer?12:8)*Math.max(1,t.samples||1)}
  for(const k in g.u){const t=g.u[k]?.value,im=t?.isTexture&&t.image;if(im?.width&&!seen.has(t)){seen.add(t);bytes+=im.width*im.height*(im.depth||1)*(t.isCompressedTexture?1:4)*1.33}}
  return bytes
}
