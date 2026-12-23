# ADR-003: Static hosting without the private-drive server

**Status:** accepted

**Context.** The target is a static Vercel site. Upstream's two-player mode needs `/api/drive`.

**Decision.** The menu entry only appears when the build sets `VITE_PRIVATE_DRIVE=1` and the original route is open. The code and its tests stay.

**Consequences.** No dead button and no secrets in the client. Multiplayer needs a separate decision and a host for `server/`.
