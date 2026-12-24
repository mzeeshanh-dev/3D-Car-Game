# Changelog

## 0.10.0, December 2026

**Added**
- Five vehicles: Zarb W16 hypercar, Khyber V8 SUV, and three motorbikes with riders, Bijli 1000, Kohistan 650 and Sitara 70. Bikes lean to turn, lift a wheel under hard drive or braking, and fall in a crash.
- Horn (`L`, right stick press, touch button). Bikes beep, cars sound two tones, heavy vehicles play a pressure-horn melody. Slower traffic ahead gives way.
- Truck art and green and white liveries.
- Pakistani landmarks in all six environments: mosques, dhabas, painted trucks, milestones. Urdu and English road, bridge, tunnel and shop signs. Pakistani number plates.
- Reversing behind the start line in free drive, up to 90 m.
- Offline storage: a service worker keeps every game file after its first download. An update fetches only changed files.
- Phones: half-size textures, their own Auto profile, an even 30 FPS when 60 cannot be held, a turn-your-phone notice, landscape lock where the browser allows it, and a web app manifest.

**Changed**
- Places, vehicles, paints, rivals, files and logo have Pakistani names.
- **New save keys (`shahrah-…`). Settings, records and saved drives from the earlier build are not read.**
- Keyboard steering is eased, with a steering response setting. Speed defaults to km/h.
- Models are sent compressed: 48.0 MB became 28.2 MB.

**Fixed**
- Changing gear on vehicles with the new engine sounds raised an audio error every frame.
- Picking the first motorbike froze the page for about 14 seconds. Its shaders, crash version included, are now built in the background from the moment the garage opens.
- Kohistan and Sitara showed no handlebars from the rider's seat.
- The timing gate and the lighthouse flag still carried the upstream lettering and flag.

**Unchanged**
- The road and physics of the original route.

## 0.9.0, December 2026

First version, under an earlier working name, forked from Strada `49c6e86`.

**Added**
- Five environments beside the original route: highway, desert, coast, forest, snow, with towns, wind farm, city, lighthouses and boats.
- Four cars: Toofan 440, Markhor RX, Ravi 300, Pahari 4x4. Upgrades and spoilers.
- Fog, snow, thunderstorm, dust, light rain, partly cloudy and overcast. Morning, golden hour and night.
- Off-road surfaces, ice, jumps, front and all-wheel drive, switches for ABS, traction and stability control.
- Brake and suspension damage, and a condition readout.
- Checkpoint sprint, drift and traffic challenges.
- Home screen, drive setup, full route map, map zoom, cinematic camera, field of view, separate sound levels, performance panel.
- Vercel configuration, browser tests, endurance script.

**Changed**
- Name, logo, icon and loading pictures. New save keys, so upstream saves are not read.
- Traffic, race drivers and cruise use every lane and respect low grip.
- Private drive only appears in builds that enable it.

**Unchanged**
- The original route, its landmarks and its handling with all aids on.
