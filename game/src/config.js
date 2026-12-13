// Core world geometry, reservoir spots, dusk-to-night time phases, and session goal.

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;
export const HORIZON_Y = 398;

export const BOAT_ANCHOR = {
  x: 238,
  y: 452,
  rodBaseX: 294,
  rodBaseY: 392,
};

export const SESSION_CONFIG = {
  goalCoins: 300,
  lanternDurationSec: 240, // 4 minutes of calm dusk-to-night fishing
  castMinDist: 170,
  castBaseMaxDist: 640,
};

export const TIME_PHASES = [
  {
    id: 'dusk',
    name: 'Golden Dusk',
    minProgress: 0,
    skyTop: '#1a2042',
    skyMid: '#5b3962',
    skyHorizon: '#e98952',
    waterTop: '#3e334e',
    waterBottom: '#101a2e',
    mountainFar: '#2b2442',
    mountainNear: '#1a1a32',
    fireflyAlpha: 0.55,
    starAlpha: 0.25,
    rareBonus: 1.0,
  },
  {
    id: 'twilight',
    name: 'Violet Twilight',
    minProgress: 0.36,
    skyTop: '#101736',
    skyMid: '#372a5e',
    skyHorizon: '#b9645a',
    waterTop: '#24294a',
    waterBottom: '#0b1426',
    mountainFar: '#1f1d3b',
    mountainNear: '#12152b',
    fireflyAlpha: 0.85,
    starAlpha: 0.65,
    rareBonus: 1.35,
  },
  {
    id: 'night',
    name: 'Starlit Night',
    minProgress: 0.72,
    skyTop: '#080e24',
    skyMid: '#18224a',
    skyHorizon: '#423962',
    waterTop: '#16213d',
    waterBottom: '#070d1c',
    mountainFar: '#111730',
    mountainNear: '#0a0f21',
    fireflyAlpha: 1.0,
    starAlpha: 1.0,
    rareBonus: 1.75,
  },
];

export const SPOTS = [
  {
    id: 'shallows',
    name: 'Lotus Shallows',
    hotkey: '1',
    depthLabel: 'Shallow · 3m',
    description: 'Calm reed-lined cove with quick nibbles and lotus pads.',
    waterTint: 'rgba(84, 152, 132, 0.14)',
    foliageStyle: 'lotus',
    biteSpeedMult: 1.15,
    minCastY: 446,
    maxCastY: 575,
    speciesWeights: {
      wader: 34,
      nila: 28,
      mujair: 22,
      gabus: 10,
      gurame: 5,
      baung: 1,
      toman: 0,
      arwana: 0,
    },
  },
  {
    id: 'bamboo',
    name: 'Sunken Bamboo',
    hotkey: '2',
    depthLabel: 'Midwater · 8m',
    description: 'Old fishing stakes shelter heavy Gurame and Shadow Gabus.',
    waterTint: 'rgba(66, 118, 148, 0.16)',
    foliageStyle: 'bamboo',
    biteSpeedMult: 1.0,
    minCastY: 454,
    maxCastY: 600,
    speciesWeights: {
      wader: 10,
      nila: 18,
      mujair: 14,
      gabus: 22,
      gurame: 20,
      baung: 10,
      toman: 5,
      arwana: 1,
    },
  },
  {
    id: 'caldera',
    name: 'Deep Caldera',
    hotkey: '3',
    depthLabel: 'Deep · 18m',
    description: 'Open volcanic basin haunted by Midnight Baung and Lentera Arwana.',
    waterTint: 'rgba(42, 68, 128, 0.2)',
    foliageStyle: 'open',
    biteSpeedMult: 0.88,
    minCastY: 462,
    maxCastY: 625,
    speciesWeights: {
      wader: 2,
      nila: 6,
      mujair: 5,
      gabus: 14,
      gurame: 18,
      baung: 24,
      toman: 19,
      arwana: 12,
    },
  },
];

export function getSpotById(spotId) {
  return SPOTS.find((spot) => spot.id === spotId) ?? SPOTS[0];
}
