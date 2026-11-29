// Drawing the night: sky, stars, cottage, moon, rings, the beam and
// the breathing circle. One file, one job: everything the player sees
// on the canvas is painted here, from the game state.
import {
  BEAM_ANGLE,
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  CENTER,
  MOON_RADIUS,
  PALETTE,
  RING_RADII,
  RING_WIDTH,
} from './config.js';
import { createSeededRandom } from './random.js';
import { breathFullness } from './breath.js';
import { brightnessFor, dimOverlayAlpha } from './dim.js';
import { gapOffsetDegrees } from './puzzle.js';

const STAR_COUNT = 110;

function buildStars() {
  const random = createSeededRandom(20261128);
  const stars = [];
  for (let i = 0; i < STAR_COUNT; i += 1) {
    stars.push({
      x: random() * CANVAS_WIDTH,
      y: random() * CANVAS_HEIGHT * 0.62,
      radius: 0.6 + random() * 1.5,
      phase: random() * Math.PI * 2,
      speed: 0.15 + random() * 0.25,
    });
  }
  return stars;
}

const STARS = buildStars();

function drawSky(ctx, brightness, timeSec) {
  const gradient = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
  gradient.addColorStop(0, PALETTE.skyTop);
  gradient.addColorStop(0.55, PALETTE.skyMid);
  gradient.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  for (const star of STARS) {
    const twinkle = 0.55 + 0.45 * Math.sin(timeSec * star.speed + star.phase);
    ctx.globalAlpha = twinkle * brightness;
    ctx.fillStyle = PALETTE.star;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawCottage(ctx, brightness) {
  // A small sleeping cottage at the foot of the hill; its window
  // glows warm and dims with the rest of the night.
  const baseY = 668;
  ctx.fillStyle = PALETTE.cottage;
  ctx.beginPath();
  ctx.moveTo(150, baseY);
  ctx.lineTo(150, 606);
  ctx.lineTo(205, 572);
  ctx.lineTo(260, 606);
  ctx.lineTo(260, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 0.9 * brightness;
  ctx.fillStyle = PALETTE.windowLit;
  ctx.fillRect(192, 612, 26, 30);
  ctx.globalAlpha = 1;
  // A low hill the cottage rests on.
  ctx.fillStyle = '#1a2040';
  ctx.beginPath();
  ctx.moveTo(0, 690);
  ctx.quadraticCurveTo(640, 640, 1280, 690);
  ctx.lineTo(1280, 720);
  ctx.lineTo(0, 720);
  ctx.closePath();
  ctx.fill();
}

function drawMoon(ctx, brightness) {
  ctx.save();
  ctx.globalAlpha = brightness;
  const halo = ctx.createRadialGradient(
    CENTER.x, CENTER.y, MOON_RADIUS * 0.4,
    CENTER.x, CENTER.y, MOON_RADIUS * 2.1,
  );
  halo.addColorStop(0, PALETTE.moonHalo);
  halo.addColorStop(1, 'rgba(247, 239, 218, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(CENTER.x, CENTER.y, MOON_RADIUS * 2.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(CENTER.x, CENTER.y, MOON_RADIUS, 0, Math.PI * 2);
  ctx.fill();
  // Soft craters, barely there — each its own circle.
  ctx.fillStyle = 'rgba(190, 175, 140, 0.35)';
  for (const [dx, dy, radius] of [[-28, -18, 13], [24, 26, 9], [30, -34, 7]]) {
    ctx.beginPath();
    ctx.arc(CENTER.x + dx, CENTER.y + dy, radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawBeam(ctx, settled, brightness) {
  if (settled < 3) return;
  // The whole beam: a soft column of light from the moon to the
  // sleeping star above, once every ring rests on it.
  const gradient = ctx.createLinearGradient(CENTER.x, CENTER.y - MOON_RADIUS, CENTER.x, 60);
  gradient.addColorStop(0, 'rgba(236, 217, 162, 0.85)');
  gradient.addColorStop(1, 'rgba(236, 217, 162, 0.05)');
  ctx.save();
  ctx.globalAlpha = brightness;
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.moveTo(CENTER.x - 16, CENTER.y - MOON_RADIUS + 6);
  ctx.lineTo(CENTER.x + 16, CENTER.y - MOON_RADIUS + 6);
  ctx.lineTo(CENTER.x + 44, 62);
  ctx.lineTo(CENTER.x - 44, 62);
  ctx.closePath();
  ctx.fill();
  // The sleeping star the beam reaches.
  ctx.fillStyle = PALETTE.beam;
  ctx.beginPath();
  ctx.arc(CENTER.x, 56, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawRings(ctx, puzzle, brightness) {
  for (const ring of puzzle.rings) {
    const isSelected = puzzle.selected === ring.index;
    ctx.save();
    ctx.globalAlpha = brightness;
    ctx.lineWidth = RING_WIDTH;
    ctx.strokeStyle = ring.settled ? PALETTE.ringSettled : PALETTE.ringColors[ring.index];
    ctx.shadowBlur = ring.settled ? 22 : isSelected ? 14 : 6;
    ctx.shadowColor = ring.settled ? PALETTE.beam : PALETTE.ringColors[ring.index];
    // The ring itself, with one bright gap where the beam passes.
    ctx.beginPath();
    ctx.arc(CENTER.x, CENTER.y, ring.radius, 0, Math.PI * 2);
    ctx.stroke();
    // Cut the gap back out: a short arc of sky colour, then a glow.
    const gapHalf = 0.16;
    ctx.shadowBlur = 0;
    ctx.strokeStyle = PALETTE.skyMid;
    ctx.lineWidth = RING_WIDTH + 2;
    ctx.beginPath();
    ctx.arc(CENTER.x, CENTER.y, ring.radius, ring.gapAngle - gapHalf, ring.gapAngle + gapHalf);
    ctx.stroke();
    ctx.strokeStyle = ring.settled ? PALETTE.beam : '#f3ead0';
    ctx.lineWidth = 5;
    ctx.shadowBlur = 12;
    ctx.shadowColor = PALETTE.beam;
    ctx.beginPath();
    ctx.arc(CENTER.x, CENTER.y, ring.radius, ring.gapAngle - gapHalf, ring.gapAngle + gapHalf);
    ctx.stroke();
    // Small star marks on each ring, so the turn is easy to follow.
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(239, 234, 246, 0.75)';
    for (let k = 0; k < 5; k += 1) {
      const angle = ring.gapAngle + Math.PI + (k - 2) * 0.42;
      const x = CENTER.x + Math.cos(angle) * ring.radius;
      const y = CENTER.y + Math.sin(angle) * ring.radius;
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    if (isSelected && !ring.settled) {
      ctx.strokeStyle = 'rgba(239, 234, 246, 0.55)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 8]);
      ctx.beginPath();
      ctx.arc(CENTER.x, CENTER.y, ring.radius + 24, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
  }
  // The beam hint: a faint marker at the top, where gaps belong.
  ctx.save();
  ctx.globalAlpha = 0.5 * brightness;
  ctx.fillStyle = PALETTE.beam;
  ctx.beginPath();
  ctx.arc(CENTER.x, CENTER.y - RING_RADII[2] - 34, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBreathCircle(ctx, breath, brightness) {
  if (!breath.active) return;
  const fullness = breathFullness(breath);
  const radius = 46 + fullness * 58;
  ctx.save();
  ctx.globalAlpha = 0.5 + fullness * 0.4;
  ctx.strokeStyle = PALETTE.moon;
  ctx.lineWidth = 3;
  ctx.shadowBlur = 24;
  ctx.shadowColor = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(CENTER.x, CENTER.y, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

// Paint one frame. `state` carries puzzle, breath and phase.
export function drawScene(ctx, state, timeSec) {
  const settled = state.puzzle.rings.filter((ring) => ring.settled).length;
  const breathing = state.breath.active || state.phase === 'goodnight';
  const brightness = brightnessFor(settled, breathing);
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  drawSky(ctx, brightness, timeSec);
  drawCottage(ctx, brightness);
  drawMoon(ctx, brightness);
  drawRings(ctx, state.puzzle, brightness);
  // The night itself, deepening as rings settle.
  const overlay = dimOverlayAlpha(settled, breathing);
  if (overlay > 0) {
    ctx.fillStyle = PALETTE.dimOverlay;
    ctx.globalAlpha = overlay;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.globalAlpha = 1;
  }
  // The beam and the breathing circle shine through the dark, so the
  // end of the session stays readable even at its dimmest.
  drawBeam(ctx, settled, brightness);
  drawBreathCircle(ctx, state.breath, brightness);
  // During the breathing cue the moon stays softly lit through the dark.
  if (breathing) {
    ctx.save();
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = PALETTE.moon;
    ctx.beginPath();
    ctx.arc(CENTER.x, CENTER.y, MOON_RADIUS * 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
