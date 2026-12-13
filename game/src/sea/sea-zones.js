export const SEA_ZONES = [
  {
    id: 'shallows',
    name: 'Shallows',
    xStartFraction: 0,
    xEndFraction: 0.33,
    waterTint: '#58b8d0',
    depthPx: 120,
    fishTable: [
      { speciesId: 'brass-sardine', weight: 2 },
      { speciesId: 'reef-wrasse', weight: 1 },
      { speciesId: 'pearl-flounder', weight: 1 }
    ],
    biteBonus: 1.0
  },
  {
    id: 'reef',
    name: 'Kelp Reef',
    xStartFraction: 0.33,
    xEndFraction: 0.62,
    waterTint: '#3f7fae',
    depthPx: 160,
    fishTable: [
      { speciesId: 'kelp-mackerel', weight: 3 },
      { speciesId: 'sunspotted-carp', weight: 4 },
      { speciesId: 'copper-snapper', weight: 5 }
    ],
    biteBonus: 1.2
  },
  {
    id: 'deep',
    name: 'Open Deep',
    xStartFraction: 0.62,
    xEndFraction: 1.0,
    waterTint: '#1f3a5f',
    depthPx: 200,
    fishTable: [
      { speciesId: 'ghost-eel', weight: 6 },
      { speciesId: 'dusk-bluefin', weight: 8 },
      { speciesId: 'lantern-monkfish', weight: 7 },
      { speciesId: 'stormgill-tuna', weight: 10 },
      { speciesId: 'tidewarden-ray', weight: 12 }
    ],
    biteBonus: 1.5
  }
];