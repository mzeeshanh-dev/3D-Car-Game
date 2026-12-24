// Repaints the lettered cells of public/surface/villages.webp in Urdu and
// English. Chrome does the drawing, because it joins Urdu letters correctly.
//   node art/bazaar-signs.mjs <out.png>     then art/bazaar-signs.py merges it
import {chromium} from 'playwright'
const signs=[
  ['تندور','TANDOOR','Garam Naan','#6b2f1c','#f7d99d'],['قلفی','KULFI','Khoya Badam','#f0e3c0','#1f6b57'],['دکان','GENERAL STORE','Hunza','#1f4a37','#f0dca0'],['مسافر خانہ','MUSAFIR HOTEL','Karimabad','#7a1f22','#f3e0ae'],
  ['گلاب','GULAB','Phool Wala','#f0d3b8','#8a2f3c'],['چائے ہوٹل','CHAI HOTEL','Dhaba','#135a52','#ffe09a'],['ورکشاپ','WORKSHOP','Motor Mistri','#1f3b57','#f2e6bf'],['مہمان خانہ','GUEST HOUSE','Baltit View','#e6d8aa','#3d3a2c'],
  ['قہوہ','PESHAWARI QEHWA','Since 1958','#3a2219','#f3cf8d'],['ہنزہ ہوٹل','HUNZA HOTEL','Rooms','#26403a','#ece2b3'],['کتب خانہ','KITAB GHAR','Books','#8a3526','#f7dfae'],['چپلی کباب','CHAPLI KABAB','Peshawar','#23482f','#ffedce'],
  ['خشک میوہ','DRY FRUIT','Apricot  Walnut','#c9b57f','#4b3524'],['سرائے','SARAI','Shahrah-e-Karakoram','#1d4a55','#f2d489'],['قالین','CARPETS','Hand Made','#d0bd98','#7a2a22'],['سائیکل','SAIKAL SHOP','Repair','#173e46','#f0d8ad']]
const b=await chromium.launch({channel:'chrome',headless:true}),p=await b.newPage()
const url=await p.evaluate(signs=>{
  const n=376,c=document.createElement('canvas');c.width=n*4;c.height=n*6;const g=c.getContext('2d'),truck=['#d8322b','#f0a21c','#1c7fae','#1f9a50','#c22f78','#f2d62e']
  const fit=(t,font,size,x,y,w)=>{g.font=font.replace('$',size);const k=Math.min(1,w/g.measureText(t).width);g.save();g.translate(x,y);g.scale(k,1);g.fillText(t,0,0);g.restore()}
  const cell=(i,draw)=>{g.save();g.translate(i%4*n,Math.floor(i/4)*n);g.beginPath();g.rect(0,0,n,n);g.clip();draw();g.restore()}
  g.textAlign='center';g.textBaseline='middle'
  const petals=(x,y,r,a,b)=>{for(let k=0;k<8;k++){g.fillStyle=k%2?a:b;g.beginPath();g.ellipse(x+Math.cos(k*.785)*r*.55,y+Math.sin(k*.785)*r*.55,r*.5,r*.24,k*.785,0,7);g.fill()}g.fillStyle='#fff3c4';g.beginPath();g.arc(x,y,r*.22,0,7);g.fill()}
  signs.forEach(([ur,en,sub,bg,ink],i)=>cell(i,()=>{
    g.fillStyle=bg;g.fillRect(0,0,n,n)
    for(let k=0;k<16;k++)for(const y of [8,n-26]){g.fillStyle=truck[(k+i)%6];g.fillRect(8+k*22.6,y,20,18)}
    g.strokeStyle=ink;g.lineWidth=4;g.strokeRect(8,34,n-16,n-68)
    g.fillStyle=ink;g.direction='rtl';fit(ur,'700 $px "Segoe UI",Tahoma,sans-serif',112,n/2,130,n-56);g.direction='ltr'
    fit(en,'700 $px Bahnschrift,"Segoe UI",sans-serif',62,n/2,236,n-50);fit(sub,'500 $px "Segoe UI",sans-serif',27,n/2,296,n-160)
    petals(44,300,22,truck[i%6],truck[(i+2)%6]);petals(n-44,300,22,truck[i%6],truck[(i+2)%6])
  }))
  const round=(i,bg,fg,ur,en)=>cell(i,()=>{g.fillStyle=bg;g.fillRect(0,0,n,n);g.strokeStyle=fg;g.lineWidth=9;g.beginPath();g.arc(188,188,180,0,7);g.stroke();g.lineWidth=3;g.beginPath();g.arc(188,188,166,0,7);g.stroke();g.fillStyle=fg;fit(ur,'700 $px "Segoe UI",Tahoma',120,188,160,250);fit(en,'700 $px Bahnschrift',46,188,262,230)})
  round(16,'#14524a','#ffe3a6','چائے','CHAI');round(17,'#8a2a22','#ffdf9e','ہنزہ','HUNZA')
  cell(18,()=>{g.fillStyle='#26302c';g.fillRect(0,0,n,n);g.strokeStyle='#d8d0b8';g.lineWidth=3;g.strokeRect(8,8,n-16,n-16);g.fillStyle='#efe6c8';fit('آج کا کھانا','700 $px "Segoe UI",Tahoma',54,188,62,300);['Chapli Kabab','Chapshuro','Daal  Chawal','Doodh Patti'].forEach((t,k)=>fit(t,'500 $px "Segoe UI"',34,188,138+54*k,300))})
  cell(19,()=>{ // crescent and star crest
    g.fillStyle='#0c4a2c';g.fillRect(0,0,n,n);g.fillStyle='#f4f1e4';g.beginPath();g.arc(178,196,104,0,7);g.fill();g.fillStyle='#0c4a2c';g.beginPath();g.arc(210,172,92,0,7);g.fill()
    g.fillStyle='#f4f1e4';g.beginPath();for(let k=0;k<10;k++){const a=-1.2+k*.6283,r=k%2?17:42;g.lineTo(244+Math.cos(a)*r,138+Math.sin(a)*r)}g.fill()})
  cell(20,()=>{ // hanging cloth, truck art
    truck.forEach((t,k)=>{g.fillStyle=t;g.fillRect(k*n/6,0,n/6+1,n)});g.fillStyle='#0f3b2ae6';g.fillRect(40,60,n-80,n-120);petals(188,188,95,'#f0a21c','#d8322b');petals(188,188,46,'#f2d62e','#1c7fae')})
  cell(21,()=>{g.fillStyle='#cdbda2';g.fillRect(0,0,n,n);g.strokeStyle='#2b5a72';g.lineWidth=12;g.strokeRect(10,14,n-20,n-28);g.fillStyle='#24465a';fit('۱۴','700 $px "Segoe UI",Tahoma',210,188,178,250)})
  return c.toDataURL('image/png')
},signs)
const {writeFileSync}=await import('node:fs');writeFileSync(process.argv[2],Buffer.from(url.split(',')[1],'base64'));await b.close()
