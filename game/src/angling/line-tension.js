// The fight: pump the reel (hold) and let line out (release) to keep the
// tension needle inside the green band until the fish is at the boat.
import { BALANCE } from '../config/balance.js';

export function createFight(fish, rod, line) {
  const speciesPull = fish.fightPull !== undefined ? fish.fightPull : 0.5;
  return {
    tension: 0.45,
    fishStamina: 1,
    fish,
    lineLength: 1.0,
    elapsed: 0,
    pullTimer: 0,
    pulling: false,
    speciesPull,
  };
}

export function updateFight(fight, reeling, dtMs) {
  if (!fight) return;
  const s = dtMs * 0.001;
  fight.elapsed += dtMs;

  // fish surges: periodic pulls with a random jitter; the angler should give
  // line while the fish pulls and reel while it rests
  fight.pullTimer -= dtMs;
  if (fight.pullTimer <= 0) {
    fight.pulling = !fight.pulling;
    fight.pullTimer = fight.pulling
      ? 450 + Math.random() * 750
      : 700 + Math.random() * 900;
  }

  if (fight.pulling) {
    fight.tension += (0.22 + 0.22 * fight.speciesPull) * s;
    if (reeling) fight.tension += 0.12 * s;
  } else {
    fight.tension -= (reeling ? 0.16 : 0.1) * s;
  }
  if (reeling) {
    fight.lineLength -= (fight.pulling ? 0.05 : 0.35) * s;
  } else {
    fight.tension -= 0.05 * s;
    fight.lineLength += (fight.pulling ? 0.08 : 0.04) * s;
  }

  fight.tension = Math.max(0, Math.min(1, fight.tension));
  fight.lineLength = Math.max(0.0, Math.min(1, fight.lineLength));

  // stamina drains while the angler fights the fish, faster at high tension
  if (reeling) fight.fishStamina -= 0.045 * s;
  if (fight.tension > 0.75) fight.fishStamina -= 0.07 * s;
  fight.fishStamina = Math.max(0, fight.fishStamina);
}

export function tensionBand(t) {
  if (t >= 0.95) return 'snap';
  if (t < 0.35 || t > 0.75) return 'danger';
  return 'safe';
}

export function fightOutcome(fight) {
  if (!fight) return 'ongoing';
  if (fight.tension >= 0.95) return 'snapped';
  if (fight.lineLength <= 0.06) return 'landed';
  if (fight.fishStamina <= 0 && fight.tension < 0.5) return 'escaped';
  return 'ongoing';
}

export function fightProgress(fight) {
  if (!fight) return 0;
  return 1 - fight.lineLength;
}
