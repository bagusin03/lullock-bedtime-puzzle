// Fixed states for the screenshots: each shot shows one moment of
// the session — bright start, dimmer middle, the whole beam, and the
// breathing cue — with the same stars every time.
import { BEAM_ANGLE } from './config.js';
import { startBreath } from './breath.js';

// Apply a named shot to the live state. Returns the fixed clock
// (seconds) the frame should be painted with, so twinkles never move.
export function applyShot(state, shotName) {
  const puzzle = state.puzzle;
  const settle = (index) => {
    puzzle.rings[index].gapAngle = BEAM_ANGLE;
    puzzle.rings[index].settled = true;
  };
  if (shotName === 'start') {
    state.phase = 'playing';
    return 1.0;
  }
  if (shotName === 'mid') {
    settle(0);
    settle(1);
    state.phase = 'playing';
    return 1.0;
  }
  if (shotName === 'aligned') {
    settle(0);
    settle(1);
    settle(2);
    state.phase = 'beam';
    return 1.0;
  }
  if (shotName === 'breath') {
    settle(0);
    settle(1);
    settle(2);
    startBreath(state.breath);
    state.breath.phase = 'in';
    state.breath.phaseTime = 2.0;
    state.phase = 'breath';
    return 1.0;
  }
  state.phase = 'playing';
  return 1.0;
}

// The hint line each shot shows, so the arc reads at a glance.
export function shotHint(shotName) {
  if (shotName === 'mid') return 'Two rings rest on the beam. The night grows darker and quieter.';
  if (shotName === 'aligned') return 'The beam is whole. Rest a moment…';
  if (shotName === 'breath') return 'Breathe in…';
  return 'Turn a ring slowly until its gap rests on the beam above the moon.';
}
