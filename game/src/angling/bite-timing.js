// The bite sequence: nibbles that wiggle the rod, then one true bite with a
// short strike window. All timing runs on game time (cycleElapsed), never wall
// clock, so throttled frames stay fair.
import { BALANCE } from '../config/balance.js';

export function createBiteCycle(rng, phaseMultiplier, species) {
  const count = rng ? rng.range(1, 3) : 1 + Math.floor(Math.random() * 3);
  const nibbles = Math.max(1, Math.round(count));
  const events = [];
  for (let i = 0; i < nibbles; i++) {
    events.push({ t: i * 800 + 250, kind: 'nibble' });
  }
  const biteT = nibbles * 800 + 400;
  events.push({ t: biteT, kind: 'bite' });
  for (const e of events) e.completed = false;
  return {
    events,
    currentIdx: 0,
    active: true,
    cycleElapsed: 0,
    species: species ? species.id : null,
    windowMs: BALANCE.STRIKE_WINDOW_MS + 200,
  };
}

export function updateBiteCycle(cycle, lure, fishInterested, dtMs) {
  if (!cycle || !cycle.active || !fishInterested) return null;
  cycle.cycleElapsed += dtMs;
  for (let i = 0; i < cycle.events.length; i++) {
    const e = cycle.events[i];
    if (!e.completed && cycle.cycleElapsed >= e.t) {
      e.completed = true;
      cycle.currentIdx = i;
      return { kind: e.kind, event: e };
    }
  }
  return null;
}

// true while the strike window after the true bite is open
export function strikeWindowOpen(cycle) {
  if (!cycle) return false;
  const bite = cycle.events[cycle.events.length - 1];
  if (!bite || bite.kind !== 'bite') return false;
  const elapsed = cycle.cycleElapsed - bite.t;
  return elapsed >= 0 && elapsed <= (cycle.windowMs || BALANCE.STRIKE_WINDOW_MS);
}

// backwards-compatible check used with game-time cycles
export function strikeSucceeds(cycle, nowMs) {
  if (!cycle) return false;
  if (typeof nowMs === 'number' && nowMs >= 0) return strikeWindowOpen(cycle);
  return strikeWindowOpen(cycle);
}

// the whole sequence has played out without a hook: fish loses interest
export function biteCycleFinished(cycle) {
  if (!cycle) return true;
  const last = cycle.events[cycle.events.length - 1];
  return cycle.cycleElapsed > last.t + (cycle.windowMs || BALANCE.STRIKE_WINDOW_MS);
}
