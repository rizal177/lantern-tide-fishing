// Renders the Javanese dusk reservoir: sky, volcanic silhouettes, reflective water, lantern boat, fireflies.

import { BOAT_ANCHOR, CANVAS_HEIGHT, CANVAS_WIDTH, HORIZON_Y } from './config.js';
import { getRodTipPosition } from './fishing.js';
import { drawFishSpecies } from './render-fish.js';

export function renderReservoirScene(ctx, world, spot, timePhase, fishing, gear) {
  ctx.save();
  if (world.shakeTime > 0) {
    const sx = (Math.random() - 0.5) * world.shakeMag * 2;
    const sy = (Math.random() - 0.5) * world.shakeMag * 2;
    ctx.translate(sx, sy);
  }

  drawSkyAndCelestials(ctx, world, timePhase);
  drawMountainSilhouettes(ctx, timePhase);
  drawWaterAndReflections(ctx, world, spot, timePhase);
  drawSpotScenery(ctx, world, spot);
  drawLanternBoatAndFisherman(ctx, world, fishing, gear);
  drawActiveFishInWater(ctx, world, fishing);
  drawRipplesAndSplashes(ctx, world);
  drawFireflies(ctx, world, timePhase);

  ctx.restore();
}

function drawSkyAndCelestials(ctx, world, timePhase) {
  const skyGrad = ctx.createLinearGradient(0, 0, 0, HORIZON_Y);
  skyGrad.addColorStop(0, timePhase.skyTop);
  skyGrad.addColorStop(0.56, timePhase.skyMid);
  skyGrad.addColorStop(1, timePhase.skyHorizon);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, CANVAS_WIDTH, HORIZON_Y);

  // Warm dusk sun glow near the volcanic saddle
  const sunX = 875;
  const sunY = HORIZON_Y - 18;
  const sunRadius = timePhase.id === 'night' ? 140 : 230;
  const glow = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, sunRadius);
  if (timePhase.id === 'night') {
    glow.addColorStop(0, 'rgba(170, 200, 255, 0.22)');
    glow.addColorStop(1, 'rgba(170, 200, 255, 0)');
  } else {
    glow.addColorStop(0, 'rgba(255, 214, 138, 0.62)');
    glow.addColorStop(0.45, 'rgba(240, 134, 88, 0.25)');
    glow.addColorStop(1, 'rgba(240, 134, 88, 0)');
  }
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, CANVAS_WIDTH, HORIZON_Y);

  // Twinkling stars
  for (const s of world.stars) {
    const twinkle = 0.45 + 0.55 * Math.sin(world.elapsed * 2.1 + s.twinkle);
    ctx.fillStyle = `rgba(255, 246, 224, ${(twinkle * timePhase.starAlpha).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
    ctx.fill();
  }

  // Crescent moon in upper right
  const moonX = 1090;
  const moonY = 122;
  ctx.save();
  ctx.globalAlpha = 0.42 + timePhase.starAlpha * 0.55;
  ctx.fillStyle = '#fff3cf';
  ctx.beginPath();
  ctx.arc(moonX, moonY, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = timePhase.skyTop;
  ctx.beginPath();
  ctx.arc(moonX + 9, moonY - 5, 19, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Soft dusk cloud bands
  ctx.save();
  ctx.fillStyle = timePhase.id === 'night' ? 'rgba(110, 135, 190, 0.08)' : 'rgba(255, 196, 146, 0.14)';
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 360 + world.elapsed * (4 + i * 1.5)) % (CANVAS_WIDTH + 320)) - 160;
    const cy = 125 + i * 44;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 135 + i * 18, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawMountainSilhouettes(ctx, timePhase) {
  // Distant volcanic range (twin Javanese peaks)
  ctx.fillStyle = timePhase.mountainFar;
  ctx.beginPath();
  ctx.moveTo(0, HORIZON_Y);
  ctx.lineTo(0, 315);
  ctx.lineTo(135, 286);
  ctx.lineTo(295, 224);
  ctx.lineTo(420, 294);
  ctx.lineTo(590, 268);
  ctx.lineTo(758, 186); // Main volcanic cone
  ctx.lineTo(905, 292);
  ctx.lineTo(1062, 232); // Secondary ridge
  ctx.lineTo(1200, 288);
  ctx.lineTo(CANVAS_WIDTH, 272);
  ctx.lineTo(CANVAS_WIDTH, HORIZON_Y);
  ctx.closePath();
  ctx.fill();

  // Near forested foothills & shoreline silhouette
  ctx.fillStyle = timePhase.mountainNear;
  ctx.beginPath();
  ctx.moveTo(0, HORIZON_Y);
  ctx.lineTo(0, 344);
  ctx.quadraticCurveTo(185, 318, 360, 355);
  ctx.quadraticCurveTo(540, 336, 725, 362);
  ctx.quadraticCurveTo(960, 326, 1140, 352);
  ctx.lineTo(CANVAS_WIDTH, 338);
  ctx.lineTo(CANVAS_WIDTH, HORIZON_Y);
  ctx.closePath();
  ctx.fill();

  // Subtle shoreline village lamps along the far bank
  for (let i = 0; i < 9; i++) {
    const lx = 470 + i * 86 + Math.sin(i * 3.1) * 18;
    const ly = HORIZON_Y - 6;
    const flick = 0.55 + 0.35 * Math.sin(i * 2.3);
    ctx.fillStyle = `rgba(255, 206, 118, ${(flick * 0.72).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(lx, ly, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawWaterAndReflections(ctx, world, spot, timePhase) {
  const waterGrad = ctx.createLinearGradient(0, HORIZON_Y, 0, CANVAS_HEIGHT);
  waterGrad.addColorStop(0, timePhase.waterTop);
  waterGrad.addColorStop(1, timePhase.waterBottom);
  ctx.fillStyle = waterGrad;
  ctx.fillRect(0, HORIZON_Y, CANVAS_WIDTH, CANVAS_HEIGHT - HORIZON_Y);

  // Spot water color tint
  ctx.fillStyle = spot.waterTint;
  ctx.fillRect(0, HORIZON_Y, CANVAS_WIDTH, CANVAS_HEIGHT - HORIZON_Y);

  // Shimmering horizon reflection path under sun/moon
  const shimmerX = 875;
  for (let i = 0; i < 24; i++) {
    const t = i / 24;
    const y = HORIZON_Y + 8 + t * (CANVAS_HEIGHT - HORIZON_Y - 24);
    const width = 40 + t * 145 + Math.sin(world.elapsed * 2.2 + i) * 14;
    const offset = Math.sin(world.elapsed * 1.8 + i * 0.9) * (6 + t * 16);
    ctx.fillStyle =
      timePhase.id === 'night'
        ? `rgba(175, 208, 255, ${(0.12 * (1 - t * 0.65)).toFixed(3)})`
        : `rgba(255, 188, 120, ${(0.22 * (1 - t * 0.65)).toFixed(3)})`;
    ctx.fillRect(shimmerX - width * 0.5 + offset, y, width, 2.4 + t * 2);
  }

  // Warm golden reflection column from the boat's hanging lantern
  const lanternX = BOAT_ANCHOR.x + 96;
  const boatBobY = Math.sin(world.boatBobPhase) * 3.5;
  const lanternGlow = ctx.createRadialGradient(
    lanternX,
    BOAT_ANCHOR.y + 18 + boatBobY,
    8,
    lanternX,
    BOAT_ANCHOR.y + 85 + boatBobY,
    170,
  );
  lanternGlow.addColorStop(0, 'rgba(255, 208, 108, 0.36)');
  lanternGlow.addColorStop(0.55, 'rgba(245, 162, 68, 0.14)');
  lanternGlow.addColorStop(1, 'rgba(245, 162, 68, 0)');
  ctx.fillStyle = lanternGlow;
  ctx.fillRect(lanternX - 180, HORIZON_Y, 360, CANVAS_HEIGHT - HORIZON_Y);

  for (let i = 0; i < 14; i++) {
    const y = BOAT_ANCHOR.y + 18 + i * 14;
    const w = 36 + Math.sin(world.elapsed * 3.1 + i) * 12 + i * 2.5;
    ctx.fillStyle = `rgba(255, 212, 118, ${(0.28 - i * 0.017).toFixed(3)})`;
    ctx.fillRect(lanternX - w * 0.5 + Math.sin(world.elapsed * 2 + i) * 5, y, w, 2.5);
  }

  // Gentle horizontal water wave lines
  ctx.strokeStyle = 'rgba(255, 240, 214, 0.08)';
  ctx.lineWidth = 1.2;
  for (let row = 0; row < 12; row++) {
    const y = HORIZON_Y + 18 + row * 26;
    const shift = Math.sin(world.elapsed * 0.9 + row) * 28;
    ctx.beginPath();
    ctx.moveTo(40 + shift, y);
    ctx.lineTo(220 + shift, y);
    ctx.moveTo(520 - shift, y + 6);
    ctx.lineTo(740 - shift, y + 6);
    ctx.moveTo(960 + shift * 0.7, y - 4);
    ctx.lineTo(1180 + shift * 0.7, y - 4);
    ctx.stroke();
  }
}

function drawSpotScenery(ctx, world, spot) {
  if (spot.foliageStyle === 'lotus') {
    // Floating lotus pads & soft pink blossoms on right & foreground edges
    const pads = [
      { x: 640, y: 635, r: 28, flower: true },
      { x: 705, y: 656, r: 22, flower: false },
      { x: 1035, y: 585, r: 30, flower: true },
      { x: 1110, y: 618, r: 25, flower: false },
      { x: 1175, y: 552, r: 20, flower: false },
    ];
    for (const p of pads) {
      const bob = Math.sin(world.elapsed * 1.4 + p.x * 0.02) * 2;
      ctx.save();
      ctx.translate(p.x, p.y + bob);
      ctx.scale(1, 0.42);
      ctx.fillStyle = '#204a3e';
      ctx.beginPath();
      ctx.arc(0, 0, p.r, 0.25, Math.PI * 2 - 0.15);
      ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#3c7a64';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();

      if (p.flower) {
        ctx.fillStyle = '#f29cb6';
        ctx.beginPath();
        ctx.ellipse(p.x, p.y - 6 + bob, 9, 5, -0.25, 0, Math.PI * 2);
        ctx.ellipse(p.x, p.y - 6 + bob, 9, 5, 0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffd978';
        ctx.beginPath();
        ctx.arc(p.x, p.y - 7 + bob, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (spot.foliageStyle === 'bamboo') {
    // Weathered Javanese bamboo fishing stakes emerging from the reservoir
    const stakes = [
      { x: 615, y: 452, h: 66 },
      { x: 642, y: 462, h: 52 },
      { x: 1075, y: 448, h: 80 },
      { x: 1106, y: 458, h: 64 },
      { x: 1134, y: 466, h: 50 },
    ];
    for (const st of stakes) {
      ctx.strokeStyle = '#2b241d';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(st.x, st.y);
      ctx.lineTo(st.x + 3, st.y - st.h);
      ctx.stroke();

      // Water reflection of stake
      ctx.strokeStyle = 'rgba(20, 18, 22, 0.35)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(st.x, st.y);
      ctx.lineTo(st.x - 2, st.y + st.h * 0.55);
      ctx.stroke();
    }
    // Cross-lashings
    ctx.strokeStyle = '#47392b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(1072, 412);
    ctx.lineTo(1138, 426);
    ctx.stroke();
  } else {
    // Deep Caldera: distant volcanic rock outcrops on far right
    ctx.fillStyle = '#141a30';
    ctx.beginPath();
    ctx.moveTo(1140, 426);
    ctx.lineTo(1182, 386);
    ctx.lineTo(1235, 398);
    ctx.lineTo(1280, 378);
    ctx.lineTo(1280, 434);
    ctx.closePath();
    ctx.fill();
  }
}

function drawLanternBoatAndFisherman(ctx, world, fishing, gear) {
  const bobY = Math.sin(world.boatBobPhase) * 3.5;
  const tilt = Math.cos(world.boatBobPhase * 0.85) * 0.015;
  const bx = BOAT_ANCHOR.x;
  const by = BOAT_ANCHOR.y + bobY;

  ctx.save();
  ctx.translate(bx, by);
  ctx.rotate(tilt);

  // Boat water shadow
  ctx.fillStyle = 'rgba(5, 8, 18, 0.52)';
  ctx.beginPath();
  ctx.ellipse(6, 16, 128, 17, 0, 0, Math.PI * 2);
  ctx.fill();

  // Traditional Javanese wooden perahu hull
  const hullGrad = ctx.createLinearGradient(0, -18, 0, 16);
  hullGrad.addColorStop(0, '#5a3a28');
  hullGrad.addColorStop(1, '#261712');
  ctx.fillStyle = hullGrad;
  ctx.beginPath();
  ctx.moveTo(-124, -14);
  ctx.quadraticCurveTo(-105, 16, -65, 16);
  ctx.lineTo(76, 16);
  ctx.quadraticCurveTo(114, 14, 134, -22);
  ctx.lineTo(122, -24);
  ctx.quadraticCurveTo(96, 2, 70, 2);
  ctx.lineTo(-82, 2);
  ctx.quadraticCurveTo(-104, 0, -114, -16);
  ctx.closePath();
  ctx.fill();

  // Warm gold trim stripe on hull
  ctx.strokeStyle = '#d99a4e';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-108, -2);
  ctx.lineTo(82, 4);
  ctx.quadraticCurveTo(106, 2, 124, -16);
  ctx.stroke();

  // Fisherman silhouette + sarong + traditional caping conical hat
  // Torso
  ctx.fillStyle = '#252d42';
  ctx.beginPath();
  ctx.moveTo(-8, 2);
  ctx.lineTo(2, -46);
  ctx.lineTo(28, -44);
  ctx.lineTo(36, 2);
  ctx.closePath();
  ctx.fill();

  // Warm rim highlight on fisherman facing the lantern
  ctx.strokeStyle = 'rgba(255, 206, 120, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(28, -44);
  ctx.lineTo(36, 2);
  ctx.stroke();

  // Head
  ctx.fillStyle = '#3a2c26';
  ctx.beginPath();
  ctx.arc(16, -56, 10, 0, Math.PI * 2);
  ctx.fill();

  // Caping (conical woven hat)
  ctx.fillStyle = '#b98b4d';
  ctx.beginPath();
  ctx.moveTo(-12, -59);
  ctx.lineTo(16, -80);
  ctx.lineTo(44, -58);
  ctx.quadraticCurveTo(16, -52, -12, -59);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#f2cf88';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(16, -80);
  ctx.lineTo(44, -58);
  ctx.stroke();

  // Arms holding rod handle
  ctx.strokeStyle = '#2e3852';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(24, -36);
  ctx.lineTo(54, -54);
  ctx.stroke();

  // Bow lantern pole
  ctx.strokeStyle = '#3d281c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(86, 2);
  ctx.lineTo(94, -92);
  ctx.quadraticCurveTo(96, -104, 110, -98);
  ctx.stroke();

  // Hanging lantern with gentle pendulum sway
  ctx.save();
  ctx.translate(108, -96);
  ctx.rotate(world.lanternSway);

  // Soft outer lantern halo
  const fuelRatio = Math.max(0.25, world.lanternRemaining / world.lanternMax);
  const haloR = 54 + fuelRatio * 42 + Math.sin(world.elapsed * 5.2) * 4;
  const halo = ctx.createRadialGradient(0, 18, 4, 0, 18, haloR);
  halo.addColorStop(0, 'rgba(255, 224, 134, 0.72)');
  halo.addColorStop(0.45, 'rgba(242, 158, 66, 0.25)');
  halo.addColorStop(1, 'rgba(242, 158, 66, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 18, haloR, 0, Math.PI * 2);
  ctx.fill();

  // Lantern frame
  ctx.fillStyle = '#241a16';
  ctx.fillRect(-7, 4, 14, 4);
  ctx.fillRect(-8, 28, 16, 4);
  ctx.fillStyle = '#ffe599';
  ctx.fillRect(-6, 8, 12, 20);
  ctx.fillStyle = '#fff9df';
  ctx.beginPath();
  ctx.arc(0, 19, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.restore();

  // Fishing rod (drawn in world space so tip aligns exactly with fishing line)
  const rod = getRodTipPosition(fishing, gear.rod, bobY);
  const midX = (rod.baseX + rod.tipX) * 0.5 - fishing.rodBend * 14;
  const midY = (rod.baseY + rod.tipY) * 0.5 - 24 - fishing.rodBend * 16;

  ctx.save();
  ctx.lineCap = 'round';
  // Dark outer outline so the rod reads cleanly against the bright lantern glow
  ctx.strokeStyle = '#14111a';
  ctx.lineWidth = 7.4;
  ctx.beginPath();
  ctx.moveTo(rod.baseX, rod.baseY);
  ctx.quadraticCurveTo(midX, midY, rod.tipX, rod.tipY);
  ctx.stroke();

  // Main rod shaft
  ctx.strokeStyle = gear.rod.rodColor;
  ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.moveTo(rod.baseX, rod.baseY);
  ctx.quadraticCurveTo(midX, midY, rod.tipX, rod.tipY);
  ctx.stroke();

  // Distinct flexible tip section
  ctx.strokeStyle = gear.rod.tipColor;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(midX + (rod.tipX - midX) * 0.55, midY + (rod.tipY - midY) * 0.55);
  ctx.lineTo(rod.tipX, rod.tipY);
  ctx.stroke();

  // Rod tip eyelet ring
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(rod.tipX, rod.tipY, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawActiveFishInWater(ctx, world, fishing) {
  if (fishing.phase !== 'fighting' || !fishing.activeFish) return;
  const f = fishing.fight;
  const sp = fishing.activeFish.species;

  ctx.save();
  // Frothy wake beneath the struggling fish
  ctx.fillStyle = 'rgba(215, 240, 255, 0.34)';
  ctx.beginPath();
  ctx.ellipse(f.fishX, f.fishY + 10, 46, 13, 0, 0, Math.PI * 2);
  ctx.fill();

  const scale = 0.78 + fishing.activeFish.sizeRatio * 0.42;
  drawFishSpecies(ctx, sp, {
    x: f.fishX,
    y: f.fishY - 4,
    scale,
    angle: f.fishAngle - 0.14,
    flipX: true, // Facing away from boat as it pulls!
    swimPhase: world.elapsed * 16,
  });

  // Waterline foam mask across bottom edge of fish so it feels partially submerged
  ctx.fillStyle = 'rgba(180, 224, 248, 0.36)';
  ctx.beginPath();
  ctx.ellipse(f.fishX + 4, f.fishY + 9, 36, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawRipplesAndSplashes(ctx, world) {
  for (const r of world.ripples) {
    ctx.save();
    ctx.strokeStyle = r.color;
    ctx.globalAlpha = Math.max(0, r.alpha);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.radius, r.radius * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  for (const p of world.splashes) {
    ctx.save();
    ctx.fillStyle = '#dff2ff';
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawFireflies(ctx, world, timePhase) {
  for (const f of world.fireflies) {
    const pulse = 0.35 + 0.65 * Math.sin(f.phase);
    const alpha = pulse * timePhase.fireflyAlpha;
    const glow = ctx.createRadialGradient(f.x, f.y, 0.5, f.x, f.y, f.radius * 4.5);
    glow.addColorStop(0, `rgba(255, 244, 168, ${alpha.toFixed(3)})`);
    glow.addColorStop(1, 'rgba(255, 210, 90, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.radius * 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
}
