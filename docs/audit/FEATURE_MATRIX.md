# Feature matrix

**Implemented** means built and exercised by a test or in Chrome. **Partial** says what is missing. **Not verified** means built but nobody has checked it properly.

| Area | Feature | State | Notes |
| --- | --- | --- | --- |
| Worlds | Six environments, seeded, streamed | Implemented | |
| Worlds | Choose length, width, curvature before a drive | Partial | Set per world in the registry, not in the menu |
| Worlds | Junctions, hairpins, loops, U-turns | Missing | Limit of the road model, so not a true open world |
| Worlds | Pakistani landmarks, Urdu and English signs | Implemented | |
| Weather | Eleven modes with grip and sight effects | Implemented | Wind does not push the car |
| Time | Morning, afternoon, golden hour, sunset, night | Implemented | |
| Vehicles | Nine cars, own bodies, LODs | Implemented | New cars share upstream cockpits |
| Vehicles | Three motorbikes with riders | Implemented | No bike cockpit, both inside cameras show the rider's view |
| Garage | Paint, livery incl. truck art, finish, wheels, upgrades | Implemented | |
| Garage | Spoilers | Partial | Three cars, cosmetic |
| Physics | FWD, RWD, AWD, surfaces, ABS, TC, stability | Implemented | |
| Physics | Bike lean, wheelie, stoppie, fall | Implemented | Not tuned by riders |
| Physics | Reverse, up to 90 m behind the start | Implemented | Free drive only behind the start |
| Physics | Air and landing | Implemented | Added worlds only. No rollover |
| Damage | Body, engine, tyres, brakes, suspension | Implemented | |
| Damage | Partial repair | Missing | Repair is all at once |
| Cameras | Chase, wide, hood, bumper, cockpit, cinematic, photo | Implemented | |
| Navigation | Minimap zoom, full map, gates, finish, rivals | Implemented | |
| Modes | Free drive, race, time trial with ghost | Implemented | |
| Modes | Sprint, drift, traffic challenge | Implemented | Medal scores not playtested |
| Traffic | Two-lane passing, multi-lane lane changes | Implemented | |
| Audio | Horn, traffic gives way | Partial | Traffic effect tested, sound not heard |
| Audio | Separate engine, environment, effects, music levels | Not verified | Signal tested, not heard |
| Audio | Thunder, landing | Not verified | Not heard |
| Interface | Home, setup, garage, settings, pause, results | Implemented | |
| Input | Keyboard, eased steering | Implemented | |
| Input | Touch | Not verified | Emulated phone only |
| Input | Gamepad | Not verified | Upstream unit tests only |
| Graphics | Low to Ultra, Auto, adaptive resolution | Implemented | High and above not measured here |
| Graphics | Phone Auto profile, 30 FPS fallback | Not verified | Emulated phone only |
| Interface | Landscape notice and lock | Partial | Notice tested. Lock not tried on a phone, iPhones do not support it |
| Offline | Files stored after first download | Implemented | Tested in Chrome with the network cut |
| Tools | Performance panel | Implemented | GPU memory is an estimate |
| Browsers | Chrome, Edge | Implemented | |
| Browsers | Firefox, Safari | Not verified | |
| Deployment | Vercel configuration | Not verified | Build passes, nothing deployed |
| Multiplayer | Private drive | Not verified | Off in static builds |
| Future | Cheat codes, pedestrians, more cities | Missing | See ROADMAP |
