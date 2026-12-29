# ADS 3D Studio — Aadi
An original, stylized prehistoric world prototype by Aman Digital Solutions. The scene is built procedurally in Three.js, with a continuous cave, deterministic terrain, alpine ranges, meadow, river, forest and shelter props. All runtime assets are generated locally; no external model or texture downloads are needed.

## Run
```sh
npm ci
npm run dev
```
Open the local Vite address. Use camera buttons (or keys 1–4), orbit controls, lighting/weather presets, character actions, playback controls and capture a PNG. The 24-second preview flythrough cuts between four camera positions. Use Low preview quality if performance is poor.

## Architecture
- `src/world.js`: seeded world, terrain, cave, props, instanced vegetation, animated river.
- `src/character.js`: a stylized Aadi stand-in with procedural poses and basic movement.
- `src/effects.js`: fire, sparks, smoke, moon, stars and optional snow.
- `src/main.js`: camera, lighting, render loop, studio controls.
- `src/style.css`: responsive studio workspace.

## Limitations
This is a stylized concept blockout, not a photorealistic reconstruction or production-quality rig. Aadi's face and fur are approximations using primitive geometry; walking and resting are procedural, not motion capture. Replace the stand-in with a licensed or original rigged GLB in a future iteration. Fire/snow/water are illustrative realtime effects. The environment is fictional and not an archaeological reconstruction. Frame capture exports the current viewport resolution, not an encoded reel; video export and high-resolution offline rendering are future work. Visual quality and frame rate depend on the GPU.
