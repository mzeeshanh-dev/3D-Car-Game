# Deployment (Vercel, static)

The game is static files. No environment variables are needed.

1. Push the repository to your own Git host and import it in Vercel. `vercel.json` sets the Vite build and `dist/`.
2. Or run `npx vercel` for a preview and `npx vercel --prod` to go live.

Check locally first: `npm ci`, `npm run build`, `npm run preview`.

**Caching.** Hashed files in `/assets` are cached for a year. Models, textures, sound and pictures keep their names, so they are cached for a day and refreshed in the background. If a model format changes, rename the file. `index.html` is always revalidated.

**Size.** About 98 MB in total. One world downloads part of it.

**After deploying** open the site, start a drive in two environments, refresh during a drive, and check the console.

**Rollback.** Vercel dashboard, Deployments, pick the last good one, Promote to Production. Or `npx vercel rollback`. Saved settings stay in the player's browser and are read defensively, so an older build can open them.

**Private drive** needs `server/` and is off here. See ADR-003.

**Status.** The build and `vercel.json` are ready. Nothing has been deployed.
