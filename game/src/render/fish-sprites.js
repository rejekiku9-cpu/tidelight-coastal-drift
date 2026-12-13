// Procedural fish bodies: one silhouette per family, colored by family,
// with tail flap, eye, and interest/hooked states. Coordinates: fish.x is a
// 0..1 fraction of the 1280-wide sea, fish.y a 0..1 depth fraction.
import { WATER_Y, WATER_BOTTOM } from '../screens/sea-screen.js';

const FAMILY_COLORS = {
  sardine: '#b8c8d8',
  mackerel: '#5aa06a',
  carp: '#e08030',
  snapper: '#d05050',
  bluefin: '#3560a0',
  eel: '#6a7a50',
  monkfish: '#8b7355',
  tuna: '#4a86c8',
  flounder: '#d0b080',
  wrasse: '#4da68a',
  ray: '#7a5a9a',
};

const FAMILY_BUILD = {
  sardine: paintFusiform,
  mackerel: paintStriped,
  carp: paintRoundBody,
  snapper: paintDeepBody,
  bluefin: paintFusiform,
  eel: paintSerpentine,
  monkfish: paintRoundBody,
  tuna: paintFusiform,
  flounder: paintFlatBody,
  wrasse: paintDeepBody,
  ray: paintRayBody,
};

export function fishScreenPos(fish) {
  return [
    fish.x * 1280,
    WATER_Y + 40 + fish.y * (WATER_BOTTOM - WATER_Y - 90),
  ];
}

export function paintFish(ctx, fish, timeMs, thrashing) {
  const color = FAMILY_COLORS[fish.family] || '#b8c8d8';
  const [x, y] = fishScreenPos(fish);
  const size = (fish.size || 0.8) * 14;
  const facing = (fish.vx || 0) < 0 ? -1 : 1;
  const flap = Math.sin(timeMs * 0.008 + (fish.wigglePhase || 0)) * 0.35;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  if (thrashing) ctx.rotate(Math.sin(timeMs * 0.03) * 0.5);

  if (fish.state === 'interested') {
    ctx.save();
    ctx.globalAlpha = 0.35 + 0.15 * Math.sin(timeMs * 0.01);
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(0, 0, size * 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.fillStyle = color;
  (FAMILY_BUILD[fish.family] || paintFusiform)(ctx, size, flap, color);

  // eye
  ctx.fillStyle = '#10131f';
  ctx.beginPath();
  ctx.arc(size * 0.55, -size * 0.15, Math.max(1.4, size * 0.11), 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function tail(ctx, size, flap, color) {
  ctx.save();
  ctx.translate(-size * 0.9, 0);
  ctx.rotate(flap * 0.6);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-size * 0.55, -size * 0.45);
  ctx.lineTo(-size * 0.4, 0);
  ctx.lineTo(-size * 0.55, size * 0.45);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function dorsal(ctx, size, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-size * 0.2, -size * 0.42);
  ctx.lineTo(size * 0.05, -size * 0.75);
  ctx.lineTo(size * 0.3, -size * 0.4);
  ctx.closePath();
  ctx.fill();
}

function paintFusiform(ctx, size, flap, color) {
  ctx.beginPath();
  ctx.ellipse(0, 0, size, size * 0.36, 0, 0, Math.PI * 2);
  ctx.fill();
  dorsal(ctx, size, shade(color, -14));
  tail(ctx, size, flap, shade(color, -8));
}

function paintStriped(ctx, size, flap, color) {
  paintFusiform(ctx, size, flap, color);
  ctx.save();
  ctx.strokeStyle = 'rgba(16,19,31,0.45)';
  ctx.lineWidth = Math.max(1, size * 0.07);
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(i * size * 0.28, -size * 0.3);
    ctx.lineTo(i * size * 0.22, size * 0.28);
    ctx.stroke();
  }
  ctx.restore();
}

function paintRoundBody(ctx, size, flap, color) {
  ctx.beginPath();
  ctx.ellipse(0, 0, size * 0.85, size * 0.55, 0, 0, Math.PI * 2);
  ctx.fill();
  dorsal(ctx, size, shade(color, -14));
  tail(ctx, size * 0.9, flap, shade(color, -8));
}

function paintDeepBody(ctx, size, flap, color) {
  ctx.beginPath();
  ctx.ellipse(0, 0, size * 0.8, size * 0.52, 0, 0, Math.PI * 2);
  ctx.fill();
  dorsal(ctx, size, shade(color, -18));
  ctx.fillStyle = shade(color, -18);
  ctx.beginPath();
  ctx.moveTo(size * 0.1, size * 0.4);
  ctx.lineTo(-size * 0.1, size * 0.7);
  ctx.lineTo(-size * 0.3, size * 0.38);
  ctx.closePath();
  ctx.fill();
  tail(ctx, size * 0.85, flap, shade(color, -8));
}

function paintSerpentine(ctx, size, flap, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = size * 0.22;
  ctx.beginPath();
  ctx.moveTo(size, 0);
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    ctx.lineTo(size - t * size * 1.9, Math.sin(t * 5 + flap * 2) * size * 0.22);
  }
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-size * 1.05, Math.sin(flap * 2) * size * 0.2);
  ctx.lineTo(-size * 1.35, Math.sin(flap * 2) * size * 0.3 - size * 0.2);
  ctx.lineTo(-size * 1.3, Math.sin(flap * 2) * size * 0.3 + size * 0.2);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function paintFlatBody(ctx, size, flap, color) {
  ctx.beginPath();
  ctx.ellipse(0, 0, size * 0.95, size * 0.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = shade(color, -18);
  ctx.beginPath();
  ctx.ellipse(size * 0.2, -size * 0.05, size * 0.4, size * 0.2, 0, 0, Math.PI * 2);
  ctx.fill();
  tail(ctx, size * 0.7, flap, shade(color, -8));
}

function paintRayBody(ctx, size, flap, color) {
  const wing = Math.sin(flap * 1.4) * 0.2;
  ctx.beginPath();
  ctx.moveTo(size * 1.05, 0);
  ctx.quadraticCurveTo(0, -size * (0.85 + wing), -size * 0.9, -size * 0.1);
  ctx.quadraticCurveTo(0, size * 0.15, size * 1.05, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = shade(color, -20);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(size * 0.2, 0);
  ctx.lineTo(-size * 0.5, -size * 0.15);
  ctx.stroke();
  tail(ctx, size * 0.5, flap, shade(color, -8));
}

// lighten/darken a hex color by a fixed amount
function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, ((n >> 16) & 255) + amt));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
  const b = Math.max(0, Math.min(255, (n & 255) + amt));
  return '#' + ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0');
}
