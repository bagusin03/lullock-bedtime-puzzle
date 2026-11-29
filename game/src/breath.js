// The breathing cue: slow breaths in and out that close the session.
// Four seconds in, four seconds out, three breaths, then done.
import { BREATH_COUNT, BREATH_IN_SEC, BREATH_OUT_SEC } from './config.js';

export function createBreath() {
  return {
    active: false,
    phase: 'in',
    phaseTime: 0,
    breathsDone: 0,
    done: false,
  };
}

export function startBreath(breath) {
  breath.active = true;
  breath.phase = 'in';
  breath.phaseTime = 0;
  breath.breathsDone = 0;
  breath.done = false;
}

// Advance the cue by dtSeconds. Returns 'breath' when a breath
// finishes, 'done' when the last breath ends, else null.
export function updateBreath(breath, dtSeconds) {
  if (!breath.active || breath.done) return null;
  breath.phaseTime += dtSeconds;
  const phaseLength = breath.phase === 'in' ? BREATH_IN_SEC : BREATH_OUT_SEC;
  if (breath.phaseTime < phaseLength) return null;
  breath.phaseTime = 0;
  if (breath.phase === 'in') {
    breath.phase = 'out';
    return null;
  }
  breath.phase = 'in';
  breath.breathsDone += 1;
  if (breath.breathsDone >= BREATH_COUNT) {
    breath.done = true;
    breath.active = false;
    return 'done';
  }
  return 'breath';
}

// 0 at the start of a breath in, 1 at its fullest, back toward 0 out.
export function breathFullness(breath) {
  if (!breath.active) return 0;
  const phaseLength = breath.phase === 'in' ? BREATH_IN_SEC : BREATH_OUT_SEC;
  const progress = Math.min(1, breath.phaseTime / phaseLength);
  return breath.phase === 'in' ? progress : 1 - progress;
}

export function breathLabel(breath) {
  if (!breath.active) return '';
  return breath.phase === 'in' ? 'Breathe in…' : 'Breathe out…';
}
