// Lantern Tide — main game loop and session orchestration.

import { SoundEngine } from './audio.js';
import { getSpotById, SESSION_CONFIG } from './config.js';
import {
  attemptHookOrReelAction,
  createFishingState,
  releaseCast,
  startCharge,
  updateFishing,
} from './fishing.js';
import { createInitialGearState, getActiveGear, getNextUpgrade } from './gear.js';
import { createInputController } from './input.js';
import { renderGameplayOverlay } from './render-hud.js';
import { renderReservoirScene } from './render-scene.js';
import { createUIController } from './ui.js';
import { createWorldState, getCurrentTimePhase, spawnFloatingText, updateWorld } from './world.js';

const canvas = document.getElementById('scene-canvas');
const ctx = canvas.getContext('2d');
const sound = new SoundEngine();

let spotId = 'shallows';
let world = createWorldState();
let fishing = createFishingState();
let gearState = createInitialGearState();
let session = createSessionState();
let panelOpen = false;
let catchOpen = false;
let sessionEnded = false;

function createSessionState() {
  return {
    coins: 0,
    totalEarned: 0,
    totalCatches: 0,
    speciesLog: {},
    bestCatch: null,
  };
}

function isGameplayPaused() {
  return panelOpen || catchOpen || sessionEnded;
}

const ui = createUIController({
  onSelectSpot(nextSpotId) {
    if (sessionEnded || catchOpen) return;
    if (fishing.phase === 'fighting') return; // Finish active fight before moving boat
    spotId = nextSpotId;
    if (fishing.phase !== 'idle') {
      fishing.phase = 'idle';
      fishing.activeFish = null;
    }
    const spot = getSpotById(spotId);
    spawnFloatingText(world, 640, 355, `Moved to ${spot.name} (${spot.depthLabel})`, '#ffe194');
  },

  onTogglePanel() {
    if (sessionEnded) return;
    if (panelOpen) {
      panelOpen = false;
      ui.hidePanel();
    } else {
      catchOpen = false;
      ui.hideCatchResult();
      panelOpen = true;
      ui.showPanel(session, gearState, world);
    }
  },

  onOpenPanel() {
    if (sessionEnded) return;
    panelOpen = true;
    ui.showPanel(session, gearState, world);
  },

  onClosePanel() {
    panelOpen = false;
    ui.hidePanel();
  },

  onCloseCatch() {
    catchOpen = false;
    ui.hideCatchResult();
    if (fishing.phase === 'caught') {
      fishing.phase = 'idle';
      fishing.activeFish = null;
    }
    checkSessionCompletion();
  },

  onBuyUpgrade(category) {
    const next = getNextUpgrade(gearState, category);
    if (!next || session.coins < next.tier.cost) return;
    session.coins -= next.tier.cost;
    gearState[category] = next.nextIndex;
    sound.playUpgrade();
    ui.renderLogAndShop(session, gearState, world);
    spawnFloatingText(world, 340, 320, `Equipped ${next.tier.name}!`, '#7ff7dc');
  },

  onToggleMute() {
    const muted = sound.toggleMute();
    ui.setMuted(muted);
  },

  onRestart() {
    spotId = 'shallows';
    world = createWorldState();
    fishing = createFishingState();
    gearState = createInitialGearState();
    session = createSessionState();
    panelOpen = false;
    catchOpen = false;
    sessionEnded = false;
    ui.hideEndModal();
    ui.hidePanel();
    ui.hideCatchResult();
  },
});

const input = createInputController(canvas, {
  onActionPress() {
    if (sessionEnded) return;
    if (catchOpen) {
      catchOpen = false;
      ui.hideCatchResult();
      if (fishing.phase === 'caught') {
        fishing.phase = 'idle';
        fishing.activeFish = null;
      }
      checkSessionCompletion();
      return;
    }
    if (panelOpen) return;

    if (fishing.phase === 'idle') {
      startCharge(fishing);
    } else if (fishing.phase === 'waiting' || fishing.phase === 'bite') {
      attemptHookOrReelAction(fishing, world, sound);
    }
  },

  onActionRelease() {
    if (isGameplayPaused()) return;
    if (fishing.phase === 'charging') {
      releaseCast(fishing, getSpotById(spotId), getActiveGear(gearState), world, sound);
    }
  },

  onSelectSpot(nextSpotId) {
    if (panelOpen || catchOpen || sessionEnded) return;
    if (fishing.phase === 'fighting') return;
    spotId = nextSpotId;
    if (fishing.phase !== 'idle') {
      fishing.phase = 'idle';
      fishing.activeFish = null;
    }
    const spot = getSpotById(spotId);
    spawnFloatingText(world, 640, 355, `Moved to ${spot.name} (${spot.depthLabel})`, '#ffe194');
  },

  onTogglePanel() {
    if (sessionEnded) return;
    if (panelOpen) {
      panelOpen = false;
      ui.hidePanel();
    } else {
      catchOpen = false;
      ui.hideCatchResult();
      panelOpen = true;
      ui.showPanel(session, gearState, world);
    }
  },

  onToggleMute() {
    const muted = sound.toggleMute();
    ui.setMuted(muted);
  },

  onEscape() {
    if (panelOpen) {
      panelOpen = false;
      ui.hidePanel();
    } else if (catchOpen) {
      catchOpen = false;
      ui.hideCatchResult();
      if (fishing.phase === 'caught') {
        fishing.phase = 'idle';
        fishing.activeFish = null;
      }
      checkSessionCompletion();
    }
  },
});

function handleFishCaught(caught) {
  const sp = caught.species;
  const existing = session.speciesLog[sp.id];
  const isNew = !existing;
  if (existing) {
    existing.count += 1;
    existing.bestKg = Math.max(existing.bestKg, caught.weightKg);
  } else {
    session.speciesLog[sp.id] = {
      count: 1,
      bestKg: caught.weightKg,
    };
  }

  session.coins += caught.coinValue;
  session.totalEarned += caught.coinValue;
  session.totalCatches += 1;
  if (!session.bestCatch || caught.weightKg > session.bestCatch.weightKg) {
    session.bestCatch = caught;
  }

  catchOpen = true;
  ui.showCatchResult(caught, isNew, session.totalCatches);
}

function checkSessionCompletion() {
  if (sessionEnded) return;
  if (session.totalEarned >= SESSION_CONFIG.goalCoins) {
    sessionEnded = true;
    ui.showEndModal(true, session);
  } else if (world.lanternRemaining <= 0) {
    sessionEnded = true;
    ui.showEndModal(false, session);
  }
}

let lastTimestamp = performance.now();

function frame(now) {
  const dt = Math.min(0.05, Math.max(0.001, (now - lastTimestamp) / 1000));
  lastTimestamp = now;

  const gear = getActiveGear(gearState);
  const spot = getSpotById(spotId);
  const timePhase = getCurrentTimePhase(world);

  updateWorld(world, dt, gear.line, isGameplayPaused());
  if (!isGameplayPaused()) {
    updateFishing(fishing, dt, input, spot, timePhase, gear, world, sound, {
      onCatch: handleFishCaught,
    });
    if (world.lanternRemaining <= 0 && fishing.phase !== 'fighting') {
      checkSessionCompletion();
    }
  }

  renderReservoirScene(ctx, world, spot, timePhase, fishing, gear);
  renderGameplayOverlay(ctx, world, spot, fishing, gear);
  ui.syncHud(session, world, spotId, timePhase, fishing.phase);

  requestAnimationFrame(frame);
}

Object.defineProperty(window, '__lanternTide', {
  get() {
    return {
      phase: fishing.phase,
      chargePower: fishing.chargePower,
      castProgress: fishing.castProgress,
      tension: fishing.fight.tension,
      safeCenter: fishing.fight.safeCenter,
      safeWidth: fishing.fight.safeWidth,
      inZone: fishing.fight.inZone,
      progress: fishing.fight.progress,
      danger: fishing.fight.danger,
      coins: session.coins,
      totalEarned: session.totalEarned,
      totalCatches: session.totalCatches,
      spotId,
      panelOpen,
      catchOpen,
      sessionEnded,
    };
  },
});

requestAnimationFrame(frame);
