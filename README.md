# Space Surveyor

[![make.fun best space exploration game](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/GH-JY/space-exploration-game/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/GH-JY/space-exploration-game/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-22%2B-brightgreen?logo=node.js)](https://nodejs.org/)

A canvas-2D space exploration game. Pilot a surveyor ship across a hand-crafted galaxy: scan planets and derelict stations, manage fuel and oxygen, log discoveries, and recover the Ancient Relic. Find the relic to win; run out of fuel or oxygen to lose.

## Play locally

```bash
node serve.ts
```

Then open **http://localhost:8080** in a desktop browser.

Controls:

| Input | Action |
|-------|--------|
| W / ↑ | Thrust forward |
| A / ← | Rotate left |
| D / → | Rotate right |
| Space | Scan nearby site |

Fly close to a planet or station and hold **Space** to scan it. Each scan consumes time and oxygen. Fuel drains while thrusting. The ship's HUD shows current fuel, oxygen, cargo, and your discovery log.

## Build output

```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node --experimental-strip-types main.ts
```

Writes the dossier to `out/`.

## Screenshots

| Start | In flight |
|-------|-----------|
| ![start screen](screenshots/02-start.png) | ![flight](screenshots/01-flight.jpg) |

| Discovery | Victory |
|-----------|---------|
| ![discovery](screenshots/03-discovery.jpg) | ![victory](screenshots/04-victory.jpg) |

## Competition

[make.fun — best-space-exploration-game-20261204-1200](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
