# Upstream technical audit

Subject: Strada, https://github.com/Leonxlnx/Strada, commit `49c6e86`, MIT.
Baseline machine: Ryzen 5 5500U, integrated AMD Radeon, Windows 11, Chrome (headless, D3D11), 1366×768.

## Baseline result, before any change

| Check | Result |
| --- | --- |
| `npm ci`, tests | 400 passed, 0 failed |
| Production build | 13.2 s, 92 MB |
| Cold start to first frame | 33.0 s |
| Cruise, default preset | 30.3 FPS, p99 200 ms, worst 540 ms, 1.23 M triangles |
| Low | 38.9 FPS, p99 34 ms |
| Medium | 31.9 FPS, p99 117 ms |
| JS heap while driving | 182 to 215 MB |
| Cameras, weathers, 3 cars, rail damage, recovery, race, trial | Worked, no console errors |
| Not covered | Multiplayer between two machines, physical gamepad, physical touch, audio by ear |

## Systems

| System | What exists and how it works | Reliability and limits | Performance | Decision |
| --- | --- | --- | --- | --- |
| Road and terrain | `route.js`: closed-form heading and elevation. Everything is addressed as `(d, l)`, distance along and offset from the centreline. A worker builds 80 m chunks. | Deterministic. Heading must stay under about 0.8 rad because `sidePoint` extends land along one axis, so no hairpins or junctions. One hard-coded route. | Chunk work is off the main thread. | Keep. Generalised to data-driven worlds. |
| Physics | `chassis.js`: 120 Hz fixed step, load transfer, combined slip, ABS and traction telemetry, per-wheel tyre state. | Very good on a paved road. No vertical motion, off-road surface or driver-aid switches. | Under 1 ms per frame. | Keep. Extended. |
| Rails and contact | `contact.js`, `crash-*.js`: swept contacts, dents, glass, debris. | Good. Only knows guardrails and cars. | Spikes on heavy impacts. | Keep. Open worlds have no solid roadside objects within reach. |
| Rendering | Custom GLSL on three.js r180. One uniforms object, reconstruction with adaptive resolution. | Good. First use of a shader can stall. | Fill rate dominates on integrated graphics. | Keep. |
| Vegetation, rocks | Instanced and billboarded, placed per chunk. | Species and placement tied to one climate. | Good. | Keep. Placement generalised. |
| Weather | Rain intensity and cover along the route, wet road, wipers. | Four modes, no fog, snow, thunder or night. | Good. | Extended to eleven modes. |
| Lighting | Two baked skies blended by a dusk value. | No night. | Good. | Extended to six times of day. |
| Vehicles | Three detailed cars, three traffic bodies, `STR1` format. | Tables indexed by car number in many files. | LODs exist. | Keep. Added a roster and four cars. |
| Cameras | Five driving views, photo mode, glance. | Good. | n/a | Added cinematic, field of view and movement settings. |
| Traffic, race AI | Lane keeping, passing, five rivals on the same physics. | Assumed one lane each way. | Good. | Generalised to multi-lane roads and lower grip. |
| Audio | Synthesised engine in an AudioWorklet, one-shot cues, music. | Good. One slider for everything but music. | Good. | Added two voices, thunder and separate levels. |
| UI | String-built menus, HUD, minimap. | Good keyboard, gamepad and touch support. | Good. | Extended. |
| Private drive | WebRTC with a small server. | Needs a server and one fixed route. | n/a | Kept in code, off in static builds. |

Rewriting any of these was not justified: every gap was a missing generalisation, not a broken design. See [ADR-001](../decisions/ADR-001-fork-not-rewrite.md).
