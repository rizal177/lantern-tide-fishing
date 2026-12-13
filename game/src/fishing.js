// Complete fishing gameplay simulation: aim & cast arc, nibbles vs strike, tension reel-in fight.

import { BOAT_ANCHOR, SESSION_CONFIG } from './config.js';
import { rollFishInstance, rollSpeciesForCast } from './species.js';
import { spawnFloatingText, spawnRipple, spawnSplash, triggerShake } from './world.js';

export function createFishingState() {
  return {
    phase: 'idle', // idle | charging | casting | waiting | bite | fighting | caught
    chargePower: 0.25,
    chargeDir: 1,
    aimAngle: -0.58, // radians upward-right
    castStart: { x: BOAT_ANCHOR.rodBaseX + 90, y: BOAT_ANCHOR.rodBaseY - 70 },
    castTarget: { x: 760, y: 515 },
    castProgress: 0,
    castDuration: 0.85,
    castRatio: 0.5,
    bobber: { x: 760, y: 515, dipY: 0 },
    waitTimer: 0,
    nibbleTimer: 0,
    nibblesLeft: 0,
    biteTimer: 0,
    biteDuration: 1.4,
    activeFish: null,
    fight: {
      tension: 0.5,
      safeCenter: 0.5,
      safeWidth: 0.27,
      safeTarget: 0.5,
      patternTimer: 0,
      progress: 0.14,
      danger: 0,
      fishX: 760,
      fishY: 525,
      fishAngle: 0,
      breachTimer: 0,
      splashTimer: 0,
      inZone: true,
    },
    rodBend: 0,
  };
}

export function getRodTipPosition(fishing, rodTier, boatBobY) {
  const baseX = BOAT_ANCHOR.rodBaseX;
  const baseY = BOAT_ANCHOR.rodBaseY + boatBobY;
  const bend = fishing.rodBend;
  const angle = -0.68 + bend * 0.48;
  const length = rodTier.rodLength;
  return {
    baseX,
    baseY,
    tipX: baseX + Math.cos(angle) * length,
    tipY: baseY + Math.sin(angle) * length,
  };
}

export function startCharge(fishing) {
  if (fishing.phase !== 'idle') return;
  fishing.phase = 'charging';
  fishing.chargePower = 0.22;
  fishing.chargeDir = 1;
}

export function releaseCast(fishing, spot, gear, world, sound) {
  if (fishing.phase !== 'charging') return;
  const power = Math.max(0.18, Math.min(1, fishing.chargePower));
  const maxDist = SESSION_CONFIG.castBaseMaxDist * gear.rod.castMult;
  const dist = SESSION_CONFIG.castMinDist + power * (maxDist - SESSION_CONFIG.castMinDist);

  const boatBobY = Math.sin(world.boatBobPhase) * 3.5;
  const rod = getRodTipPosition(fishing, gear.rod, boatBobY);
  const targetX = Math.min(1190, Math.max(430, rod.tipX + dist));
  const targetY = spot.minCastY + (spot.maxCastY - spot.minCastY) * (0.25 + power * 0.65);

  fishing.castStart = { x: rod.tipX, y: rod.tipY };
  fishing.castTarget = { x: targetX, y: targetY };
  fishing.castProgress = 0;
  fishing.castDuration = 0.62 + power * 0.36;
  fishing.castRatio = power;
  fishing.bobber.x = rod.tipX;
  fishing.bobber.y = rod.tipY;
  fishing.bobber.dipY = 0;
  fishing.phase = 'casting';

  sound.playCast(power);
}

export function attemptHookOrReelAction(fishing, world, sound) {
  if (fishing.phase === 'waiting') {
    // Pulled too early on a nibble or empty water -> spooked!
    spawnRipple(world, fishing.bobber.x, fishing.bobber.y, 44, 'rgba(255, 160, 140, 0.55)');
    spawnFloatingText(world, fishing.bobber.x, fishing.bobber.y - 24, 'Too early! Wait for strike', '#ffb59c');
    fishing.phase = 'idle';
    fishing.rodBend = 0;
    return;
  }

  if (fishing.phase === 'bite') {
    // Hooked on time -> start fight!
    fishing.phase = 'fighting';
    fishing.fight.tension = 0.48;
    fishing.fight.safeCenter = 0.5;
    fishing.fight.safeTarget = 0.52;
    fishing.fight.patternTimer = 0.7;
    fishing.fight.progress = 0.16;
    fishing.fight.danger = 0;
    fishing.fight.fishX = fishing.bobber.x;
    fishing.fight.fishY = fishing.bobber.y + 8;
    fishing.fight.breachTimer = 0.25;
    fishing.fight.splashTimer = 0.15;
    spawnSplash(world, fishing.bobber.x, fishing.bobber.y, 18, 1.25);
    spawnFloatingText(world, fishing.bobber.x, fishing.bobber.y - 34, 'HOOKED! Keep tension in zone', '#7ff7dc');
    triggerShake(world, 6, 0.22);
    sound.playStrike();
  }
}

export function updateFishing(fishing, dt, input, spot, timePhase, gear, world, sound, callbacks) {
  const targetBend =
    fishing.phase === 'charging'
      ? -0.25 * fishing.chargePower
      : fishing.phase === 'fighting'
        ? 0.35 + fishing.fight.tension * 0.65
        : fishing.phase === 'bite'
          ? 0.42
          : 0.05;
  fishing.rodBend += (targetBend - fishing.rodBend) * Math.min(1, dt * 10);

  if (fishing.phase === 'charging') {
    if (input.pointerDragging) {
      const dx = Math.max(0, input.pointerX - BOAT_ANCHOR.rodBaseX);
      fishing.chargePower = Math.max(0.18, Math.min(1, (dx - 80) / 720));
    } else {
      fishing.chargePower += fishing.chargeDir * dt * 0.92;
      if (fishing.chargePower >= 1) {
        fishing.chargePower = 1;
        fishing.chargeDir = -1;
      } else if (fishing.chargePower <= 0.18) {
        fishing.chargePower = 0.18;
        fishing.chargeDir = 1;
      }
    }
    return;
  }

  if (fishing.phase === 'casting') {
    fishing.castProgress += dt / fishing.castDuration;
    const t = Math.min(1, fishing.castProgress);
    const sx = fishing.castStart.x;
    const sy = fishing.castStart.y;
    const tx = fishing.castTarget.x;
    const ty = fishing.castTarget.y;
    const arcHeight = 140 + fishing.castRatio * 130;

    fishing.bobber.x = sx + (tx - sx) * t;
    fishing.bobber.y = sy + (ty - sy) * t - Math.sin(t * Math.PI) * arcHeight;

    if (t >= 1) {
      fishing.phase = 'waiting';
      fishing.bobber.x = tx;
      fishing.bobber.y = ty;
      fishing.bobber.dipY = 0;

      const species = rollSpeciesForCast(spot, timePhase, gear.bait, fishing.castRatio);
      fishing.activeFish = rollFishInstance(species, gear.bait);
      fishing.fight.safeWidth = gear.rod.safeZoneWidth;

      const speed = spot.biteSpeedMult * gear.bait.biteSpeedMult;
      fishing.nibblesLeft = 1 + Math.floor(Math.random() * 2);
      fishing.nibbleTimer = (1.1 + Math.random() * 1.1) / speed;
      fishing.waitTimer = 0;

      spawnSplash(world, tx, ty, 10, 0.75);
      sound.playPlop();
    }
    return;
  }

  if (fishing.phase === 'waiting') {
    fishing.waitTimer += dt;
    fishing.bobber.dipY *= Math.pow(0.08, dt);
    fishing.nibbleTimer -= dt;
    if (fishing.nibbleTimer <= 0) {
      if (fishing.nibblesLeft > 0) {
        fishing.nibblesLeft--;
        fishing.bobber.dipY = 6;
        spawnRipple(world, fishing.bobber.x, fishing.bobber.y, 34, 'rgba(255, 224, 150, 0.55)');
        sound.playNibble();
        const speed = spot.biteSpeedMult * gear.bait.biteSpeedMult;
        fishing.nibbleTimer = (0.85 + Math.random() * 1.05) / speed;
      } else {
        // Real strike!
        fishing.phase = 'bite';
        fishing.biteDuration = 1.45;
        fishing.biteTimer = fishing.biteDuration;
        fishing.bobber.dipY = 16;
        spawnSplash(world, fishing.bobber.x, fishing.bobber.y, 14, 1.0);
        triggerShake(world, 3.5, 0.16);
        sound.playStrike();
      }
    }
    return;
  }

  if (fishing.phase === 'bite') {
    fishing.biteTimer -= dt;
    fishing.bobber.dipY = 12 + Math.sin(world.elapsed * 28) * 4;
    if (Math.random() < dt * 7) {
      spawnRipple(world, fishing.bobber.x, fishing.bobber.y, 48, 'rgba(255, 222, 118, 0.85)');
    }
    if (fishing.biteTimer <= 0) {
      spawnFloatingText(world, fishing.bobber.x, fishing.bobber.y - 26, 'Fish slipped away!', '#f29b9b');
      sound.playEscape();
      fishing.phase = 'idle';
      fishing.activeFish = null;
    }
    return;
  }

  if (fishing.phase === 'fighting') {
    const f = fishing.fight;
    const sp = fishing.activeFish.species;
    f.safeWidth = gear.rod.safeZoneWidth;

    // Move safe zone according to species behavior
    f.patternTimer -= dt;
    if (f.patternTimer <= 0) {
      const half = f.safeWidth * 0.5;
      const minC = half + 0.08;
      const maxC = 1 - half - 0.08;
      if (sp.fightStyle === 'lunge' || sp.fightStyle === 'thrash' || sp.fightStyle === 'dragon') {
        f.safeTarget = minC + Math.random() * (maxC - minC);
        f.patternTimer = 0.72 + Math.random() * 0.55;
      } else {
        const delta = (Math.random() - 0.5) * 0.42;
        f.safeTarget = Math.max(minC, Math.min(maxC, f.safeCenter + delta));
        f.patternTimer = 0.95 + Math.random() * 0.65;
      }
    }

    const zoneStep = (f.safeTarget - f.safeCenter) * Math.min(1, dt * (2.1 * sp.zoneSpeed));
    f.safeCenter += zoneStep;

    // Tension control: hold Space / Mouse to reel (raise tension), release to ease
    const reeling = input.actionHeld;
    const fishSurge = Math.sin(world.elapsed * (3.2 * sp.zoneSpeed)) * 0.12 * sp.pullStrength;
    if (reeling) {
      f.tension += (0.58 + fishSurge * 0.35) * dt;
    } else {
      f.tension -= (0.48 - fishSurge * 0.25) * dt;
    }
    f.tension = Math.max(0.02, Math.min(0.98, f.tension));

    const distFromSafe = Math.abs(f.tension - f.safeCenter);
    f.inZone = distFromSafe <= f.safeWidth * 0.5;

    if (f.inZone) {
      const reelGain = (0.21 * gear.rod.reelSpeed) / sp.stamina;
      f.progress = Math.min(1, f.progress + reelGain * dt);
      f.danger = Math.max(0, f.danger - 0.28 * gear.line.dangerDecayMult * dt);
      if (reeling) sound.playReelTick(true);
    } else {
      const outside = distFromSafe - f.safeWidth * 0.5;
      const dangerRate = (0.24 + outside * 0.75) * sp.pullStrength * gear.line.dangerBuildMult;
      f.danger = Math.min(1, f.danger + dangerRate * dt);
      f.progress = Math.max(0.04, f.progress - 0.045 * dt);
      if (reeling) sound.playReelTick(false);
    }

    // Update visible fish position & splashing struggle on the line
    const boatBobY = Math.sin(world.boatBobPhase) * 3.5;
    const rod = getRodTipPosition(fishing, gear.rod, boatBobY);
    const startX = fishing.castTarget.x;
    const endX = rod.tipX + 68;
    const baseX = startX + (endX - startX) * f.progress;
    const thrashX = Math.sin(world.elapsed * 9.5) * (16 + sp.pullStrength * 10);
    const thrashY = Math.cos(world.elapsed * 7.2) * 8;
    f.fishX = baseX + thrashX;
    f.fishY = fishing.castTarget.y - f.progress * 42 + thrashY;
    f.fishAngle = Math.sin(world.elapsed * 11) * 0.22;

    f.splashTimer -= dt;
    if (f.splashTimer <= 0) {
      spawnSplash(world, f.fishX, f.fishY, 7 + Math.round(sp.pullStrength * 4), 0.7 + sp.pullStrength * 0.35);
      f.splashTimer = 0.28 + Math.random() * 0.25;
    }

    if (f.danger >= 1) {
      spawnSplash(world, f.fishX, f.fishY, 18, 1.3);
      spawnFloatingText(world, f.fishX, f.fishY - 30, 'Line snapped! Fish escaped', '#f26c6c');
      triggerShake(world, 7, 0.25);
      sound.playEscape();
      fishing.phase = 'idle';
      fishing.activeFish = null;
      return;
    }

    if (f.progress >= 1) {
      const caught = fishing.activeFish;
      fishing.phase = 'caught';
      spawnSplash(world, f.fishX, f.fishY, 22, 1.25);
      spawnFloatingText(world, rod.tipX + 40, rod.tipY - 26, `+${caught.coinValue} coins!`, '#ffe194');
      sound.playCatch(caught.species.rarity === 'rare' || caught.species.rarity === 'legendary');
      callbacks.onCatch(caught);
    }
  }
}
