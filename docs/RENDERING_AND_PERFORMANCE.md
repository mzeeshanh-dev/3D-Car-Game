# Rendering and performance

Custom GLSL on three.js r180 and WebGL 2. Internal resolution adapts to GPU time and the frame is reconstructed at display size. Presets: Auto, Low, Medium, High, X-High, Ultra. Adaptive is a separate switch.

**Streaming.** A worker builds 80 m chunks around the car, 19 held at once. Landmarks are instanced: one draw call per kind, refilled every 80 m.

## Measured before 0.10.0

Ryzen 5 5500U, integrated Radeon, Chrome 1366×768, production build, 20 s of cruise after a warm-up, nothing else running. Display limited to 60 Hz.

| World | Low FPS | Low p99 | Medium FPS | Medium p99 |
| --- | --- | --- | --- | --- |
| Karakoram Highway | 59.9 | 17 ms | 53.8 | 36 ms |
| Highway, city | 59.4 (12 s, dev server) | 17 ms | 60.0 | 17 ms |
| Desert | 60.0 (12 s, dev server) | 17 ms | 60.0 | 17 ms |
| Coastal | 60.0 | 17 ms | 48.7 | 66 ms |
| Forest | 60.0 | 17 ms | 56.6 | 33 ms |
| Snow | 60.0 (9 s) | 17 ms | 54.7 | 33 ms |

Harder cases on Low: race 59.7, traffic challenge 59.8, coastal thunderstorm at night 60.0, snowfall at night 54.4. Highway on Auto: 58.0.

These beat the 30 FPS target. Do not compare them with the baseline in the audit: that run had a cold shader cache and a different script.

**Endurance.** Ten minutes on the highway, Low, production build: no errors, heap between 76 and 109 MB, geometry and texture counts flat. For the first 7.5 minutes 57.7 to 60 FPS. After that another browser window took about 80% of the GPU and the rate fell to 30 to 36 FPS. In a follow-up under the same load, a fresh browser was equally slow and restarting the route made no difference, so this is not build-up in the game. **A full ten minutes without interference has not been recorded yet.**

**Loading.** 4 to 7 s with a warm shader cache, 16 to 37 s the first time. Most of the first load is shader compilation on Windows.

## Phones

On a phone, Auto uses its own profile (`phone` in `fidelity.js`): at most 0.56 MP, shorter views, lighter shadows and reflections, half-size textures. If 60 FPS is missed for about six seconds at 60 Hz, it runs at an even 30.

Milliseconds per frame drawn back to back, Ryzen 5 5500U, emulated 844×390 phone at 3×:

| World | Before | Phone profile | Lowest resolution |
| --- | --- | --- | --- |
| Karakoram | 24 | 11.7 | 7.0 |
| Skardu | 20 | 7.4 | 4.1 |

The Skardu "before" figure is from an earlier run. **Phones were only emulated on this laptop. No real phone has been tested**, so these show the saving, not the frame rate on a phone.

## Tools

`F3` shows frame time percentiles, physics and submit time, draw calls, triangles, chunks, vehicles, estimated GPU memory, heap and render scale. `npm run soak` repeats the endurance run.

GPU memory is an estimate from declared sizes. WebGL does not report the real figure.
