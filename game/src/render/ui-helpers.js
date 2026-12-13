export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function glowPanel(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.3;
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.globalAlpha = 1;
}

export function paintMeter(ctx, fraction, band) {
  const x = 100;
  const y = 680;
  const w = 300;
  const h = 15;
  
  ctx.fillStyle = '#404040';
  ctx.fillRect(x, y, w, h);
  
  let color = '#35d0c0';
  if (band === 'danger') color = '#e06060';
  else if (band === 'snap') color = '#ff0000';
  
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w * fraction, h);
  
  ctx.strokeStyle = '#efe8d8';
  ctx.strokeRect(x, y, w, h);
}

export function paintCoinBadge(ctx, coins) {
  ctx.fillStyle = '#f2c14e';
  ctx.fillRect(1150, 20, 120, 35);
  ctx.strokeStyle = '#efe8d8';
  ctx.strokeRect(1150, 20, 120, 35);
  
  ctx.fillStyle = '#10131f';
  ctx.font = '16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(coins + 'c', 1210, 40);
}

export function paintPhaseBadge(ctx, day, phase) {
  ctx.fillStyle = '#2b2a26';
  ctx.fillRect(1100, 20, 140, 35);
  ctx.strokeStyle = '#efe8d8';
  ctx.strokeRect(1100, 20, 140, 35);
  
  ctx.fillStyle = '#efe8d8';
  ctx.font = '14px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('D' + day + ' ' + phase, 1170, 40);
}

export function textFit(ctx, text, maxW, font) {
  ctx.font = font;
  if (ctx.measureText(text).width <= maxW) return text;
  
  let result = '';
  for (const word of text.split(' ')) {
    const test = result ? result + ' ' + word : word;
    if (ctx.measureText(test).width <= maxW) {
      result = test;
    } else {
      break;
    }
  }
  return result;
}