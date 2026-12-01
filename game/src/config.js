// Glimmer Reef — tuning constants. One place for every number the game
// balances on, so waves and difficulty stay easy to reason about.

export const VIEW = { width: 960, height: 600 };

export const MANTA = {
  radius: 26,
  accel: 2600, // px/s^2 while a key is held
  maxSpeed: 420, // px/s
  drag: 3.2, // per second, eases the ray to a stop
  mouseSpeed: 9, // lerp factor towards the pointer
};

export const ORB = {
  radius: 13,
  baseValue: 10,
  comboWindow: 2.6, // seconds between eats before the chain breaks
  maxCombo: 8, // multiplier caps at x8
  driftMin: 26, // px/s, leftward drift
  driftMax: 60,
  spawnEvery: 0.85, // seconds between orb spawns (wave 1)
};

export const MINE = {
  radius: 20,
  driftMin: 40,
  driftMax: 90,
  spawnEvery: 2.4, // seconds between mine spawns (wave 1)
  hitCooldown: 1.6, // seconds of invulnerability after a hit
};

export const WAVES = {
  orbsPerWave: 12, // orbs eaten to clear a wave
  speedGain: 0.12, // +12% drift speed per wave
  mineGain: 0.18, // +18% mine spawn rate per wave
  maxWave: 12,
};

export const GAME = {
  startLives: 3,
  waveClearBonus: 150,
  missBreaksCombo: true, // an orb drifting off-screen uneaten breaks the chain
};

// Glow colours for the three orb flavours. Gold is rare and worth triple.
export const ORB_KINDS = [
  { color: '#4de8ff', glow: 'rgba(77,232,255,0.85)', weight: 62, value: 1 },
  { color: '#ff7ad9', glow: 'rgba(255,122,217,0.85)', weight: 28, value: 2 },
  { color: '#ffd94d', glow: 'rgba(255,217,77,0.9)', weight: 10, value: 3 },
];
