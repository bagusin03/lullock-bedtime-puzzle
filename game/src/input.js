// Pointer and keyboard play: click a ring to choose it, then drag
// slowly around the moon or use the arrow keys. Nothing here moves
// fast — every turn goes through the puzzle's gentle speed cap.
import { CENTER } from './config.js';
import { ringAtPoint, turnRing } from './puzzle.js';

export function attachInput(canvas, puzzle, hooks) {
  let dragging = false;
  let lastAngle = 0;

  function angleOf(event) {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((event.clientY - rect.top) / rect.height) * canvas.height;
    return { x, y, angle: Math.atan2(y - CENTER.y, x - CENTER.x) };
  }

  function onPointerDown(event) {
    hooks.onFirstGesture();
    const point = angleOf(event);
    const ringIndex = ringAtPoint(puzzle, point.x, point.y, CENTER.x, CENTER.y);
    if (ringIndex === -1) return;
    puzzle.selected = ringIndex;
    dragging = true;
    lastAngle = point.angle;
    canvas.setPointerCapture(event.pointerId);
    hooks.onSelect(ringIndex);
  }

  function onPointerMove(event) {
    if (!dragging) return;
    const point = angleOf(event);
    let delta = point.angle - lastAngle;
    while (delta > Math.PI) delta -= Math.PI * 2;
    while (delta < -Math.PI) delta += Math.PI * 2;
    lastAngle = point.angle;
    // Drags are eased through the same slow cap as the keys.
    const result = turnRing(puzzle, puzzle.selected, (delta * 180) / Math.PI, 1 / 60);
    if (result === 'settled') hooks.onSettled(puzzle.selected);
  }

  function onPointerUp() {
    dragging = false;
  }

  function onKeyDown(event) {
    if (event.key === '1' || event.key === '2' || event.key === '3') {
      hooks.onFirstGesture();
      puzzle.selected = Number(event.key) - 1;
      hooks.onSelect(puzzle.selected);
      return;
    }
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    hooks.onFirstGesture();
    event.preventDefault();
    const direction = event.key === 'ArrowRight' ? 1 : -1;
    // One key press turns the ring a small, calm step.
    const result = turnRing(puzzle, puzzle.selected, direction * 2.4, 1 / 12);
    if (result === 'settled') hooks.onSettled(puzzle.selected);
  }

  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerUp);
  window.addEventListener('keydown', onKeyDown);
}
