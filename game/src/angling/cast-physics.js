// The cast: a projectile arc from the rod tip to the water, then drift while
// floating. lure.x is a 0..1 fraction of the 1280px sea; lure.y is screen px.
import { WATER_Y } from '../screens/sea-screen.js';

export function startCast(power, aimX, aimY, boatRodTip) {
  const [rx, ry] = boatRodTip;
  return {
    x: rx / 1280,
    y: ry,
    vx: (aimX * 0.5 + 0.2) * power * 0.8, // normalized sea-widths per second, biased away from the boat
    vy: -Math.abs(aimY) * power * 260 - 120,
    floating: false,
    splash: false,
  };
}

export function stepCastProjectile(lure, dtMs, waterY) {
  if (lure.floating) return null;
  const surface = waterY || WATER_Y;
  lure.vy += 480 * dtMs * 0.001;
  lure.vx *= 0.995;
  lure.vy *= 0.995;
  lure.x += lure.vx * dtMs * 0.001;
  lure.y += lure.vy * dtMs * 0.001;
  if (lure.y >= surface + 12) {
    lure.y = surface + 12;
    lure.floating = true;
    lure.splash = true;
    return { splash: true, x: lure.x * 1280, y: surface };
  }
  return null;
}

export function lureDrift(lure, dtMs) {
  if (lure.floating) {
    // slow current: about 4 screen px per second in sea-fraction units
    lure.x += (4 / 1280) * dtMs * 0.001;
  }
}
