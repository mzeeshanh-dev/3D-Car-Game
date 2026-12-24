# Bug register

Environment for all entries: Windows 11, Ryzen 5 5500U, integrated Radeon, Chrome, unless noted. Status is Fixed and verified unless noted.

| ID | Problem | Severity | How to see it | Expected | Actual | Source | Fix | Checked by |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| M-01 | New engines silent, gear change stopped the frame loop | Critical | Drive Toofan or Pahari 4x4, change up | Engine sound, normal drive | Non-finite audio values, exception on every shift | `engine.js` `pGlass`, `sonic-cues.js` `shift` | Added entries for five voices | `voices.test.js`, Chrome |
| M-02 | Map went blank on the coast | High | Coastal, 4.3 km or 11.8 km | Map | Exception while drawing | `terrain.ts` tunnel headland ran out to sea forever | Headland ends 24 m out, chart tolerates missing shore | Every chart tile built, Chrome |
| M-03 | Stripes across open snow and sand | Medium | Snow or desert, low sun | Plain ground | Shadow acne | `light.js` `surfaceLight` | Larger bias for the added worlds | Before and after captures |
| M-04 | Dash sat-nav showed the original lake in other worlds | Medium | Cockpit in the desert | Local map | Wrong atlas | `cockpit-dials.js` | Atlas only for the original route | Code path; Chrome |
| M-05 | Suspension damage shown but had no effect | Medium | Hard landing | Worse handling | Nothing | `chassis.js` | Grip loss and knocking | `vehicles.test.js` |
| M-06 | Game failed to start after a field name clash | Critical | Any start | Game | `lens.set is not a function` | `main.js` | Renamed to `fovScale` | Chrome |
| M-07 | Road signs with missing letters | Low | New place names | Full names | Gaps | `sign-type.js` | System font for missing glyphs | Captures |
| M-08 | Pahari 4x4 rear side glass shows a bright see-through patch | Low | Garage, rotate | Even glass | Patch | `garage.py` glass panel | **Open** | n/a |
| M-09 | Short freezes when the road is rebuilt at once | Medium | Open a drive, or jump to a far place on the map | Smooth | About 0.4 s once when a drive starts, about 2 s after a jump | `renderer.js` `stream` builds every chunk in one go after a jump | **Open** | Frame trace in Chrome and Edge |

## Known limits, not bugs

- Roadside objects in open worlds are placed out of reach because they are not solid.
- The first load on Windows takes 16 to 37 s.

## Community reports

Read from the upstream issue list, kept apart from our findings. Five issues were listed: two of praise, two about private drive (a request for a host pass and an invitation to try it) and one about an expansion. None reports a reproducible bug.
