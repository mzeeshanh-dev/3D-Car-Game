# Architecture

```
index.html -> boot.js            starts offline storage, picks the world, then imports the game
              main.js            owns the loop: input, 120 Hz physics, events, draw
 physics      drive.js chassis.js ride.js contact.js   physics/ground-follow.ts two-wheels.ts
 world        route.js (maths)    world/registry.ts (data)  terrain.ts shading.ts
              landscape.js + worker  scatter.js  world/planting.ts structures.ts landmarks.ts
 weather      climate.js light.js world/conditions.ts   weather/flakes.ts storm.ts
 vehicles     motor.js livery.js  vehicles/roster.ts tuning.ts spoiler.ts bike.ts
 gameplay     race.js traffic.js trial.js sectors.js    gameplay/challenges.ts
 render       renderer.js optics.js fidelity.js         camera/cinematic.ts
 interface    menu.js hud.js navigation.js settings.js  ui/setup.ts plan-map.ts condition.ts
 audio        audio.js engine.js sonic-*.js
 device       offline.ts + tools/sw.js (files)  ui/landscape.ts
 tools        diagnostics/overlay.ts (F3)
```

Rules that keep this separable:

- Physics never reads the renderer. `Drive` runs in Node with no DOM.
- Everything on the road is `(d, l)`. World coordinates come from `roadPoint(d, l, h)`.
- A world is plain data in `world/registry.ts`. Code asks for a property (`world.sea`, `world.open`, `world.lanes`), not a name. `landmarks.ts` is the exception, because composition is per place.
- Physics talks to the rest through events: `impact`, `shift`, `pass`, `landing`, `split`, `finish`, `blowout`, `recover`, `horn`.
- Anything random takes a seed.

Loading a frame: `stream(d)` asks the worker for chunks around the car, the car and traffic are posed, then shadow, mirror, main, transparent and reconstruction passes run.
