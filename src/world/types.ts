// A world is one drivable route plus everything that makes it look and drive
// differently. Definitions are plain data so the terrain worker, the renderer,
// the tests and the menus all read the same record.
export type Span=[number,number]
export type GroundKind='alpine'|'sand'|'plain'|'coast'|'wood'|'snow'
export interface Section{name:string;label:string;start:number}
export interface Wave{length:number;height:number;phase:number}
export interface PathShape{
  seed:number        // same seed, same road
  sweep:number       // peak heading change of an ordinary bend, rad
  tightness:number   // metres of road per radian of turn. Lower is tighter
  straight:number    // minimum length between nodes, m
  variety:number     // extra random length, m
}
export interface World{
  id:string
  name:string
  region:string
  blurb:string
  surface:string
  length:number
  stage:number
  sections:Section[]
  finish:string
  extra:number       // paved half width beyond the 4.25 m two-lane road
  road:string         // number on the signs, such as N 35
  lanes:number       // lanes per direction
  tunnels:Span[];bridges:Span[];towns:Span[];creeks:Span[];forests:Span[]
  canyons:Span[]
  overpasses:number[]
  path?:PathShape
  elevation?:{base:number;waves:Wave[]}
  ground:GroundKind
  sea:boolean        // open water on the left at y=0
  open:number        // drivable shoulder beyond the pavement, m. 0 = railed road
  horizon:{height:number;tint:[number,number,number];haze:number}
  grip:number        // clean-road multiplier for this surface
  loose:'grass'|'sand'|'gravel'|'snow'
  traffic:{same:number;oncoming:number;speed:number} // spacing (m), m/s
  weather:number     // suggested preset, index into weatherPresets
  time:number        // suggested preset, index into timePresets
  streetlights:boolean
}
