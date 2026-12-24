// One entry per added car. Slots 0-2 are the upstream hero cars, whose tables
// stay in their own modules. Slots 3+ are appended to those tables from here.
//
//   slot   index in lineup, setup, paints (what the player selects)
//   model  STR1 file and pool key. Keys 3-5 belong to upstream local traffic,
//          so slot n uses model n+3.
//   donor  hero car whose cockpit, crash trim and tyre shader are shared
//   voice  engine in sonic-power.js
import type {BikeSpec} from './bike.ts'
export interface Tread{loose:number;snow:number;drag:number}
export interface Vehicle{
  id:string;donor:0|1|2;voice:number;klass:string
  info:{name:string;year:string;type:string;power:number;weight:number;speed:number;grip:number;edge:number;tint:number;tread?:Tread;klass?:string;drive?:string}
  setup:{wb:number;radius:number;front:number;height:number;inertia:number;drive:number;nose:number;tail:number;redline:number;
    gears:number[];corner:number;aero:number;delivery:number;spring:number;brakes:number;lock:number;boost:number;shift:number}
  hub:[number,number,number]          // half track, front axle z, rear axle z
  tyre:[number,number,number]         // rim bead, half width, spokes
  brakes:{front:number;rear:number;skin:number;link:number;duct:number;area:number;soft:number;hot:number;loss:number}
  skim:number
  hull:{roof:number;lip:number;glass:number;cowl:number;start:number;end:number;hatch:number;shoulder:number}
  cabin:{rail:number[];rake:number[];helm:number[];rest:number}
  bike?:BikeSpec                      // two wheels, a rider and a lean
}
export const added:Vehicle[]=[
  {id:'toofan',donor:2,voice:3,klass:'Muscle',
    info:{name:'Toofan 440',year:'1971',type:'7.2 litre V8',power:455,weight:1685,speed:262,grip:.95,edge:.985,tint:1},
    setup:{wb:2.75,radius:.352,front:.545,height:.53,inertia:1.76,drive:0,nose:2.40,tail:2.42,redline:6100,gears:[88,137,196,268],
      corner:9.6,aero:.00005,delivery:.09,spring:.84,brakes:.655,lock:.52,boost:1.02,shift:.27},
    hub:[.838,-1.45,1.30],tyre:[.225,.138,5],skim:33,
    brakes:{front:3650,rear:3000,skin:.135,link:180,duct:.78,area:.064,soft:372,hot:600,loss:.56},
    hull:{roof:1.352,lip:.83,glass:-.72,cowl:.955,start:-.02,end:1.02,hatch:.97,shoulder:3.1},
    cabin:{rail:[.79,.44,1.215,.93],rake:[.60,1.71,1.86,1.96],helm:[.803,-.20,.321,10.8],rest:.093}},
  {id:'markhor',donor:2,voice:4,klass:'Rally',
    info:{name:'Markhor RX',year:'1996',type:'Turbo four, all-wheel drive',power:348,weight:1265,speed:241,grip:1.05,edge:.965,tint:6,tread:{loose:1.16,snow:1.14,drag:.72}},
    setup:{wb:2.53,radius:.334,front:.565,height:.50,inertia:1.38,drive:.46,nose:2.07,tail:2.02,redline:7600,gears:[62,98,134,170,206,247],
      corner:11.4,aero:.00013,delivery:.17,spring:.93,brakes:.62,lock:.60,boost:.98,shift:.11},
    hub:[.832,-1.29,1.24],tyre:[.236,.124,8],skim:35,
    brakes:{front:3900,rear:3500,skin:.142,link:221,duct:1.06,area:.069,soft:438,hot:690,loss:.46},
    hull:{roof:1.55,lip:.76,glass:-.90,cowl:.95,start:-.13,end:1.60,hatch:.98,shoulder:3.2},
    cabin:{rail:[.775,.40,1.26,.955],rake:[.79,1.90,1.79,.93],helm:[.803,-.32,.321,10.8],rest:.132}},
  {id:'ravi',donor:0,voice:0,klass:'Saloon',
    info:{name:'Ravi 300',year:'2024',type:'Turbo six, front-wheel drive',power:302,weight:1645,speed:246,grip:.99,edge:.948,tint:5},
    setup:{wb:2.90,radius:.346,front:.60,height:.52,inertia:1.72,drive:1,nose:2.38,tail:2.44,redline:6600,gears:[58,96,138,178,214,252,286],
      corner:10.6,aero:.00007,delivery:.13,spring:.86,brakes:.64,lock:.51,boost:.98,shift:.14},
    hub:[.806,-1.42,1.48],tyre:[.244,.12,10],skim:34.5,
    brakes:{front:4100,rear:3300,skin:.145,link:215,duct:.95,area:.071,soft:420,hot:660,loss:.5},
    hull:{roof:1.448,lip:.75,glass:-1.0,cowl:.96,start:-.14,end:1.16,hatch:1.0,shoulder:3.2},
    cabin:{rail:[.765,.42,1.28,.965],rake:[.92,1.92,1.78,2.0],helm:[.813,-.36,.272,9.52],rest:.132}},
  {id:'pahari',donor:0,voice:3,klass:'Off-road',
    info:{name:'Pahari 4x4',year:'2023',type:'V8, locking all-wheel drive',power:395,weight:2240,speed:192,grip:.92,edge:1.0,tint:3,tread:{loose:1.3,snow:1.3,drag:.42}},
    setup:{wb:2.88,radius:.405,front:.52,height:.74,inertia:1.95,drive:.5,nose:2.30,tail:2.34,redline:5900,gears:[44,74,108,142,176,210],
      corner:8.7,aero:.00002,delivery:.14,spring:.70,brakes:.60,lock:.56,boost:1.02,shift:.19},
    hub:[.872,-1.45,1.43],tyre:[.232,.146,6],skim:36,
    brakes:{front:4900,rear:4300,skin:.15,link:240,duct:.82,area:.083,soft:415,hot:650,loss:.5},
    hull:{roof:1.92,lip:1.10,glass:-.86,cowl:1.21,start:-.44,end:2.09,hatch:1.24,shoulder:4.6},
    cabin:{rail:[.90,.20,1.58,1.21],rake:[.99,2.27,.73,.27],helm:[1.02,-.30,.272,9.52],rest:.132}},
  {id:'zarb',donor:1,voice:5,klass:'Hypercar',
    info:{name:'Zarb W16',year:'2026',type:'Quad-turbo W16, all-wheel drive',power:1520,weight:1960,speed:418,grip:1.17,edge:1.018,tint:6},
    setup:{wb:2.74,radius:.362,front:.44,height:.43,inertia:1.72,drive:.38,nose:2.26,tail:2.30,redline:6900,gears:[104,158,216,276,334,388,436],
      corner:12.2,aero:.00021,delivery:.19,spring:1.12,brakes:.61,lock:.44,boost:.98,shift:.075},
    hub:[.890,-1.34,1.40],tyre:[.258,.150,10],skim:30,
    brakes:{front:5600,rear:4900,skin:.15,link:262,duct:1.22,area:.098,soft:470,hot:740,loss:.40},
    hull:{roof:1.212,lip:.60,glass:-1.12,cowl:.85,start:-.26,end:.62,hatch:.90,shoulder:2.2},
    cabin:{rail:[.80,.40,1.10,.86],rake:[1.02,1.66,1.86,1.96],helm:[.803,-.30,.321,10.8],rest:.10}},
  {id:'khyber',donor:0,voice:3,klass:'SUV',
    info:{name:'Khyber V8',year:'2025',type:'Twin-turbo V8, all-wheel drive',power:585,weight:2380,speed:268,grip:1.0,edge:.99,tint:4,tread:{loose:1.12,snow:1.14,drag:.66}},
    setup:{wb:2.98,radius:.392,front:.54,height:.66,inertia:1.92,drive:.42,nose:2.42,tail:2.44,redline:6700,gears:[56,90,128,168,206,240,280],
      corner:9.6,aero:.00004,delivery:.15,spring:.80,brakes:.62,lock:.53,boost:.98,shift:.12},
    hub:[.862,-1.48,1.50],tyre:[.262,.142,12],skim:34,
    brakes:{front:5200,rear:4500,skin:.15,link:246,duct:.92,area:.088,soft:430,hot:670,loss:.47},
    hull:{roof:1.80,lip:.95,glass:-1.02,cowl:1.09,start:-.36,end:1.98,hatch:1.14,shoulder:4.2},
    cabin:{rail:[.86,.30,1.48,1.10],rake:[1.0,2.1,1.2,.8],helm:[.95,-.32,.272,9.52],rest:.132}},
  {id:'bijli',donor:0,voice:6,klass:'Superbike',
    info:{name:'Bijli 1000',year:'2026',type:'Inline four, chain drive',power:214,weight:282,speed:304,grip:1.10,edge:.36,tint:3},
    setup:{wb:1.41,radius:.318,front:.52,height:.60,inertia:.34,drive:0,nose:1.01,tail:1.00,redline:13800,gears:[148,186,220,252,282,312],
      corner:12.6,aero:.00006,delivery:.05,spring:1.1,brakes:.62,lock:.42,boost:.95,shift:.06},
    hub:[0,-.715,.695],tyre:[.215,.098,5],skim:27,
    brakes:{front:900,rear:480,skin:.14,link:60,duct:1.5,area:.05,soft:470,hot:730,loss:.4},
    hull:{roof:1.50,lip:.70,glass:-.60,cowl:1.0,start:-.3,end:.4,hatch:.9,shoulder:3},
    cabin:{rail:[.79,.44,1.215,.93],rake:[.6,1.7,1.8,1.9],helm:[.803,-.2,.321,10.8],rest:.1},
    bike:{lean:.99,agile:1.0,hip:.86,bar:[.925,-.47],eye:[1.40,-.24],low:.27}},
  {id:'kohistan',donor:0,voice:8,klass:'Adventure bike',
    info:{name:'Kohistan 650',year:'2024',type:'Parallel twin, chain drive',power:74,weight:322,speed:189,grip:.99,edge:.44,tint:2,tread:{loose:1.34,snow:1.26,drag:.45}},
    setup:{wb:1.56,radius:.340,front:.50,height:.72,inertia:.42,drive:0,nose:1.10,tail:1.10,redline:9200,gears:[72,104,134,160,184,206],
      corner:10.4,aero:.00001,delivery:.08,spring:.78,brakes:.60,lock:.52,boost:1.0,shift:.12},
    hub:[0,-.790,.770],tyre:[.238,.076,18],skim:31,
    brakes:{front:760,rear:430,skin:.14,link:52,duct:1.4,area:.045,soft:430,hot:680,loss:.45},
    hull:{roof:1.80,lip:.85,glass:-.60,cowl:1.2,start:-.2,end:.8,hatch:1.1,shoulder:3},
    cabin:{rail:[.79,.44,1.215,.93],rake:[.6,1.7,1.8,1.9],helm:[.803,-.2,.321,10.8],rest:.1},
    bike:{lean:.84,agile:.88,hip:.94,bar:[1.17,-.36],eye:[1.55,.16],low:.36}},
  {id:'sitara',donor:0,voice:7,klass:'Commuter bike',
    info:{name:'Sitara 70',year:'1991',type:'72 cc single, chain drive',power:9,weight:158,speed:98,grip:.88,edge:.36,tint:1,tread:{loose:1.08,snow:.95,drag:.7}},
    setup:{wb:1.22,radius:.292,front:.47,height:.62,inertia:.28,drive:0,nose:.90,tail:.94,redline:9000,gears:[30,52,76,104],
      corner:8.6,aero:0,delivery:.09,spring:.72,brakes:.58,lock:.60,boost:1.02,shift:.22},
    hub:[0,-.605,.615],tyre:[.232,.040,18],skim:36,
    brakes:{front:300,rear:260,skin:.13,link:24,duct:1.0,area:.022,soft:360,hot:560,loss:.55},
    hull:{roof:1.65,lip:.75,glass:-.50,cowl:1.0,start:-.1,end:.6,hatch:.85,shoulder:3},
    cabin:{rail:[.79,.44,1.215,.93],rake:[.6,1.7,1.8,1.9],helm:[.803,-.2,.321,10.8],rest:.1},
    bike:{lean:.74,agile:1.12,hip:.80,bar:[1.0,-.30],eye:[1.32,.10],low:.30}}
]
export const ADDED_FROM=3
export const vehicleFor=(slot:number)=>added[slot-ADDED_FROM]
export const byModel=(model:number)=>added[model-6]
/** Model file and pool key of a car the player or a rival can drive. */
export const modelKey=(slot:number)=>slot<ADDED_FROM?slot:slot+3
/** Hero car that supplies cockpit, glass and crash parts for a model key. */
export const donorOf=(model:number)=>model<6?model%3:byModel(model).donor
export const voiceOf=(slot:number)=>slot<ADDED_FROM?slot:vehicleFor(slot).voice
export const heroClass=['Sports coupe','Supercar','Classic']
export const heroDrive=['AWD','RWD','RWD']
export const bikeOf=(slot:number)=>vehicleFor(slot)?.bike
/** Bikes beep, cars sound two tones, high vehicles carry a pressure horn. */
export const hornOf=(slot:number)=>bikeOf(slot)?'beep':slot>=ADDED_FROM&&vehicleFor(slot).info.weight>1900?'melody':'twin'
export const classOf=(slot:number)=>heroClass[slot]??vehicleFor(slot).klass
export const driveOf=(slot:number)=>{
  if(slot<ADDED_FROM)return heroDrive[slot]
  if(bikeOf(slot))return 'Chain'
  const share=vehicleFor(slot).setup.drive
  return share===0?'RWD':share===1?'FWD':'AWD'
}
