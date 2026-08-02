// ===========================================================
// AH BAUNE — leaderboard client
// Talks to the Express + MongoDB API and renders the Top 10.
// ===========================================================

const AHBLeaderboard = (() => {
  let lastSubmittedId = null;

  async function submit({ playerName, score, correctAnswers, remainingLives, completionTime }) {
    try {
      const res = await fetch(AHB_CONFIG.API_BASE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerName, score, correctAnswers, remainingLives, completionTime }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        lastSubmittedId = data.entry.id;
      }
      return data;
    } catch (err) {
      return { success: false, message: 'Network error — could not reach mission control.' };
    }
  }

  async function fetchTop() {
    try {
      const res = await fetch(`${AHB_CONFIG.API_BASE}/top`);
      const data = await res.json();
      return data.success ? data.leaderboard : [];
    } catch (err) {
      return null; // signals a network failure vs. a legitimately empty list
    }
  }

  function medalFor(rank) {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return rank;
  }

  function formatDate(iso) {
    try {
      const d = new Date(iso);
      return d.toLocaleDateString(undefined, { day: '2-digit', month: 'short' });
    } catch {
      return '';
    }
  }

  async function render(listEl) {
    listEl.innerHTML = '<p class="lb-empty">Loading rankings…</p>';
    const rows = await fetchTop();

    if (rows === null) {
      listEl.innerHTML = '<p class="lb-empty">Couldn\u2019t reach the leaderboard. Check your connection and refresh.</p>';
      return;
    }

    if (rows.length === 0) {
      listEl.innerHTML = '<p class="lb-empty">No operatives yet. Be the first legend. 🏆</p>';
      return;
    }

    listEl.innerHTML = '';
    rows.forEach((row) => {
      const el = document.createElement('div');
      el.className = 'lb-row glass' + (row.id === lastSubmittedId ? ' is-me' : '');
      el.innerHTML = `
        <span class="lb-rank">${medalFor(row.rank)}</span>
        <span>
          <div class="lb-name">${escapeHtml(row.playerName)}</div>
          <div class="lb-meta">${row.correctAnswers}/10 · ${row.remainingLives}❤️ · ${row.completionTime}s · ${formatDate(row.date)}</div>
        </span>
        <span class="lb-score">${row.score}</span>
      `;
      listEl.appendChild(el);
    });
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  return { submit, render };
})();
