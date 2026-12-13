let ledgerIdCounter = 0;

export function createLedger() {
  return {
    id: 'ledger-' + (ledgerIdCounter++),
    catches: [],
    dayTotal: 0,
    dayCount: 0,
    heaviest: null
  };
}

export function recordCatch(ledger, fish, value) {
  ledger.catches.push({
    speciesId: fish.speciesId,
    name: fish.name || 'Unknown',
    weightKg: fish.weightKg,
    value: value
  });
  ledger.dayTotal += value;
  ledger.dayCount++;
  if (!ledger.heaviest || fish.weightKg > ledger.heaviest.weightKg) {
    ledger.heaviest = { speciesId: fish.speciesId, name: fish.name, weightKg: fish.weightKg, value: value };
  }
}

export function ledgerDayTotal(ledger) {
  return { total: ledger.dayTotal, count: ledger.dayCount, heaviest: ledger.heaviest };
}

export function ledgerLines(ledger, maxRows) {
  const lines = [];
  lines.push('TODAY\'S CATCHES');
  lines.push('---------------');
  
  const displayCatches = ledger.catches.slice(-maxRows);
  for (const c of displayCatches) {
    lines.push(c.name + '  ' + c.weightKg.toFixed(1) + 'kg  ' + c.value + 'c');
  }
  
  const total = ledgerDayTotal(ledger);
  lines.push('---------------');
  lines.push('TOTAL: ' + total.total + 'c | COUNT: ' + total.count);
  if (total.heaviest) {
    lines.push('HEAVIEST: ' + total.heaviest.name + ' (' + total.heaviest.weightKg.toFixed(1) + 'kg)');
  }
  return lines;
}

export function carryLedgerToDay(ledger, dayNumber) {
  return {
    day: dayNumber,
    total: ledger.dayTotal,
    count: ledger.dayCount,
    heaviest: ledger.heaviest
  };
}