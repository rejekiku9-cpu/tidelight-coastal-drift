export function createBoat() {
  return {
    x: 0.4,
    vx: 0,
    anchored: false,
    bobPhase: 0
  };
}

export function updateBoat(boat, keys, dtMs, seaWidth) {
  const speed = 220;
  
  if (keys['a'] || keys['ArrowLeft']) {
    boat.vx = -speed;
  } else if (keys['d'] || keys['ArrowRight']) {
    boat.vx = speed;
  } else if (keys['s'] || keys['Anchor']) {
    boat.anchored = true;
    boat.vx = 0;
  } else {
    boat.anchored = false;
  }
  
  if (!keys['s'] && !keys['Anchor']) {
    boat.vx *= 0.9;
  }
  
  boat.x += boat.vx * dtMs * 0.001;
  boat.x = Math.max(0, Math.min(0.95, boat.x));
  boat.bobPhase += dtMs * 0.002;
}

export function boatBobOffset(boat, timeMs) {
  return Math.sin(boat.bobPhase + timeMs * 0.001) * 3;
}