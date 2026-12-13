import { createRng } from './random-source.js';
import { createLedger } from '../shop/day-ledger.js';
import { createBoat } from '../angler/boat-control.js';

let entityId = 0;

export function createRun(seed) {
  const rng = createRng(seed || Date.now());
  return {
    day: 1,
    coins: 0,
    ownedGear: { rod: 'cane-rod', reel: 'brass-reel', line: 'hemp-line', lure: 'feather-jig' },
    gearEffects: { castPowerBonus: 0.1, strikeWindowBonusMs: 50, reelRateBonus: 0.05, snapToleranceBonus: 0.05, biteRateBonus: 0.1 },
    ledger: createLedger(),
    rng: rng,
    boat: createBoat(),
    clock: null,
    fish: [],
    lure: null,
    fight: null,
    screen: 'title',
    shopStock: [],
    splashList: [],
    coinPopList: [],
    casting: false,
    castPower: 0,
    aimAngle: 0
  };
}

export function applyGear(run, itemId, gearCatalog) {
  const gear = gearCatalog ? gearCatalog.find(g => g.id === itemId) : null;
  if (!gear) return;
  
  if (gear.kind === 'rod') run.ownedGear.rod = itemId;
  if (gear.kind === 'reel') run.ownedGear.reel = itemId;
  if (gear.kind === 'line') run.ownedGear.line = itemId;
  if (gear.kind === 'lure') run.ownedGear.lure = itemId;
  
  run.gearEffects.castPowerBonus += gear.effect.castPowerBonus || 0;
  run.gearEffects.strikeWindowBonusMs += gear.effect.strikeWindowBonusMs || 0;
  run.gearEffects.reelRateBonus += gear.effect.reelRateBonus || 0;
  run.gearEffects.snapToleranceBonus += gear.effect.snapToleranceBonus || 0;
  run.gearEffects.biteRateBonus += gear.effect.biteRateBonus || 0;
}

export function sellCatch(run) {
  const total = run.ledger.dayTotal;
  run.coins += total;
  run.ledger.catches = [];
  run.ledger.dayTotal = 0;
  run.ledger.dayCount = 0;
  run.ledger.heaviest = null;
}

export function endDaySummary(day, ledger) {
  return {
    day: day,
    total: ledger.dayTotal,
    count: ledger.dayCount,
    heaviest: ledger.heaviest
  };
}