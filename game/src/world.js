// Glimmer Reef — the world: manta, plankton orbs, urchin mines, waves.
// Pure state transitions: createState / update(state, dt, input) / events
// the caller turns into sound and floating text.

import { GAME, MANTA, MINE, ORB, ORB_KINDS, VIEW, WAVES } from './config.js';
import { makeRng, pickWeighted, range } from './random.js';

export function createState(seed) {
  return {
    rng: makeRng(seed),
    time: 0,
    phase: 'title', // 'title' | 'playing' | 'over'
    score: 0,
    lives: GAME.startLives,
    wave: 1,
    orbsEaten: 0,
    combo: 0,
    comboTimer: 0,
    bestCombo: 0,
    manta: {
      x: VIEW.width * 0.3,
      y: VIEW.height / 2,
      vx: 0,
      vy: 0,
      flap: 0,
      invulnerableUntil: 0,
      tilt: 0,
    },
    orbs: [],
    mines: [],
    particles: [],
    floaters: [], // "+30 x3" popups
    bubbles: [],
    orbTimer: 0.4,
    mineTimer: 1.6,
    shake: 0,
  };
}

export function startRun(state) {
  const fresh = createState((Math.random() * 0xffffffff) >>> 0);
  Object.assign(state, fresh, { phase: 'playing' });
  for (let i = 0; i < 5; i++) spawnOrb(state, true);
  for (let i = 0; i < 2; i++) spawnMine(state, true);
}

function waveSpeed(state) {
  return 1 + (state.wave - 1) * WAVES.speedGain;
}

function spawnOrb(state, anywhere) {
  const kind = pickWeighted(state.rng, ORB_KINDS);
  const speed = range(state.rng, ORB.driftMin, ORB.driftMax) * waveSpeed(state);
  state.orbs.push({
    x: anywhere ? range(state.rng, VIEW.width * 0.35, VIEW.width + 40) : VIEW.width + 30,
    y: range(state.rng, 70, VIEW.height - 90),
    vx: -speed,
    bobPhase: range(state.rng, 0, Math.PI * 2),
    bobAmp: range(state.rng, 6, 18),
    kind,
    radius: ORB.radius * (kind.value === 3 ? 1.25 : 1),
    pulse: range(state.rng, 0, Math.PI * 2),
  });
}

function spawnMine(state, anywhere) {
  const speed = range(state.rng, MINE.driftMin, MINE.driftMax) * waveSpeed(state);
  state.mines.push({
    x: anywhere ? range(state.rng, VIEW.width * 0.5, VIEW.width + 40) : VIEW.width + 40,
    y: range(state.rng, 80, VIEW.height - 90),
    vx: -speed,
    spin: range(state.rng, -1.2, 1.2),
    angle: range(state.rng, 0, Math.PI * 2),
    radius: MINE.radius,
    pulse: range(state.rng, 0, Math.PI * 2),
  });
}

function burst(state, x, y, color, count, speed) {
  for (let i = 0; i < count; i++) {
    const angle = state.rng() * Math.PI * 2;
    const v = range(state.rng, speed * 0.3, speed);
    state.particles.push({
      x, y,
      vx: Math.cos(angle) * v,
      vy: Math.sin(angle) * v,
      life: range(state.rng, 0.35, 0.8),
      maxLife: 0.8,
      size: range(state.rng, 2, 5),
      color,
    });
  }
}

function addFloater(state, x, y, text, color) {
  state.floaters.push({ x, y, text, color, life: 1.1, maxLife: 1.1 });
}

function eatOrb(state, orb) {
  state.combo += 1;
  state.comboTimer = ORB.comboWindow;
  if (state.combo > state.bestCombo) state.bestCombo = state.combo;
  const mult = Math.min(state.combo, ORB.maxCombo);
  const gained = ORB.baseValue * orb.kind.value * mult;
  state.score += gained;
  state.orbsEaten += 1;
  burst(state, orb.x, orb.y, orb.kind.color, 14, 180);
  addFloater(state, orb.x, orb.y - 18, `+${gained}${mult > 1 ? '  x' + mult : ''}`, orb.kind.color);
  if (state.orbsEaten % WAVES.orbsPerWave === 0) {
    state.wave = Math.min(state.wave + 1, WAVES.maxWave);
    state.score += GAME.waveClearBonus;
    addFloater(state, VIEW.width / 2, VIEW.height * 0.4, `WAVE ${state.wave}  +${GAME.waveClearBonus}`, '#ffd94d');
    burst(state, state.manta.x, state.manta.y, '#ffd94d', 26, 260);
  }
  return { type: 'eat', combo: state.combo, mult };
}

function hitMine(state, mine) {
  state.lives -= 1;
  state.combo = 0;
  state.comboTimer = 0;
  state.manta.invulnerableUntil = state.time + MINE.hitCooldown;
  state.shake = 14;
  burst(state, state.manta.x, state.manta.y, '#ff5a5a', 22, 240);
  burst(state, mine.x, mine.y, '#ff8a3d', 12, 160);
  state.mines.splice(state.mines.indexOf(mine), 1);
  if (state.lives <= 0) {
    state.phase = 'over';
    return { type: 'gameover', score: state.score };
  }
  return { type: 'hit', lives: state.lives };
}

function updateManta(state, dt, input) {
  const m = state.manta;
  const dir = input.direction();
  if (input.hasKeys()) {
    m.vx += dir.x * MANTA.accel * dt;
    m.vy += dir.y * MANTA.accel * dt;
  } else if (input.pointer.active) {
    // Mouse steering: glide towards the pointer, gentle and forgiving.
    const dx = input.pointer.x - m.x;
    const dy = input.pointer.y - m.y;
    m.vx += dx * MANTA.mouseSpeed * dt * 10;
    m.vy += dy * MANTA.mouseSpeed * dt * 10;
  }
  const drag = Math.max(0, 1 - MANTA.drag * dt);
  m.vx *= drag;
  m.vy *= drag;
  const speed = Math.hypot(m.vx, m.vy);
  if (speed > MANTA.maxSpeed) {
    m.vx = (m.vx / speed) * MANTA.maxSpeed;
    m.vy = (m.vy / speed) * MANTA.maxSpeed;
  }
  m.x += m.vx * dt;
  m.y += m.vy * dt;
  m.x = Math.max(MANTA.radius, Math.min(VIEW.width - MANTA.radius, m.x));
  m.y = Math.max(56, Math.min(VIEW.height - 60, m.y));
  m.flap += dt * (4 + speed / 90);
  m.tilt = Math.max(-0.35, Math.min(0.35, m.vy / 900));
}

export function update(state, dt, input) {
  if (state.phase !== 'playing') return [];
  const events = [];
  state.time += dt;

  updateManta(state, dt, input);

  // Combo chain decays; a missed orb breaks it outright.
  if (state.comboTimer > 0) {
    state.comboTimer -= dt;
    if (state.comboTimer <= 0) state.combo = 0;
  }

  // Spawning, faster and denser as waves climb.
  state.orbTimer -= dt;
  if (state.orbTimer <= 0) {
    spawnOrb(state, false);
    state.orbTimer = ORB.spawnEvery / waveSpeed(state);
  }
  state.mineTimer -= dt;
  if (state.mineTimer <= 0) {
    spawnMine(state, false);
    state.mineTimer = MINE.spawnEvery / (1 + (state.wave - 1) * WAVES.mineGain);
  }

  // Orbs drift left, bob, and get eaten or missed.
  for (let i = state.orbs.length - 1; i >= 0; i--) {
    const o = state.orbs[i];
    o.x += o.vx * dt;
    o.y += Math.sin(state.time * 2 + o.bobPhase) * o.bobAmp * dt;
    o.pulse += dt * 5;
    if (o.x < -40) {
      state.orbs.splice(i, 1);
      if (GAME.missBreaksCombo && state.combo > 0) {
        state.combo = 0;
        state.comboTimer = 0;
        events.push({ type: 'miss' });
      }
      continue;
    }
    const dx = o.x - state.manta.x;
    const dy = o.y - state.manta.y;
    if (dx * dx + dy * dy < (o.radius + MANTA.radius * 0.8) ** 2) {
      state.orbs.splice(i, 1);
      events.push(eatOrb(state, o));
    }
  }

  // Mines drift left and spin; one touch costs a life.
  const invulnerable = state.time < state.manta.invulnerableUntil;
  for (let i = state.mines.length - 1; i >= 0; i--) {
    const mn = state.mines[i];
    mn.x += mn.vx * dt;
    mn.angle += mn.spin * dt;
    mn.pulse += dt * 4;
    if (mn.x < -50) {
      state.mines.splice(i, 1);
      continue;
    }
    if (invulnerable) continue;
    const dx = mn.x - state.manta.x;
    const dy = mn.y - state.manta.y;
    if (dx * dx + dy * dy < (mn.radius + MANTA.radius * 0.75) ** 2) {
      events.push(hitMine(state, mn));
      if (state.phase === 'over') return events;
    }
  }

  // Ambient bubbles rising from the reef floor.
  if (state.rng() < dt * 6) {
    state.bubbles.push({
      x: range(state.rng, 20, VIEW.width - 20),
      y: VIEW.height - 40,
      r: range(state.rng, 2, 6),
      vy: range(state.rng, 18, 42),
      wobble: range(state.rng, 0, Math.PI * 2),
    });
  }
  for (let i = state.bubbles.length - 1; i >= 0; i--) {
    const b = state.bubbles[i];
    b.y -= b.vy * dt;
    b.x += Math.sin(state.time * 2 + b.wobble) * 12 * dt;
    if (b.y < 30) state.bubbles.splice(i, 1);
  }

  // Particles and floating score popups fade out.
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.96;
    p.vy *= 0.96;
    p.life -= dt;
    if (p.life <= 0) state.particles.splice(i, 1);
  }
  for (let i = state.floaters.length - 1; i >= 0; i--) {
    const f = state.floaters[i];
    f.y -= 34 * dt;
    f.life -= dt;
    if (f.life <= 0) state.floaters.splice(i, 1);
  }
  if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 40);

  return events;
}
