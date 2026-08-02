// ===========================================================
// AH BAUNE — app bootstrap
// Wires every screen together: boot -> start -> game -> results
// -> leaderboard, plus the logo easter egg and first-interaction
// audio unlock (browsers require a user gesture before sound).
// ===========================================================

(function () {
  let playerName = '';
  let lastResult = null;
  let logoClicks = 0;
  let logoClickTimer = null;

  const screens = {};
  document.querySelectorAll('.screen').forEach((s) => { screens[s.dataset.screen] = s; });

  function showScreen(name) {
    Object.values(screens).forEach((s) => s.classList.remove('is-active'));
    screens[name].classList.add('is-active');
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
    const tray = document.getElementById('chip-tray');
    tray.style.display = name === 'game' ? 'flex' : 'none';
  }

  function unlockAudioOnce() {
    AHBAudio.unlock();
    document.removeEventListener('pointerdown', unlockAudioOnce);
  }
  document.addEventListener('pointerdown', unlockAudioOnce, { once: true });

  // ---------------------------------------------------------
  // Boot sequence
  // ---------------------------------------------------------
  AHBParticles.init();
  AHBEffects.init();
  AHBBoot.run(() => showScreen('start'));

  // ---------------------------------------------------------
  // Start screen
  // ---------------------------------------------------------
  const nameInput = document.getElementById('player-name');
  const nameError = document.getElementById('name-error');

  function validateName(raw) {
    const trimmed = raw.trim();
    if (trimmed.length === 0) return 'Enter a codename to begin.';
    if (trimmed.length > 24) return 'Keep it under 24 characters.';
    if (!/^[a-zA-Z0-9 _.'-]+$/.test(trimmed)) return 'Letters, numbers and spaces only.';
    return null;
  }

  document.getElementById('btn-start').addEventListener('click', () => {
    AHBAudio.click();
    const err = validateName(nameInput.value);
    if (err) {
      nameError.textContent = err;
      AHBEffects.screenShake();
      return;
    }
    nameError.textContent = '';
    playerName = nameInput.value.trim();
    showScreen('game');
    AHBGame.start(onGameEnd);
  });

  document.getElementById('btn-view-leaderboard-start').addEventListener('click', () => {
    AHBAudio.click();
    showScreen('leaderboard');
    AHBLeaderboard.render(document.getElementById('lb-list'));
  });

  // ---------------------------------------------------------
  // Game end -> results
  // ---------------------------------------------------------
  function onGameEnd(result) {
    lastResult = result;
    const verdict = ahbVerdict(result);

    document.getElementById('result-headline').textContent = verdict.headline;
    document.getElementById('result-subline').textContent = verdict.sub;
    document.getElementById('stat-score').textContent = result.score;
    document.getElementById('stat-correct').textContent = `${result.correctAnswers}/10`;
    document.getElementById('stat-lives').textContent = result.remainingLives;
    document.getElementById('stat-time').textContent = `${result.completionTime}s`;

    const badgeRow = document.getElementById('badge-row');
    badgeRow.innerHTML = '';
    result.badges.forEach((b, i) => {
      const el = document.createElement('div');
      el.className = 'badge glass';
      el.style.animationDelay = `${i * 120}ms`;
      el.innerHTML = `<span class="badge-icon">${b.icon}</span><span class="badge-name">${b.name}</span>`;
      badgeRow.appendChild(el);
      setTimeout(() => AHBAudio.badge(), i * 220 + 200);
    });

    document.getElementById('result-name-display').value = playerName;
    document.getElementById('submit-status').textContent = '';
    document.getElementById('btn-submit-score').disabled = false;

    setTimeout(() => showScreen('results'), 300);

    if (result.reason === 'cleared') {
      setTimeout(() => {
        AHBEffects.fireworks(2200);
        AHBEffects.emojiRain(['🎉', '❤️', '😂', '🔥', '✨', '🏆']);
      }, 350);
    }
  }

  // ---------------------------------------------------------
  // Results screen
  // ---------------------------------------------------------
  document.getElementById('btn-submit-score').addEventListener('click', async () => {
    AHBAudio.click();
    const btn = document.getElementById('btn-submit-score');
    const statusEl = document.getElementById('submit-status');
    const nameField = document.getElementById('result-name-display');
    const err = validateName(nameField.value);
    if (err) { statusEl.style.color = 'var(--danger)'; statusEl.textContent = err; return; }

    btn.disabled = true;
    statusEl.style.color = 'var(--text-mid)';
    statusEl.textContent = 'Transmitting to mission control…';

    const payload = {
      playerName: nameField.value.trim(),
      score: lastResult.score,
      correctAnswers: lastResult.correctAnswers,
      remainingLives: lastResult.remainingLives,
      completionTime: lastResult.completionTime,
    };

    const res = await AHBLeaderboard.submit(payload);
    if (res.success) {
      statusEl.style.color = 'var(--neon-green)';
      statusEl.textContent = `Saved! You're rank #${res.rank} on the leaderboard.`;
      AHBEffects.toast('Score locked in 📡');
    } else {
      statusEl.style.color = 'var(--danger)';
      statusEl.textContent = res.message || 'Could not submit score.';
      btn.disabled = false;
    }
  });

  document.getElementById('btn-view-leaderboard-results').addEventListener('click', () => {
    AHBAudio.click();
    showScreen('leaderboard');
    AHBLeaderboard.render(document.getElementById('lb-list'));
  });

  document.getElementById('btn-replay').addEventListener('click', () => {
    AHBAudio.click();
    showScreen('game');
    AHBGame.start(onGameEnd);
  });

  // ---------------------------------------------------------
  // Leaderboard screen
  // ---------------------------------------------------------
  document.getElementById('btn-refresh-lb').addEventListener('click', () => {
    AHBAudio.click();
    AHBLeaderboard.render(document.getElementById('lb-list'));
  });

  document.getElementById('btn-back-home').addEventListener('click', () => {
    AHBAudio.click();
    AHBGame.stop();
    showScreen('start');
  });

  // ---------------------------------------------------------
  // Easter egg — click the logo 5 times
  // ---------------------------------------------------------
  const eggMessages = [
    'The real friendship was the bugs we fixed along the way. 🐛❤️',
    'AH Baune HQ says: hydrate, text your friends, and touch grass. 🌱',
    'You have officially been promoted to Chief Vibes Officer. 🎖️',
    'Fun fact: this build has zero React, zero Tailwind, 100% vanilla chaos.',
  ];

  document.getElementById('logo-trigger').addEventListener('click', () => {
    AHBAudio.click();
    logoClicks += 1;
    clearTimeout(logoClickTimer);
    logoClickTimer = setTimeout(() => { logoClicks = 0; }, 1500);

    if (logoClicks >= AHB_CONFIG.EASTER_EGG_CLICKS) {
      logoClicks = 0;
      document.getElementById('egg-message').textContent =
        eggMessages[Math.floor(Math.random() * eggMessages.length)];
      document.getElementById('egg-modal').classList.add('is-active');
      AHBEffects.confettiBurst(window.innerWidth / 2, window.innerHeight / 3, 40);
      AHBAudio.badge();
    }
  });

  document.getElementById('egg-close').addEventListener('click', () => {
    AHBAudio.click();
    document.getElementById('egg-modal').classList.remove('is-active');
  });
})();
