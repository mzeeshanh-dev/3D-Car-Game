# Assets

Everything is generated from scripts in `art/`. Run them with Blender 4.5 or the `bpy` module.

| Command | Writes |
| --- | --- |
| `python art/garage.py` | `public/models/6..9.car` and `-lite.car` |
| `python art/landmarks.py` | `public/models/landmarks-<world>.glb` |
| other `art/*.py` | upstream models and textures |

Landmark kits hold one mesh per object with vertex colour, gloss in UV.x and lamp brightness in UV.y. `readKit` in `landmarks.ts` reads exactly that layout, so no general glTF loader is shipped. Towers have a `_far` version used beyond 450 m.

Environment pictures in `public/worlds/` are captures of the game at 1600×900 without the HUD.

Licences: code MIT (`LICENSE`), three.js MIT (`THREE-LICENSE.txt`), QR generator (`QR-LICENSE.txt`). Keep all three. New models and pictures are original to this project.
