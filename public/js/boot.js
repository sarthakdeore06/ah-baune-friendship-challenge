// ===========================================================
// AH BAUNE — boot sequence
// Cycles through the "Initializing..." status lines while the
// progress bar fills, then hands off to main.js to reveal the
// start screen.
// ===========================================================

const AHBBoot = (() => {
  function run(onDone) {
    const statusEl = document.getElementById('boot-status');
    const barEl = document.getElementById('boot-bar-fill');
    const lines = AHB_BOOT_LINES;
    const stepMs = 700;

    let i = 0;
    statusEl.textContent = lines[0];
    barEl.style.width = `${(1 / lines.length) * 100}%`;

    const interval = setInterval(() => {
      i++;
      if (i >= lines.length) {
        clearInterval(interval);
        barEl.style.width = '100%';
        setTimeout(onDone, 450);
        return;
      }
      statusEl.textContent = lines[i];
      barEl.style.width = `${((i + 1) / lines.length) * 100}%`;
    }, stepMs);
  }

  return { run };
})();
