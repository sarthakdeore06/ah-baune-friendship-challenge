// ===========================================================
// AH BAUNE — drag engine
// Built on the Pointer Events API so the exact same code path
// drives mouse, touch and pen input — no separate touch shims,
// no native HTML5 drag-and-drop (which touch devices don't
// support well anyway).
// ===========================================================

const AHBDrag = (() => {
  function makeDraggable(chip, { getTargets, onDrop, onDragStart }) {
    let dragging = false;
    let offsetX = 0, offsetY = 0;
    let startRect = null;

    function pointerDown(e) {
      if (chip.classList.contains('is-matched')) return;
      dragging = true;
      chip.setPointerCapture(e.pointerId);
      startRect = chip.getBoundingClientRect();
      offsetX = e.clientX - startRect.left;
      offsetY = e.clientY - startRect.top;

      chip.style.width = startRect.width + 'px';
      chip.style.left = startRect.left + 'px';
      chip.style.top = startRect.top + 'px';
      chip.classList.add('is-dragging');
      if (onDragStart) onDragStart();

      document.querySelectorAll('.target').forEach((t) => t.classList.remove('is-dragover'));
    }

    function pointerMove(e) {
      if (!dragging) return;
      const x = e.clientX - offsetX;
      const y = e.clientY - offsetY;
      chip.style.left = x + 'px';
      chip.style.top = y + 'px';

      const target = elementUnderChip(e.clientX, e.clientY);
      getTargets().forEach((t) => t.classList.toggle('is-dragover', t === target));
    }

    function pointerUp(e) {
      if (!dragging) return;
      dragging = false;
      chip.classList.remove('is-dragging');
      chip.style.width = '';

      const target = elementUnderChip(e.clientX, e.clientY);
      getTargets().forEach((t) => t.classList.remove('is-dragover'));

      const matched = target ? onDrop(chip, target) : false;

      if (!matched) {
        // reset inline positioning so flex layout takes back over
        chip.style.left = '';
        chip.style.top = '';
        chip.classList.add('is-returning');
        setTimeout(() => chip.classList.remove('is-returning'), 320);
      }
    }

    function elementUnderChip(x, y) {
      chip.style.pointerEvents = 'none';
      const el = document.elementFromPoint(x, y);
      chip.style.pointerEvents = '';
      if (!el) return null;
      return el.closest('.target');
    }

    chip.addEventListener('pointerdown', pointerDown);
    chip.addEventListener('pointermove', pointerMove);
    chip.addEventListener('pointerup', pointerUp);
    chip.addEventListener('pointercancel', pointerUp);
  }

  return { makeDraggable };
})();
