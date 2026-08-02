// ===========================================================
// AH BAUNE — gameplay state machine
// Owns the round: building the board, the countdown, lives,
// scoring, and handing off a result object when the mission
// ends (win, lose-all-lives, or time-out).
// ===========================================================

const AHBGame = (() => {
  let state = null;
  let timerId = null;
  let popupId = null;
  let onEndCallback = null;

  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function buildBoard() {
    const grid = document.getElementById('target-grid');
    const tray = document.getElementById('chip-tray');
    grid.innerHTML = '';
    tray.innerHTML = '';

    const targetOrder = shuffle(AHB_FRIENDS);
    const chipOrder = shuffle(AHB_FRIENDS);

    targetOrder.forEach((friend, idx) => {
      const el = document.createElement('div');
      el.className = 'target';
      el.dataset.id = friend.id;
      el.style.animationDelay = `${idx * 35}ms`;
      el.innerHTML = `
        <img class="target-photo" src="assets/images/${friend.slug}.jpg" alt="" loading="lazy" />
        <div class="target-photo-shade"></div>
        <span class="target-scan-ring" aria-hidden="true"></span>
        <span class="target-emoji" aria-hidden="true">${friend.emoji}</span>
        <span class="target-tag">Locate</span>
        <span class="target-name">${friend.name}</span>
        <span class="target-caption">${friend.caption}</span>
      `;
      const img = el.querySelector('.target-photo');
      img.addEventListener('error', () => el.classList.add('img-broken'), { once: true });
      grid.appendChild(el);
    });

    chipOrder.forEach((friend, idx) => {
      const chip = document.createElement('div');
      chip.className = 'chip';
      chip.dataset.id = friend.id;
      chip.style.animationDelay = `${idx * 30}ms`;
      chip.textContent = friend.name;
      tray.appendChild(chip);

      AHBDrag.makeDraggable(chip, {
        getTargets: () => Array.from(grid.querySelectorAll('.target')),
        onDragStart: () => AHBAudio.click(),
        onDrop: (chipEl, targetEl) => handleDrop(chipEl, targetEl),
      });
    });
  }

  function handleDrop(chip, target) {
    if (!state || state.ended) return false;
    if (target.classList.contains('is-locked')) return false;

    const isMatch = chip.dataset.id === target.dataset.id;
    const rect = target.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    if (isMatch) {
      target.classList.add('is-locked');
      chip.classList.add('is-matched');
      state.matched.add(chip.dataset.id);
      state.score += AHB_CONFIG.POINTS_PER_MATCH;
      state.correct += 1;

      AHBAudio.correct();
      AHBEffects.confettiBurst(cx, cy);
      updateHud();
      updateProgress();

      if (state.matched.size === AHB_FRIENDS.length) {
        endGame('cleared');
      }
      return true;
    }

    // wrong match
    target.classList.add('is-wrong');
    setTimeout(() => target.classList.remove('is-wrong'), 380);
    AHBAudio.wrong();
    AHBEffects.screenShake();
    loseLife();
    return false;
  }

  function loseLife() {
    if (!state || state.ended) return;
    state.lives -= 1;
    AHBAudio.lifeLost();
    const lifeIcons = document.querySelectorAll('.hud-life');
    const lostIcon = lifeIcons[state.lives];
    if (lostIcon) lostIcon.classList.add('is-lost');
    updateHud();

    if (state.lives <= 0) {
      endGame('eliminated');
    }
  }

  function updateHud() {
    document.getElementById('hud-score').textContent = state.score;
  }

  function updateProgress() {
    const pct = (state.matched.size / AHB_FRIENDS.length) * 100;
    document.getElementById('mission-progress').style.width = `${pct}%`;
  }

  function tickTimer() {
    state.timeLeft -= 1;
    const timerEl = document.getElementById('hud-timer');
    timerEl.textContent = state.timeLeft;

    if (state.timeLeft <= AHB_CONFIG.HEARTBEAT_THRESHOLD) {
      timerEl.classList.add('is-critical');
      if (state.timeLeft > 0) AHBAudio.heartbeatTick();
    }

    if (state.timeLeft <= 0) {
      endGame('timeout');
    }
  }

  function scheduleRandomPopups() {
    const fire = () => {
      if (!state || state.ended) return;
      const msg = AHB_RANDOM_POPUPS[Math.floor(Math.random() * AHB_RANDOM_POPUPS.length)];
      AHBEffects.toast(msg);
      popupId = setTimeout(fire, 9000 + Math.random() * 6000);
    };
    popupId = setTimeout(fire, 8000 + Math.random() * 4000);
  }

  function computeBadges(result) {
    return AHB_BADGES.filter((b) => b.test(result));
  }

  function endGame(reason) {
    if (!state || state.ended) return;
    state.ended = true;
    clearInterval(timerId);
    clearTimeout(popupId);

    const result = {
      reason,
      score: state.score,
      correctAnswers: state.correct,
      remainingLives: Math.max(0, state.lives),
      completionTime: AHB_CONFIG.TIMER_SECONDS - Math.max(0, state.timeLeft),
      badges: [],
    };
    result.badges = computeBadges(result);

    if (reason === 'cleared') AHBAudio.win(); else if (reason === 'eliminated') AHBAudio.lose();

    if (onEndCallback) onEndCallback(result);
  }

  return {
    start(onEnd) {
      onEndCallback = onEnd;
      state = {
        score: 0,
        correct: 0,
        lives: AHB_CONFIG.LIVES,
        timeLeft: AHB_CONFIG.TIMER_SECONDS,
        matched: new Set(),
        ended: false,
      };

      document.querySelectorAll('.hud-life').forEach((el) => el.classList.remove('is-lost'));
      document.getElementById('hud-timer').classList.remove('is-critical');
      document.getElementById('hud-timer').textContent = state.timeLeft;
      document.getElementById('hud-score').textContent = '0';
      document.getElementById('mission-progress').style.width = '0%';

      buildBoard();
      clearInterval(timerId);
      timerId = setInterval(tickTimer, 1000);
      scheduleRandomPopups();
    },

    stop() {
      clearInterval(timerId);
      clearTimeout(popupId);
      if (state) state.ended = true;
    },
  };
})();
