export function paintDayEnd(ctx, run, summary, timeMs) {
  const waterY = 540;
  
  ctx.fillStyle = '#10131f';
  ctx.fillRect(0, 0, 1280, 720);
  
  ctx.fillStyle = '#2b2a26';
  ctx.fillRect(200, 150, 880, 420);
  
  ctx.strokeStyle = '#efe8d8';
  ctx.lineWidth = 2;
  ctx.strokeRect(210, 160, 860, 400);
  
  ctx.fillStyle = '#d05050';
  ctx.font = '48px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('DAY ' + summary.day + ' CLOSED', 640, 240);
  
  ctx.font = '18px sans-serif';
  ctx.fillStyle = '#efe8d8';
  ctx.fillText('Total Revenue: ' + summary.total + 'c', 640, 320);
  
  ctx.fillText('Catches: ' + summary.count, 640, 360);
  
  if (summary.heaviest) {
    ctx.fillText('Heaviest: ' + summary.heaviest.name + ' (' + summary.heaviest.weightKg.toFixed(1) + 'kg)', 640, 390);
  }
  
  ctx.font = '14px sans-serif';
  ctx.fillText('Press Enter for next day', 640, 450);
  
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(600, 520, 80, 50);
}

export function createDayEndSummary(day, ledger) {
  return {
    day: day,
    total: ledger.dayTotal,
    count: ledger.dayCount,
    heaviest: ledger.heaviest
  };
}