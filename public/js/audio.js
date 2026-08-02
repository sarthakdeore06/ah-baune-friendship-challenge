// ===========================================================
// AH BAUNE — synthesized sound engine
// All sound effects (button taps, correct/wrong feedback, the
// comedic "fahhh" meme cue, heartbeat ticks, badge chimes) are
// generated live with the Web Audio API. No binary audio assets
// to fetch, host, or license — and it never blocks first paint.
// ===========================================================

const AHBAudio = (() => {
  let ctx = null;
  let muted = false;

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone({ freq = 440, type = 'sine', duration = 0.15, gain = 0.18, delay = 0, glideTo = null }) {
    if (muted) return;
    const c = ensureCtx();
    const osc = c.createOscillator();
    const amp = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, c.currentTime + delay);
    if (glideTo) {
      osc.frequency.exponentialRampToValueAtTime(glideTo, c.currentTime + delay + duration);
    }
    amp.gain.setValueAtTime(0.0001, c.currentTime + delay);
    amp.gain.exponentialRampToValueAtTime(gain, c.currentTime + delay + 0.02);
    amp.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + delay + duration);
    osc.connect(amp).connect(c.destination);
    osc.start(c.currentTime + delay);
    osc.stop(c.currentTime + delay + duration + 0.05);
  }

  function noiseBurst({ duration = 0.12, gain = 0.12, delay = 0 }) {
    if (muted) return;
    const c = ensureCtx();
    const bufferSize = c.sampleRate * duration;
    const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    const src = c.createBufferSource();
    src.buffer = buffer;
    const amp = c.createGain();
    amp.gain.setValueAtTime(gain, c.currentTime + delay);
    src.connect(amp).connect(c.destination);
    src.start(c.currentTime + delay);
  }

  return {
    setMuted(v) { muted = v; },
    isMuted() { return muted; },
    unlock() { ensureCtx(); },

    click() {
      tone({ freq: 720, type: 'triangle', duration: 0.06, gain: 0.1 });
    },

    correct() {
      // bright ascending 3-note chime
      tone({ freq: 523.25, type: 'sine', duration: 0.12, gain: 0.16 });
      tone({ freq: 659.25, type: 'sine', duration: 0.12, gain: 0.16, delay: 0.08 });
      tone({ freq: 783.99, type: 'sine', duration: 0.22, gain: 0.18, delay: 0.16 });
    },

    // the comedic "fahhh" descending wah-wah meme cue for a wrong answer
    wrong() {
      tone({ freq: 320, type: 'sawtooth', duration: 0.5, gain: 0.14, glideTo: 90 });
      noiseBurst({ duration: 0.1, gain: 0.06, delay: 0.02 });
    },

    lifeLost() {
      tone({ freq: 220, type: 'square', duration: 0.28, gain: 0.12, glideTo: 110 });
    },

    heartbeatTick() {
      tone({ freq: 120, type: 'sine', duration: 0.09, gain: 0.14 });
    },

    badge() {
      tone({ freq: 660, type: 'triangle', duration: 0.1, gain: 0.15 });
      tone({ freq: 880, type: 'triangle', duration: 0.16, gain: 0.16, delay: 0.09 });
      tone({ freq: 1108.73, type: 'triangle', duration: 0.24, gain: 0.16, delay: 0.18 });
    },

    win() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        tone({ freq: f, type: 'sine', duration: 0.3, gain: 0.16, delay: i * 0.1 });
      });
    },

    lose() {
      tone({ freq: 300, type: 'sawtooth', duration: 0.6, gain: 0.14, glideTo: 60 });
    },

    pop() {
      tone({ freq: 900 + Math.random() * 400, type: 'sine', duration: 0.08, gain: 0.08 });
    },
  };
})();
