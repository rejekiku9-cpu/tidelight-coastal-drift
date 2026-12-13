export const GEAR_CATALOG = [
  { id: 'cane-rod', name: 'Cane Rod', kind: 'rod', price: 50, effect: { castPowerBonus: 0.1, strikeWindowBonusMs: 50 }, description: 'Basic rod, good start', tier: 1 },
  { id: 'split-bamboo', name: 'Split Bamboo Rod', kind: 'rod', price: 150, effect: { castPowerBonus: 0.2, strikeWindowBonusMs: 100 }, description: 'Lighter cast, better timing', tier: 2 },
  { id: 'marlspire', name: 'Marlspire Rod', kind: 'rod', price: 350, effect: { castPowerBonus: 0.35, strikeWindowBonusMs: 150 }, description: 'Master\'s crafted for precision', tier: 3 },
  { id: 'brass-reel', name: 'Brass Reel', kind: 'reel', price: 80, effect: { reelRateBonus: 0.05 }, description: 'Smooth brass gears', tier: 1 },
  { id: 'tidewinder', name: 'Tidewinder Reel', kind: 'reel', price: 200, effect: { reelRateBonus: 0.12 }, description: 'Ocean-tested bearings', tier: 2 },
  { id: 'hemp-line', name: 'Hemp Line', kind: 'line', price: 40, effect: { snapToleranceBonus: 0.05 }, description: 'Traditional natural fiber', tier: 1 },
  { id: 'braided-deep', name: 'Braided Deep Line', kind: 'line', price: 120, effect: { snapToleranceBonus: 0.15 }, description: 'High-strength synthetic', tier: 2 },
  { id: 'feather-jig', name: 'Feather Jig', kind: 'lure', price: 30, effect: { biteRateBonus: 0.1 }, description: 'Vibrant feather for attraction', tier: 1 },
  { id: 'glow-squid', name: 'Glow Squid Lure', kind: 'lure', price: 100, effect: { biteRateBonus: 0.2, rareBias: 0.1 }, description: 'Bioluminescent glow', tier: 2 }
];

export function buildShopStock(dayNumber, ownedIds, rng) {
  const stock = [];
  const myOwned = ownedIds || [];
  
  for (const item of GEAR_CATALOG) {
    if (myOwned.includes(item.id)) continue;
    if (item.tier <= Math.min(3, Math.floor(dayNumber / 2) + 1)) {
      if (rng ? Math.random() < 0.4 : Math.random() < 0.4) {
        stock.push(item);
      }
    }
  }
  
  if (stock.length < 5) {
    const affordable = GEAR_CATALOG.filter(i => i.price <= (dayNumber * 50 + 20) && !myOwned.includes(i.id));
    while (stock.length < 5 && affordable.length > 0) {
      const idx = rng ? rng.int(affordable.length) : Math.floor(Math.random() * affordable.length);
      stock.push(affordable.splice(idx, 1)[0]);
    }
  }
  
  const oddity = { id: 'harbor-oddity', name: 'Harbor Oddity', kind: 'lure', price: 999, effect: { biteRateBonus: 0.5 }, description: 'Mysterious artifact from the deep', tier: 10 };
  stock.push(oddity);
  
  return stock.slice(0, 6);
}