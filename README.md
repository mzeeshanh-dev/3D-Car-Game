# Shahrah Drive

**A 3D driving game set in Pakistan that runs entirely in the browser.** Drive the Karakoram Highway, Skardu, Swat, Deosai, the Makran coast and the M-1 with changing weather, traffic, races and challenges. Nothing to install.

### [▶ Play now](https://3d-car-game-snowy.vercel.app)

![Three.js](https://img.shields.io/badge/Three.js-r180-black?logo=threedotjs)
![WebGL 2](https://img.shields.io/badge/WebGL-2-990000?logo=webgl)
![Blender](https://img.shields.io/badge/Blender-models-E87D0D?logo=blender&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)
![Tests](https://img.shields.io/badge/tests-461%20passing-2ea44f)
![License](https://img.shields.io/badge/license-MIT-blue)

<table>
  <tr>
    <td width="33%" align="center"><img src="public/worlds/karakoram.webp" alt="Karakoram Highway"><br><b>Karakoram Highway</b></td>
    <td width="33%" align="center"><img src="public/worlds/desert.webp" alt="Skardu Cold Desert"><br><b>Skardu Cold Desert</b></td>
    <td width="33%" align="center"><img src="public/worlds/forest.webp" alt="Kalam, Swat"><br><b>Kalam, Swat</b></td>
  </tr>
  <tr>
    <td width="33%" align="center"><img src="public/worlds/highway.webp" alt="M-1 Motorway"><br><b>M-1 Motorway</b></td>
    <td width="33%" align="center"><img src="public/worlds/coastal.webp" alt="Makran Coastal Highway"><br><b>Makran Coastal Highway</b></td>
    <td width="33%" align="center"><img src="public/worlds/snow.webp" alt="Deosai Snow Road"><br><b>Deosai Snow Road</b></td>
  </tr>
</table>

> Shahrah Drive is built on [Strada](https://github.com/Leonxlnx/Strada) by Leonxlnx and the Strada contributors, under the MIT licence. It is an independent project and not the official Strada. The [changelog](docs/CHANGELOG.md) lists what was added and changed.

## At a glance

| | |
| --- | --- |
| Environments | 6 |
| Vehicles | 9 cars and 3 motorbikes |
| Weather | 11 modes that affect grip and visibility |
| Times of day | Morning, afternoon, golden hour, sunset, night |
| Modes | Free drive, race, time trial with ghost, sprint, drift, traffic challenge |
| Physics | 120 Hz fixed step |
| Frame rate | 54 to 60 FPS on Low, integrated Radeon laptop at 1366×768, measured before 0.10 ([details](docs/RENDERING_AND_PERFORMANCE.md)) |
| Model download | 28.2 MB, compressed from 48.0 MB |
| Tests | 461 Node tests and 20 browser checks |

## Features

- **Worlds:** seeded and streamed around the car, with mosques, dhabas, painted trucks, and road signs in Urdu and English
- **Driving:** front, rear and all-wheel drive, ABS, traction and stability control, and different grip on asphalt, gravel, snow and ice
- **Motorbikes:** lean into turns, wheelie, stoppie and fall in a crash
- **Damage:** body, engine, tyres, brakes and suspension
- **Garage:** paints, truck art liveries, wheels and upgrades
- **Cameras:** chase, wide, hood, bumper, cockpit, cinematic and photo mode
- **Offline:** game files are stored after the first download, so later starts work without a network

## Tech stack

| Area | Tools |
| --- | --- |
| Rendering | Three.js r180, WebGL 2, custom GLSL shaders, adaptive resolution |
| Language | JavaScript and TypeScript, with no framework in the render loop |
| 3D assets | Blender, with Python scripts in [art](art) |
| World streaming | Web Worker that builds 80 m road chunks, instanced landmarks |
| Build and hosting | Vite 7, service worker, Vercel |
| Testing | Node test runner, Playwright |

## Run it

Needs Node 22.18 or newer.

```bash
git clone https://github.com/mzeeshanh-dev/3D-Car-Game.git
cd 3D-Car-Game
npm ci
npm run dev
```

`npm run build` writes the static site to `dist/`. See [DEPLOYMENT](docs/DEPLOYMENT.md) for Vercel.

`npm test` runs the Node tests and `npm run typecheck` checks the types.

## Controls

| Key | Action |
| --- | --- |
| W S A D or arrows | Throttle, brake and reverse, steer |
| Space | Handbrake |
| Z X | Shift down, up |
| C | Camera |
| Q E B | Look left, right, back |
| L | Horn |
| R | Recover and repair |
| V | Cruise |
| T, Tab | Map zoom, full map |
| P, H, F | Photo mode, hide HUD, fullscreen |
| M, N | Sound, next song |
| F3 | Performance panel |
| Esc | Pause |

Gamepad and touch are supported. Phones play in landscape.

Day, night, rain and the rest are under New drive.

## More

[Architecture](docs/ARCHITECTURE.md) · [Feature matrix](docs/audit/FEATURE_MATRIX.md) · [Performance](docs/RENDERING_AND_PERFORMANCE.md) · [Testing](docs/TESTING_STRATEGY.md) · [Changelog](docs/CHANGELOG.md) · [Upstream README](docs/UPSTREAM_README.md)

## Licence

MIT, see [LICENSE](LICENSE). three.js and the QR generator keep their own notices in `THREE-LICENSE.txt` and `QR-LICENSE.txt`.
