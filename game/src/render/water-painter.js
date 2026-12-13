export function paintSkyAndWater(ctx, phase, timeMs, seaXOffset) {
  const waterY = 540;
  
  const skyColors = {
    dawn: ['#f4a26b', '#7fb3d5'],
    morning: ['#8ecae6', '#8ecae6'],
    noon: ['#8ecae6', '#8ecae6'],
    dusk: ['#e76f51', '#2a2d64'],
    night: ['#10131f', '#10131f']
  };
  
  const colors = skyColors[phase] || skyColors.morning;
  const gradient = ctx.createLinearGradient(0, 0, 0, 720);
  gradient.addColorStop(0, colors[0]);
  gradient.addColorStop(1, colors[1]);
  
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1280, waterY);
  
  ctx.fillStyle = '#3a86c8';
  ctx.fillRect(0, waterY, 1280, 180);
  
  ctx.fillStyle = '#58b8d0';
  ctx.fillRect(0, waterY + 120, 1280, 60);
  
  ctx.fillStyle = '#3f7fae';
  ctx.fillRect(0, waterY + 180, 426, 60);
  
  ctx.fillStyle = '#1f3a5f';
  ctx.fillRect(426, waterY + 240, 854, 60);
  
  ctx.fillStyle = '#12233a';
  ctx.fillRect(0, waterY + 300, 1280, 60);
  
  ctx.fillStyle = '#7fc8e8';
  for (let i = 0; i < 30; i++) {
    const y = waterY - Math.sin(timeMs * 0.001 + i * 100) * 4 - Math.sin(timeMs * 0.0005 + i) * 2;
    const alpha = 0.3 + Math.sin(timeMs * 0.002 + i) * 0.1;
    ctx.globalAlpha = alpha;
    ctx.fillRect(i * 42 + (seaXOffset || 0) * 1280, y, 30 + Math.random() * 20, 2);
  }
  ctx.globalAlpha = 1;
  
  if (phase === 'night') {
    ctx.fillStyle = '#efe8d8';
    for (let i = 0; i < 100; i++) {
      const x = Math.random() * 1280;
      const y = Math.random() * (waterY - 100) + 100;
      const size = Math.random() * 2;
      ctx.fillRect(x, y, size, size);
    }
  }
}

export function waterY() {
  return 540;
}