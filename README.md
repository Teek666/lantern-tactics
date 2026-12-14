# 🏮 Lantern Tactics — The Sunken Watch

[![make.fun bounty](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/Teek666/lantern-tactics/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/Teek666/lantern-tactics/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)

A complete turn-based tactics game in the browser. The tower flooded and
something down there is snuffing the lamps. **Teek**, a yellow lantern frog
in a brown newsboy cap, grey waistcoat and long herringbone coat, leads
Pip the sparrow scout and Bram the tortoise shield-bearer up the drowned
stair — grid by grid, turn by turn — to relight the top.

![Cover](screenshots/1-cover.jpg)
![Battle](screenshots/2-battle.jpg)
![Skill](screenshots/3-skill.jpg)
![Victory](screenshots/4-victory.jpg)

## What's in a run

- **Grid tactics, 3 maps** — the Flooded Steps, the Reed Market and the
  Drowned Bell, each ending when one side falls; clear all three to win.
- **Move + act per unit** — blue tiles are movement (terrain costs:
  reeds are slow), red tiles are attack range; tap an enemy for a damage
  preview with hit chance, cover and counterattack warning before you commit.
- **Terrain that matters** — flood water and crates block, reeds 🌿 give
  25% cover, lamps 🏮 heal whoever stands by them, bridges cross the water.
- **Three heroes, three skills** — Teek's Lantern Flare (3×3 blast), Pip's
  cover-piercing shot, Bram's shield bash that shoves enemies back;
  plus shared oil-flask heals and per-skill cooldowns.
- **Enemy AI turns** — silt imps skitter in, gloom moths snipe from range,
  mire brutes soak hits, and the Bell Warden waits at the top; foes seek
  cover, focus your weakest unit and counterattack.
- **Phone-first touch** — portrait board, tap to select / move / attack,
  big End Turn button; mouse and keyboard (Tab, E, Esc) work too.
- **All hand-drawn inline SVG art and synth sound** — no image or audio
  files, no library, no network; the whole game is static files in `game/`.

## Run it

Open `game/index.html` in any browser, or serve the folder:

```sh
node serve.ts   # then open http://localhost:8080
```

Hand-in check (copies `game/` + `screenshots/` and builds the dossier):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/js/data.js` — terrain, unit classes, skills, the three maps
- `game/js/engine.js` — pure rules: movement ranges, combat, skills, enemy AI
- `game/js/art.js` — inline SVG unit art
- `game/js/render.js` — board, highlights, HUD, banners
- `game/js/main.js` — tap input and turn flow
- `game/js/audio.js` — WebAudio synth cues
- `main.ts` — hand-in program; `vendor/makefun-game.ts` — kit library
