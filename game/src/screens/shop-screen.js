export function paintShop(ctx, run, shopStock, timeMs) {
  ctx.fillStyle = '#2b2a26';
  ctx.fillRect(100, 100, 1080, 520);
  
  ctx.strokeStyle = '#efe8d8';
  ctx.lineWidth = 2;
  ctx.strokeRect(110, 110, 1060, 500);
  
  ctx.fillStyle = '#efe8d8';
  ctx.font = '24px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HARBOR SHOP', 640, 160);
  
  ctx.font = '16px sans-serif';
  let y = 190;
  
  const myGear = run.ownedGear;
  
  for (let i = 0; i < shopStock.length && i < 8; i++) {
    const item = shopStock[i];
    const owned = myGear[item.kind] === item.id;
    
    ctx.fillStyle = owned ? '#3a5a3a' : '#5a4a2a';
    ctx.fillRect(130, y, 1000, 40);
    ctx.strokeStyle = '#efe8d8';
    ctx.strokeRect(130, y, 1000, 40);
    
    ctx.fillStyle = '#efe8d8';
    ctx.font = '16px sans-serif';
    ctx.fillText(item.name + ' (' + item.kind.toUpperCase() + ')', 150, y + 18);
    
    ctx.font = '14px sans-serif';
    ctx.fillText('Price: ' + item.price + 'c  ' + item.description, 150, y + 35);
    
    if (owned) {
      ctx.fillStyle = '#f2c14e';
      ctx.fillText('EQUIPPED', 1150, y + 18);
    }
    
    y += 50;
  }
  
  ctx.fillStyle = '#f2c14e';
  ctx.font = '20px sans-serif';
  ctx.fillText('Coins: ' + run.coins, 640, 650);
  
  ctx.fillStyle = '#efe8d8';
  ctx.font = '14px sans-serif';
  ctx.fillText('E or Q to close', 640, 680);
}