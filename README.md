# Glimmer Reef

[![make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/dikadion55-cmd/glimmer-reef-arcade/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/dikadion55-cmd/glimmer-reef-arcade/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)

An original arcade game for the [make.fun best-arcade-game-20261201-2000 bounty](https://make.fun/bounty/best-arcade-game-20261201-2000).

Pilot a manta ray through a neon reef. Eat glowing plankton orbs for points —
chain them without missing to raise your multiplier up to **x8** — and dodge
the spiky urchin mines. Every 12 orbs clears a wave; each new wave is faster
and denser with mines. Three lives. One rule learned in ten seconds, depth
across the waves.

## How to play

Open `game/index.html` in a desktop browser — no build step, no network, all
files are local.

- **Move:** Arrow keys / WASD, or steer with the mouse
- **Start / restart:** Enter, Space, or click
- **Eat:** glowing orbs (cyan ×1, pink ×2, gold ×3 — multiplied by your combo)
- **Dodge:** urchin mines — one touch costs a life and breaks your combo

## Files

- `game/index.html` — the page, HUD (score top-centre, lives top-left, wave top-right) and overlays
- `game/src/main.js` — frame loop, screens, HUD sync
- `game/src/world.js` — manta, orbs, mines, waves, combos
- `game/src/render.js` — canvas drawing: reef, rays, coral, manta, particles
- `game/src/input.js` — keyboard + mouse
- `game/src/config.js` — all tuning constants
- `game/src/random.js` — seeded RNG
- `game/src/audio.js` — WebAudio synth effects (no sound files)
- `game/src/shots.js` — deterministic `?shot=` scenes for screenshots
- `main.ts` — copies `game/` + `screenshots/` to the output and writes `dossier.json`
- `screenshots/` — 1-start, 2-play, 3-wave, 4-gameover

## License

MIT — see [LICENSE](LICENSE).
