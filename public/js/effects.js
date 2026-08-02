// ===========================================================
// AH BAUNE — celebration & feedback effects
// One shared canvas particle system drives confetti, fireworks
// and emoji rain so they can all run concurrently without
// fighting over animation frames.
// ===========================================================

const AHBEffects = (() => {
  let canvas, ctx, items = [], raf = null;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CONFETTI_COLORS = ['#8b5cf6', '#22d3ee', '#f472b6', '#fbbf24', '#34d399'];

  function resize() {
    canvas.width = window.innerWidth * devicePixelRatio;
    canvas.height = window.innerHeight * devicePixelRatio;
    canvas.style.width = window.innerWidth + 'px';
    canvas.style.height = window.innerHeight + 'px';
    ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  }

  function loop() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    const now = performance.now();
    items = items.filter((p) => now - p.born < p.life);

    for (const p of items) {
      const t = (now - p.born) / p.life;
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity || 0;
      p.rotation = (p.rotation || 0) + (p.spin || 0);

      ctx.save();
      ctx.globalAlpha = p.fadeOut ? Math.max(0, 1 - t) : 1;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);

      if (p.type === 'confetti') {
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.5);
      } else if (p.type === 'spark') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 10;
        ctx.fill();
      } else if (p.type === 'emoji') {
        ctx.font = `${p.size}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(p.emoji, 0, 0);
      }
      ctx.restore();
    }

    if (items.length > 0 && !reduceMotion) {
      raf = requestAnimationFrame(loop);
    } else {
      raf = null;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }

  function ensureLoop() {
    if (!raf && !reduceMotion) raf = requestAnimationFrame(loop);
  }

  return {
    init() {
      canvas = document.getElementById('fx-canvas');
      ctx = canvas.getContext('2d');
      resize();
      window.addEventListener('resize', resize);
    },

    confettiBurst(x, y, count = 26) {
      if (reduceMotion) return;
      const now = performance.now();
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 2 + Math.random() * 4;
        items.push({
          type: 'confetti',
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2,
          gravity: 0.12,
          size: 6 + Math.random() * 6,
          color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
          rotation: Math.random() * Math.PI,
          spin: (Math.random() - 0.5) * 0.3,
          born: now,
          life: 1100 + Math.random() * 500,
          fadeOut: true,
        });
      }
      ensureLoop();
    },

    fireworks(durationMs = 2400) {
      if (reduceMotion) return;
      const shells = Math.max(3, Math.round(durationMs / 500));
      for (let s = 0; s < shells; s++) {
        setTimeout(() => {
          const x = window.innerWidth * (0.2 + Math.random() * 0.6);
          const y = window.innerHeight * (0.18 + Math.random() * 0.35);
          const now = performance.now();
          const color = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
          for (let i = 0; i < 34; i++) {
            const angle = (Math.PI * 2 * i) / 34;
            const speed = 2 + Math.random() * 3;
            items.push({
              type: 'spark',
              x, y,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed,
              gravity: 0.045,
              size: 2 + Math.random() * 2,
              color,
              born: now,
              life: 900 + Math.random() * 400,
              fadeOut: true,
            });
          }
          if (window.AHBAudio) AHBAudio.pop();
          ensureLoop();
        }, s * (durationMs / shells));
      }
    },

    emojiRain(emojis = ['🎉', '❤️', '😂', '🔥', '✨'], durationMs = 2600, count = 26) {
      if (reduceMotion) return;
      const now = performance.now();
      for (let i = 0; i < count; i++) {
        const delay = Math.random() * (durationMs * 0.6);
        setTimeout(() => {
          items.push({
            type: 'emoji',
            emoji: emojis[Math.floor(Math.random() * emojis.length)],
            x: Math.random() * window.innerWidth,
            y: -30,
            vx: (Math.random() - 0.5) * 0.8,
            vy: 1.4 + Math.random() * 1.6,
            gravity: 0,
            size: 22 + Math.random() * 20,
            rotation: (Math.random() - 0.5) * 0.6,
            spin: (Math.random() - 0.5) * 0.03,
            born: performance.now(),
            life: 3200,
            fadeOut: false,
          });
          ensureLoop();
        }, delay);
      }
    },

    screenShake() {
      const shell = document.getElementById('app-shell');
      shell.classList.remove('shake-screen');
      // force reflow so the animation can re-trigger on consecutive hits
      void shell.offsetWidth;
      shell.classList.add('shake-screen');
      setTimeout(() => shell.classList.remove('shake-screen'), 420);
    },

    toast(message, ms = 2400) {
      const stack = document.getElementById('toast-stack');
      const el = document.createElement('div');
      el.className = 'toast';
      el.textContent = message;
      stack.appendChild(el);
      setTimeout(() => {
        el.classList.add('is-leaving');
        setTimeout(() => el.remove(), 260);
      }, ms);
    },
  };
})();
