# ADR-001: Fork and generalise Strada instead of rewriting

**Status:** accepted

**Context.** Upstream has 400 passing tests, a stable 120 Hz vehicle model, worker streaming and a mature renderer. It has one route, one climate and three cars.

**Decision.** Keep the code and make its fixed tables into data. The original route stays byte-identical as the Mountain environment, guarded by upstream's own tests. New modules are TypeScript. Existing modules stay JavaScript and are only edited where they need to know about worlds or cars.

**Consequences.** Licence notices must stay. Roads keep the upstream constraint of no hairpins or junctions. Upstream fixes can still be merged with some effort.
