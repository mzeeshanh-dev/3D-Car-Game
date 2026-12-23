import {world,original} from './world/active.ts'
import {stageAt,sections} from './route.js'

// Each station gives the driver a short approach to the subject. World
// distance is always metres, including when the HUD displays miles.
const passo=[
  [2226,'Lakeside village','Follow the waterfront past the bell tower and stone houses.'],
  [2984,'Island fortress','Look left across the water from the viaduct to Rocca dell’Airone.'],
  [4068,'Forest falls','The cascade drops into the creek on the right, beyond the timber rail.'],
  [8180,'San Luca square','Pass the church and fountain in the old centre of San Luca.'],
  [8708,'Old harbour','Look toward the boats and the vaulted boatyard on the left.'],
  [14068,'High viaduct','Drive out of the trees onto the long crossing above Val di Rocca.'],
  [17168,'Gondola line','Watch the cabins cross above the snowy pass.'],
  [18160,'Observatory','Look left at the moving telescope inside the zinc dome.'],
  [20813,'Sunset crossing','Take the elevated curve along Costa d’Oro toward the coast.'],
  [23910,'Punta Stella','Roll into the final bend beside the lighthouse and its turning beacon.']
]
const views={
  desert:[
    [4660,'Red Gate','The road leaves the flats and drops between the canyon walls.'],
    [7440,'Canyon bridge','Cross the dry wash where the walls open.'],
    [2060,'The dunes','A run of short crests. The car goes light over the sharpest ones.'],
    [8800,'Ember narrows','The second canyon, tighter than the first.']
  ],
  highway:[
    [2640,'River crossing','Four lanes over the first bridge.'],
    [6960,'Long viaduct','A fast sweeper onto the second bridge.'],
    [9280,'Ridge tunnel','The only tunnel on the route, just after Turbine Ridge begins.'],
    [13980,'City approach','Buildings close in on the last two kilometres.']
  ],
  coastal:[
    [1780,'Harbour bridge','The first span, open water below.'],
    [4180,'Whitewall','The road runs through the largest village.'],
    [6180,'The Arches','Two bridges in quick succession above the inlets.'],
    [11200,'Cape Halcyon','The run down to the cape.']
  ],
  forest:[
    [1700,'Stream Bend','The stream comes up beside the road.'],
    [4880,'Fern Bridge','Out of the trees and over the gorge.'],
    [5480,'Lower stream','Back beside running water.']
  ],
  snow:[
    [3460,'White Mile bridge','An exposed crossing. Expect ice.'],
    [6800,'Saddle tunnel','Shelter at the summit.'],
    [8980,'Blue Descent','A long downhill bridge with little grip.']
  ]
}
export const lookouts=(original?passo:views[world.id]??[]).map(([d,name,description])=>({d,name,description,section:sections[stageAt(d)].name}))
