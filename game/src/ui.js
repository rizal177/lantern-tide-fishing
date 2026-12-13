// DOM HUD, Catch Result Card, Species Log & Tackle Shop Panel, and End-of-Session UI.

import { SESSION_CONFIG } from './config.js';
import { GEAR_CATALOG, getNextUpgrade } from './gear.js';
import { drawFishSpecies } from './render-fish.js';
import { SPECIES_LIST } from './species.js';

export function createUIController(callbacks) {
  const el = {
    coins: document.getElementById('hud-coins'),
    goal: document.getElementById('hud-goal'),
    catches: document.getElementById('hud-catches'),
    lanternFill: document.getElementById('hud-lantern-fill'),
    phase: document.getElementById('hud-phase'),
    spotButtons: [...document.querySelectorAll('.spot-btn')],
    openLogBtn: document.getElementById('btn-open-log'),
    muteBtn: document.getElementById('btn-mute'),
    hint: document.getElementById('control-hint'),

    catchModal: document.getElementById('catch-modal'),
    catchRarity: document.getElementById('catch-rarity'),
    catchNew: document.getElementById('catch-new-badge'),
    catchCanvas: document.getElementById('catch-preview-canvas'),
    catchName: document.getElementById('catch-name'),
    catchFlavor: document.getElementById('catch-flavor'),
    catchWeight: document.getElementById('catch-weight'),
    catchValue: document.getElementById('catch-value'),
    catchTotalCount: document.getElementById('catch-total-count'),
    catchContinueBtn: document.getElementById('btn-catch-continue'),
    catchShopBtn: document.getElementById('btn-catch-shop'),

    panelModal: document.getElementById('log-shop-modal'),
    panelSummary: document.getElementById('panel-day-summary'),
    panelCoins: document.getElementById('panel-coins'),
    logDiscovered: document.getElementById('log-discovered-count'),
    speciesGrid: document.getElementById('species-log-grid'),
    shopList: document.getElementById('shop-items-list'),
    closePanelBtn: document.getElementById('btn-close-panel'),

    endModal: document.getElementById('end-modal'),
    endEyebrow: document.getElementById('end-eyebrow'),
    endTitle: document.getElementById('end-title'),
    endMessage: document.getElementById('end-message'),
    endCoins: document.getElementById('end-coins'),
    endCatches: document.getElementById('end-catches'),
    endSpecies: document.getElementById('end-species'),
    endBest: document.getElementById('end-best'),
    restartBtn: document.getElementById('btn-restart'),
  };

  el.goal.textContent = String(SESSION_CONFIG.goalCoins);

  for (const btn of el.spotButtons) {
    btn.addEventListener('click', () => callbacks.onSelectSpot(btn.dataset.spot));
  }
  el.openLogBtn.addEventListener('click', () => callbacks.onTogglePanel());
  el.closePanelBtn.addEventListener('click', () => callbacks.onClosePanel());
  el.muteBtn.addEventListener('click', () => callbacks.onToggleMute());
  el.catchContinueBtn.addEventListener('click', () => callbacks.onCloseCatch());
  el.catchShopBtn.addEventListener('click', () => {
    callbacks.onCloseCatch();
    callbacks.onOpenPanel();
  });
  el.restartBtn.addEventListener('click', () => callbacks.onRestart());

  function syncHud(session, world, spotId, timePhase, fishingPhase) {
    el.coins.textContent = String(session.coins);
    el.catches.textContent = String(session.totalCatches);
    const pct = Math.max(0, Math.min(100, (world.lanternRemaining / world.lanternMax) * 100));
    el.lanternFill.style.width = `${pct.toFixed(1)}%`;
    el.phase.textContent = timePhase.name;

    for (const btn of el.spotButtons) {
      btn.classList.toggle('active', btn.dataset.spot === spotId);
    }

    if (fishingPhase === 'idle') {
      el.hint.innerHTML = 'Hold <kbd>Space</kbd> or <strong>Drag</strong> to cast · <kbd>1-3</kbd> Spot · <kbd>B</kbd> Log &amp; Shop';
    } else if (fishingPhase === 'charging') {
      el.hint.innerHTML = 'Release <kbd>Space</kbd> or <strong>Mouse</strong> to launch cast';
    } else if (fishingPhase === 'waiting') {
      el.hint.innerHTML = 'Watch the ripples — wait for the golden <strong>! STRIKE !</strong> cue';
    } else if (fishingPhase === 'bite') {
      el.hint.innerHTML = '<strong>NOW!</strong> Press <kbd>Space</kbd> or <strong>Click</strong> to hook!';
    } else if (fishingPhase === 'fighting') {
      el.hint.innerHTML = 'Hold <kbd>Space</kbd> / <strong>Mouse</strong> to pull tension up · Release to ease into safe zone';
    }
  }

  function setMuted(muted) {
    el.muteBtn.textContent = muted ? '🔇' : '🔊';
  }

  function showCatchResult(caught, isNewSpecies, totalCatches) {
    const sp = caught.species;
    el.catchRarity.textContent = sp.rarity.toUpperCase();
    el.catchRarity.className = `rarity-badge ${sp.rarity}`;
    el.catchNew.classList.toggle('hidden', !isNewSpecies);
    el.catchName.textContent = sp.name;
    el.catchFlavor.textContent = sp.flavor;
    el.catchWeight.textContent = `${caught.weightKg.toFixed(2)} kg`;
    el.catchValue.textContent = `+${caught.coinValue} coins`;
    el.catchTotalCount.textContent = `${totalCatches} ${totalCatches === 1 ? 'fish' : 'fish'}`;

    const ctx = el.catchCanvas.getContext('2d');
    ctx.clearRect(0, 0, el.catchCanvas.width, el.catchCanvas.height);

    // Soft celebratory glow behind fish
    const grad = ctx.createRadialGradient(190, 85, 10, 190, 85, 145);
    grad.addColorStop(0, 'rgba(255, 224, 140, 0.28)');
    grad.addColorStop(1, 'rgba(255, 224, 140, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, el.catchCanvas.width, el.catchCanvas.height);

    drawFishSpecies(ctx, sp, {
      x: 192,
      y: 86,
      scale: 2.05,
      angle: -0.06,
      swimPhase: 0.7,
    });

    el.catchModal.classList.remove('hidden');
  }

  function hideCatchResult() {
    el.catchModal.classList.add('hidden');
  }

  function renderLogAndShop(session, gearState, world) {
    const pct = Math.round((world.lanternRemaining / world.lanternMax) * 100);
    el.panelSummary.textContent = `Day's haul: ${session.totalCatches} fish · ${session.coins} / ${SESSION_CONFIG.goalCoins} coins (earned ${session.totalEarned} total) · Lantern ${pct}%`;
    el.panelCoins.textContent = String(session.coins);

    const discovered = Object.keys(session.speciesLog).length;
    el.logDiscovered.textContent = `${discovered} / ${SPECIES_LIST.length} discovered`;

    el.speciesGrid.innerHTML = '';
    for (const sp of SPECIES_LIST) {
      const rec = session.speciesLog[sp.id];
      const card = document.createElement('div');
      card.className = `species-card ${rec ? 'caught' : 'undiscovered'}`;

      const thumb = document.createElement('canvas');
      thumb.className = 'species-thumb';
      thumb.width = 148;
      thumb.height = 88;
      const tctx = thumb.getContext('2d');
      drawFishSpecies(tctx, sp, {
        x: 76,
        y: 44,
        scale: 0.85,
        silhouetteOnly: !rec,
        swimPhase: 0.4,
      });

      const info = document.createElement('div');
      info.className = 'species-info';
      const title = rec ? sp.name : '??? Undiscovered';
      const meta = rec
        ? `Caught: ${rec.count} · Best: ${rec.bestKg.toFixed(2)} kg`
        : `Hint: ${sp.rarity} catch`;

      info.innerHTML = `
        <div class="species-name-row">
          <span class="species-name">${title}</span>
          <span class="species-tier ${sp.rarity}">${sp.rarity}</span>
        </div>
        <div class="species-meta">${meta}</div>
      `;

      card.append(thumb, info);
      el.speciesGrid.appendChild(card);
    }

    el.shopList.innerHTML = '';
    for (const category of ['rod', 'bait', 'line']) {
      const cat = GEAR_CATALOG[category];
      const currentTier = cat.tiers[gearState[category]];
      const next = getNextUpgrade(gearState, category);

      const item = document.createElement('div');
      item.className = 'shop-item';

      const top = document.createElement('div');
      top.className = 'shop-item-top';
      top.innerHTML = `
        <div>
          <div class="shop-item-title">${cat.title}</div>
          <div class="shop-item-tier">Equipped: ${currentTier.name}</div>
        </div>
      `;

      const desc = document.createElement('div');
      desc.className = 'shop-item-desc';
      desc.textContent = next ? next.tier.summary : `Maxed out — ${currentTier.summary}`;

      const bottom = document.createElement('div');
      bottom.className = 'shop-item-bottom';

      const nextLabel = document.createElement('span');
      nextLabel.className = 'shop-next-name';
      nextLabel.textContent = next ? `Next: ${next.tier.name}` : 'Fully Upgraded';

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'buy-btn';
      if (!next) {
        btn.textContent = 'MAXED';
        btn.disabled = true;
      } else {
        btn.textContent = `Buy · ${next.tier.cost} coins`;
        btn.disabled = session.coins < next.tier.cost;
        btn.addEventListener('click', () => callbacks.onBuyUpgrade(category));
      }

      bottom.append(nextLabel, btn);
      item.append(top, desc, bottom);
      el.shopList.appendChild(item);
    }
  }

  function showPanel(session, gearState, world) {
    renderLogAndShop(session, gearState, world);
    el.panelModal.classList.remove('hidden');
  }

  function hidePanel() {
    el.panelModal.classList.add('hidden');
  }

  function showEndModal(won, session) {
    el.endEyebrow.textContent = won ? 'RESERVOIR GOAL REACHED' : 'THE LANTERN BURNED OUT';
    el.endTitle.textContent = won ? 'A Legendary Dusk Haul!' : 'Night Falls Over the Reservoir';
    el.endMessage.textContent = won
      ? `You earned ${session.totalEarned} coins before the lantern went dark — the village market celebrates your catch!`
      : `You gathered ${session.totalEarned} / ${SESSION_CONFIG.goalCoins} coins before the oil ran dry. Upgrade early or try deeper waters!`;
    el.endCoins.textContent = `${session.totalEarned} coins`;
    el.endCatches.textContent = `${session.totalCatches} fish`;
    el.endSpecies.textContent = `${Object.keys(session.speciesLog).length} / ${SPECIES_LIST.length}`;
    el.endBest.textContent = session.bestCatch
      ? `${session.bestCatch.species.name} (${session.bestCatch.weightKg.toFixed(2)} kg)`
      : 'None';
    el.endModal.classList.remove('hidden');
  }

  function hideEndModal() {
    el.endModal.classList.add('hidden');
  }

  return {
    syncHud,
    setMuted,
    showCatchResult,
    hideCatchResult,
    renderLogAndShop,
    showPanel,
    hidePanel,
    showEndModal,
    hideEndModal,
  };
}
