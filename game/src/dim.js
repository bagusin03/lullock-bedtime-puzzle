// The dim-and-quiet curve: as rings settle, the night darkens and the
// music softens, a little at a time, never in a jump.
import { BREATH_EXTRA_DIM, DIM_PER_RING, QUIET_PER_RING } from './config.js';

// brightness 1 is the opening dusk; it falls as the puzzle settles.
export function brightnessFor(settled, breathing) {
  let brightness = 1 - DIM_PER_RING * settled;
  if (breathing) brightness -= BREATH_EXTRA_DIM;
  return Math.max(0.4, brightness);
}

// How dark the overlay drawn over the scene should be (0 to 1).
export function dimOverlayAlpha(settled, breathing) {
  let alpha = 0.17 * settled;
  if (breathing) alpha += BREATH_EXTRA_DIM;
  return Math.min(0.62, alpha);
}

// Music volume multiplier: 1 at the start, softening as rings settle.
export function volumeFor(settled, breathing) {
  let volume = 1 - QUIET_PER_RING * settled;
  if (breathing) volume *= 0.7;
  return Math.max(0.12, volume);
}
