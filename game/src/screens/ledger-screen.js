export function paintLedger(ctx, run, timeMs) {
  ctx.fillStyle = '#2b2a26';
  ctx.fillRect(100, 100, 1080, 520);
  
  ctx.strokeStyle = '#efe8d8';
  ctx.lineWidth = 2;
  ctx.strokeRect(110, 110, 1060, 500);
  
  ctx.fillStyle = '#efe8d8';
  ctx.font = '24px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('DAILY LEDGER', 640, 160);
  
  ctx.font = '16px sans-serif';
  const startY = 190;
  ctx.fillText('Catches:', 120, startY);
  
  run.ledger.catches.slice(-10).forEach((c, i) => {
    ctx.fillText(c.name + '  ' + c.weightKg.toFixed(1) + 'kg  ' + c.value + 'c', 130, startY + 25 + i * 22);
  });
  
  if (run.ledger.catches.length === 0) {
    ctx.fillText('No catches today.', 300, 250);
  }
  
  ctx.fillText('Total: ' + run.ledger.dayTotal + 'c', 640, 450);
  ctx.fillText('Count: ' + run.ledger.dayCount, 640, 480);
  
  ctx.fillStyle = '#f2c14e';
  ctx.font = '18px sans-serif';
  ctx.fillText('Coins: ' + run.coins, 640, 520);
  
  ctx.fillStyle = '#efe8d8';
  ctx.font = '14px sans-serif';
  ctx.fillText('L to close', 640, 680);
}