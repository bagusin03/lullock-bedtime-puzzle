// Lullock's sound: a soft synth lullaby, made here with WebAudio,
// nothing recorded, nothing fetched. A low pad hums underneath and a
// slow pentatonic line plucks one note at a time. The volume follows
// the dim curve, so the night quiets as it darkens.
import { LULLABY_NOTES, NOTE_EVERY_SEC, PAD_CHORD_HZ } from './config.js';

export function createLullabyAudio() {
  return {
    context: null,
    master: null,
    padGain: null,
    pluckGain: null,
    started: false,
    muted: false,
    volume: 1,
    noteIndex: 0,
    nextNoteAt: 0,
    noteScheduler: null,
  };
}

function ensureContext(audio) {
  if (audio.context) return true;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return false;
  audio.context = new AudioContextClass();
  audio.master = audio.context.createGain();
  audio.master.gain.value = 0;
  audio.master.connect(audio.context.destination);
  audio.padGain = audio.context.createGain();
  audio.padGain.gain.value = 0.05;
  audio.padGain.connect(audio.master);
  audio.pluckGain = audio.context.createGain();
  audio.pluckGain.gain.value = 0.16;
  audio.pluckGain.connect(audio.master);
  return true;
}

function startPad(audio) {
  const now = audio.context.currentTime;
  for (const frequency of PAD_CHORD_HZ) {
    const oscillator = audio.context.createOscillator();
    oscillator.type = 'sine';
    oscillator.frequency.value = frequency;
    oscillator.detune.value = (Math.random() - 0.5) * 4;
    const gain = audio.context.createGain();
    gain.gain.value = 0.25;
    oscillator.connect(gain);
    gain.connect(audio.padGain);
    oscillator.start(now);
  }
}

function pluckNote(audio, frequency) {
  const now = audio.context.currentTime;
  const oscillator = audio.context.createOscillator();
  oscillator.type = 'sine';
  oscillator.frequency.value = frequency;
  const gain = audio.context.createGain();
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(1, now + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 2.2);
  oscillator.connect(gain);
  gain.connect(audio.pluckGain);
  oscillator.start(now);
  oscillator.stop(now + 2.4);
}

// Begin the lullaby. Browsers ask for a gesture first, so call this
// from the player's first pointer or key press.
export function startLullaby(audio) {
  if (audio.started || !ensureContext(audio)) return;
  audio.started = true;
  audio.context.resume();
  startPad(audio);
  audio.nextNoteAt = audio.context.currentTime + 0.4;
  audio.noteScheduler = window.setInterval(() => {
    if (audio.muted || !audio.context) return;
    const now = audio.context.currentTime;
    if (now < audio.nextNoteAt) return;
    pluckNote(audio, LULLABY_NOTES[audio.noteIndex % LULLABY_NOTES.length]);
    audio.noteIndex += 1;
    audio.nextNoteAt = now + NOTE_EVERY_SEC;
  }, 200);
  setLullabyVolume(audio, audio.volume);
}

// Ease the master volume toward a level (0 to 1). Called as rings
// settle, so the music quiets with the light.
export function setLullabyVolume(audio, level) {
  audio.volume = level;
  if (!audio.context || !audio.master) return;
  const target = audio.muted ? 0 : 0.5 * level;
  audio.master.gain.setTargetAtTime(target, audio.context.currentTime, 1.2);
}

export function setLullabyMuted(audio, muted) {
  audio.muted = muted;
  setLullabyVolume(audio, audio.volume);
}

// A soft two-note chime when a ring settles onto the beam.
export function playSettleChime(audio) {
  if (!audio.context || audio.muted) return;
  const now = audio.context.currentTime;
  for (const [offset, frequency] of [[0, 659.25], [0.18, 783.99]]) {
    const oscillator = audio.context.createOscillator();
    oscillator.type = 'sine';
    oscillator.frequency.value = frequency;
    const gain = audio.context.createGain();
    gain.gain.setValueAtTime(0, now + offset);
    gain.gain.linearRampToValueAtTime(0.5, now + offset + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 1.6);
    oscillator.connect(gain);
    gain.connect(audio.pluckGain);
    oscillator.start(now + offset);
    oscillator.stop(now + offset + 1.8);
  }
}
