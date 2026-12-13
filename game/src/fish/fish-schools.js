// Fish schools: spawning per zone, wandering with wiggle, and the interest
// behaviour that brings a fish up to a floating lure so the bite cycle can run.
import { FISH_CATALOG } from './fish-catalog.js';

let fishIdCounter = 0;

export function spawnSchool(zone, phase, rng, count, fishCatalog) {
  const catalog = fishCatalog || FISH_CATALOG;
  const fish = [];
  const zoneFish = zone.fishTable || [];
  const countMin = Math.floor(count * 0.8);
  const countMax = Math.ceil(count * 1.2);
  const actualCount = rng ? rng.range(countMin, countMax) : count;
  const rngOrRandom = (a, b) => (rng ? rng.range(a, b) : a + Math.random() * (b - a));

  for (let i = 0; i < actualCount; i++) {
    const entry = zoneFish[rng ? rng.int(zoneFish.length) : Math.floor(Math.random() * zoneFish.length)] || { speciesId: catalog[0].id, weight: 1 };
    const species = FISH_CATALOG.find(f => f.id === entry.speciesId) || catalog[0];
    const family = species.family || 'sardine';
    const sizeScale = 0.5 + Math.min(1.6, species.maxWeightKg * 0.18);
    fish.push({
      id: 'fish-' + (fishIdCounter++),
      speciesId: species.id,
      family,
      x: zone.xStartFraction + rngOrRandom(0.06, 0.9) * (zone.xEndFraction - zone.xStartFraction),
      y: rngOrRandom(0.25, 0.85),
      vx: rngOrRandom(-18, 18),
      vy: rngOrRandom(-3, 3),
      wigglePhase: rngOrRandom(0, Math.PI * 2),
      size: rngOrRandom(0.8, 1.15) * sizeScale,
      weightKg: rngOrRandom(species.minWeightKg, species.maxWeightKg),
      state: 'swim',
      interestTimer: 0,
    });
  }
  return fish;
}

const LURE_REACH_PX = 90;
const APPROACH_SPEED_PX = 46;

// Fish wander in their depth band; a floating lure inside its reach pulls the
// fish up toward the surface, where it becomes 'interested' and bites.
export function updateFishList(fishList, dtMs, boatX, lure) {
  const seconds = dtMs * 0.001;
  for (const f of fishList) {
    if (f.state === 'hooked') continue;

    f.wigglePhase += seconds * 2.4;

    if (f.state === 'interested') {
      if (lure && lure.floating && fishNearLure(f, lure)) {
        approachLure(f, lure, seconds);
        continue;
      }
      f.state = 'swim';
      f.interestTimer = 0;
    }

    // wander
    f.vx += Math.sin(f.wigglePhase * 1.7) * 6 * seconds;
    f.vx *= 0.985;
    f.vy += Math.cos(f.wigglePhase * 1.3) * 3 * seconds;
    f.vy *= 0.985;

    // shy away from the boat's shadow
    const boatPx = boatX * 1280;
    const fishPx = f.x * 1280;
    if (Math.abs(boatPx - fishPx) < 110) {
      f.vx += (fishPx < boatPx ? -30 : 30) * seconds;
    }

    f.x += f.vx * seconds;
    f.y += f.vy * seconds * 0.4;
    if (f.x < 0.02) { f.x = 0.02; f.vx = Math.abs(f.vx); }
    if (f.x > 0.98) { f.x = 0.98; f.vx = -Math.abs(f.vx); }
    f.y = Math.max(0.15, Math.min(0.9, f.y));

    // notice the lure
    if (lure && lure.floating && f.state === 'swim') {
      if (fishNearLure(f, lure)) {
        f.interestTimer += dtMs;
        if (f.interestTimer > 420) {
          f.state = 'interested';
        }
      } else {
        f.interestTimer = 0;
      }
    }
  }
}

function approachLure(f, lure, seconds) {
  const lurePx = lure.x * 1280;
  const lurePy = 336; // just under the surface where the float sits
  const fx = f.x * 1280;
  const fy = WATER_MID + f.y * 300;
  const dx = lurePx - fx;
  const dy = lurePy - fy;
  const dist = Math.hypot(dx, dy);
  if (dist > 14) {
    f.x = Math.max(0.02, Math.min(0.98, f.x + (dx / dist) * APPROACH_SPEED_PX * seconds / 1280));
    f.y = Math.max(0.1, Math.min(0.9, f.y + (dy / dist) * APPROACH_SPEED_PX * seconds * 0.0011));
  }
}

const WATER_MID = 380;

export function fishNearLure(fish, lure) {
  if (!lure || !lure.floating) return false;
  const dx = Math.abs(fish.x * 1280 - lure.x * 1280);
  return dx < LURE_REACH_PX;
}

export function hookedFishOf(fishList) {
  return fishList.find(f => f.state === 'hooked') || null;
}
