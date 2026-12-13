// The main play view: sky and weather over a layered sea, the drifting boat,
// the cast line and lure, swimming fish, fight tension, and the day HUD.
import { fightProgress, tensionBand } from '../angling/line-tension.js';
import { strikeWindowOpen } from '../angling/bite-timing.js';
import { paintFish } from '../render/fish-sprites.js';
import { PALETTE } from '../palette.js';

export const WATER_Y = 320;
export const WATER_BOTTOM = 720;
export const ZONE_EDGES = [0, 0.33, 0.62, 1.0];
const ZONE_NAMES = ['SHALLOWS', 'KELP REEF', 'OPEN DEEP'];

export function paintSea(ctx, run, timeMs) {
  const phase = run.clock ? run.clock.phase : 'dawn';
  paintSky(ctx, phase, timeMs);
  paintWater(ctx, timeMs);
  paintZoneBands(ctx, timeMs);
  paintDock(ctx, timeMs);

  for (const f of run.fish) {
    if (f.state !== 'hooked') paintFish(ctx, f, timeMs);
  }

  paintBoat(ctx, run, timeMs);
  paintLineAndLure(ctx, run, timeMs);

  if (run.casting && run.castPower > 0) {
    paintCastMeter(ctx, run.castPower);
    paintAimGuide(ctx, run);
  }
  if (run.fight) paintTensionMeter(ctx, run.fight);
  paintBitePrompt(ctx, run, timeMs);
  paintSplashList(ctx, run);
  paintHud(ctx, run);
  paintCenterMessage(ctx, run);
}

// ---- sky, weather, celestial bodies ----

function paintSky(ctx, phase, timeMs) {
  const [top, bottom] = PALETTE.sky[phase] || PALETTE.sky.noon;
  const grad = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  grad.addColorStop(0, top);
  grad.addColorStop(1, bottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, WATER_Y);

  if (phase === 'night') paintStars(ctx, timeMs);
  paintClouds(ctx, phase, timeMs);
  paintLuminaries(ctx, phase, timeMs);
  paintFarShore(ctx, phase);
}

function paintStars(ctx, timeMs) {
  ctx.save();
  for (let i = 0; i < 70; i++) {
    const sx = ((i * 173) % 1280);
    const sy = ((i * 97) % (WATER_Y - 80)) + 10;
    const tw = 0.35 + 0.3 * Math.sin(timeMs * 0.002 + i * 1.7);
    ctx.globalAlpha = Math.max(0.05, tw);
    ctx.fillStyle = '#efe8d8';
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.restore();
}

function paintClouds(ctx, phase, timeMs) {
  ctx.save();
  ctx.globalAlpha = phase === 'night' ? 0.16 : 0.5;
  ctx.fillStyle = phase === 'dusk' || phase === 'dawn' ? '#f6d8b8' : '#f2ede2';
  for (let i = 0; i < 5; i++) {
    const baseX = ((i * 311 + timeMs * 0.008 * (10 + i * 3)) % 1500) - 110;
    const baseY = 50 + ((i * 67) % 120);
    cloudBlob(ctx, baseX, baseY, 44 + (i % 3) * 16);
  }
  ctx.restore();
}

function cloudBlob(ctx, x, y, r) {
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 0.38, 0, 0, Math.PI * 2);
  ctx.ellipse(x + r * 0.6, y + 4, r * 0.6, r * 0.28, 0, 0, Math.PI * 2);
  ctx.ellipse(x - r * 0.55, y + 5, r * 0.5, r * 0.24, 0, 0, Math.PI * 2);
  ctx.fill();
}

function paintLuminaries(ctx, phase, timeMs) {
  const arc = (frac, yPeak) => {
    const x = 200 + frac * 880;
    const y = yPeak - Math.sin(frac * Math.PI) * 90;
    return [x, y];
  };
  if (phase === 'night' || phase === 'dusk') {
    const [mx, my] = arc(0.62, 190);
    ctx.save();
    ctx.fillStyle = '#e9e4d0';
    ctx.beginPath();
    ctx.arc(mx, my, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.15;
    ctx.beginPath();
    ctx.arc(mx, my, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  if (phase !== 'night') {
    const frac = phase === 'dawn' ? 0.15 : phase === 'morning' ? 0.42 : phase === 'noon' ? 0.5 : 0.86;
    const [sx, sy] = arc(frac, 220);
    ctx.save();
    ctx.fillStyle = phase === 'dusk' || phase === 'dawn' ? '#ffcf8a' : '#ffe9a8';
    ctx.beginPath();
    ctx.arc(sx, sy, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.14;
    ctx.beginPath();
    ctx.arc(sx, sy, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function paintFarShore(ctx, phase) {
  ctx.save();
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = phase === 'night' ? '#1c2233' : '#31465e';
  ctx.beginPath();
  ctx.moveTo(0, WATER_Y);
  ctx.lineTo(90, WATER_Y - 26);
  ctx.lineTo(210, WATER_Y - 12);
  ctx.lineTo(330, WATER_Y - 34);
  ctx.lineTo(430, WATER_Y - 8);
  ctx.lineTo(0, WATER_Y - 8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// ---- the water body ----

function paintWater(ctx, timeMs) {
  const grad = ctx.createLinearGradient(0, WATER_Y, 0, WATER_BOTTOM);
  grad.addColorStop(0, PALETTE.water.surface);
  grad.addColorStop(0.45, '#2f6ba6');
  grad.addColorStop(1, PALETTE.water.dark);
  ctx.fillStyle = grad;
  ctx.fillRect(0, WATER_Y, 1280, WATER_BOTTOM - WATER_Y);

  // animated surface crest lines
  ctx.save();
  ctx.strokeStyle = PALETTE.water.crest;
  ctx.lineWidth = 2;
  for (let row = 0; row < 3; row++) {
    ctx.globalAlpha = 0.5 - row * 0.14;
    ctx.beginPath();
    const y0 = WATER_Y + 6 + row * 14;
    for (let x = 0; x <= 1280; x += 16) {
      const y = y0 + Math.sin(x * 0.02 + timeMs * 0.0016 + row * 2.1) * 3;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();

  // light shafts sinking from the surface
  ctx.save();
  ctx.globalAlpha = 0.06;
  ctx.fillStyle = '#cfe8f5';
  for (let i = 0; i < 6; i++) {
    const bx = 120 + i * 190 + Math.sin(timeMs * 0.0004 + i) * 30;
    ctx.beginPath();
    ctx.moveTo(bx, WATER_Y + 10);
    ctx.lineTo(bx + 46, WATER_Y + 10);
    ctx.lineTo(bx + 120, WATER_BOTTOM);
    ctx.lineTo(bx + 30, WATER_BOTTOM);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function paintZoneBands(ctx, timeMs) {
  // depth tints that mark the three fishing zones
  const bands = [
    { x0: ZONE_EDGES[0] * 1280, x1: ZONE_EDGES[1] * 1280, color: 'rgba(88,184,208,0.20)' },
    { x0: ZONE_EDGES[1] * 1280, x1: ZONE_EDGES[2] * 1280, color: 'rgba(63,127,174,0.28)' },
    { x0: ZONE_EDGES[2] * 1280, x1: ZONE_EDGES[3] * 1280, color: 'rgba(18,35,58,0.45)' },
  ];
  ctx.save();
  for (const b of bands) {
    ctx.fillStyle = b.color;
    ctx.fillRect(b.x0, WATER_Y + 40, b.x1 - b.x0, WATER_BOTTOM - WATER_Y - 40);
  }
  ctx.restore();

  paintKelp(ctx, timeMs);

  // zone labels along the sea floor
  ctx.save();
  ctx.font = '600 13px monospace';
  ctx.textAlign = 'center';
  ctx.globalAlpha = 0.75;
  for (let i = 0; i < 3; i++) {
    const cx = ((ZONE_EDGES[i] + ZONE_EDGES[i + 1]) / 2) * 1280;
    ctx.fillStyle = 'rgba(232,228,216,0.85)';
    ctx.fillText(ZONE_NAMES[i], cx, WATER_BOTTOM - 14);
  }
  ctx.restore();
}

function paintKelp(ctx, timeMs) {
  ctx.save();
  ctx.strokeStyle = 'rgba(46,94,60,0.8)';
  ctx.lineWidth = 5;
  const x0 = ZONE_EDGES[1] * 1280;
  const x1 = ZONE_EDGES[2] * 1280;
  for (let i = 0; i < 9; i++) {
    const bx = x0 + ((i * 131) % (x1 - x0 - 40)) + 20;
    const sway = Math.sin(timeMs * 0.001 + i * 2.4) * 14;
    const h = 90 + (i % 4) * 30;
    ctx.beginPath();
    ctx.moveTo(bx, WATER_BOTTOM);
    ctx.quadraticCurveTo(bx + sway, WATER_BOTTOM - h * 0.6, bx + sway * 1.6, WATER_BOTTOM - h);
    ctx.stroke();
  }
  ctx.restore();
}

function paintDock(ctx, timeMs) {
  const dockX = 1150;
  ctx.save();
  ctx.fillStyle = '#4a3520';
  ctx.fillRect(dockX, WATER_Y + 26, 130, 10);
  ctx.fillStyle = '#2b2a26';
  ctx.fillRect(dockX + 6, WATER_Y + 36, 8, 26);
  ctx.fillRect(dockX + 60, WATER_Y + 36, 8, 26);
  ctx.fillRect(dockX + 116, WATER_Y + 36, 8, 26);
  // harbor shack
  ctx.fillStyle = '#5d4426';
  ctx.fillRect(dockX + 24, WATER_Y - 52, 84, 60);
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.moveTo(dockX + 16, WATER_Y - 52);
  ctx.lineTo(dockX + 66, WATER_Y - 84);
  ctx.lineTo(dockX + 116, WATER_Y - 52);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2c14e';
  ctx.globalAlpha = 0.85;
  ctx.fillRect(dockX + 52, WATER_Y - 40, 26, 22);
  ctx.restore();
  ctx.save();
  ctx.font = '600 11px monospace';
  ctx.fillStyle = '#efe8d8';
  ctx.textAlign = 'center';
  ctx.globalAlpha = 0.8;
  ctx.fillText('HARBOR', dockX + 62, WATER_Y + 74);
  ctx.restore();
}

// ---- boat, angler, rod ----

export function boatScreenX(run, timeMs) {
  return run.boat.x * 1180 + 60 + boatBobOffset(run.boat, timeMs);
}

function boatBobOffset(boat, timeMs) {
  return Math.sin(boat.bobPhase * 2 + timeMs * 0.001) * 3;
}

function paintBoat(ctx, run, timeMs) {
  const bx = boatScreenX(run, timeMs);
  const by = WATER_Y + 4;
  const bob = Math.sin(timeMs * 0.0016) * 2;

  ctx.save();
  ctx.translate(bx, by + bob);
  // hull
  ctx.fillStyle = PALETTE.boat.hull;
  ctx.beginPath();
  ctx.moveTo(-42, -14);
  ctx.quadraticCurveTo(-46, 6, -28, 8);
  ctx.lineTo(30, 8);
  ctx.quadraticCurveTo(50, 4, 44, -14);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.boat.trim;
  ctx.fillRect(-42, -18, 86, 6);
  // angler
  ctx.fillStyle = '#3a3f4d';
  ctx.fillRect(-2, -40, 10, 24);
  ctx.beginPath();
  ctx.arc(3, -45, 6, 0, Math.PI * 2);
  ctx.fill();
  // rod bending toward the cast side
  ctx.strokeStyle = PALETTE.boat.rod;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(6, -38);
  const tipBend = run.fight ? 16 + Math.sin(timeMs * 0.02) * 5 : 6;
  ctx.quadraticCurveTo(26, -52, 44, -46 + tipBend * 0.3);
  ctx.stroke();
  ctx.restore();
}

export function rodTipPosition(run, timeMs) {
  const tipBend = run.fight ? 14 : 0;
  return [boatScreenX(run, timeMs || 0) + 44, WATER_Y - 46 + tipBend * 0.3];
}

export function lureScreenPosition(run, timeMs) {
  if (!run.lure) return null;
  const lure = run.lure;
  if (!lure.floating) {
    return [lure.x * 1280, lure.y];
  }
  const bob = Math.sin(timeMs * 0.004) * 2;
  return [lure.x * 1280, WATER_Y + 14 + bob];
}

// ---- line, lure, hooked fish ----

function paintLineAndLure(ctx, run, timeMs) {
  const rodTip = rodTipPosition(run, timeMs);
  const lurePos = lureScreenPosition(run, timeMs);

  if (run.lure && lurePos) {
    const [lx, ly] = lurePos;
    const sag = run.fight ? 10 : 34 + Math.sin(timeMs * 0.002) * 4;
    ctx.save();
    ctx.strokeStyle = PALETTE.boat.line;
    ctx.lineWidth = run.fight ? 2.5 : 1.5;
    ctx.beginPath();
    ctx.moveTo(rodTip[0], rodTip[1]);
    ctx.quadraticCurveTo((rodTip[0] + lx) / 2, Math.max(rodTip[1], ly) - sag * 0.2 + sag, lx, ly);
    ctx.stroke();
    ctx.restore();

    // lure: float ring at the surface + hook below when floating
    if (run.lure.floating) {
      ctx.save();
      ctx.fillStyle = '#e06060';
      ctx.beginPath();
      ctx.arc(lx, ly, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(232,228,216,0.7)';
      ctx.beginPath();
      ctx.arc(lx, ly, 9 + Math.sin(timeMs * 0.005) * 2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else {
      ctx.save();
      ctx.fillStyle = PALETTE.boat.lure;
      ctx.beginPath();
      ctx.arc(lx, ly, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (run.fight) {
      const hooked = run.fish.find(f => f.state === 'hooked');
      if (hooked) {
        const t = fightProgress(run.fight);
        const fx = lx + (rodTip[0] - lx) * t * 0.9;
        const fy = ly + (rodTip[1] - ly) * t * 0.9;
        const thrash = { ...hooked, x: fx / 1280, y: fy };
        paintFish(ctx, thrash, timeMs, true);
      }
    }
  } else {
    // idle line hanging from the rod
    ctx.save();
    ctx.strokeStyle = 'rgba(232,228,216,0.55)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(rodTip[0], rodTip[1]);
    ctx.quadraticCurveTo(rodTip[0] + 6, WATER_Y - 10, rodTip[0] + 2, WATER_Y + 10);
    ctx.stroke();
    ctx.restore();
  }
}

// ---- meters, prompts, effects, HUD ----

function paintCastMeter(ctx, power) {
  const x = 90, y = 660, w = 260, h = 16;
  ctx.save();
  ctx.fillStyle = 'rgba(20,26,44,0.85)';
  roundRect(ctx, x - 8, y - 22, w + 16, h + 30, 6);
  ctx.fill();
  ctx.fillStyle = '#404040';
  roundRect(ctx, x, y, w, h, 4);
  ctx.fill();
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#35d0c0');
  grad.addColorStop(0.7, '#f2c14e');
  grad.addColorStop(1, '#e06060');
  ctx.fillStyle = grad;
  roundRect(ctx, x, y, w * power, h, 4);
  ctx.fill();
  ctx.fillStyle = '#efe8d8';
  ctx.font = '600 11px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('CAST POWER', x, y - 8);
  ctx.restore();
}

function paintAimGuide(ctx, run) {
  // dotted arc hinting where the cast will fly
  ctx.save();
  ctx.strokeStyle = 'rgba(232,228,216,0.35)';
  ctx.setLineDash([4, 6]);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 0, 0, 0);
  ctx.stroke();
  ctx.restore();
}

function paintTensionMeter(ctx, fight) {
  const x = 490, y = 660, w = 300, h = 16;
  const t = fight.tension;
  const progress = fightProgress(fight);
  ctx.save();
  ctx.fillStyle = 'rgba(20,26,44,0.85)';
  roundRect(ctx, x - 8, y - 34, w + 16, h + 44, 6);
  ctx.fill();
  ctx.fillStyle = '#404040';
  roundRect(ctx, x, y, w, h, 4);
  ctx.fill();
  // green safe band, red snap zone
  ctx.fillStyle = 'rgba(53,208,192,0.45)';
  ctx.fillRect(x + w * 0.35, y, w * 0.4, h);
  ctx.fillStyle = 'rgba(224,96,96,0.5)';
  ctx.fillRect(x + w * 0.95, y, w * 0.05, h);
  // tension needle
  ctx.fillStyle = tensionBand(t) === 'snap' ? '#e06060' : '#efe8d8';
  ctx.fillRect(x + w * Math.min(1, t) - 2, y - 4, 4, h + 8);
  // landing progress bar beneath
  ctx.fillStyle = '#2b3350';
  ctx.fillRect(x, y + h + 6, w, 6);
  ctx.fillStyle = '#f2c14e';
  ctx.fillRect(x, y + h + 6, w * progress, 6);
  ctx.fillStyle = '#efe8d8';
  ctx.font = '600 11px monospace';
  ctx.textAlign = 'left';
  ctx.fillText('LINE TENSION  (hold to reel)', x, y - 8);
  ctx.restore();
}

function paintBitePrompt(ctx, run, timeMs) {
  if (!run.biteCycle) return;
  if (strikeWindowOpen(run.biteCycle)) {
    const blink = Math.sin(timeMs * 0.02) > -0.3;
    if (blink) {
      ctx.save();
      ctx.fillStyle = '#e06060';
      ctx.font = '700 26px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('STRIKE!', 640, 210);
      ctx.restore();
    }
  } else {
    const events = run.biteCycle.events || [];
    const current = events[run.biteCycle.currentIdx];
    if (current && current.kind === 'nibble') {
      ctx.save();
      ctx.fillStyle = 'rgba(232,228,216,0.8)';
      ctx.font = '600 16px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('. . . nibble . . .', 640, 210);
      ctx.restore();
    }
  }
}

function paintSplashList(ctx, run) {
  const list = run.splashList || [];
  ctx.save();
  ctx.strokeStyle = 'rgba(232,228,216,0.8)';
  ctx.fillStyle = 'rgba(232,228,216,0.6)';
  for (const s of list) {
    const k = s.life ? s.age / s.life : 1;
    ctx.globalAlpha = Math.max(0, 1 - k);
    ctx.beginPath();
    ctx.arc(s.x, s.y, 6 + k * 26, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  const pops = run.coinPopList || [];
  ctx.save();
  ctx.font = '700 16px monospace';
  ctx.textAlign = 'center';
  for (const c of pops) {
    ctx.globalAlpha = Math.max(0, 1 - c.age / c.life);
    ctx.fillStyle = '#f2c14e';
    ctx.fillText(c.text, c.x, c.y);
  }
  ctx.restore();
}

function paintHud(ctx, run) {
  const phase = run.clock ? run.clock.phase : 'dawn';
  const catches = run.ledger ? run.ledger.dayCount : 0;
  ctx.save();
  ctx.fillStyle = 'rgba(20,26,44,0.85)';
  roundRect(ctx, 14, 14, 236, 66, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(232,228,216,0.25)';
  ctx.stroke();

  ctx.fillStyle = '#f2c14e';
  ctx.font = '700 18px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(run.coins + ' coins', 28, 40);

  ctx.fillStyle = '#efe8d8';
  ctx.font = '600 12px monospace';
  ctx.fillText('Day ' + run.day + '  ·  ' + phase.toUpperCase(), 28, 62);
  ctx.fillText(catches + ' caught today', 130, 62);

  ctx.font = '500 11px monospace';
  ctx.fillStyle = 'rgba(232,228,216,0.65)';
  ctx.textAlign = 'right';
  ctx.fillText('A/D move · S anchor · hold LMB cast', 1266, 26);
  ctx.fillText('click/SPACE strike · hold reel · L ledger', 1266, 44);
  ctx.fillText('E shop at harbor', 1266, 62);
  ctx.restore();
}

function paintCenterMessage(ctx, run) {
  if (run.lastMessage) {
    ctx.save();
    ctx.fillStyle = '#e06060';
    ctx.font = '700 22px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(run.lastMessage, 640, 250);
    ctx.restore();
  }
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
