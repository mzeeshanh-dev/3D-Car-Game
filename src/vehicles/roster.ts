// One entry per added car. Slots 0-2 are the upstream hero cars, whose tables
// stay in their own modules. Slots 3+ are appended to those tables from here.
//
//   slot   index in lineup, setup, paints (what the player selects)
//   model  STR1 file and pool key. Keys 3-5 belong to upstream local traffic,
//          so slot n uses model n+3.
//   donor  hero car whose cockpit, crash trim and tyre shader are shared
//   voice  engine in sonic-power.js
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
}
export const added:Vehicle[]=[
  {id:'kestrel',donor:2,voice:3,klass:'Muscle',
    info:{name:'Kestrel 440',year:'1971',type:'7.2 litre V8',power:455,weight:1685,speed:262,grip:.95,edge:.985,tint:1},
    setup:{wb:2.75,radius:.352,front:.545,height:.53,inertia:1.76,drive:0,nose:2.40,tail:2.42,redline:6100,gears:[88,137,196,268],
      corner:9.6,aero:.00005,delivery:.09,spring:.84,brakes:.655,lock:.52,boost:1.02,shift:.27},
    hub:[.838,-1.45,1.30],tyre:[.225,.138,5],skim:33,
    brakes:{front:3650,rear:3000,skin:.135,link:180,duct:.78,area:.064,soft:372,hot:600,loss:.56},
    hull:{roof:1.352,lip:.83,glass:-.72,cowl:.955,start:-.02,end:1.02,hatch:.97,shoulder:3.1},
    cabin:{rail:[.79,.44,1.215,.93],rake:[.60,1.71,1.86,1.96],helm:[.803,-.20,.321,10.8],rest:.093}},
  {id:'tarn',donor:2,voice:4,klass:'Rally',
    info:{name:'Tarn RX',year:'1996',type:'Turbo four, all-wheel drive',power:348,weight:1265,speed:241,grip:1.05,edge:.965,tint:6,tread:{loose:1.16,snow:1.14,drag:.72}},
    setup:{wb:2.53,radius:.334,front:.565,height:.50,inertia:1.38,drive:.46,nose:2.07,tail:2.02,redline:7600,gears:[62,98,134,170,206,247],
      corner:11.4,aero:.00013,delivery:.17,spring:.93,brakes:.62,lock:.60,boost:.98,shift:.11},
    hub:[.832,-1.29,1.24],tyre:[.236,.124,8],skim:35,
    brakes:{front:3900,rear:3500,skin:.142,link:221,duct:1.06,area:.069,soft:438,hot:690,loss:.46},
    hull:{roof:1.55,lip:.76,glass:-.90,cowl:.95,start:-.13,end:1.60,hatch:.98,shoulder:3.2},
    cabin:{rail:[.775,.40,1.26,.955],rake:[.79,1.90,1.79,.93],helm:[.803,-.32,.321,10.8],rest:.132}},
  {id:'aldera',donor:0,voice:0,klass:'Saloon',
    info:{name:'Aldera 300',year:'2024',type:'Turbo six, front-wheel drive',power:302,weight:1645,speed:246,grip:.99,edge:.948,tint:5},
    setup:{wb:2.90,radius:.346,front:.60,height:.52,inertia:1.72,drive:1,nose:2.38,tail:2.44,redline:6600,gears:[58,96,138,178,214,252,286],
      corner:10.6,aero:.00007,delivery:.13,spring:.86,brakes:.64,lock:.51,boost:.98,shift:.14},
    hub:[.806,-1.42,1.48],tyre:[.244,.12,10],skim:34.5,
    brakes:{front:4100,rear:3300,skin:.145,link:215,duct:.95,area:.071,soft:420,hot:660,loss:.5},
    hull:{roof:1.448,lip:.75,glass:-1.0,cowl:.96,start:-.14,end:1.16,hatch:1.0,shoulder:3.2},
    cabin:{rail:[.765,.42,1.28,.965],rake:[.92,1.92,1.78,2.0],helm:[.813,-.36,.272,9.52],rest:.132}},
  {id:'ridgeback',donor:0,voice:3,klass:'Off-road',
    info:{name:'Ridgeback',year:'2023',type:'V8, locking all-wheel drive',power:395,weight:2240,speed:192,grip:.92,edge:1.0,tint:3,tread:{loose:1.3,snow:1.3,drag:.42}},
    setup:{wb:2.88,radius:.405,front:.52,height:.74,inertia:1.95,drive:.5,nose:2.30,tail:2.34,redline:5900,gears:[44,74,108,142,176,210],
      corner:8.7,aero:.00002,delivery:.14,spring:.70,brakes:.60,lock:.56,boost:1.02,shift:.19},
    hub:[.872,-1.45,1.43],tyre:[.232,.146,6],skim:36,
    brakes:{front:4900,rear:4300,skin:.15,link:240,duct:.82,area:.083,soft:415,hot:650,loss:.5},
    hull:{roof:1.92,lip:1.10,glass:-.86,cowl:1.21,start:-.44,end:2.09,hatch:1.24,shoulder:4.6},
    cabin:{rail:[.90,.20,1.58,1.21],rake:[.99,2.27,.73,.27],helm:[1.02,-.30,.272,9.52],rest:.132}}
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
export const classOf=(slot:number)=>heroClass[slot]??vehicleFor(slot).klass
export const driveOf=(slot:number)=>{
  if(slot<ADDED_FROM)return heroDrive[slot]
  const share=vehicleFor(slot).setup.drive
  return share===0?'RWD':share===1?'FWD':'AWD'
}
