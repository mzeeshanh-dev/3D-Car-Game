import type {World,Section,Span} from './types.ts'

const legs=(stage:number,rows:[string,string][]):Section[]=>
  rows.map(([name,label],i)=>({name,label,start:i*stage}))
const everywhere:Span[]=[[-1600,40000]]

// The original route. Its spans, sections and dimensions are upstream data
// (MIT, Leonxlnx and Strada contributors) and must stay byte-identical: the
// baked landmarks in public/models are surveyed against these distances.
const karakoram:World={
  id:'karakoram',road:'N 35',name:'Karakoram Highway',region:'Mountain',
  blurb:'Attabad Lake, Hunza villages, ten tunnels and the snow line at Khunjerab.',
  surface:'Damp two-lane asphalt',
  length:24000,stage:4000,finish:'Shangrila Point',extra:0,lanes:1,
  sections:[
    {name:'Attabad Lake',label:'Lakeside',start:0},
    {name:'Naltar Forest',label:'Old forest',start:4000},
    {name:'Karimabad',label:'The villages',start:8000},
    {name:'Hunza Valley',label:'Upper valley',start:12000},
    {name:'Khunjerab Pass',label:'Mountain pass',start:16000},
    {name:'Satpara Shore',label:'Sunset coast',start:20000}
  ],
  tunnels:[[1472,1648],[5352,5512],[7112,7352],[10400,10560],[12912,13128],[14800,14944],[16312,16720],[19040,19144],[21136,21336],[22960,23152]],
  bridges:[[712,1032],[2896,3128],[5896,6080],[8936,9312],[11304,11576],[14104,14456],[17832,18144],[19712,19928],[20600,20976],[22520,22704],[23592,23792]],
  towns:[[2096,2392],[3248,3520],[7792,8544],[9632,9920],[10720,11112],[12128,12400],[15304,15648],[18640,18840],[21456,21920],[23232,23472]],
  creeks:[[3720,4676],[4968,5264]],
  forests:[[185,593],[1100,1440],[1730,1920],[2512,2776],[3696,5312],[5528,5856],[6224,7056],[7384,7624],[9440,9592],[11592,11960],[12600,12880],[13296,13904],[15016,15208],[15920,16200],[18360,18592],[19360,19648],[22064,22416]],
  canyons:[],overpasses:[],
  ground:'alpine',sea:true,open:0,horizon:{height:1,tint:[1,1,1],haze:0},
  grip:1,loose:'grass',traffic:{same:334,oncoming:460,speed:15.7},weather:0,time:0,
  streetlights:false
}

const desert:World={
  id:'desert',road:'S 1',name:'Skardu Cold Desert',region:'Desert',
  blurb:'Grey dunes under white peaks, poplars and the walls of the Indus gorge.',
  surface:'Dusty asphalt, drivable sand',
  length:12000,stage:2000,finish:'Skardu Bazaar',extra:1.15,lanes:1,
  sections:legs(2000,[['Sarfaranga','Open flats'],['Katpana Dunes','Rolling crests'],['Indus Gate','Gorge mouth'],['Indus Gorge','Between the walls'],['Shigar Road','High desert'],['Skardu Bazaar','Into town']]),
  tunnels:[],bridges:[[7480,7640]],towns:[[420,620],[3560,3720],[11360,11720]],creeks:[],forests:[],
  canyons:[[4700,7360],[8840,9560]],overpasses:[],
  path:{seed:0x5a11d,sweep:.62,tightness:205,straight:190,variety:330},
  elevation:{base:64,waves:[{length:5200,height:17,phase:.4},{length:1310,height:5.6,phase:2},{length:236,height:2.35,phase:.7},{length:171,height:.85,phase:3}]},
  ground:'sand',sea:false,open:24,horizon:{height:1,tint:[1.08,1,.94],haze:.3},
  grip:.98,loose:'sand',traffic:{same:620,oncoming:760,speed:22},weather:3,time:3,
  streetlights:false
}

const highway:World={
  id:'highway',road:'M 1',name:'M-1 Motorway',region:'Highway',
  blurb:'Peshawar to Islamabad. Four lanes, long sweepers and steady traffic.',
  surface:'Smooth multi-lane asphalt',
  length:16000,stage:4000,finish:'Islamabad',extra:6.35,lanes:2,
  sections:legs(4000,[['Peshawar','Farm plain'],['Rashakai','Flat-out straight'],['Swabi','Over the hills'],['Islamabad','City approach']]),
  tunnels:[[9360,9640]],bridges:[[2720,2960],[7040,7360],[13120,13360]],towns:[[4640,4900],[14300,15960]],creeks:[],
  forests:[[1300,1900],[5600,6300],[10400,11300]],
  canyons:[],overpasses:[1000,3520,5360,8400,10080,11760,14080,15280],
  path:{seed:0x90917,sweep:.42,tightness:760,straight:520,variety:760},
  elevation:{base:46,waves:[{length:7400,height:13,phase:1.2},{length:2300,height:6,phase:.2}]},
  ground:'plain',sea:false,open:9,horizon:{height:.27,tint:[.92,.98,1.08],haze:.3},
  grip:1.03,loose:'grass',traffic:{same:88,oncoming:104,speed:26.5},weather:4,time:2,
  streetlights:true
}

const coastal:World={
  id:'coastal',road:'N 10',name:'Makran Coastal Highway',region:'Coastal',
  blurb:'Cliff road above the Arabian Sea, flat-roofed towns and two lighthouses.',
  surface:'Weathered coastal asphalt',
  length:12000,stage:2000,finish:'Gwadar',extra:.3,lanes:1,
  sections:legs(2000,[['Ormara','Leaving town'],['Hingol Cliffs','High above the water'],['Pasni','Coast town'],['Kund Malir','Bridge to bridge'],['Buzi Pass','Low coast road'],['Gwadar','Run to the light']]),
  tunnels:[[5120,5264]],bridges:[[1840,2032],[6240,6512],[7360,7552],[9760,9920]],
  towns:[[160,440],[4240,4720],[10560,10880]],creeks:[],forests:[[2300,2620],[8200,9500]],
  canyons:[],overpasses:[],
  path:{seed:0xc0a57,sweep:.6,tightness:112,straight:78,variety:150},
  elevation:{base:43,waves:[{length:4100,height:22,phase:5.1},{length:1270,height:7,phase:1.4},{length:390,height:1.5,phase:.6}]},
  ground:'coast',sea:true,open:0,horizon:{height:.3,tint:[.82,.96,1.12],haze:.42},
  grip:1,loose:'gravel',traffic:{same:300,oncoming:360,speed:17.5},weather:4,time:3,
  streetlights:false
}

const forest:World={
  id:'forest',road:'N 95',name:'Kalam, Swat',region:'Forest',
  blurb:'A narrow, wet lane through Ushu Forest beside the Swat River.',
  surface:'Narrow, damp and leaf-strewn',
  length:9600,stage:1600,finish:'Mahodand Lake',extra:-.35,lanes:1,
  sections:legs(1600,[['Kalam','Into the trees'],['Swat River','Beside the water'],['Ushu Forest','Deepest woods'],['Matiltan','Over the gorge'],['Utror Climb','Climbing out'],['Mahodand Lake','Last clearing']]),
  tunnels:[],bridges:[[1408,1488],[4960,5136],[7360,7456]],towns:[[9280,9560]],creeks:[[1760,3040],[5520,6320]],forests:everywhere,
  canyons:[],overpasses:[],
  path:{seed:0xfe4a,sweep:.68,tightness:88,straight:56,variety:104},
  elevation:{base:96,waves:[{length:3900,height:24,phase:3.6},{length:930,height:7,phase:.9},{length:221,height:1.3,phase:2.2}]},
  ground:'wood',sea:false,open:0,horizon:{height:.55,tint:[.86,1,.95],haze:.4},
  grip:.97,loose:'grass',traffic:{same:520,oncoming:560,speed:13.5},weather:6,time:1,
  streetlights:false
}

const snow:World={
  id:'snow',road:'S 2',name:'Deosai Snow Road',region:'Snow',
  blurb:'Ploughed snow, polished ice in the shade and almost no grip.',
  surface:'Packed snow and ice',
  length:12000,stage:2000,finish:'Astore',extra:.35,lanes:1,
  sections:legs(2000,[['Sadpara Lake','Frozen shoreline'],['Deosai Plains','Open plateau'],['Bara Pani','Ice in the shade'],['Sheosar Top','Exposed summit'],['Chilam Descent','Long downhill'],['Astore','Last lights']]),
  tunnels:[[6880,7040]],bridges:[[3520,3680],[9040,9232]],towns:[[260,460],[11440,11760]],creeks:[],forests:[[700,1700],[3900,5900],[8000,8900],[9500,11000]],
  canyons:[],overpasses:[],
  path:{seed:0x1ce01,sweep:.6,tightness:128,straight:92,variety:190},
  elevation:{base:176,waves:[{length:9800,height:62,phase:4.5},{length:1490,height:8,phase:.3},{length:310,height:1.6,phase:1.1}]},
  ground:'snow',sea:false,open:7,horizon:{height:1.05,tint:[.95,1.03,1.13],haze:.3},
  grip:.5,loose:'snow',traffic:{same:560,oncoming:680,speed:13},weather:9,time:1,
  streetlights:false
}

export const worlds:readonly World[]=Object.freeze([karakoram,highway,desert,coastal,forest,snow])
export const worldById=(id:unknown):World=>worlds.find(w=>w.id===id)??karakoram
