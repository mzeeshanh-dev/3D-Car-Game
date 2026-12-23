# ADR-002: One world per page load

**Status:** accepted

**Context.** Upstream derives hundreds of module-level tables, shader constants and worker state from the route at import time.

**Decision.** `boot.js` picks the world, then imports the game. Choosing another environment saves the selection and reloads the page. The worker learns the world from its name, Node tests from `MERIDIAN_WORLD`.

**Consequences.** No stale state and no leaks between worlds, and shader branches cost nothing. Changing environment shows the loading screen. Times, ghosts and bookmarks are stored per world.
