// Glimmer Reef — canvas renderer. Deep reef gradient, god-rays, coral
// silhouettes, the flapping manta, glowing orbs, spiky urchin mines,
// particles and score popups. No images: everything is drawn.

import { VIEW } from './config.js';

function reefGradient(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  g.addColorStop(0, '#062a4a');
  g.addColorStop(0.45, '#043a5e');
  g.addColorStop(0.8, '#02263f');
  g.addColorStop(1, '#011627');
  return g;
}

function drawRays(ctx, time) {
  ctx.save();
  ctx.globalAlpha = 0.07;
  ctx.fillStyle = '#bfefff';
  for (let i = 0; i < 5; i++) {
    const x = 120 + i * 190 + Math.sin(time * 0.12 + i) * 24;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 70, 0);
    ctx.lineTo(x + 190, VIEW.height);
    ctx.lineTo(x + 60, VIEW.height);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawCoral(ctx, time) {
  // Rocky reef floor.
  ctx.fillStyle = '#031525';
  ctx.beginPath();
  ctx.moveTo(0, VIEW.height);
  ctx.lineTo(0, VIEW.height - 46);
  for (let x = 0; x <= VIEW.width; x += 60) {
    ctx.quadraticCurveTo(x + 30, VIEW.height - 78 - Math.sin(x * 0.02 + time * 0.3) * 8, x + 60, VIEW.height - 46);
  }
  ctx.lineTo(VIEW.width, VIEW.height);
  ctx.closePath();
  ctx.fill();

  // Coral fans and anemones along the floor.
  const corals = [
    { x: 70, h: 74, c: '#ff5d8f' },
    { x: 190, h: 52, c: '#ff9a3d' },
    { x: 330, h: 88, c: '#b06bff' },
    { x: 480, h: 58, c: '#ff5d8f' },
    { x: 620, h: 80, c: '#2fd6c8' },
    { x: 760, h: 54, c: '#ff9a3d' },
    { x: 890, h: 92, c: '#b06bff' },
  ];
  for (const c of corals) {
    const sway = Math.sin(time * 0.9 + c.x) * 5;
    ctx.strokeStyle = c.c;
    ctx.globalAlpha = 0.85;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    for (let a = -2; a <= 2; a++) {
      ctx.beginPath();
      ctx.moveTo(c.x, VIEW.height - 44);
      ctx.quadraticCurveTo(c.x + a * 9 + sway, VIEW.height - 44 - c.h * 0.6, c.x + a * 14 + sway * 1.6, VIEW.height - 44 - c.h);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
}

function drawBubbles(ctx, state) {
  ctx.strokeStyle = 'rgba(190,240,255,0.5)';
  ctx.lineWidth = 1.5;
  for (const b of state.bubbles) {
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawManta(ctx, state) {
  const m = state.manta;
  const flap = Math.sin(m.flap) * 0.45;
  const invulnerable = state.time < m.invulnerableUntil;
  ctx.save();
  ctx.translate(m.x, m.y);
  ctx.rotate(m.tilt);
  if (invulnerable && Math.floor(state.time * 12) % 2 === 0) ctx.globalAlpha = 0.35;

  // Glow under the ray.
  const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 62);
  glow.addColorStop(0, 'rgba(77,232,255,0.5)');
  glow.addColorStop(1, 'rgba(77,232,255,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, 62, 0, Math.PI * 2);
  ctx.fill();

  // Wings: two sweeping curves that flap.
  ctx.fillStyle = '#0b2f4d';
  ctx.strokeStyle = '#4de8ff';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-34, -30 - flap * 26, -64, -16 - flap * 34);
  ctx.quadraticCurveTo(-30, 2, 0, 10);
  ctx.quadraticCurveTo(-30, 14, -64, 22 + flap * 30);
  ctx.quadraticCurveTo(-34, 26 + flap * 22, 0, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Body and tail.
  ctx.fillStyle = '#123f63';
  ctx.beginPath();
  ctx.ellipse(6, 0, 26, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(28, 0);
  ctx.quadraticCurveTo(52, -4 + flap * 6, 74, 2);
  ctx.quadraticCurveTo(52, 6 - flap * 6, 28, 4);
  ctx.closePath();
  ctx.fillStyle = '#0b2f4d';
  ctx.fill();

  // Back spots and eye.
  ctx.fillStyle = 'rgba(190,240,255,0.85)';
  for (const [sx, sy] of [[-2, -5], [8, -6], [2, 4], [14, 2], [-10, 2]]) {
    ctx.beginPath();
    ctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(24, -5, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#011627';
  ctx.beginPath();
  ctx.arc(25, -5, 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawOrb(ctx, o) {
  const pulse = 1 + Math.sin(o.pulse) * 0.14;
  const r = o.radius * pulse;
  const glow = ctx.createRadialGradient(o.x, o.y, 1, o.x, o.y, r * 3.2);
  glow.addColorStop(0, o.kind.glow);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(o.x, o.y, r * 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = o.kind.color;
  ctx.beginPath();
  ctx.arc(o.x, o.y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath();
  ctx.arc(o.x - r * 0.3, o.y - r * 0.3, r * 0.32, 0, Math.PI * 2);
  ctx.fill();
}

function drawMine(ctx, mn) {
  const pulse = 1 + Math.sin(mn.pulse) * 0.08;
  ctx.save();
  ctx.translate(mn.x, mn.y);
  ctx.rotate(mn.angle);
  // Spikes.
  ctx.strokeStyle = '#ff6a3d';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * mn.radius * 0.7, Math.sin(a) * mn.radius * 0.7);
    ctx.lineTo(Math.cos(a) * mn.radius * 1.5 * pulse, Math.sin(a) * mn.radius * 1.5 * pulse);
    ctx.stroke();
  }
  // Dark core with a hot centre.
  const g = ctx.createRadialGradient(0, 0, 1, 0, 0, mn.radius);
  g.addColorStop(0, '#ff3b3b');
  g.addColorStop(0.55, '#5a1020');
  g.addColorStop(1, '#1c0505');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, mn.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawParticles(ctx, state) {
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawFloaters(ctx, state) {
  ctx.textAlign = 'center';
  ctx.font = '800 22px "Trebuchet MS", sans-serif';
  for (const f of state.floaters) {
    ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
    ctx.fillStyle = f.color;
    ctx.shadowColor = 'rgba(0,0,0,0.9)';
    ctx.shadowBlur = 8;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
}

export function render(ctx, state) {
  ctx.save();
  if (state.shake > 0) {
    ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
  }
  ctx.fillStyle = reefGradient(ctx);
  ctx.fillRect(-20, -20, VIEW.width + 40, VIEW.height + 40);
  drawRays(ctx, state.time);
  drawBubbles(ctx, state);
  for (const o of state.orbs) drawOrb(ctx, o);
  for (const mn of state.mines) drawMine(ctx, mn);
  drawManta(ctx, state);
  drawParticles(ctx, state);
  drawFloaters(ctx, state);
  drawCoral(ctx, state.time);
  ctx.restore();
}
