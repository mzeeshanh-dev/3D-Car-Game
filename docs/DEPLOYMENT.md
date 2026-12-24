# Deployment (Vercel, static)

The game is static files. No environment variables are needed.

1. Push the repository to your own Git host and import it in Vercel. `vercel.json` sets the Vite build and `dist/`.
2. Or run `npx vercel` for a preview and `npx vercel --prod` to go live.

Check locally first: `npm ci`, `npm run build`, `npm run preview`.

**Build.** `npm run build` runs Vite, then `tools/pack.mjs`, which adds gzip copies of the models (48.0 MB to 28.2 MB) and writes `sw.js` with a hash of each file.

**Caching.** The service worker saves each file the first time it is used, then fetches the other environments in the background unless the browser reports mobile data or data saving. Later starts read from the device. A new deployment downloads only changed files and takes over at the next start. `index.html`, `sw.js` and the manifest are always revalidated. `localStorage` holds settings only. Browsers can clear stored files when space runs out.

**Size.** Measured on an emulated phone: the first start in Skardu saved 22.8 MB (52.3 MB before this version), and all environments together 52.6 MB. A repeat start with the network cut took 1.8 s. Desktop loads full-size textures and has not been measured again.

**After deploying** open the site, start a drive in two environments, refresh during a drive, and check the console.

**Rollback.** Vercel dashboard, Deployments, pick the last good one, Promote to Production. Or `npx vercel rollback`. Saved settings stay in the player's browser and are read defensively, so an older build can open them.

**Private drive** needs `server/` and is off here. See ADR-003.

**Status.** The build and `vercel.json` are ready. Nothing has been deployed.
