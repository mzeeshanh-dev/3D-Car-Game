# Vehicles

| Slot | Car | Class | Drive | Source |
| --- | --- | --- | --- | --- |
| 0 | Shaheen 6S | Sports coupe | AWD | upstream |
| 1 | Baaz R | Supercar | RWD | upstream |
| 2 | Teer 82 | Classic | RWD | upstream |
| 3 | Toofan 440 | Muscle | RWD | new |
| 4 | Markhor RX | Rally | AWD | new |
| 5 | Ravi 300 | Saloon | FWD | new |
| 6 | Pahari 4x4 | Off-road | AWD | new |
| 7 | Zarb W16 | Hypercar | AWD | new |
| 8 | Khyber V8 | SUV | AWD | new |
| 9 | Bijli 1000 | Superbike | Chain | new |
| 10 | Kohistan 650 | Adventure bike | Chain | new |
| 11 | Sitara 70 | Commuter bike | Chain | new |

Names and shapes are our own, without real brands.

New cars are one record in `src/vehicles/roster.ts` plus two models from `art/garage.py`. They have their own bodies, wheels and handling, and share an upstream cockpit. Full models are 24k to 27k triangles, traffic versions 12k to 15k.

**Motorbikes** come from `art/bikes.py`: about 12k triangles, 5.5k in the light version. `vehicles/bike.ts` poses the bars, rider lean and tuck in the shader. They have no cockpit.

**Horn.** `hornOf` in the roster: beep for bikes, melody above 1,900 kg, two tones otherwise.

**Garage.** Colour, livery (stripes, rally, green and white, truck art), finish, wheels, and per-car upgrades: engine (+8%, +17% power), tyres (sport, winter), brakes (32% or 58% less fade) and spoiler on three cars. The spoiler is cosmetic and labelled so. Upgrades also apply in time trials, so records are not stock-only.

Known limit: tables indexed by car number still exist in `crash-bodies.js` and audio. `tests/voices.test.js` and `tests/vehicles.test.js` catch a missing entry.
