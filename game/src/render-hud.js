// Canvas-drawn gameplay HUD: cast arc, fishing line, glowing bobber, bite cue, and tension fight bar.

import { SESSION_CONFIG } from './config.js';
import { getRodTipPosition } from './fishing.js';

export function renderGameplayOverlay(ctx, world, spot, fishing, gear) {
  const bobY = Math.sin(world.boatBobPhase) * 3.5;
  const rod = getRodTipPosition(fishing, gear.rod, bobY);

  if (fishing.phase === 'charging') {
    drawCastAimPreview(ctx, rod, spot, fishing, gear);
  }

  if (
    fishing.phase === 'casting' ||
    fishing.phase === 'waiting' ||
    fishing.phase === 'bite' ||
    fishing.phase === 'fighting'
  ) {
    drawFishingLineAndBobber(ctx, world, rod, fishing, gear);
  }

  if (fishing.phase === 'bite') {
    drawBiteIndicator(ctx, world, fishing);
  }

  if (fishing.phase === 'fighting') {
    drawFightTensionUI(ctx, fishing);
  }

  drawFloatingTexts(ctx, world);
}

function drawCastAimPreview(ctx, rod, spot, fishing, gear) {
  const power = fishing.chargePower;
  const maxDist = SESSION_CONFIG.castBaseMaxDist * gear.rod.castMult;
  const dist = SESSION_CONFIG.castMinDist + power * (maxDist - SESSION_CONFIG.castMinDist);
  const targetX = Math.min(1190, Math.max(430, rod.tipX + dist));
  const targetY = spot.minCastY + (spot.maxCastY - spot.minCastY) * (0.25 + power * 0.65);
  const arcHeight = 140 + power * 130;

  // Distinct luminous cyan-white parabolic cast trajectory arc
  ctx.save();
  ctx.strokeStyle = 'rgba(127, 247, 220, 0.88)';
  ctx.lineWidth = 2.8;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  for (let i = 0; i <= 28; i++) {
    const t = i / 28;
    const px = rod.tipX + (targetX - rod.tipX) * t;
    const py = rod.tipY + (targetY - rod.tipY) * t - Math.sin(t * Math.PI) * arcHeight;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.setLineDash([]);

  // Glowing bobber preview riding along the arc apex so cast direction reads immediately
  const bobT = 0.44;
  const bx = rod.tipX + (targetX - rod.tipX) * bobT;
  const by = rod.tipY + (targetY - rod.tipY) * bobT - Math.sin(bobT * Math.PI) * arcHeight;
  const bobGlow = ctx.createRadialGradient(bx, by, 2, bx, by, 22);
  bobGlow.addColorStop(0, 'rgba(255, 224, 140, 0.85)');
  bobGlow.addColorStop(1, 'rgba(255, 224, 140, 0)');
  ctx.fillStyle = bobGlow;
  ctx.beginPath();
  ctx.arc(bx, by, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = gear.bait.bobberCore;
  ctx.beginPath();
  ctx.arc(bx, by, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fffdf5';
  ctx.beginPath();
  ctx.arc(bx - 1.5, by - 1.8, 2.4, 0, Math.PI * 2);
  ctx.fill();

  // Target landing ring on the water
  ctx.strokeStyle = 'rgba(127, 247, 220, 0.85)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(targetX, targetY, 28, 10, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 226, 148, 0.65)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(targetX, targetY, 12, 4.5, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Power bar positioned cleanly in the dusk sky above the boat (out of the water!)
  const barX = rod.baseX - 38;
  const barY = rod.baseY - 146;
  const barW = 176;
  const barH = 16;
  ctx.fillStyle = 'rgba(11, 17, 33, 0.9)';
  roundRect(ctx, barX - 12, barY - 30, barW + 24, barH + 42, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(247, 197, 95, 0.62)';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  ctx.fillStyle = '#ffe194';
  ctx.font = '800 13px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`CAST POWER  ${Math.round(power * 100)}%`, barX, barY - 10);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
  roundRect(ctx, barX, barY, barW, barH, 8);
  ctx.fill();

  const fillGrad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
  fillGrad.addColorStop(0, '#57d6c6');
  fillGrad.addColorStop(0.6, '#f7c55f');
  fillGrad.addColorStop(1, '#ff7b47');
  ctx.fillStyle = fillGrad;
  roundRect(ctx, barX, barY, Math.max(10, barW * power), barH, 8);
  ctx.fill();
  ctx.restore();
}

function drawFishingLineAndBobber(ctx, world, rod, fishing, gear) {
  const endX = fishing.phase === 'fighting' ? fishing.fight.fishX - 24 : fishing.bobber.x;
  const endY =
    fishing.phase === 'fighting'
      ? fishing.fight.fishY - 4
      : fishing.bobber.y + fishing.bobber.dipY;

  ctx.save();
  if (fishing.phase === 'fighting') {
    // Taut, subtly vibrating tension line
    const vibe = Math.sin(world.elapsed * 45) * (fishing.fight.inZone ? 1.5 : 4.2);
    const midX = (rod.tipX + endX) * 0.5;
    const midY = (rod.tipY + endY) * 0.5 + 10 + vibe;
    ctx.strokeStyle = fishing.fight.inZone ? gear.line.lineColor : '#ff8c7a';
    ctx.lineWidth = fishing.fight.inZone ? 2.4 : 3.0;
    ctx.beginPath();
    ctx.moveTo(rod.tipX, rod.tipY);
    ctx.quadraticCurveTo(midX, midY, endX, endY);
    ctx.stroke();
  } else {
    // Graceful arcing / catenary fishing line
    const sag = fishing.phase === 'casting' ? -42 : 44;
    const midX = (rod.tipX + endX) * 0.5;
    const midY = (rod.tipY + endY) * 0.5 + sag;
    ctx.strokeStyle = fishing.phase === 'casting' ? '#fff2c2' : gear.line.lineColor;
    ctx.lineWidth = fishing.phase === 'casting' ? 2.6 : 2.0;
    ctx.beginPath();
    ctx.moveTo(rod.tipX, rod.tipY);
    ctx.quadraticCurveTo(midX, midY, endX, endY);
    ctx.stroke();

    // Subtle luminous trail behind bobber while flying through the dusk air
    if (fishing.phase === 'casting') {
      ctx.strokeStyle = 'rgba(255, 224, 140, 0.35)';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(midX, midY);
      ctx.quadraticCurveTo((midX + endX) * 0.5, (midY + endY) * 0.5 - 6, endX, endY);
      ctx.stroke();
    }

    // Glowing bobber / lure
    const glow = ctx.createRadialGradient(endX, endY, 2, endX, endY, 24);
    glow.addColorStop(0, gear.bait.bobberGlow);
    glow.addColorStop(1, 'rgba(255, 220, 130, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(endX, endY, 24, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = gear.bait.bobberCore;
    ctx.beginPath();
    ctx.arc(endX, endY, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fffdf5';
    ctx.beginPath();
    ctx.arc(endX - 1.5, endY - 2, 2.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawBiteIndicator(ctx, world, fishing) {
  const bx = fishing.bobber.x;
  const by = fishing.bobber.y - 54 + Math.sin(world.elapsed * 22) * 4;
  const ratio = Math.max(0, fishing.biteTimer / fishing.biteDuration);

  ctx.save();
  ctx.fillStyle = 'rgba(14, 20, 38, 0.9)';
  roundRect(ctx, bx - 78, by - 26, 156, 46, 14);
  ctx.fill();
  ctx.strokeStyle = '#ffd666';
  ctx.lineWidth = 2.6;
  ctx.stroke();

  ctx.fillStyle = '#ffe58f';
  ctx.font = '800 18px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('!  STRIKE  !', bx, by - 2);

  // Shrinking reaction bar
  ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
  roundRect(ctx, bx - 58, by + 7, 116, 6, 3);
  ctx.fill();
  ctx.fillStyle = '#57d6c6';
  roundRect(ctx, bx - 58, by + 7, 116 * ratio, 6, 3);
  ctx.fill();
  ctx.restore();
}

function drawFightTensionUI(ctx, fishing) {
  const f = fishing.fight;
  const sp = fishing.activeFish.species;

  // Compact high-contrast tension card centered in the sky (stays out of the water!)
  const boxW = 560;
  const boxH = 114;
  const boxX = (1280 - boxW) * 0.5;
  const boxY = 74;

  ctx.save();
  ctx.fillStyle = 'rgba(11, 17, 34, 0.88)';
  roundRect(ctx, boxX, boxY, boxW, boxH, 16);
  ctx.fill();
  ctx.strokeStyle = f.inZone ? 'rgba(87, 214, 198, 0.72)' : 'rgba(242, 108, 108, 0.85)';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Title row
  ctx.fillStyle = '#ffe194';
  ctx.font = '800 15px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`FISH ON THE LINE · ${sp.rarity.toUpperCase()} BITE`, boxX + 18, boxY + 25);

  ctx.fillStyle = f.inZone ? '#6ef2d6' : '#ff8a80';
  ctx.font = '800 13px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(f.inZone ? 'IN SAFE ZONE · REELING' : 'OUT OF ZONE · HOLD/EASE!', boxX + boxW - 18, boxY + 25);

  // Main Tension Track
  const trackX = boxX + 18;
  const trackY = boxY + 39;
  const trackW = boxW - 36;
  const trackH = 26;

  ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
  roundRect(ctx, trackX, trackY, trackW, trackH, 13);
  ctx.fill();

  // Moving Safe Zone
  const safeLeft = Math.max(0, f.safeCenter - f.safeWidth * 0.5);
  const safeRight = Math.min(1, f.safeCenter + f.safeWidth * 0.5);
  const szX = trackX + safeLeft * trackW;
  const szW = (safeRight - safeLeft) * trackW;

  ctx.fillStyle = f.inZone ? 'rgba(87, 214, 158, 0.45)' : 'rgba(247, 197, 95, 0.34)';
  roundRect(ctx, szX, trackY + 2, szW, trackH - 4, 10);
  ctx.fill();
  ctx.strokeStyle = f.inZone ? '#57d69e' : '#f7c55f';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Tension Marker Needle
  const markerX = trackX + f.tension * trackW;
  ctx.fillStyle = f.inZone ? '#ffffff' : '#ff6b6b';
  roundRect(ctx, markerX - 6, trackY - 4, 12, trackH + 8, 6);
  ctx.fill();
  ctx.strokeStyle = '#0c1326';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Bottom mini bars: Reel Progress & Line Strain
  const subY = boxY + 80;
  const halfW = (trackW - 16) * 0.5;

  // Reel Progress
  ctx.fillStyle = '#b7c2d6';
  ctx.font = '700 11px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`REEL IN  ${Math.round(f.progress * 100)}%`, trackX, subY - 4);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
  roundRect(ctx, trackX, subY + 2, halfW, 10, 5);
  ctx.fill();
  ctx.fillStyle = '#57d6c6';
  roundRect(ctx, trackX, subY + 2, halfW * f.progress, 10, 5);
  ctx.fill();

  // Line Strain / Escape Risk
  const strainX = trackX + halfW + 16;
  ctx.fillStyle = f.danger > 0.55 ? '#ff8a80' : '#b7c2d6';
  ctx.fillText(`LINE STRAIN  ${Math.round(f.danger * 100)}%`, strainX, subY - 4);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
  roundRect(ctx, strainX, subY + 2, halfW, 10, 5);
  ctx.fill();
  ctx.fillStyle = f.danger > 0.6 ? '#f26c6c' : '#f7c55f';
  roundRect(ctx, strainX, subY + 2, halfW * f.danger, 10, 5);
  ctx.fill();

  ctx.restore();
}

function drawFloatingTexts(ctx, world) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '800 18px "Segoe UI", system-ui, sans-serif';
  for (const t of world.floatingTexts) {
    ctx.globalAlpha = Math.max(0, Math.min(1, t.life / (t.maxLife * 0.6)));
    ctx.fillStyle = 'rgba(8, 12, 24, 0.8)';
    ctx.fillText(t.text, t.x + 1.5, t.y + 1.5);
    ctx.fillStyle = t.color;
    ctx.fillText(t.text, t.x, t.y);
  }
  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}
