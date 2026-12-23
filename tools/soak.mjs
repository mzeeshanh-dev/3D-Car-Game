// Continuous driving on the production build. node tools/soak.mjs [minutes] [world] [quality]
import {chromium} from 'playwright'
import {preview} from 'vite'
const [minutes=10,world='highway',quality=1]=process.argv.slice(2)
const server=await preview({preview:{port:0,host:'127.0.0.1'},logLevel:'error'})
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--mute-audio','--enable-precise-memory-info',...(process.platform==='win32'?['--use-angle=d3d11']:[])]})
const p=await browser.newPage({viewport:{width:1366,height:768}}),errors=[]
p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
await p.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?diagnostics=1&world='+world)
await p.waitForFunction(()=>window.app?.ready,null,{timeout:120000})
await p.evaluate(q=>{
  app.prefs.quality=q;app.applyPrefs();app.restart(0,'drive')
  window.F=[];window.laps=0;let last=0
  requestAnimationFrame(function f(t){if(last)F.push(t-last);last=t;requestAnimationFrame(f)
    if(state.finished||app.menu.page){laps++;app.menu.close();app.restart(0,'drive')}
    if(!state.autopilot&&!state.wrecked)state.toggleCruise()
  })
},+quality)
const rows=[]
for(let i=0;i<+minutes*2;i++){
  await p.waitForTimeout(30000)
  const r=await p.evaluate(()=>{const f=F.splice(0).sort((a,b)=>a-b),s=f.reduce((a,b)=>a+b,0);return {fps:+(1000*f.length/s).toFixed(1),p99:+f[f.length*.99|0].toFixed(0),max:+f.at(-1).toFixed(0),over100:f.filter(x=>x>100).length,d:state.d|0,laps,heap:performance.memory.usedJSHeapSize>>20,geo:game.r.info.memory.geometries,tex:game.r.info.memory.textures}})
  rows.push(r);console.log(((i+1)/2).toFixed(1)+' min',JSON.stringify(r))
}
console.log('errors',errors.length,errors.slice(0,3).join(' | '))
await browser.close();process.exit(errors.length?1:0)
