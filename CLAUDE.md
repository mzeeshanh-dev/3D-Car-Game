# Shahrah Drive

Browser driving game. Fork of Strada (MIT). three.js, WebGL 2, Vite. No framework in the render loop.

## Commands
- `npm run dev`, `npm run build` (Vite, then `tools/pack.mjs`), `npm run preview`
- `npm test` runs everything in one process. Faster: run files in parallel with `node --test tests/<file>`
- `npm run typecheck` checks `src/**/*.ts`
- `npm run test:browser` drives the built game in Chrome (build first). Groups: play, failures, sizes, worlds, edge, offline
- `SHAHRAH_WORLD=desert node ...` selects the world in Node
- `?world=desert&diagnostics` exposes `app`, `game`, `state` in the page

## Rules
- The road and physics of the original route (`karakoram`) must not change. Its upstream landmarks are surveyed against exact distances.
- Physics is 120 Hz fixed step, and runs without a DOM.
- New modules in TypeScript with erasable syntax only (Node runs them directly, imports need the extension).
- A new car needs entries wherever a table is indexed by car. Run `tests/vehicles.test.js` and `tests/voices.test.js`.
- Motorbikes are roster entries with a `bike` record. Physics is in `src/physics/two-wheels.ts`, models in `art/bikes.py`.
- `art/badges.py` runs on unbadged bodies only. Calipers must stay last in a full `.car` file. After changing 0, 1 or 2.car run `node tools/coach-lod.mjs --write`.
- After changing a texture in `public/surface` run `python art/phone-textures.py`.
- The service worker (`tools/sw.js`, `src/offline.ts`) only runs in a build. In Playwright, block it when a test intercepts files.
- Names are Pakistani, vehicle names are invented. No real car or bike brands.
- Renderer already uses `lens`, `view` and `scale` as fields. Do not reuse them.
- Save keys come from `storageKey()`. Preset indices are saved, so append only.
- Keep LICENSE, THREE-LICENSE.txt and QR-LICENSE.txt. Never present this as the official Strada.
- No secrets, host passes or tokens in the repository.
- Update `docs/audit/FEATURE_MATRIX.md` and `docs/CHANGELOG.md` with behaviour changes.
