# Vehicles

| Slot | Car | Class | Drive | Source |
| --- | --- | --- | --- | --- |
| 0 | Corsa 6S | Sports coupe | AWD | upstream |
| 1 | Falco R | Supercar | RWD | upstream |
| 2 | Strale 82 | Classic | RWD | upstream |
| 3 | Kestrel 440 | Muscle | RWD | new |
| 4 | Tarn RX | Rally | AWD | new |
| 5 | Aldera 300 | Saloon | FWD | new |
| 6 | Ridgeback | Off-road | AWD | new |

New cars are one record in `src/vehicles/roster.ts` plus two models from `art/garage.py`. They have their own bodies, wheels and handling, and share an upstream cockpit. Full models are 24k to 26k triangles, traffic versions 12k to 14k.

**Garage.** Colour, livery, finish, wheels, and per-car upgrades: engine (+8%, +17% power), tyres (sport, winter), brakes (32% or 58% less fade) and spoiler on three cars. The spoiler is cosmetic and labelled so. Upgrades also apply in time trials, so records are not stock-only.

Known limit: tables indexed by car number still exist in `crash-bodies.js` and audio. `tests/voices.test.js` and `tests/vehicles.test.js` catch a missing entry.
