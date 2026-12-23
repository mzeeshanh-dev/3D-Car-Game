# World generation

Each entry in `src/world/registry.ts` has a length, sections, a seed for the road path, elevation waves, surface, lanes, traffic, spans (tunnels, bridges, towns, forests, canyons, creeks) and a default weather and time.

1. `headingNodes(path)` turns the seed into bends. Peak heading stays below 0.8 rad (see the audit).
2. `elevationAt` sums waves. Short ones make crests that unload the car.
3. `makeTerrain` gives the ground height beside the road for each ground kind.
4. The worker meshes 80 m chunks from the same function the wheels use, so the car always drives on what is drawn.
5. `planting.ts` and `landmarks.ts` place plants, rocks and buildings, rejecting steep ground, bridges, tunnels and the drivable shoulder.

| World | Length | Lanes | Off-road | Character |
| --- | --- | --- | --- | --- |
| Passo Sera (Mountain) | 24 km | 1+1 | rails | The original route, unchanged |
| Meridian 9 (Highway) | 16 km | 2+2 | 9 m | Overpasses, turbines, city |
| Ember Basin (Desert) | 12 km | 1+1 | 24 m | Crests, canyon, oilfield |
| Halcyon Coast | 12 km | 1+1 | rails | Cliffs, villages, two lighthouses |
| Fernwald (Forest) | 9.6 km | 1+1 | rails | Narrow, wet, stream |
| Norrland (Snow) | 12 km | 1+1 | 7 m | Snow, ice in the shade |

To add one: append a record, run `node --test tests/worlds.test.js`, add its landmarks and a picture in `public/worlds/`.

**Limits.** Route length, width and curvature are set in the registry, not in the menu. There are no junctions, hairpins or loops.
