// Glimmer Reef — deterministic screenshot scenes for ?shot=.
// Each scene builds one exact, reproducible frame from a seeded RNG so
// screenshots show the real game in a known state. Not used in normal play.

import { ORB_KINDS, VIEW } from './config.js';
import { createState } from './world.js';

// Scatter a believable field of orbs and mines across the playfield.
function scatter(state, orbCount, mineCount) {
  const rng = state.rng;
  for (let i = 0; i < orbCount; i++) {
    const kind = ORB_KINDS[Math.floor(rng() * ORB_KINDS.length)];
    state.orbs.push({
      x: 120 + rng() * (VIEW.width - 200),
      y: 90 + rng() * (VIEW.height - 220),
      vx: -30,
      bobPhase: rng() * Math.PI * 2,
      bobAmp: 10,
      kind,
      radius: 13 * (kind.value === 3 ? 1.25 : 1),
      pulse: rng() * Math.PI * 2,
    });
  }
  for (let i = 0; i < mineCount; i++) {
    state.mines.push({
      x: 320 + rng() * (VIEW.width - 420),
      y: 110 + rng() * (VIEW.height - 260),
      vx: -40,
      spin: 0.6,
      angle: rng() * Math.PI * 2,
      radius: 20,
      pulse: rng() * Math.PI * 2,
    });
  }
  for (let i = 0; i < 14; i++) {
    state.bubbles.push({
      x: 30 + rng() * (VIEW.width - 60),
      y: 120 + rng() * (VIEW.height - 200),
      r: 2 + rng() * 4,
      vy: 25,
      wobble: rng() * Math.PI * 2,
    });
  }
}

// Returns a ready-to-render state, or null when `name` is not a shot.
export function applyShot(name, seed) {
  const state = createState(seed);
  if (name === 'start') {
    state.phase = 'title';
    state.manta.x = VIEW.width * 0.42;
    state.manta.y = VIEW.height * 0.52;
    scatter(state, 7, 2);
    return state;
  }
  if (name === 'play') {
    state.phase = 'playing';
    state.score = 240;
    state.combo = 3;
    state.comboTimer = 2.0;
    state.orbsEaten = 6;
    state.manta.x = VIEW.width * 0.38;
    state.manta.y = VIEW.height * 0.46;
    scatter(state, 8, 3);
    return state;
  }
  if (name === 'wave') {
    state.phase = 'playing';
    state.wave = 4;
    state.score = 1870;
    state.combo = 6;
    state.comboTimer = 2.2;
    state.orbsEaten = 41;
    state.manta.x = VIEW.width * 0.34;
    state.manta.y = VIEW.height * 0.58;
    scatter(state, 10, 9);
    return state;
  }
  if (name === 'end') {
    state.phase = 'over';
    state.score = 2450;
    state.wave = 5;
    state.lives = 0;
    state.bestCombo = 7;
    state.orbsEaten = 63;
    state.manta.x = VIEW.width * 0.2;
    state.manta.y = VIEW.height * 0.68;
    scatter(state, 5, 4);
    return state;
  }
  return null;
}
