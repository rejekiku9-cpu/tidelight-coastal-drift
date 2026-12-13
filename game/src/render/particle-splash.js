export function spawnSplash(list, x, y, strength) {
  const count = 8 + Math.floor(Math.random() * 6) * strength;
  for (let i = 0; i < count; i++) {
    list.push({
      x: x + (Math.random() - 0.5) * 20,
      y: y + (Math.random() - 0.5) * 20,
      vx: (Math.random() - 0.5) * 100 * strength,
      vy: -Math.random() * 150 * strength,
      life: 300 + Math.random() * 200,
      age: 0,
      r: 2 + Math.random() * 3
    });
  }
}

export function updateSplashes(list, dtMs) {
  for (let i = list.length - 1; i >= 0; i--) {
    const s = list[i];
    s.age += dtMs;
    if (s.age >= s.life) {
      list.splice(i, 1);
    }
  }
}

export function spawnCoinPop(list, x, y, text) {
  list.push({
    x: x,
    y: y,
    vx: (Math.random() - 0.5) * 50,
    vy: -Math.random() * 80 - 30,
    text: text,
    life: 800,
    age: 0
  });
}