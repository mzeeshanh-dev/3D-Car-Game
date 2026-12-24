# Audio

The engine is synthesised in an AudioWorklet with a buffer fallback. Voices: flat six, V10, turbo V6, V8, turbo four, W16, superbike four, single, twin. Road, wind, rain and passing cars are separate stages. Impacts, birds, gears, horns, thunder and landings are one-shot cues.

Mixer: all driving sound, engine, environment, effects, music. 80% is the original mix. Engine and environment are scaled inside the synth, so they work in the fallback too.

Verified by `tests/voices.test.js` (finite, audible, unclipped in and out of the cabin, for all twelve vehicles). **Not verified by ear.**
