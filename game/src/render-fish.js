// Procedural canvas renderer for each Lantern Tide fish species silhouette, fins, and markings.

export function drawFishSpecies(ctx, species, options = {}) {
  const {
    x = 0,
    y = 0,
    scale = 1,
    angle = 0,
    flipX = false,
    silhouetteOnly = false,
    swimPhase = 0,
  } = options;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  if (flipX) ctx.scale(-1, 1);
  ctx.scale(scale, scale);

  const wag = Math.sin(swimPhase) * 6;
  const primary = silhouetteOnly ? '#1c263d' : species.primaryColor;
  const secondary = silhouetteOnly ? '#141c2e' : species.secondaryColor;
  const accent = silhouetteOnly ? '#273452' : species.accentColor;
  const fin = silhouetteOnly ? '#182136' : species.finColor;

  let len = 62;
  let height = 24;
  if (species.bodyShape === 'slender') {
    len = 52;
    height = 14;
  } else if (species.bodyShape === 'broad') {
    len = 58;
    height = 26;
  } else if (species.bodyShape === 'torpedo') {
    len = 74;
    height = 18;
  } else if (species.bodyShape === 'tall') {
    len = 64;
    height = 36;
  } else if (species.bodyShape === 'catfish') {
    len = 72;
    height = 22;
  } else if (species.bodyShape === 'dragon') {
    len = 84;
    height = 22;
  }

  // Tail fin
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.45, 0);
  if (species.bodyShape === 'dragon') {
    ctx.quadraticCurveTo(-len * 0.72, -height * 0.9 + wag, -len * 0.92, -height * 0.65 + wag);
    ctx.quadraticCurveTo(-len * 0.74, wag * 0.5, -len * 0.92, height * 0.65 + wag);
    ctx.quadraticCurveTo(-len * 0.72, height * 0.9 + wag, -len * 0.45, 0);
  } else {
    ctx.lineTo(-len * 0.78, -height * 0.68 + wag);
    ctx.quadraticCurveTo(-len * 0.64, wag * 0.4, -len * 0.78, height * 0.68 + wag);
    ctx.closePath();
  }
  ctx.fill();

  // Dorsal fin
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.3, -height * 0.68);
  if (species.bodyShape === 'torpedo' || species.bodyShape === 'dragon') {
    ctx.quadraticCurveTo(0, -height * 1.28, len * 0.28, -height * 0.56);
  } else if (species.bodyShape === 'tall') {
    ctx.quadraticCurveTo(-len * 0.08, -height * 1.25, len * 0.22, -height * 0.72);
  } else {
    ctx.quadraticCurveTo(-len * 0.02, -height * 1.15, len * 0.16, -height * 0.65);
  }
  ctx.lineTo(-len * 0.3, -height * 0.4);
  ctx.closePath();
  ctx.fill();

  // Anal / ventral fin
  ctx.beginPath();
  ctx.moveTo(-len * 0.32, height * 0.55);
  ctx.quadraticCurveTo(-len * 0.06, height * 1.05, len * 0.12, height * 0.6);
  ctx.closePath();
  ctx.fill();

  // Main body gradient
  const bodyGrad = ctx.createLinearGradient(0, -height, 0, height);
  bodyGrad.addColorStop(0, secondary);
  bodyGrad.addColorStop(0.45, primary);
  bodyGrad.addColorStop(1, accent);

  ctx.fillStyle = silhouetteOnly ? primary : bodyGrad;
  ctx.beginPath();
  ctx.moveTo(len * 0.54, 0);
  ctx.bezierCurveTo(len * 0.38, -height * 0.95, -len * 0.2, -height * 0.95, -len * 0.5, 0);
  ctx.bezierCurveTo(-len * 0.2, height * 0.95, len * 0.38, height * 0.95, len * 0.54, 0);
  ctx.closePath();
  ctx.fill();

  // Species markings (stripes, shimmer scales, barbels, feelers)
  if (!silhouetteOnly) {
    ctx.save();
    ctx.clip();

    if (species.id === 'nila' || species.id === 'mujair' || species.id === 'toman') {
      ctx.strokeStyle = secondary;
      ctx.globalAlpha = 0.42;
      ctx.lineWidth = species.id === 'toman' ? 5 : 3.5;
      for (let i = -3; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 11, -height);
        ctx.quadraticCurveTo(i * 11 - 4, 0, i * 11 + 2, height);
        ctx.stroke();
      }
    } else if (species.id === 'gabus') {
      ctx.fillStyle = secondary;
      ctx.globalAlpha = 0.45;
      for (let i = -3; i <= 2; i++) {
        ctx.beginPath();
        ctx.ellipse(i * 12, -height * 0.25, 6, 4, 0.3, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (species.id === 'arwana') {
      // Shimmering gold scale highlights
      ctx.strokeStyle = '#fff4b8';
      ctx.globalAlpha = 0.65;
      ctx.lineWidth = 1.6;
      for (let sx = -26; sx <= 22; sx += 11) {
        for (let sy = -7; sy <= 7; sy += 7) {
          ctx.beginPath();
          ctx.arc(sx, sy, 4.5, -Math.PI * 0.45, Math.PI * 0.45);
          ctx.stroke();
        }
      }
    }

    // Lateral highlight
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(len * 0.35, -height * 0.28);
    ctx.quadraticCurveTo(0, -height * 0.46, -len * 0.34, -height * 0.12);
    ctx.stroke();
    ctx.restore();

    // Pectoral fin
    ctx.fillStyle = fin;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.moveTo(len * 0.12, height * 0.18);
    ctx.quadraticCurveTo(-len * 0.04, height * 0.72, -len * 0.14, height * 0.32);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;

    // Gill line
    ctx.strokeStyle = secondary;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(len * 0.26, 0, height * 0.42, Math.PI * 0.68, Math.PI * 1.32);
    ctx.stroke();

    // Special appendages: catfish barbels, gourami feelers, arwana dragon whiskers
    if (species.bodyShape === 'catfish' || species.bodyShape === 'dragon') {
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(len * 0.48, 2);
      ctx.quadraticCurveTo(len * 0.66, 12, len * 0.76, 18 + wag * 0.3);
      ctx.moveTo(len * 0.46, 5);
      ctx.quadraticCurveTo(len * 0.6, 17, len * 0.66, 24 + wag * 0.2);
      ctx.stroke();
    } else if (species.bodyShape === 'tall') {
      // Gourami trailing pelvic feeler
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(len * 0.15, height * 0.65);
      ctx.quadraticCurveTo(-len * 0.05, height * 1.25, -len * 0.3, height * 1.15);
      ctx.stroke();
    }

    // Eye
    ctx.fillStyle = '#fff9e6';
    ctx.beginPath();
    ctx.arc(len * 0.36, -height * 0.16, 4.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#111622';
    ctx.beginPath();
    ctx.arc(len * 0.38, -height * 0.16, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(len * 0.39, -height * 0.2, 0.9, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
