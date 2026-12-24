import {world,original} from './world/active.ts'
import {stageAt,sections} from './route.js'

// Each station gives the driver a short approach to the subject. World
// distance is always metres, including when the HUD displays miles.
const karakoram=[
  [2226,'Lakeside village','Follow the waterfront past the bell tower and stone houses.'],
  [2984,'Island fortress','Look left across the water from the viaduct to Shigar Fort.'],
  [4068,'Forest falls','The cascade drops into the creek on the right, beyond the timber rail.'],
  [8180,'Karimabad square','Pass the church and fountain in the old centre of Karimabad.'],
  [8708,'Old harbour','Look toward the boats and the vaulted boatyard on the left.'],
  [14068,'High viaduct','Drive out of the trees onto the long crossing above Hunza Valley.'],
  [17168,'Gondola line','Watch the cabins cross above the snowy pass.'],
  [18160,'Observatory','Look left at the moving telescope inside the zinc dome.'],
  [20813,'Sunset crossing','Take the elevated curve along Satpara Shore toward the coast.'],
  [23910,'Shangrila Point','Roll into the final bend beside the lighthouse and its turning beacon.']
]
const views={
  desert:[
    [4660,'Indus Gate','The road leaves the flats and drops between the gorge walls.'],
    [7440,'Gorge bridge','Cross the dry channel where the walls open.'],
    [2060,'Katpana dunes','A run of short crests. The car goes light over the sharpest ones.'],
    [8800,'Shigar narrows','The second gorge, tighter than the first.']
  ],
  highway:[
    [2640,'Kabul River crossing','Four lanes over the first bridge.'],
    [6960,'Indus viaduct','A fast sweeper onto the second bridge.'],
    [9280,'Swabi tunnel','The only tunnel on the route.'],
    [13980,'Islamabad approach','Buildings close in on the last two kilometres, with Faisal Mosque ahead.']
  ],
  coastal:[
    [1780,'Ormara bridge','The first span, open water below.'],
    [4180,'Pasni','The road runs through the largest town.'],
    [6180,'Kund Malir','Two bridges in quick succession above the inlets.'],
    [11200,'Gwadar','The run down to the port light.']
  ],
  forest:[
    [1700,'Swat River','The river comes up beside the road.'],
    [4880,'Matiltan bridge','Out of the trees and over the gorge.'],
    [5480,'Upper river','Back beside running water.']
  ],
  snow:[
    [3460,'Deosai bridge','An exposed crossing. Expect ice.'],
    [6800,'Sheosar tunnel','Shelter at the summit.'],
    [8980,'Chilam Descent','A long downhill bridge with little grip.']
  ]
}
export const lookouts=(original?karakoram:views[world.id]??[]).map(([d,name,description])=>({d,name,description,section:sections[stageAt(d)].name}))
