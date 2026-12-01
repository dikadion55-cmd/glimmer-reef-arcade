// Glimmer Reef — entry point. Wires input, world, renderer and audio,
// runs the frame loop, keeps the DOM HUD in sync, and paints the title
// and game-over screens. One rule to learn, depth across the waves:
// eat glowing orbs, chain them for a multiplier, dodge the urchins.

import { VIEW } from './config.js';
import { createInput } from './input.js';
import { render } from './render.js';
import { createAudio } from './audio.js';
import { applyShot } from './shots.js';
import { createState, startRun, update } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const comboEl = document.getElementById('combo');
const livesEl = document.getElementById('lives');
const waveEl = document.getElementById('wave');
const overlayEl = document.getElementById('overlay');
const hintEl = document.getElementById('hint');

const audio = createAudio();
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const shotSeed = Number.parseInt(params.get('seed') ?? '7', 10) || 7;

let state = shotName ? applyShot(shotName, shotSeed) ?? createState(shotSeed) : createState(1);
let lastTime = performance.now();
let overlayMode = '';

function confirm() {
  audio.unlock();
  if (state.phase === 'title' || state.phase === 'over') {
    startRun(state);
    overlayMode = '';
    overlayEl.innerHTML = '';
  }
}

const input = createInput(canvas, confirm);

function syncHud() {
  scoreEl.textContent = String(state.score);
  waveEl.textContent = String(state.wave);
  livesEl.textContent = '♥'.repeat(Math.max(0, state.lives)) + '♡'.repeat(Math.max(0, 3 - state.lives));
  const mult = Math.min(state.combo, 8);
  comboEl.textContent = state.combo > 1 ? `COMBO x${mult}` : '';
}

function showTitle() {
  if (overlayMode === 'title') return;
  overlayMode = 'title';
  overlayEl.innerHTML =
    '<h1>GLIMMER<br>REEF</h1>' +
    '<h2>PILOT THE MANTA · EAT THE LIGHT</h2>' +
    '<p>Chain glowing plankton without missing to raise your multiplier — ' +
    'up to <b>x8</b>. One touch of an urchin mine costs a life. ' +
    'Clear 12 orbs to ride the next, faster wave.</p>' +
    '<div class="press">PRESS ENTER OR CLICK TO SWIM</div>';
}

function showGameOver() {
  if (overlayMode === 'over') return;
  overlayMode = 'over';
  overlayEl.innerHTML =
    '<h2>GAME OVER</h2>' +
    `<div class="big-score">${state.score}</div>` +
    `<p>Wave ${state.wave} &nbsp;·&nbsp; ${state.orbsEaten} orbs eaten &nbsp;·&nbsp; best combo x${Math.min(state.bestCombo, 8)}</p>` +
    '<div class="press">PRESS ENTER OR CLICK TO SWIM AGAIN</div>';
}

function handleEvents(events) {
  for (const e of events) {
    if (e.type === 'eat') {
      audio.eat(e.combo);
    } else if (e.type === 'miss') {
      audio.miss();
    } else if (e.type === 'hit') {
      audio.hit();
    } else if (e.type === 'gameover') {
      audio.gameover();
    }
  }
  // Wave fanfare when the wave number just climbed.
  if (events.some((e) => e.type === 'eat' && state.orbsEaten % 12 === 0 && state.orbsEaten > 0)) {
    audio.wave();
  }
}

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  const events = update(state, dt, input);
  handleEvents(events);
  render(ctx, state);
  syncHud();
  if (state.phase === 'title') showTitle();
  else if (state.phase === 'over') showGameOver();
  hintEl.style.visibility = state.phase === 'playing' ? 'visible' : 'hidden';
  requestAnimationFrame(frame);
}

if (shotName) {
  // Deterministic screenshot mode: paint one exact frame, no loop.
  render(ctx, state);
  syncHud();
  if (state.phase === 'title') showTitle();
  else if (state.phase === 'over') showGameOver();
  hintEl.style.visibility = 'hidden';
  document.title = `Glimmer Reef — ${shotName}`;
} else {
  showTitle();
  syncHud();
  requestAnimationFrame(frame);
}
