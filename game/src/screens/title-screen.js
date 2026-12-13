export function paintTitle(ctx, timeMs) {
  const gradient = ctx.createLinearGradient(0, 0, 0, 720);
  gradient.addColorStop(0, '#f4a26b');
  gradient.addColorStop(1, '#2a2d64');
  
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1280, 720);
  
  ctx.fillStyle = '#efe8d8';
  ctx.font = '48px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('TIDELIGHT', 640, 300);
  
  ctx.font = '20px sans-serif';
  ctx.fillText('drift, cast, land, sell', 640, 360);
  ctx.fillText('Press Enter to begin', 640, 420);
  
  const bob = Math.sin(timeMs * 0.002) * 5;
  ctx.strokeStyle = '#cfd6dd';
  ctx.beginPath();
  ctx.moveTo(620, 450 + bob);
  ctx.lineTo(660, 450 + bob);
  ctx.stroke();
}