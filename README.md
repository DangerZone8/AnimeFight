# AnimeFight

A browser-based anime crossover fighter with an original Three.js arena, articulated 3D fighters, cinematic camera motion, and a Canvas 2D fallback. It runs as a static site and deploys to Vercel.

## Development

- `npm test` — run the AI and game-logic tests
- `npm run build` — validate the static production files
- `npm run dev` — start a local static development server

## Current scope

The first playable milestone includes a character roster, local player-versus-CPU matches, round timer, health and energy meters, keyboard and touch controls, special moves, and an adaptive CPU that tracks repeated player behaviour. Character visuals are original anime-inspired designs rather than copied anime artwork. The match uses Three.js from jsDelivr and falls back to Canvas 2D if WebGL is unavailable.

## Controls

- A / D or ← / →: move
- W / ↑ / Space: jump
- J: light attack
- K: heavy attack
- L: special attack
- I: guard
- On touch screens, use the on-screen controls.
