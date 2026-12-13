// Tackle shop catalog: rods, bait, and braided line upgrades with visible gameplay effects.

export const GEAR_CATALOG = {
  rod: {
    id: 'rod',
    title: 'Fishing Rod',
    tiers: [
      {
        name: 'Split Bamboo Pole',
        cost: 0,
        castMult: 1.0,
        safeZoneWidth: 0.27,
        reelSpeed: 1.0,
        rodColor: '#b9935a',
        tipColor: '#e6ca8a',
        rodLength: 108,
        summary: 'Reliable lakeside bamboo. Standard cast reach & safe zone.',
      },
      {
        name: 'Teak Flex Rod',
        cost: 65,
        castMult: 1.18,
        safeZoneWidth: 0.33,
        reelSpeed: 1.24,
        rodColor: '#8d5630',
        tipColor: '#f7c55f',
        rodLength: 122,
        summary: '+18% cast reach, wider tension safe zone, +24% reel speed.',
      },
      {
        name: 'Ironwood Master Rod',
        cost: 155,
        castMult: 1.34,
        safeZoneWidth: 0.39,
        reelSpeed: 1.48,
        rodColor: '#485978',
        tipColor: '#72f0dc',
        rodLength: 136,
        summary: '+34% cast reach, wide control zone, +48% reel power.',
      },
    ],
  },
  bait: {
    id: 'bait',
    title: 'Bait & Lure',
    tiers: [
      {
        name: 'Rice Dough Pellets',
        cost: 0,
        biteSpeedMult: 1.0,
        rarityBonus: 0.0,
        weightBonus: 0.0,
        bobberGlow: '#f5b25b',
        bobberCore: '#e85b48',
        summary: 'Simple fragrant dough favored by shallow-water fish.',
      },
      {
        name: 'River Shrimp',
        cost: 55,
        biteSpeedMult: 1.24,
        rarityBonus: 0.55,
        weightBonus: 0.12,
        bobberGlow: '#ff9666',
        bobberCore: '#ffdd8a',
        summary: '24% faster bites, attracts heavier Uncommon & Rare fish.',
      },
      {
        name: 'Firefly Glow Lure',
        cost: 140,
        biteSpeedMult: 1.42,
        rarityBonus: 1.25,
        weightBonus: 0.24,
        bobberGlow: '#7ff7dc',
        bobberCore: '#fff2a6',
        summary: 'Luminous lure! Fast strikes & high Legendary Arwana odds.',
      },
    ],
  },
  line: {
    id: 'line',
    title: 'Line & Lantern Oil',
    tiers: [
      {
        name: 'Hemp Twine',
        cost: 0,
        dangerDecayMult: 1.0,
        dangerBuildMult: 1.0,
        lanternBurnMult: 1.0,
        lineColor: 'rgba(232, 236, 244, 0.78)',
        summary: 'Standard twine line and regular coconut-oil wick.',
      },
      {
        name: 'Braided Silk & Pure Oil',
        cost: 80,
        dangerDecayMult: 1.35,
        dangerBuildMult: 0.76,
        lanternBurnMult: 0.82,
        lineColor: 'rgba(130, 242, 224, 0.9)',
        summary: '24% slower line snap, faster recovery, 18% slower lantern burn.',
      },
    ],
  },
};

export function createInitialGearState() {
  return {
    rod: 0,
    bait: 0,
    line: 0,
  };
}

export function getActiveGear(gearState) {
  return {
    rod: GEAR_CATALOG.rod.tiers[gearState.rod] ?? GEAR_CATALOG.rod.tiers[0],
    bait: GEAR_CATALOG.bait.tiers[gearState.bait] ?? GEAR_CATALOG.bait.tiers[0],
    line: GEAR_CATALOG.line.tiers[gearState.line] ?? GEAR_CATALOG.line.tiers[0],
  };
}

export function getNextUpgrade(gearState, category) {
  const cat = GEAR_CATALOG[category];
  if (!cat) return null;
  const nextIndex = (gearState[category] ?? 0) + 1;
  if (nextIndex >= cat.tiers.length) return null;
  return {
    category,
    nextIndex,
    tier: cat.tiers[nextIndex],
  };
}
