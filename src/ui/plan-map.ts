import {roadPoint,LENGTH,sections,bridges,tunnels,towns,STAGE,clamp} from '../route.js'
// Full plan of the route, drawn from the same centreline the road mesh uses.
// Rotated so its long axis fills a landscape panel.
let cached:{pts:number[][];min:number[];max:number[]}|null=null
const STEP=20
function plan(){
  if(cached)return cached
  const raw:number[][]=[]
  for(let d=0;d<=LENGTH;d+=STEP){const p=roadPoint(Math.min(LENGTH,d));raw.push([p.x,p.z])}
  const [a,b]=[raw[0],raw[raw.length-1]],turn=Math.atan2(b[1]-a[1],b[0]-a[0]),c=Math.cos(turn),s=Math.sin(turn)
  const pts=raw.map(([x,z])=>[(x-a[0])*c+(z-a[1])*s,(z-a[1])*c-(x-a[0])*s])
  const min=[Infinity,Infinity],max=[-Infinity,-Infinity]
  for(const p of pts)for(const i of [0,1]){min[i]=Math.min(min[i],p[i]);max[i]=Math.max(max[i],p[i])}
  return cached={pts,min,max}
}
export function drawPlan(canvas:HTMLCanvasElement,s:any,zoom:number,next?:number){
  const c=canvas.getContext('2d')
  if(!c)return
  const W=canvas.width,H=canvas.height,{pts,min,max}=plan()
  const at=(d:number,l=0)=>{
    const t=clamp(d/STEP,0,pts.length-1.001),i=Math.floor(t),f=t-i,a=pts[i],b=pts[i+1]
    const dx=b[0]-a[0],dy=b[1]-a[1],n=Math.hypot(dx,dy)||1
    return [a[0]+dx*f-dy/n*l,a[1]+dy*f+dx/n*l]
  }
  // The whole route is far longer than it is wide, so at 1x lateral
  // detail is stretched to stay readable. Zoomed views are to scale.
  const fit=(W-70)/(max[0]-min[0]),sx=fit*zoom
  const sy=zoom===1?Math.min((H-90)/Math.max(1,max[1]-min[1]),fit*6):sx
  const focus=zoom===1?[(min[0]+max[0])/2,(min[1]+max[1])/2]:at(s.d)
  const put=(p:number[])=>[W/2+(p[0]-focus[0])*sx,H/2+(p[1]-focus[1])*sy]
  c.clearRect(0,0,W,H)
  c.lineCap=c.lineJoin='round'
  const line=(a:number,b:number,colour:string,width:number)=>{
    c.beginPath()
    for(let d=a;d<b;d+=STEP)c.lineTo(...put(at(d)) as [number,number])
    c.lineTo(...put(at(b)) as [number,number])
    c.strokeStyle=colour;c.lineWidth=width;c.stroke()
  }
  for(const [a,b] of towns)line(a,b,'#ffe2ac38',22)
  line(0,LENGTH,'#070c10',11);line(0,LENGTH,'#e6e8e3',5.5)
  for(const [a,b] of bridges)line(Math.max(0,a),Math.min(LENGTH,b),'#7fd0ea',5.5)
  for(const [a,b] of tunnels)line(Math.max(0,a),Math.min(LENGTH,b),'#7b868c',5.5)
  line(0,Math.max(1,s.d),'#ffb93a',5.5)
  c.font='500 19px "Segoe UI",Arial,sans-serif';c.textAlign='center'
  const label=(text:string,x:number,y:number)=>{
    c.lineWidth=5;c.strokeStyle='#0b1116e0';c.strokeText(text,x,y);c.fillStyle='#fbfbf6';c.fillText(text,x,y)
  }
  sections.forEach((v:any,i:number)=>{
    const [x,y]=put(at(i*STAGE))
    if(x< -40||x>W+40)return
    c.beginPath();c.arc(x,y,6.5,0,7);c.fillStyle='#0c1318';c.fill();c.lineWidth=3;c.strokeStyle='#ffd071';c.stroke()
    label(v.name,clamp(x,70,W-70),clamp(y+(i%2?-22:35),20,H-8))
  })
  const [ex,ey]=put(at(LENGTH))
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){c.fillStyle=(i+j)%2?'#fff':'#141a1e';c.fillRect(ex-10+i*5,ey-10+j*5,5,5)}
  if(next!==undefined){const [x,y]=put(at(next));c.save();c.translate(x,y);c.rotate(Math.PI/4);c.fillStyle='#ffbf3d';c.fillRect(-8,-8,16,16);c.restore()}
  for(const t of s.nearby||[])if(t.active){const [x,y]=put(at(t.d,t.l));c.beginPath();c.arc(x,y,4.5,0,7);c.fillStyle=s.competing?'#83ede0':'#c9d2d6';c.fill()}
  const [x,y]=put(at(s.d,s.l))
  c.beginPath();c.arc(x,y,10,0,7);c.fillStyle='#ffb93a';c.fill();c.lineWidth=3;c.strokeStyle='#101519';c.stroke()
}
