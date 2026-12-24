# Game design

**Loop.** Pick a place, a car or motorbike, the weather and a mode. Drive. See a result. Change one thing and go again.

| Mode | Goal | Rules |
| --- | --- | --- |
| Free drive | None | Traffic, cruise control, saved position, reverse, horn |
| Road race | Beat five rivals to the end | Same physics for everyone, two difficulties |
| Time trial | Beat the clock | Ghost of your best run, penalties for contact |
| Checkpoint sprint | Reach ten gates | Each gate adds time worked out from the road ahead and its grip |
| Drift | Most points in 90 s | Speed × angle × multiplier, banked when you straighten, lost on a hit |
| Traffic | Most points in 2 min | Closer and faster passes score more, a hit resets the chain, a wreck ends it |

Medals for the three challenges use fixed scores and best results are kept per world.

**Balance status.** Medal scores were set from simulated drivers, not from playtests with people. Expect to tune `medals` in `src/gameplay/challenges.ts`.
