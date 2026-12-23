# Feature matrix

**Implemented** means built and exercised by a test or in Chrome. **Partial** says what is missing. **Not verified** means built but nobody has checked it properly.

| Area | Feature | State | Notes |
| --- | --- | --- | --- |
| Worlds | Six environments, seeded, streamed | Implemented | |
| Worlds | Choose length, width, curvature before a drive | Partial | Set per world in the registry, not in the menu |
| Worlds | Junctions, hairpins, loops | Missing | Limit of the road model |
| Weather | Eleven modes with grip and sight effects | Implemented | Wind does not push the car |
| Time | Morning, afternoon, golden hour, sunset, night | Implemented | |
| Vehicles | Seven cars, own bodies, LODs | Implemented | New cars share upstream cockpits |
| Garage | Paint, livery, finish, wheels, upgrades | Implemented | |
| Garage | Spoilers | Partial | Three cars, cosmetic |
| Physics | FWD, RWD, AWD, surfaces, ABS, TC, stability | Implemented | |
| Physics | Air and landing | Implemented | Added worlds only. No rollover |
| Damage | Body, engine, tyres, brakes, suspension | Implemented | |
| Damage | Partial repair | Missing | Repair is all at once |
| Cameras | Chase, wide, hood, bumper, cockpit, cinematic, photo | Implemented | |
| Navigation | Minimap zoom, full map, gates, finish, rivals | Implemented | |
| Modes | Free drive, race, time trial with ghost | Implemented | |
| Modes | Sprint, drift, traffic challenge | Implemented | Medal scores not playtested |
| Traffic | Two-lane passing, multi-lane lane changes | Implemented | |
| Audio | Separate engine, environment, effects, music levels | Not verified | Signal tested, not heard |
| Audio | Thunder, landing | Not verified | Not heard |
| Interface | Home, setup, garage, settings, pause, results | Implemented | |
| Input | Keyboard | Implemented | |
| Input | Touch | Not verified | Emulated phone only |
| Input | Gamepad | Not verified | Upstream unit tests only |
| Graphics | Low to Ultra, Auto, adaptive resolution | Implemented | High and above not measured here |
| Tools | Performance panel | Implemented | GPU memory is an estimate |
| Browsers | Chrome, Edge | Implemented | |
| Browsers | Firefox, Safari | Not verified | |
| Deployment | Vercel configuration | Not verified | Build passes, nothing deployed |
| Multiplayer | Private drive | Not verified | Off in static builds |
