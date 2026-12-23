# Meridian Drive

Browser driving game. Fork of Strada (MIT). three.js, WebGL 2, Vite. No framework in the render loop.

## Commands
- `npm run dev`, `npm run build`, `npm run preview`
- `npm test` runs everything in one process. Faster: run files in parallel with `node --test tests/<file>`
- `npm run typecheck` checks `src/**/*.ts`
- `npm run test:browser` drives the built game in Chrome (build first)
- `MERIDIAN_WORLD=desert node ...` selects the world in Node
- `?world=desert&diagnostics` exposes `app`, `game`, `state` in the page

## Rules
- The original route (`passo`) must not change. Its landmarks are surveyed against exact distances.
- Physics is 120 Hz fixed step, and runs without a DOM.
- New modules in TypeScript with erasable syntax only (Node runs them directly, imports need the extension).
- A new car needs entries wherever a table is indexed by car. Run `tests/vehicles.test.js` and `tests/voices.test.js`.
- Renderer already uses `lens`, `view` and `scale` as fields. Do not reuse them.
- Save keys come from `storageKey()`. Preset indices are saved, so append only.
- Keep LICENSE, THREE-LICENSE.txt and QR-LICENSE.txt. Never present this as the official Strada.
- No secrets, host passes or tokens in the repository.
- Update `docs/audit/FEATURE_MATRIX.md` and `docs/CHANGELOG.md` with behaviour changes.
