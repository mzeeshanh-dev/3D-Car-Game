# Testing

| Layer | Command | Covers |
| --- | --- | --- |
| Unit and integration | `npm test` | Upstream suite, plus worlds, vehicles, voices, challenges, setup screen |
| Types | `npm run typecheck` | `src/**/*.ts` |
| Browser | `npm run build && npm run test:browser` | Chrome and Edge against the production build: real keys, refresh, every car and camera, each world, WebGL missing, missing files, slow network, three screen sizes, turn notice, starting with the network cut |
| Endurance | `npm run soak -- 10 highway 1` | Ten minutes of driving: frame times, heap, geometry and texture counts, errors |

`tests/helpers/world-probe.mjs` runs once per world in its own process, because a world is fixed when the modules load. It checks determinism, finite geometry, chunk joints, a full cruise, 70 s of racing and landmark placement.

Run one browser group at a time. Two games sharing the GPU time out. Add `--only=highway` to pick a case. Do not measure frame rate while anything else is running.

Test totals on 24 December 2026: 461 Node tests and 20 browser checks, all passing. Phones were emulated.

**Not automated:** sound by ear, a physical gamepad, a real phone, Firefox and Safari, private drive between two machines, feel.
