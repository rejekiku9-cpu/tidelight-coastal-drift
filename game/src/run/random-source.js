export function createRng(seed) {
  let state = seed;
  return {
    int: (maxExclusive) => {
      state = (state * 1103515245 + 12345) & 0x7fffffff;
      return Math.floor((state / 0x7fffffff) * maxExclusive);
    },
    pick: (arr) => arr[Math.floor(Math.random() * arr.length)],
    weighted: (items, weightKey) => {
      const total = items.reduce((s, i) => s + i[weightKey], 0);
      let r = Math.random() * total;
      for (const item of items) {
        r -= item[weightKey];
        if (r <= 0) return item;
      }
      return items[items.length - 1];
    },
    range: (min, max) => min + Math.random() * (max - min)
  };
}