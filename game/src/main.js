// Lullock's session: one slow rotating puzzle that dims and quiets
// as its rings settle, then closes on a short breathing cue.
// Phases: playing -> beam (a quiet pause) -> breath -> goodnight.
import { CANVAS_HEIGHT, CANVAS_WIDTH } from './config.js';
import { createLullabyAudio, playSettleChime, setLullabyMuted, setLullabyVolume, startLullaby } from './audio.js';
import { breathLabel, createBreath, startBreath, updateBreath } from './breath.js';
import { volumeFor } from './dim.js';
import { attachInput } from './input.js';
import { allSettled, createPuzzle, gapOffsetDegrees, settledCount, turnRing } from './puzzle.js';
import { drawScene } from './render.js';
import { applyShot, shotHint } from './shots.js';

const BEAM_PAUSE_SEC = 1.6;

function createState() {
  return {
    puzzle: createPuzzle(),
    breath: createBreath(),
    phase: 'playing',
    beamPause: 0,
  };
}

function hintFor(state) {
  if (state.phase === 'beam') return 'The beam is whole. Rest a moment…';
  if (state.phase === 'breath') return breathLabel(state.breath);
  if (state.phase === 'goodnight') return 'Goodnight. Lullock will keep the light low.';
  const ring = state.puzzle.rings[state.puzzle.selected];
  if (ring.settled) return 'That ring rests. Choose another, and turn it slowly.';
  return 'Turn a ring slowly until its gap rests on the beam above the moon.';
}

function refreshHud(state, elements) {
  elements.hint.textContent = hintFor(state);
  elements.dots.forEach((dot, index) => {
    dot.classList.toggle('settled', state.puzzle.rings[index].settled);
  });
  elements.breathText.textContent = state.phase === 'breath' ? breathLabel(state.breath) : '';
  elements.goodnight.hidden = state.phase !== 'goodnight';
}

function refreshSound(state, audio, button) {
  setLullabyVolume(audio, volumeFor(settledCount(state.puzzle), state.phase === 'breath'));
  button.textContent = audio.muted ? 'Sound: off' : 'Sound: on';
}

export function bootGame() {
  const canvas = document.getElementById('scene');
  const ctx = canvas.getContext('2d');
  const elements = {
    hint: document.getElementById('hint'),
    breathText: document.getElementById('breath-text'),
    goodnight: document.getElementById('goodnight'),
    dots: [...document.querySelectorAll('.ring-dot')],
    soundButton: document.getElementById('sound-toggle'),
    againButton: document.getElementById('begin-again'),
    selftest: document.getElementById('selftest'),
  };
  const params = new URLSearchParams(window.location.search);
  const shotName = params.get('shot');
  const selftest = params.get('selftest') === '1';

  let state = createState();
  const audio = createLullabyAudio();
  let timeSec = 0;
  let lastNow = performance.now();

  function onSettled() {
    playSettleChime(audio);
    refreshSound(state, audio, elements.soundButton);
    refreshHud(state, elements);
    if (allSettled(state.puzzle)) {
      state.phase = 'beam';
      state.beamPause = BEAM_PAUSE_SEC;
      refreshHud(state, elements);
    }
  }

  attachInput(canvas, state.puzzle, {
    onFirstGesture: () => startLullaby(audio),
    onSelect: () => refreshHud(state, elements),
    onSettled,
  });

  elements.soundButton.addEventListener('click', () => {
    startLullaby(audio);
    setLullabyMuted(audio, !audio.muted);
    refreshSound(state, audio, elements.soundButton);
  });

  elements.againButton.addEventListener('click', () => {
    state = createState();
    refreshHud(state, elements);
    refreshSound(state, audio, elements.soundButton);
  });

  // A scripted in-browser check (?selftest=1): turn every ring to the
  // beam with the same slow steps a player uses, then run the whole
  // breathing cue, and report the outcome into the page.
  if (selftest) {
    const report = { ringsSettled: 0, breathDone: false, gapDegrees: [] };
    for (let index = 0; index < 3; index += 1) {
      let guard = 0;
      while (!state.puzzle.rings[index].settled && guard < 4000) {
        turnRing(state.puzzle, index, Math.sign(gapOffsetDegrees(state.puzzle.rings[index])) * -3, 1 / 10);
        guard += 1;
      }
    }
    report.ringsSettled = settledCount(state.puzzle);
    report.gapDegrees = state.puzzle.rings.map((ring) => gapOffsetDegrees(ring));
    startBreath(state.breath);
    let result = null;
    let guard = 0;
    while (result !== 'done' && guard < 4000) {
      result = updateBreath(state.breath, 1 / 10);
      guard += 1;
    }
    report.breathDone = state.breath.done;
    report.breathsDone = state.breath.breathsDone;
    elements.selftest.textContent = JSON.stringify(report);
    return;
  }

  // A screenshot state (?shot=start|mid|aligned|breath): paint one
  // fixed frame and stop, so the shot is the same every time.
  if (shotName) {
    const fixedTime = applyShot(state, shotName);
    elements.hint.textContent = shotHint(shotName);
    elements.dots.forEach((dot, index) => {
      dot.classList.toggle('settled', state.puzzle.rings[index].settled);
    });
    elements.breathText.textContent = shotName === 'breath' ? 'Breathe in…' : '';
    drawScene(ctx, state, fixedTime);
    return;
  }

  refreshHud(state, elements);

  function frame(now) {
    const dt = Math.min(0.05, (now - lastNow) / 1000);
    lastNow = now;
    timeSec += dt;
    if (state.phase === 'beam') {
      state.beamPause -= dt;
      if (state.beamPause <= 0) {
        state.phase = 'breath';
        startBreath(state.breath);
        refreshSound(state, audio, elements.soundButton);
        refreshHud(state, elements);
      }
    } else if (state.phase === 'breath') {
      const result = updateBreath(state.breath, dt);
      if (result === 'done') {
        state.phase = 'goodnight';
        refreshHud(state, elements);
      } else if (breathLabel(state.breath) !== elements.breathText.textContent) {
        refreshHud(state, elements);
      }
    }
    drawScene(ctx, state, timeSec);
    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);

  // Exposed for live testing only: the state and its slow turn.
  window.__lullock = { state: () => state, turnRing, gapOffsetDegrees };
}

document.addEventListener('DOMContentLoaded', bootGame);
