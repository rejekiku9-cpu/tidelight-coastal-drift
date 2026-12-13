export function createDayClock(dayNumber) {
  return {
    day: dayNumber,
    startTime: 0,
    currentMs: 0,
    phase: 'dawn',
    phaseStartMs: 0
  };
}

export function updateClock(clock, dtMs) {
  clock.currentMs += dtMs;
  const totalMs = clock.currentMs - clock.startTime;
  
  if (totalMs >= 95000) {
    clock.phase = 'night';
    return;
  }
  
  if (totalMs < 30000) {
    clock.phase = 'dawn';
  } else if (totalMs < 50000) {
    clock.phase = 'morning';
  } else if (totalMs < 75000) {
    clock.phase = 'noon';
  } else {
    clock.phase = 'dusk';
  }
}

export function currentPhase(clock) {
  return clock.phase;
}

export function phaseBiteMultiplier(phase) {
  if (phase === 'dawn' || phase === 'dusk') return 1.5;
  if (phase === 'morning' || phase === 'noon') return 1.0;
  if (phase === 'night') return 0;
  return 1.0;
}

export function phaseSkyGradient(phase) {
  switch (phase) {
    case 'dawn': return ['#f4a26b', '#7fb3d5'];
    case 'morning': return ['#8ecae6', '#8ecae6'];
    case 'noon': return ['#8ecae6', '#8ecae6'];
    case 'dusk': return ['#e76f51', '#2a2d64'];
    case 'night': return ['#10131f', '#10131f'];
    default: return ['#8ecae6', '#8ecae6'];
  }
}

export function isDayOver(clock) {
  return clock.phase === 'night';
}