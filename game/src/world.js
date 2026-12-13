// Reservoir world state: time-of-day, lantern fuel, fireflies, ripples, splashes, floating notices.

import { CANVAS_HEIGHT, CANVAS_WIDTH, HORIZON_Y, SESSION_CONFIG, TIME_PHASES } from './config.js';

export function createWorldState() {
  const fireflies = [];
  for (let i = 0; i < 34; i++) {
    fireflies.push({
      x: 40 + Math.random() * (CANVAS_WIDTH - 80),
      y: 120 + Math.random() * (HORIZON_Y - 110),
      vx: (Math.random() - 0.5) * 16,
      vy: (Math.random() - 0.5) * 9,
      phase: Math.random() * Math.PI * 2,
      radius: 1.6 + Math.random() * 2.1,
    });
  }

  const stars = [];
  for (let i = 0; i < 65; i++) {
    stars.push({
      x: Math.random() * CANVAS_WIDTH,
      y: 18 + Math.random() * (HORIZON_Y - 135),
      size: 0.9 + Math.random() * 1.6,
      twinkle: Math.random() * Math.PI * 2,
    });
  }

  return {
    elapsed: 0,
    lanternRemaining: SESSION_CONFIG.lanternDurationSec,
    lanternMax: SESSION_CONFIG.lanternDurationSec,
    boatBobPhase: 0,
    lanternSway: 0,
    shakeTime: 0,
    shakeMag: 0,
    fireflies,
    stars,
    ripples: [],
    splashes: [],
    floatingTexts: [],
  };
}

export function getCurrentTimePhase(world) {
  const progress = 1 - Math.max(0, world.lanternRemaining / world.lanternMax);
  let active = TIME_PHASES[0];
  for (const phase of TIME_PHASES) {
    if (progress >= phase.minProgress) active = phase;
  }
  return active;
}

export function spawnRipple(world, x, y, maxRadius = 46, color = 'rgba(255, 224, 160, 0.55)') {
  world.ripples.push({
    x,
    y,
    radius: 5,
    maxRadius,
    alpha: 0.85,
    color,
  });
}

export function spawnSplash(world, x, y, count = 12, energy = 1) {
  for (let i = 0; i < count; i++) {
    const angle = -Math.PI * (0.15 + Math.random() * 0.7);
    const speed = (65 + Math.random() * 135) * energy;
    world.splashes.push({
      x: x + (Math.random() - 0.5) * 18,
      y: y + (Math.random() - 0.5) * 6,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0.45 + Math.random() * 0.35,
      maxLife: 0.8,
      size: 2.2 + Math.random() * 2.8,
    });
  }
  spawnRipple(world, x, y, 52 + energy * 24, 'rgba(215, 240, 255, 0.72)');
}

export function spawnFloatingText(world, x, y, text, color = '#ffe194') {
  world.floatingTexts.push({
    x,
    y,
    text,
    color,
    life: 1.55,
    maxLife: 1.55,
  });
}

export function triggerShake(world, mag = 5, duration = 0.22) {
  world.shakeMag = Math.max(world.shakeMag, mag);
  world.shakeTime = Math.max(world.shakeTime, duration);
}

export function updateWorld(world, dt, activeLineGear, paused) {
  world.elapsed += dt;
  world.boatBobPhase += dt * 1.45;
  world.lanternSway = Math.sin(world.elapsed * 1.9) * 0.085;

  if (!paused && world.lanternRemaining > 0) {
    world.lanternRemaining = Math.max(0, world.lanternRemaining - dt * activeLineGear.lanternBurnMult);
  }

  if (world.shakeTime > 0) {
    world.shakeTime = Math.max(0, world.shakeTime - dt);
    if (world.shakeTime === 0) world.shakeMag = 0;
  }

  for (const f of world.fireflies) {
    f.phase += dt * 2.4;
    f.x += f.vx * dt + Math.sin(f.phase * 0.7) * 6 * dt;
    f.y += f.vy * dt + Math.cos(f.phase) * 5 * dt;
    if (f.x < 25) f.x = CANVAS_WIDTH - 25;
    if (f.x > CANVAS_WIDTH - 25) f.x = 25;
    if (f.y < 85) f.y = HORIZON_Y - 24;
    if (f.y > HORIZON_Y - 12) f.y = 95;
  }

  for (let i = world.ripples.length - 1; i >= 0; i--) {
    const r = world.ripples[i];
    r.radius += dt * 42;
    r.alpha -= dt * 0.65;
    if (r.alpha <= 0 || r.radius >= r.maxRadius) {
      world.ripples.splice(i, 1);
    }
  }

  for (let i = world.splashes.length - 1; i >= 0; i--) {
    const p = world.splashes[i];
    p.life -= dt;
    p.vy += 380 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.life <= 0 || p.y > CANVAS_HEIGHT) {
      world.splashes.splice(i, 1);
    }
  }

  for (let i = world.floatingTexts.length - 1; i >= 0; i--) {
    const t = world.floatingTexts[i];
    t.life -= dt;
    t.y -= dt * 36;
    if (t.life <= 0) {
      world.floatingTexts.splice(i, 1);
    }
  }
}
