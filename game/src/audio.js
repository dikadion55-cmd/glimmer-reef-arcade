// Glimmer Reef — tiny WebAudio synth. No sound files: every effect is an
// oscillator blip. Audio starts only after a user gesture, so it never
// blocks loading or screenshots.

export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) ctx = new AC();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, gain, slideTo) {
    const ac = ensure();
    if (!ac || muted) return;
    const t0 = ac.currentTime;
    const osc = ac.createOscillator();
    const amp = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    amp.gain.setValueAtTime(gain, t0);
    amp.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(amp);
    amp.connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  return {
    unlock() {
      ensure();
    },
    // Eat blip climbs in pitch with the combo — the chain is audible.
    eat(combo) {
      const base = 520 + Math.min(combo, 8) * 60;
      tone(base, 0.12, 'sine', 0.16, base * 1.6);
    },
    miss() {
      tone(220, 0.18, 'triangle', 0.08, 140);
    },
    hit() {
      tone(160, 0.3, 'sawtooth', 0.2, 55);
      tone(90, 0.35, 'square', 0.1, 40);
    },
    wave() {
      tone(392, 0.12, 'sine', 0.14);
      setTimeout(() => tone(523, 0.12, 'sine', 0.14), 110);
      setTimeout(() => tone(659, 0.2, 'sine', 0.16), 220);
    },
    gameover() {
      tone(330, 0.25, 'triangle', 0.16, 262);
      setTimeout(() => tone(262, 0.25, 'triangle', 0.16, 196), 240);
      setTimeout(() => tone(196, 0.5, 'triangle', 0.16, 131), 480);
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
  };
}
