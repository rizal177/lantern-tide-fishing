// Original Javanese reservoir fish species, rarity tiers, weight curves, and fight profiles.

export const RARITY_ORDER = {
  common: 0,
  uncommon: 1,
  rare: 2,
  legendary: 3,
};

export const SPECIES_LIST = [
  {
    id: 'wader',
    name: 'Wader Silver',
    rarity: 'common',
    flavor: 'Darting silver minnow that loves warm lotus shallows.',
    minKg: 0.18,
    maxKg: 0.55,
    baseCoins: 14,
    bodyShape: 'slender',
    primaryColor: '#b9d4e8',
    secondaryColor: '#5c7c99',
    accentColor: '#e6f3ff',
    finColor: '#8ba8c2',
    fightStyle: 'nimble',
    pullStrength: 0.72,
    zoneSpeed: 1.05,
    stamina: 0.75,
    nocturnalBoost: 0.9,
  },
  {
    id: 'nila',
    name: 'Nila Copper',
    rarity: 'common',
    flavor: 'Broad copper-striped tilapia that pulls steadily against the reed line.',
    minKg: 0.65,
    maxKg: 1.9,
    baseCoins: 24,
    bodyShape: 'broad',
    primaryColor: '#d98a54',
    secondaryColor: '#8b4628',
    accentColor: '#f5c798',
    finColor: '#b55f38',
    fightStyle: 'steady',
    pullStrength: 0.86,
    zoneSpeed: 1.15,
    stamina: 0.9,
    nocturnalBoost: 1.0,
  },
  {
    id: 'mujair',
    name: 'Mujair Moss',
    rarity: 'common',
    flavor: 'Hardy jade-olive cichlid with quick sideways darts.',
    minKg: 0.5,
    maxKg: 1.5,
    baseCoins: 20,
    bodyShape: 'broad',
    primaryColor: '#7ea87b',
    secondaryColor: '#3f6142',
    accentColor: '#c7dfb5',
    finColor: '#5b8259',
    fightStyle: 'darting',
    pullStrength: 0.8,
    zoneSpeed: 1.28,
    stamina: 0.84,
    nocturnalBoost: 1.0,
  },
  {
    id: 'gabus',
    name: 'Gabus Shadow',
    rarity: 'uncommon',
    flavor: 'Marbled ambush snakehead that lunges out from sunken bamboo.',
    minKg: 1.2,
    maxKg: 3.6,
    baseCoins: 42,
    bodyShape: 'torpedo',
    primaryColor: '#566d5e',
    secondaryColor: '#25332d',
    accentColor: '#9fb5a0',
    finColor: '#3c5246',
    fightStyle: 'lunge',
    pullStrength: 1.08,
    zoneSpeed: 1.48,
    stamina: 1.08,
    nocturnalBoost: 1.15,
  },
  {
    id: 'gurame',
    name: 'Gurame Amber',
    rarity: 'uncommon',
    flavor: 'Tall, deep-bodied golden gourami prized at lakeside markets.',
    minKg: 1.8,
    maxKg: 5.2,
    baseCoins: 58,
    bodyShape: 'tall',
    primaryColor: '#e2a44c',
    secondaryColor: '#9e5d20',
    accentColor: '#ffe09e',
    finColor: '#c97c2f',
    fightStyle: 'heavy',
    pullStrength: 1.16,
    zoneSpeed: 1.22,
    stamina: 1.24,
    nocturnalBoost: 1.1,
  },
  {
    id: 'baung',
    name: 'Baung Midnight',
    rarity: 'rare',
    flavor: 'Whiskered slate-blue river catfish that prowls after twilight.',
    minKg: 2.4,
    maxKg: 7.4,
    baseCoins: 86,
    bodyShape: 'catfish',
    primaryColor: '#5c7ea8',
    secondaryColor: '#243554',
    accentColor: '#b7d4f5',
    finColor: '#3f5d85',
    fightStyle: 'deepdive',
    pullStrength: 1.28,
    zoneSpeed: 1.56,
    stamina: 1.32,
    nocturnalBoost: 1.55,
  },
  {
    id: 'toman',
    name: 'Toman Emerald',
    rarity: 'rare',
    flavor: 'Fierce emerald-striped giant snakehead known for explosive runs.',
    minKg: 3.2,
    maxKg: 9.5,
    baseCoins: 112,
    bodyShape: 'torpedo',
    primaryColor: '#3aa884',
    secondaryColor: '#174238',
    accentColor: '#9cf5d5',
    finColor: '#24755d',
    fightStyle: 'thrash',
    pullStrength: 1.4,
    zoneSpeed: 1.72,
    stamina: 1.44,
    nocturnalBoost: 1.35,
  },
  {
    id: 'arwana',
    name: 'Lentera Arwana',
    rarity: 'legendary',
    flavor: 'Mythic gold-and-crimson reservoir dragon fish drawn to lantern light.',
    minKg: 4.5,
    maxKg: 12.8,
    baseCoins: 185,
    bodyShape: 'dragon',
    primaryColor: '#f8b943',
    secondaryColor: '#b5342a',
    accentColor: '#fff2b0',
    finColor: '#e65a37',
    fightStyle: 'dragon',
    pullStrength: 1.52,
    zoneSpeed: 1.85,
    stamina: 1.62,
    nocturnalBoost: 1.9,
  },
];

export function getSpeciesById(id) {
  return SPECIES_LIST.find((s) => s.id === id) ?? SPECIES_LIST[0];
}

export function rollSpeciesForCast(spot, timePhase, baitTier, castRatio) {
  const weighted = SPECIES_LIST.map((sp) => {
    const baseWeight = spot.speciesWeights[sp.id] ?? 1;
    if (baseWeight <= 0) return { sp, weight: 0 };

    let mult = 1;
    // Deeper/longer casts slightly favor larger and rarer species
    if (RARITY_ORDER[sp.rarity] >= 1) {
      mult *= 0.8 + castRatio * 0.55;
    }
    // Time-of-day nocturnal bonus
    if (timePhase.id === 'twilight') {
      mult *= 0.85 + sp.nocturnalBoost * 0.25;
    } else if (timePhase.id === 'night') {
      mult *= sp.nocturnalBoost;
    }
    // Bait rarity boost
    if (sp.rarity === 'uncommon') mult *= 1 + baitTier.rarityBonus * 0.45;
    if (sp.rarity === 'rare') mult *= 1 + baitTier.rarityBonus * 1.1;
    if (sp.rarity === 'legendary') mult *= 1 + baitTier.rarityBonus * 1.85;

    return { sp, weight: baseWeight * mult };
  });

  const total = weighted.reduce((acc, item) => acc + item.weight, 0);
  let r = Math.random() * total;
  for (const item of weighted) {
    r -= item.weight;
    if (r <= 0) return item.sp;
  }
  return SPECIES_LIST[0];
}

export function rollFishInstance(species, baitTier) {
  const qualityBias = Math.min(0.28, baitTier.weightBonus);
  const raw = Math.min(1, Math.pow(Math.random(), 1.18 - qualityBias));
  const weightKg = Number((species.minKg + (species.maxKg - species.minKg) * raw).toFixed(2));
  const sizeFactor = 0.82 + raw * 0.62;
  const coinValue = Math.max(8, Math.round(species.baseCoins * sizeFactor));
  return {
    species,
    weightKg,
    coinValue,
    sizeRatio: raw,
  };
}
