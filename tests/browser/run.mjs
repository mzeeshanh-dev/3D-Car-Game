// Browser tests against the production build. Build first, then
//   node tests/browser/run.mjs [worlds] [play] [failures] [sizes] [edge] [offline] [--only=text]
// Run one browser at a time. Two games share the GPU badly and time out.
import {chromium} from 'playwright'
import {preview} from 'vite'
import assert from 'node:assert/strict'

const only=process.argv.find(a=>a.startsWith('--only='))?.slice(7)
const wanted=process.argv.slice(2).filter(a=>!a.startsWith('--')),all=['play','failures','sizes','worlds','edge','offline']
const groups=wanted.length?wanted:all
const server=await preview({preview:{port:0,host:'127.0.0.1'},logLevel:'error'})
const base='http://127.0.0.1:'+server.httpServer.address().port+'/'
const gpu=['--enable-gpu','--mute-audio',...(process.platform==='win32'?['--use-angle=d3d11']:[])]
const open=(channel='chrome',args=gpu)=>chromium.launch({channel,headless:true,args})
let passed=0,failed=0
async function check(name,run){
  if(only&&!name.includes(only))return
  const t=Date.now()
  try{await run();passed++;console.log('ok   '+name+'  '+((Date.now()-t)/1000).toFixed(1)+' s')}
  catch(e){failed++;console.log('FAIL '+name+'\n     '+String(e.stack||e).slice(0,600))}
}
async function page(browser,{url='?diagnostics=1',wait=true,setup,...options}={}){
  const context=await browser.newContext({viewport:{width:1366,height:768},...options}),p=await context.newPage()
  p.errors=[];p.on('pageerror',e=>p.errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')p.errors.push(m.text())})
  await setup?.(p,context)
  await p.goto(base+url)
  if(wait)await p.waitForFunction(()=>window.app?.ready||document.querySelector('#load.error'),null,{timeout:120000})
  p.done=()=>context.close()
  return p
}
const ready=p=>p.evaluate(()=>!!window.app?.ready)
const up=async p=>{if(!await ready(p))assert.fail('did not start: '+await p.textContent('#loadMessage')+' | '+p.errors.slice(0,3).join(' | '))}
const clean=p=>assert.deepEqual(p.errors,[])

if(groups.includes('play')){
  const browser=await open()
  await check('Home, setup and a drive with real keys, then pause, refresh and resume',async()=>{
    const p=await page(browser);await up(p)
    assert.equal(await p.title(),'Shahrah Drive')
    await p.click('[data-action=setup]');await p.click('[data-action=launch]')
    await p.keyboard.down('KeyW');await p.waitForTimeout(6000);await p.keyboard.up('KeyW')
    const d=await p.evaluate(()=>state.d);assert.ok(d>40,'moved '+d)
    await p.keyboard.press('KeyC');assert.equal(await p.evaluate(()=>app.prefs.camera),1)
    await p.keyboard.press('Escape');assert.equal(await p.evaluate(()=>app.menu.page),'pause')
    await p.keyboard.press('Escape');await p.keyboard.press('Tab');assert.equal(await p.evaluate(()=>app.menu.page),'route')
    await p.keyboard.press('Escape');clean(p)
    await p.reload();await p.waitForFunction(()=>window.app?.ready,null,{timeout:120000})
    assert.equal(await p.evaluate(()=>app.menu.page),'home');assert.equal(await p.evaluate(()=>app.prefs.camera),1);clean(p);await p.done()
  })
  await check('Choosing another environment reloads into it and starts the chosen mode',async()=>{
    const p=await page(browser)
    await p.click('[data-action=setup]');await p.click('[data-action=up-world]')
    for(let i=0;i<3;i++)await p.click('[data-action=up-mode]')
    await Promise.all([p.waitForEvent('framenavigated'),p.click('[data-action=launch]')])
    await p.waitForFunction(()=>window.app?.ready,null,{timeout:120000})
    assert.deepEqual(await p.evaluate(()=>[app.challenge?.kind,document.getElementById('discipline').textContent]),['sprint','Checkpoint sprint'])
    clean(p);await p.done()
  })
  await check('Picking the first motorbike never freezes the page',async()=>{
    const p=await page(browser,{url:'?diagnostics=1&world=desert'})
    const longest=await p.evaluate(async()=>{let last=performance.now(),most=0,on=true;const f=t=>{most=Math.max(most,t-last);last=t;if(on)requestAnimationFrame(f)};requestAnimationFrame(f);await app.select(9);await new Promise(r=>setTimeout(r,1500));on=false;return most})
    assert.ok(longest<3000,'longest frame '+Math.round(longest)+' ms');clean(p);await p.done()
  })
  await check('Every car can be selected and driven with every camera',async()=>{
    const p=await page(browser,{url:'?diagnostics=1&world=desert'})
    for(let car=0;car<12;car++){
      await p.evaluate(async car=>{await app.select(car);app.restart(600)},car)
      await p.keyboard.down('KeyW')
      for(let i=0;i<6;i++){await p.keyboard.press('KeyC');await p.waitForTimeout(250)}
      await p.waitForFunction(()=>state.d>601,null,{timeout:8000}).catch(()=>{});await p.keyboard.up('KeyW')
      const s=await p.evaluate(()=>[state.carId,state.d]);assert.equal(s[0],car);assert.ok(s[1]>601,'car '+car+' moved to '+s[1])
    }
    clean(p);await p.done()
  })
  await browser.close()
}
if(groups.includes('failures')){
  const browser=await open()
  await check('Without WebGL 2 the page explains what to do',async()=>{
    const p=await page(browser,{setup:p=>p.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(kind,...a){return /webgl/.test(kind)?null:get.call(this,kind,...a)}})})
    assert.ok(!await ready(p));assert.match(await p.textContent('#loadMessage'),/WebGL 2 is unavailable/);await p.done()
  })
  await check('A missing landmark file gives a readable error',async()=>{
    const p=await page(browser,{serviceWorkers:'block',url:'?diagnostics=1&world=forest',setup:p=>p.route('**/landmarks-forest.glb*',r=>r.fulfill({status:404,body:''}))})
    assert.ok(!await ready(p));assert.match(await p.textContent('#loadMessage'),/could not load.*Kalam, Swat/i);await p.done()
  })
  await check('A missing game script gives a readable error',async()=>{
    const p=await page(browser,{serviceWorkers:'block',setup:p=>p.route('**/assets/main-*.js',r=>r.abort())})
    assert.match(await p.textContent('#loadMessage'),/could not be loaded/);await p.done()
  })
  await check('Damaged saved settings do not stop the game',async()=>{
    const p=await page(browser,{setup:p=>p.addInitScript(()=>{localStorage.setItem('shahrah-settings','{"weather":99,"camera":"x","kits":[7],"paints":{}}');localStorage.setItem('shahrah-session','not json')})})
    await up(p);clean(p);await p.done()
  })
  await check('A slow connection shows progress and still finishes',async()=>{
    const p=await page(browser,{url:'?diagnostics=1&world=forest',wait:false,setup:async(p,c)=>{
      const cdp=await c.newCDPSession(p);await cdp.send('Network.enable');await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:2.5e6,uploadThroughput:5e5})}})
    await p.waitForTimeout(5000);assert.ok(!await ready(p));assert.ok((await p.textContent('#loadMessage')).length>3)
    await p.waitForFunction(()=>window.app?.ready,null,{timeout:150000});clean(p);await p.done()
  })
  await browser.close()
}
if(groups.includes('sizes')){
  const browser=await open()
  for(const [name,o] of [['1920×1080',{viewport:{width:1920,height:1080}}],['Phone, landscape, touch',{viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:2}],['Phone, portrait, touch',{viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2}]])
    await check(name+': menus stay on screen and the game draws',async()=>{
      const p=await page(browser,{url:'?diagnostics=1&world=forest',...o});await up(p)
      const portrait=o.hasTouch&&o.viewport.height>o.viewport.width
      assert.equal(await p.isVisible('#turn'),!!portrait,'turn notice');if(portrait)await p.click('#turnSkip')
      await p.click('[data-action=setup]')
      const out=await p.evaluate(()=>[...document.querySelectorAll('.row,.hints button')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.left<-1||r.right>innerWidth+1)}).length)
      assert.equal(out,0,out+' controls cross the edge');assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
      await p.click('[data-action=launch]');await p.waitForTimeout(800);assert.ok(await p.evaluate(()=>game.r.info.render.calls>10));clean(p);await p.done()
    })
  await browser.close()
}
if(groups.includes('worlds')){
  const browser=await open()
  for(const w of ['karakoram','highway','desert','coastal','forest','snow'])await check('Drive a stretch of '+w+' in its own weather and at night',async()=>{
    const p=await page(browser,{url:'?diagnostics=1&world='+w});await up(p)
    await p.evaluate(()=>{app.prefs.quality=1;app.applyPrefs();app.restart(2400);state.toggleCruise()});await p.waitForFunction(()=>state.d>2430,null,{timeout:30000})
    await p.evaluate(()=>{app.prefs.sky=5;app.prefs.weather=7;app.applyPrefs()});await p.waitForTimeout(1500);clean(p);await p.done()
  })
  await browser.close()
}
if(groups.includes('edge')){
  const browser=await open('msedge')
  await check('Microsoft Edge loads and drives',async()=>{
    const p=await page(browser,{url:'?diagnostics=1&world=snow'});await up(p)
    await p.evaluate(()=>app.restart(1000));await p.keyboard.down('KeyW');await p.waitForFunction(()=>state.d>1040,null,{timeout:20000});await p.keyboard.up('KeyW');clean(p);await p.done()
  })
  await browser.close()
}
if(groups.includes('offline')){
  const browser=await open()
  await check('Files are downloaded once: after a first visit the game starts, and changes place, without a network',async()=>{
    const p=await page(browser,{url:'?diagnostics=1&world=desert',viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:3});await up(p)
    const expected=await p.evaluate(async()=>{const list=JSON.parse((await (await fetch('./sw.js')).text()).match(/FILES=(\{.*?\})/)[1]);return Object.keys(list).filter(n=>!list[n+'.z']&&!(n.startsWith('surface/')&&!n.startsWith('surface/phone/')&&list['surface/phone/'+n.split('/').pop().replace(/\.png$/,'.webp')])).length})
    let count=0
    for(let i=0;i<120&&count<expected;i++){await p.waitForTimeout(500);count=await p.evaluate(async()=>(await (await caches.open('shahrah-files')).keys()).length)}
    assert.ok(count>=expected,count+' of '+expected+' files saved')
    await p.context().setOffline(true)
    for(const w of ['desert','snow']){await p.goto(base+'?diagnostics=1&world='+w);await p.waitForFunction(()=>window.app?.ready||document.querySelector('#load.error'),null,{timeout:90000});await up(p)}
    const music=await p.evaluate(async()=>{const r=await fetch('./sound/Highline.mp3',{headers:{range:'bytes=100-199'}});return [r.status,(await r.arrayBuffer()).byteLength]});assert.deepEqual(music,[206,100])
    clean(p);await p.done()
  })
  await browser.close()
}
console.log(passed+' passed, '+failed+' failed')
await new Promise(r=>server.httpServer.close(r))
process.exit(failed?1:0)
