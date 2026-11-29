// Lullock tuning: palette, geometry, pacing and the lullaby notes.
// One file, one job: every number the game plays by lives here.
export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;

export const CENTER = { x: 640, y: 350 };
export const MOON_RADIUS = 92;
export const RING_RADII = [148, 204, 260];
export const RING_WIDTH = 26;

// The beam points straight up: every ring's gap must rest here.
export const BEAM_ANGLE = -Math.PI / 2;

// Start gaps, in degrees away from the beam. Each ring begins elsewhere.
export const START_GAP_DEGREES = [140, -75, 95];

// A ring turns at most this fast, so nothing ever spins or rushes.
export const MAX_TURN_DEG_PER_SEC = 28;

// Within this many degrees of the beam a ring settles on its own.
export const SNAP_DEGREES = 6;

// How much darker and quieter the night gets per settled ring.
export const DIM_PER_RING = 0.16;
export const QUIET_PER_RING = 0.22;
export const BREATH_EXTRA_DIM = 0.12;

// Breathing cue: slow breaths in and out, three of them.
export const BREATH_IN_SEC = 4;
export const BREATH_OUT_SEC = 4;
export const BREATH_COUNT = 3;

// Dusk palette: low contrast, warm where the light lives.
export const PALETTE = {
  skyTop: '#1d2447',
  skyMid: '#39457c',
  skyLow: '#6d6fa6',
  star: '#e8e4f5',
  moon: '#f7efda',
  moonHalo: 'rgba(247, 239, 218, 0.16)',
  beam: '#ecd9a2',
  ringColors: ['#a9b4dd', '#d3a7b8', '#a8c4a4'],
  ringSettled: '#e8d5a0',
  cottage: '#232a4a',
  windowLit: '#f2d491',
  text: '#efeaf6',
  textSoft: '#b9bdd8',
  dimOverlay: '#0a0d24',
};

// The lullaby: a slow pentatonic line, one soft pluck at a time.
// Frequencies in Hz (C major pentatonic, middle register).
export const LULLABY_NOTES = [
  523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 440.0,
  523.25, 659.25, 783.99, 880.0, 783.99, 659.25, 587.33, 523.25,
];
export const NOTE_EVERY_SEC = 2.4;
export const PAD_CHORD_HZ = [130.81, 164.81, 196.0, 246.94];
