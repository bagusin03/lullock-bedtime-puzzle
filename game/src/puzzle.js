// The ring puzzle itself: three rings around the moon, each with one
// gap. Turn a ring slowly until its gap rests on the beam above the
// moon. No score, no timer, no fail state — a ring either settles or
// waits. Pure logic: no DOM, no audio, no drawing here.
import {
  BEAM_ANGLE,
  MAX_TURN_DEG_PER_SEC,
  RING_RADII,
  SNAP_DEGREES,
  START_GAP_DEGREES,
} from './config.js';

const DEG = Math.PI / 180;

export function createPuzzle() {
  return {
    rings: RING_RADII.map((radius, index) => ({
      radius,
      index,
      // gapAngle is absolute; it starts offset from the beam.
      gapAngle: BEAM_ANGLE + START_GAP_DEGREES[index] * DEG,
      settled: false,
    })),
    selected: 0,
  };
}

// How far a ring's gap sits from the beam, in degrees, signed.
export function gapOffsetDegrees(ring) {
  let diff = (ring.gapAngle - BEAM_ANGLE) / DEG;
  while (diff > 180) diff -= 360;
  while (diff < -180) diff += 360;
  return diff;
}

// Turn one ring by deltaDeg, never faster than the gentle cap.
// Returns 'settled' when the ring eases onto the beam.
export function turnRing(puzzle, index, deltaDeg, dtSeconds) {
  const ring = puzzle.rings[index];
  if (!ring || ring.settled) return null;
  const maxStep = MAX_TURN_DEG_PER_SEC * Math.max(dtSeconds, 0.001);
  const step = Math.max(-maxStep, Math.min(maxStep, deltaDeg));
  ring.gapAngle += step * DEG;
  if (Math.abs(gapOffsetDegrees(ring)) <= SNAP_DEGREES) {
    ring.gapAngle = BEAM_ANGLE;
    ring.settled = true;
    return 'settled';
  }
  return null;
}

export function settledCount(puzzle) {
  return puzzle.rings.filter((ring) => ring.settled).length;
}

export function allSettled(puzzle) {
  return puzzle.rings.every((ring) => ring.settled);
}

// Which ring, if any, does a point near the moon belong to?
// Returns the ring index, or -1 when the point is not on a ring.
export function ringAtPoint(puzzle, x, y, centerX, centerY) {
  const dx = x - centerX;
  const dy = y - centerY;
  const distance = Math.hypot(dx, dy);
  for (const ring of puzzle.rings) {
    if (Math.abs(distance - ring.radius) <= 22) return ring.index;
  }
  return -1;
}
