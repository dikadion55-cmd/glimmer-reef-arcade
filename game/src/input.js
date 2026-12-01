// Glimmer Reef — keyboard (arrows / WASD) + mouse input.
// Exposes a held-direction vector and the pointer position in canvas
// coordinates, plus a one-shot "confirm" (Enter / Space / click) for
// starting and restarting.

import { VIEW } from './config.js';

export function createInput(canvas, onConfirm) {
  const keys = new Set();
  const pointer = { x: VIEW.width / 2, y: VIEW.height / 2, active: false };

  const KEYMAP = {
    ArrowUp: 'up', KeyW: 'up',
    ArrowDown: 'down', KeyS: 'down',
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right',
  };

  function onKeyDown(event) {
    if (KEYMAP[event.code]) {
      keys.add(KEYMAP[event.code]);
      event.preventDefault();
    }
    if (event.code === 'Enter' || event.code === 'Space') {
      event.preventDefault();
      onConfirm();
    }
  }

  function onKeyUp(event) {
    if (KEYMAP[event.code]) keys.delete(KEYMAP[event.code]);
  }

  function toCanvas(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * VIEW.width,
      y: ((clientY - rect.top) / rect.height) * VIEW.height,
    };
  }

  function onPointerMove(event) {
    const p = toCanvas(event.clientX, event.clientY);
    pointer.x = p.x;
    pointer.y = p.y;
    pointer.active = true;
  }

  function onPointerDown(event) {
    const p = toCanvas(event.clientX, event.clientY);
    pointer.x = p.x;
    pointer.y = p.y;
    pointer.active = true;
    onConfirm();
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerdown', onPointerDown);

  return {
    // Normalised direction from held keys, {x, y} in [-1, 1].
    direction() {
      let x = 0;
      let y = 0;
      if (keys.has('left')) x -= 1;
      if (keys.has('right')) x += 1;
      if (keys.has('up')) y -= 1;
      if (keys.has('down')) y += 1;
      if (x !== 0 && y !== 0) {
        const inv = 1 / Math.hypot(x, y);
        x *= inv;
        y *= inv;
      }
      return { x, y };
    },
    hasKeys() {
      return keys.size > 0;
    },
    pointer,
  };
}
