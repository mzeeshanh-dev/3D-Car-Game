# Assets

Everything is generated from scripts in `art/`. Run them with Blender 4.5 or the `bpy` module.

| Command | Writes |
| --- | --- |
| `python art/garage.py -- 10 11` | `public/models/6..11.car` and `-lite.car`, all or the numbers given |
| `python art/badges.py 10 11` | Badges and plates. Run once on fresh bodies |
| `python art/bikes.py` | `public/models/12..14.car` and `-lite.car`, numpy only |
| `node tools/coach-lod.mjs --write` | Hidden triangle list for cars 0 to 2, after any change to them |
| `node art/bazaar-signs.mjs`, `art/road-signs.mjs`, then the `.py` of the same name | Urdu and English lettering in the texture atlases |
| `python art/phone-textures.py` | `public/surface/phone/`, half-size copies |
| `python art/landmarks.py` | `public/models/landmarks-<world>.glb` |
| other `art/*.py` | upstream models and textures |

Landmark kits hold one mesh per object with vertex colour, gloss in UV.x and lamp brightness in UV.y. `readKit` in `landmarks.ts` reads exactly that layout, so no general glTF loader is shipped. Towers have a `_far` version used beyond 450 m.

Environment pictures in `public/worlds/` are captures of the game at 1600×900 without the HUD.

The `.blend` sources may still hold old object names. The game does not read them.

Licences: code MIT (`LICENSE`), three.js MIT (`THREE-LICENSE.txt`), QR generator (`QR-LICENSE.txt`). Keep all three. New models and pictures are original to this project.
