# Phase 1: Data-driven worlds

**Built.** `boot.js` picks a world, `src/world/` holds six records and the terrain, planting, structures and landmarks for them. The worker, tests and page read the same record.

**Files.** src/world/*, route.js, surface.js, landscape.js, scatter.js, road.js, art/landmarks.py

**Verified.** `worlds.test.js`: same seed gives the same road, finite geometry, chunk joints within 2 mm, landmarks clear of the road. Every world seen in Chrome.

**Remaining.** No junctions or hairpins. Route shape is not editable from the menu.
