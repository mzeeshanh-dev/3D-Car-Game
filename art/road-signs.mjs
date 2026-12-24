// Draws Urdu and English lettering for the bridge, tunnel, lighthouse and
// village atlases as transparent overlays. Chrome joins the Urdu letters.
//   node art/road-signs.mjs <folder>     then  python art/road-signs.py <folder>
import {chromium} from 'playwright'
import {writeFileSync} from 'node:fs'
const bridges=[['حسینی پل','Hussaini Bridge',320],['نگر پل','Nagar Viaduct',232],['نلتر پل','Naltar Bridge',184],['کریم آباد پل','Karimabad Bridge',376],['گنش پل','Ganish Bridge',272],['ہنزہ پل','Hunza Viaduct',352],['خنجراب پل','Khunjerab Viaduct',312],['سوست پل','Sost Bridge',216],['پسو پل','Passu Bridge',376],['شگر پل','Shigar Bridge',184],['شنگریلا پل','Shangrila Bridge',200]]
const tunnels=[['ست پارہ','Satpara',176],['نلتر','Naltar',160],['گلمت','Gulmit',240],['کریم آباد','Karimabad',160],['نگر','Nagar',216],['التت','Altit',144],['خنجراب','Khunjerab',408],['سوست','Sost',104],['شنگریلا','Shangrila',200],['عطا آباد','Attabad',192]]
const b=await chromium.launch({channel:'chrome',headless:true}),p=await b.newPage()
const out=await p.evaluate(([bridges,tunnels])=>{
  const res={},sheet=(name,n,draw)=>{const c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d');g.textAlign='center';g.textBaseline='middle';
    const say=(t,font,x,y,w,fill)=>{g.font=font;const k=Math.min(1,w/g.measureText(t).width);g.save();g.translate(x,y);g.scale(k,1);g.fillStyle=fill;g.fillText(t,0,0);g.restore()}
    draw(g,say);res[name]=c.toDataURL('image/png')}
  const ur='"Segoe UI",Tahoma,sans-serif',en='Arial,sans-serif'
  sheet('bridges',1536,(g,say)=>{
    bridges.forEach(([u,e,m],i)=>{const x=Math.floor(i/3)*384,y=768+i%3*125
      g.fillStyle='#583a26';g.fillRect(x+99,y+18,270,98)
      say(u,'700 37px '+ur,x+232,y+38,250,'#fdf8e6');say(e,'700 28px '+en,x+232,y+76,258,'#fdf8e6');say(m+' m','700 20px '+en,x+232,y+102,120,'#fdf8e6')})
    g.fillStyle='#583a26';g.fillRect(1172,1036,346,98);say('شاہراہِ قراقرم','700 40px '+ur,1344,1064,310,'#fdf8e6');say('1978','700 34px Georgia,serif',1344,1110,200,'#fdf8e6')})
  sheet('tunnels',2048,(g,say)=>{
    tunnels.forEach(([u,e,m],i)=>{const x=Math.floor(i/4)*512,y=1536+i%4*124
      g.fillStyle='#0b3a66';g.fillRect(x+112,y+22,380,94)
      say(u,'700 43px '+ur,x+395,y+48,180,'#f5f7f2');say(e,'700 42px '+en,x+208,y+48,184,'#f5f7f2');say('TUNNEL   ·   '+m+' m','700 26px '+en,x+302,y+97,340,'#f5f7f2')})
    g.fillStyle='#04794a';g.fillRect(1174,1814,205,64);say('خروج  EXIT','700 44px '+ur,1277,1846,196,'#f5f7f2')
    g.fillStyle='#f3f3ea';g.fillRect(1590,1624,155,64);say('1122','700 48px '+en,1667,1656,120,'#0b3a66')})
  sheet('shangrila',2048,(g,say)=>{
    g.fillStyle='#143f48';g.fillRect(534,1196,470,118);g.fillRect(700,1360,120,54);g.fillRect(560,1424,400,70)
    say('شنگریلا','700 92px '+ur,768,1240,400,'#fbf0cf');say('SHANGRILA POINT','700 38px Georgia,serif',768,1304,420,'#fbf0cf')
    say('24 KM','700 38px Georgia,serif',768,1386,120,'#ecd38f');say('LAKE VIEW   نظارہ','500 36px Georgia,'+ur,768,1458,380,'#ecd38f')
    g.fillStyle='#fbf5e0';g.fillRect(1060,1600,440,410)
    say('مینار','700 150px '+ur,1280,1690,380,'#123f46');say('SHANGRILA','700 66px Georgia,serif',1280,1822,400,'#123f46');say('LIGHTHOUSE','700 44px Georgia,serif',1280,1888,400,'#123f46');say('1891','700 44px Georgia,serif',1280,1958,200,'#123f46')})
  sheet('villages',3072,(g,say)=>{
    say('وقت','700 42px '+ur,7*384+192,6*384+322,150,'#67513b')
    g.fillStyle='#262c3c';g.fillRect(3*384+138,384+138,108,28);say('OPEN','700 22px Georgia,serif',3*384+191,384+152,100,'#d8d0a8')})
  return res
},[bridges,tunnels])
for(const [k,url] of Object.entries(out))writeFileSync(process.argv[2]+'/'+k+'.png',Buffer.from(url.split(',')[1],'base64'))
await b.close()
