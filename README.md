# Shahrah Drive

A 3D driving game that runs in the browser. Six environments in Pakistan, nine cars, three motorbikes, changing weather, races and challenges. Built with three.js and WebGL 2.

![Coastal environment](public/worlds/coastal.webp)

Shahrah Drive is built on [Strada](https://github.com/Leonxlnx/Strada) by Leonxlnx and the Strada contributors, under the MIT licence. It is an independent project and not the official Strada.

## Run it

Needs Node 22.18 or newer.

```
npm ci
npm run dev
```

`npm run build` writes the static site to `dist/`. See [DEPLOYMENT](docs/DEPLOYMENT.md) for Vercel.

## Drive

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

In a build, game files are kept on the device after their first download, so later starts work without a network. Day, night, rain and the rest are under New drive.

## More

[Architecture](docs/ARCHITECTURE.md) · [Feature matrix](docs/audit/FEATURE_MATRIX.md) · [Performance](docs/RENDERING_AND_PERFORMANCE.md) · [Testing](docs/TESTING_STRATEGY.md) · [Changelog](docs/CHANGELOG.md) · [Upstream README](docs/UPSTREAM_README.md)

## Licence

MIT, see [LICENSE](LICENSE). three.js and the QR generator keep their own notices in `THREE-LICENSE.txt` and `QR-LICENSE.txt`.
