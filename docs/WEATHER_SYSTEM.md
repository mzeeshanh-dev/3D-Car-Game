# Weather and time of day

Presets live in `src/world/conditions.ts`. Indices are saved, so append and never reorder.

| Weather | Looks | Drives |
| --- | --- | --- |
| Changing | Fronts fixed to places on the route | Varies |
| After rain | Dry sky, puddles | Wet |
| Light rain, Heavy rain | Drops, wipers, spray | Damp, wet |
| Thunderstorm | Rain, lightning, delayed thunder | Wet |
| Clear, Partly cloudy, Overcast | Sky and light | Dry |
| Fog | About 120 m of sight | Damp |
| Snowfall | Flakes, snow settles on road and plants | Up to 40% less grip |
| Dust storm | Blowing sand | Sight |

Times: follow the route, morning, afternoon, golden hour, sunset, night. Night turns on headlights, streetlights and windows. Lightning is seeded and is reduced when the system asks for less motion. Wind affects turbines, leaves and flakes but does not push the car.
