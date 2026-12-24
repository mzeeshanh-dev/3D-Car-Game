# Physics specification

- **Step.** 1/120 s fixed. Rendering interpolates nothing the player steers by.
- **State.** Position `(d, l)`, body velocities, yaw rate, four wheels with load, slip, pressure, heat and wear.
- **Drive.** `setup.drive` is the front share of torque: 0 rear, 1 front, between is all-wheel.
- **Surface.** `surfaceAt(d, l)` returns grip, drag and roughness for asphalt, grass, sand, gravel, snow and ice. Tyres and the car's `tread` modify it.
- **Vertical.** In the added worlds `ground-follow.ts` gives the body gravity, so crests unload and can lift it. Landings above 2 m/s are felt through a controller, and above 5.2 m/s strain the suspension. The original route keeps the upstream road-locked model.

- **Reverse.** About 13.9 m/s. Free drive allows 90 m behind the start.
- **Steering.** Key input is eased. Settings has Relaxed, Standard and Quick.
- **Motorbikes.** `two-wheels.ts` turns steering into a lean and the turn follows the lean, so a bike needs a moment to change direction. Drive and brake force are capped by wheelbase and height. With aids off a bike can wheelie. A wreck drops it on its side.

**Driver aids**, all on by default and equal to upstream:

| Aid | Off means |
| --- | --- |
| ABS | An axle asked for more than it holds locks, loses 94% of cornering and 13% of grip |
| Traction control | Wheelspin uses up to 62% of the axle's cornering share |
| Stability control | Yaw damping falls to 36%, recovery to 40% |

**Measured** (tests/vehicles.test.js): 100 to 0 km/h is longer with ABS off in every car tested and at least 15% longer with badly damaged brakes. Class order for 0 to 100 km/h holds.

**Not modelled.** Car rollovers, a rider thrown from the bike, jumps between road sections, solid roadside objects in open worlds, wind on the car.
