/* main.js — Core Game Loop, Cast/Reel Flow, Upgrades, Travel, Toasts & Save/Load */

const FISHING_PHASE = {
  IDLE: "idle",
  CHARGING: "charging",
  CASTING: "casting",
  WAITING_BITE: "waiting_bite",
  BITING: "biting"
};

class FlyFishingGame {
  constructor() {
    this.phase = FISHING_PHASE.IDLE;
    this.biteTimerSec = 0;
    this.biteWindowSec = 3.2;
    this.activeCastBand = CAST_BANDS[0];
    this.hookedCatch = null;
    this.pendingBiteTimer = 0;
    this._coolerKey = "";
    this.passiveAccumulator = 0;
    this.lastFrameMs = performance.now();
    this.lastSaveMs = performance.now();

    this.waterScene = new WaterScene(
      document.getElementById("water-canvas"),
      document.getElementById("scene-overlay")
    );
    this.castDial = new CastDial(
      document.getElementById("cast-dial"),
      (band, quality) => this.handleCastReleased(band, quality)
    );
    this.bookUI = new CollectionBookUI();

    ToastyyFX.init({ current: "fishing" });
    preloadAllFishImages();
    this.bindUI();
    this.initState();
    this.company = new CompanyUI(this);
    this.company.init();
    this.renderAll();
    requestAnimationFrame((ts) => this.loop(ts));
  }

  initState() {
    const loaded = loadGameFromLocal();
    if (loaded) {
      const offlineCatches = computeOfflineProgress();
      if (offlineCatches > 0) {
        this.showToast(`Welcome back! Auto-anglers & traps hauled ${offlineCatches} fish while away.`);
      }
    }
    this.applyZoneTheme(GameState.currentZone);
    sound.applyVolumes();
    this.syncOptionsInputs();
  }

  applyZoneTheme(zoneId) {
    const zone = getZoneById(zoneId);
    document.body.classList.remove("theme-pond", "theme-lake", "theme-river", "theme-coast", "theme-ocean");
    document.body.classList.add(zone.themeClass);
    document.getElementById("zone-badge").textContent = zone.name;
    document.getElementById("boat-badge").textContent = getBoatByTier(getUpgradeLevel("boat_upgrade")).name;
    sound.playZoneMusic(zoneId);
  }

  showToast(msg) {
    const container = document.getElementById("toast-container");
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transition = "opacity 0.25s ease";
      setTimeout(() => el.remove(), 260);
    }, 3200);
  }

  setStatusBanner(text) {
    const el = document.getElementById("bite-status");
    if (el) el.textContent = text;
  }

  showCatchBanner(text) {
    const el = document.getElementById("active-fish-banner");
    if (!el) return;
    el.textContent = text;
    el.classList.remove("hidden");
    clearTimeout(this._catchBannerTimer);
    this._catchBannerTimer = setTimeout(() => {
      el.classList.add("hidden");
    }, 2800);
  }

  showCatchCard(rec) {
    const card = document.getElementById("catch-card");
    if (!card) return;
    const species = getFishById(rec.id);
    const rar = RARITY_CONFIG[rec.rarity] || RARITY_CONFIG.common;
    card.innerHTML = "";
    card.style.setProperty("--rarity", rar.color);
    card.classList.toggle("is-shiny", Boolean(rec.isShiny));

    const art = createFishArtElement(species, { shiny: rec.isShiny });
    const info = document.createElement("div");
    info.className = "catch-info";
    const rarityEl = document.createElement("div");
    rarityEl.className = "catch-rarity";
    rarityEl.textContent = rar.label + (rec.isShiny ? " • ✨ Shiny" : "");
    const nameEl = document.createElement("div");
    nameEl.className = "catch-name";
    nameEl.textContent = rec.name;
    const metaEl = document.createElement("div");
    metaEl.className = "catch-meta";
    metaEl.innerHTML = `${rec.lengthIn.toFixed(1)}" &bull; <b>+$${rec.value.toFixed(2)}</b>`;
    info.append(rarityEl, nameEl, metaEl);
    card.append(art, info);

    card.classList.remove("hidden", "pop");
    void card.offsetWidth;
    card.classList.add("pop");
    clearTimeout(this._catchCardTimer);
    this._catchCardTimer = setTimeout(() => card.classList.add("hidden"), 2800);
  }

  shakeScene(kind) {
    const stage = document.getElementById("scene-stage");
    if (!stage) return;
    stage.classList.remove("shake-small", "shake-big");
    void stage.offsetWidth;
    stage.classList.add(kind === "big" ? "shake-big" : "shake-small");
  }

  renderCoolerStrip() {
    const el = document.getElementById("cooler-strip");
    if (!el) return;
    const items = GameState.cooler;
    const last = items[items.length - 1];
    const key = `${items.length}|${last ? last.id + last.value : ""}`;
    if (key === this._coolerKey) return;
    this._coolerKey = key;

    el.innerHTML = "";
    const label = document.createElement("span");
    label.className = "cooler-label";
    label.textContent = "Cooler";
    el.appendChild(label);

    if (!items.length) {
      const empty = document.createElement("span");
      empty.className = "cooler-empty";
      empty.textContent = "Empty — cast a line!";
      el.appendChild(empty);
      return;
    }

    const shown = items.slice(-16);
    if (items.length > shown.length) {
      const more = document.createElement("span");
      more.className = "cooler-more";
      more.textContent = `+${items.length - shown.length}`;
      el.appendChild(more);
    }
    for (const it of shown) {
      const rar = RARITY_CONFIG[it.rarity] || RARITY_CONFIG.common;
      const chip = document.createElement("div");
      chip.className = "cooler-chip" + (it.isShiny ? " is-shiny" : "");
      chip.style.borderColor = rar.color;
      chip.title = `${it.name} — ${it.lengthIn}" — $${it.value.toFixed(2)}`;
      chip.appendChild(createFishArtElement(getFishById(it.id), { shiny: it.isShiny, size: 26 }));
      el.appendChild(chip);
    }
  }

  bindUI() {
    const castBtn = document.getElementById("btn-cast-hold");
    const reelBtn = document.getElementById("btn-reel-action");

    const startHold = (e) => {
      e.preventDefault();
      sound.ensureAudioCtx();
      sound.playZoneMusic(GameState.currentZone);

      if (this.phase === FISHING_PHASE.BITING) {
        this.reelInHookedFish();
        return;
      }
      if (this.phase !== FISHING_PHASE.IDLE) return;

      const cap = getCoolerCapacity(getUpgradeLevel("cooler_tier"));
      if (GameState.cooler.length >= cap && !GameState.options.autoSellWhenFull) {
        this.showToast("Cooler is full! Sell your fish first.");
        return;
      }

      this.phase = FISHING_PHASE.CHARGING;
      castBtn.classList.add("is-holding");
      this.castDial.startCharge();
      sound.playSfx("charge");
      this.setStatusBanner("Sweeping arc — release on GREEN for fastest bite!");
    };

    const endHold = (e) => {
      if (this.phase !== FISHING_PHASE.CHARGING) return;
      e.preventDefault();
      castBtn.classList.remove("is-holding");
      this.castDial.releaseCharge();
    };

    castBtn.addEventListener("mousedown", startHold);
    castBtn.addEventListener("touchstart", startHold, { passive: false });
    window.addEventListener("mouseup", endHold);
    window.addEventListener("touchend", endHold);

    reelBtn.addEventListener("click", () => {
      if (this.phase === FISHING_PHASE.BITING) {
        this.reelInHookedFish();
      }
    });

    const modalOpen = () => document.querySelector(".modal-backdrop:not(.hidden)") !== null;
    window.addEventListener("keydown", (e) => {
      if (e.code !== "Space" || e.repeat) return;
      if (document.activeElement && document.activeElement.tagName === "TEXTAREA") return;
      if (modalOpen()) return;
      // stop a focused button (e.g. Sell Cooler) from also "clicking" when you hit Space
      if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
      startHold(e);
    });
    window.addEventListener("keyup", (e) => {
      if (e.code !== "Space") return;
      if (document.activeElement && document.activeElement.tagName === "TEXTAREA") return;
      endHold(e);
    });

    document.getElementById("btn-sell-all").addEventListener("click", () => this.sellCooler());
    document.getElementById("btn-open-book").addEventListener("click", () => this.bookUI.open());
    document.getElementById("btn-open-travel").addEventListener("click", () => this.openTravelModal());
    document.getElementById("btn-open-options").addEventListener("click", () => this.openOptionsModal());
    document.getElementById("btn-toggle-mute").addEventListener("click", () => {
      GameState.options.muted = !GameState.options.muted;
      sound.applyVolumes();
      this.updateMuteIcon();
      saveGameToLocal();
    });

    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-close-modal");
        document.getElementById(id)?.classList.add("hidden");
      });
    });

    document.getElementById("opt-music-vol").addEventListener("input", (e) => {
      GameState.options.musicVol = Number(e.target.value) / 100;
      sound.applyVolumes();
      saveGameToLocal();
    });

    document.getElementById("opt-sfx-vol").addEventListener("input", (e) => {
      GameState.options.sfxVol = Number(e.target.value) / 100;
      saveGameToLocal();
    });

    document.getElementById("opt-autosell").addEventListener("change", (e) => {
      GameState.options.autoSellWhenFull = e.target.checked;
      saveGameToLocal();
    });

    document.getElementById("btn-export-save").addEventListener("click", () => {
      const box = document.getElementById("save-io-box");
      box.classList.remove("hidden");
      box.value = JSON.stringify(GameState, null, 2);
      box.select();
      this.showToast("Save JSON exported to box below.");
    });

    document.getElementById("btn-import-save").addEventListener("click", () => {
      const box = document.getElementById("save-io-box");
      box.classList.remove("hidden");
      if (!box.value.trim()) {
        this.showToast("Paste a save JSON string into the box first.");
        return;
      }
      try {
        const parsed = JSON.parse(box.value);
        if (applyLoadedState(parsed)) {
          saveGameToLocal();
          this.applyZoneTheme(GameState.currentZone);
          this.syncOptionsInputs();
          this.renderAll();
          this.showToast("Save imported successfully!");
        }
      } catch {
        this.showToast("Invalid save JSON.");
      }
    });

    document.getElementById("btn-prestige-reset").addEventListener("click", () => {
      const earnedPearls = Math.floor(GameState.totalCaughtRun / 25);
      if (earnedPearls <= 0) {
        this.showToast("Catch at least 25 fish this run to earn Pearls.");
        return;
      }
      if (!confirm(`Reset run progress for +${earnedPearls} Mastery Pearls?`)) return;
      const keepPearls = GameState.pearls + earnedPearls;
      const keepBook = GameState.book;
      const keepOptions = GameState.options;
      const keepAllTime = GameState.totalCaughtAllTime;
      const keepCompany = GameState.company;

      GameState = createDefaultState();
      GameState.pearls = keepPearls;
      GameState.book = keepBook;
      GameState.options = keepOptions;
      GameState.totalCaughtAllTime = keepAllTime;
      GameState.company = keepCompany;
      saveGameToLocal();
      this.company.closeMenu();
      this.applyZoneTheme(GameState.currentZone);
      this.renderAll();
      this.showToast(`Prestiged for +${earnedPearls} Pearls!`);
    });

    document.getElementById("btn-hard-reset").addEventListener("click", () => {
      if (!confirm("Wipe all local save data and start completely fresh?")) return;
      GameState = createDefaultState();
      localStorage.removeItem(SAVE_KEY);
      this.applyZoneTheme(GameState.currentZone);
      this.syncOptionsInputs();
      this.renderAll();
      this.company.closeMenu();
      this.company.applyTheme();
      this.company.updateHud();
      this.company.ensureSetup();
      this.showToast("Save wiped.");
    });
  }

  handleCastReleased(band, quality = 0.5) {
    this.activeCastBand = band || CAST_BANDS[3];
    const zone = getZoneById(GameState.currentZone);
    const boat = getBoatByTier(getUpgradeLevel("boat_upgrade"));
    const reelLvl = getUpgradeLevel("reel_tier");

    const baseWait = zone.biteIntervalSec / boat.biteSpeedMult;
    const reelReduction = Math.max(0.55, 1 - reelLvl * 0.015);
    this.pendingBiteTimer = Math.max(0.45, baseWait * this.activeCastBand.biteWaitMult * reelReduction);
    this.biteWindowSec = 3.2;

    // Rod whips forward now; the bite timer only starts once the lure actually lands.
    this.phase = FISHING_PHASE.CASTING;
    sound.playSfx("swoosh", { power: quality });
    this.waterScene.startCast(quality, this.activeCastBand, (q, ft) => this.onCastLanded(q, ft));

    this.setStatusBanner(`${this.activeCastBand.label} cast!`);
    this.updateCastButtons();
  }

  onCastLanded(q, ft) {
    const perfect = this.activeCastBand.id === "green";
    this.phase = FISHING_PHASE.WAITING_BITE;
    this.biteTimerSec = this.pendingBiteTimer;
    sound.playSfx("plop", { power: q });
    if (perfect) {
      setTimeout(() => sound.playSfx("perfect"), 90);
    }
    this.shakeScene(perfect ? "big" : "small");
    this.setStatusBanner(`${this.activeCastBand.label} cast (${ft} ft) — waiting for a bite...`);
    this.updateCastButtons();
  }

  triggerBite() {
    const rareBoost = 1 + getUpgradeLevel("lure_craft") * 0.1;
    const shinyBoost = 1 + getUpgradeLevel("lure_craft") * 0.1;
    this.hookedCatch = rollFishCatch(
      GameState.currentZone,
      this.activeCastBand.valueMult,
      rareBoost,
      shinyBoost
    );
    this.phase = FISHING_PHASE.BITING;
    this.biteWindowSec = 3.0;
    this.waterScene.setBobber(true, true);
    sound.playSfx("bite");
    this.waterScene.kickRod(0.4);
    this.setStatusBanner("BITE! Click REEL IN or press Space!");
    this.updateCastButtons();
  }

  reelInHookedFish() {
    if (!this.hookedCatch) return;
    const rodMult = 1 + getUpgradeLevel("rod_tier") * 0.12;
    const reelSizeMult = 1 + getUpgradeLevel("reel_tier") * 0.04;
    const crewMult = 1 + getUpgradeLevel("deckhand_crew") * 0.08;
    const pearlMult = 1 + GameState.pearls * 0.05;
    const baitBonus = GameState.bait > 0 ? 1.15 : 1.0;

    if (GameState.bait > 0) {
      GameState.bait -= 1;
    }

    const finalLen = Number((this.hookedCatch.lengthIn * reelSizeMult).toFixed(1));
    const finalVal = Math.max(
      1,
      Math.round(this.hookedCatch.value * rodMult * crewMult * pearlMult * baitBonus * 100) / 100
    );

    const catchRecord = {
      id: this.hookedCatch.species.id,
      name: this.hookedCatch.species.name,
      value: finalVal,
      lengthIn: finalLen,
      isShiny: this.hookedCatch.isShiny,
      rarity: this.hookedCatch.species.rarity,
      emoji: this.hookedCatch.species.emoji
    };

    const cap = getCoolerCapacity(getUpgradeLevel("cooler_tier"));
    if (GameState.cooler.length < cap) {
      GameState.cooler.push(catchRecord);
    } else if (GameState.options.autoSellWhenFull) {
      GameState.cash = Math.round((GameState.cash + finalVal) * 100) / 100;
    } else {
      this.showToast("Cooler full! Catch slipped back—sell to make room.");
    }

    GameState.totalCaughtRun += 1;
    GameState.totalCaughtAllTime += 1;
    recordFishInBook({ ...this.hookedCatch, lengthIn: finalLen });

    sound.playSfx("catch");
    this.waterScene.kickRod(0.7);
    const caughtSpecies = this.hookedCatch.species;
    const rarityColor = (RARITY_CONFIG[caughtSpecies.rarity] || RARITY_CONFIG.common).color;
    this.waterScene.launchFish(caughtSpecies, catchRecord.isShiny, rarityColor, () => this.showCatchCard(catchRecord));

    this.hookedCatch = null;
    this.phase = FISHING_PHASE.IDLE;
    this.waterScene.setBobber(false, false);
    this.setStatusBanner("Hold Cast (or Space) to sweep the arc");
    this.updateCastButtons();
    this.renderHud();
    this.bookUI.updateHudPill();
  }

  sellCooler() {
    if (GameState.cooler.length === 0) {
      this.showToast("Your cooler is empty.");
      return;
    }
    const crewMult = 1 + getUpgradeLevel("deckhand_crew") * 0.08;
    const total = GameState.cooler.reduce((sum, item) => sum + item.value, 0) * crewMult;
    const count = GameState.cooler.length;
    GameState.cash = Math.round((GameState.cash + total) * 100) / 100;
    GameState.cooler = [];
    sound.playSfx("sell");
    this.showToast(`Sold ${count} fish for $${total.toFixed(2)}!`);
    this.renderAll();
  }

  buyUpgrade(def) {
    const lvl = getUpgradeLevel(def.id);
    if (lvl >= def.maxLevel) return;

    const cost = getUpgradeCost(def);
    if (GameState.cash < cost) return;

    GameState.cash = Math.round((GameState.cash - cost) * 100) / 100;

    if (def.isConsumable) {
      GameState.bait += def.baitGain || 25;
    } else {
      GameState.upgrades[def.id] = lvl + 1;
    }

    if (def.isBoatTier) {
      const newTier = getUpgradeLevel("boat_upgrade");
      for (const z of FISHING_ZONES) {
        if (z.requiredBoatTier <= newTier && !GameState.unlockedZones.includes(z.id)) {
          GameState.unlockedZones.push(z.id);
        }
      }
      this.showToast(`Upgraded to ${getBoatByTier(newTier).name}! New waters unlocked.`);
    }

    sound.playSfx("upgrade");
    this.renderAll();
  }

  sellUpgradeLevel(def) {
    const refund = getSellPriceForUpgrade(def);
    if (refund <= 0) return;
    GameState.upgrades[def.id] -= 1;
    GameState.cash = Math.round((GameState.cash + refund) * 100) / 100;
    sound.playSfx("sell");
    this.renderAll();
  }

  openTravelModal() {
    const listEl = document.getElementById("travel-list");
    listEl.innerHTML = "";
    const boatTier = getUpgradeLevel("boat_upgrade");

    for (const zone of FISHING_ZONES) {
      const unlocked = boatTier >= zone.requiredBoatTier || GameState.unlockedZones.includes(zone.id);
      const isCurrent = GameState.currentZone === zone.id;
      const reqBoat = getBoatByTier(zone.requiredBoatTier);

      const row = document.createElement("div");
      row.className = "travel-item";

      const info = document.createElement("div");
      info.innerHTML =
        `<strong>${zone.name}</strong> <span class="pill">${zone.valueMult}x Value</span>` +
        `<div class="module-desc">${zone.desc}</div>` +
        `<div class="fish-stats">Requires: Boat Tier ${zone.requiredBoatTier} (${reqBoat.name})</div>`;

      const actionBtn = document.createElement("button");
      actionBtn.type = "button";
      if (isCurrent) {
        actionBtn.className = "btn btn-ghost";
        actionBtn.textContent = "Docked Here";
        actionBtn.disabled = true;
      } else if (!unlocked) {
        actionBtn.className = "btn btn-ghost";
        actionBtn.textContent = `Need ${reqBoat.name}`;
        actionBtn.disabled = true;
      } else {
        actionBtn.className = "btn btn-accent";
        actionBtn.textContent = "Set Sail";
        actionBtn.addEventListener("click", () => {
          GameState.currentZone = zone.id;
          this.applyZoneTheme(zone.id);
          this.renderAll();
          document.getElementById("modal-travel").classList.add("hidden");
          this.showToast(`Arrived at ${zone.name}!`);
        });
      }

      row.appendChild(info);
      row.appendChild(actionBtn);
      listEl.appendChild(row);
    }

    document.getElementById("modal-travel").classList.remove("hidden");
  }

  openOptionsModal() {
    this.syncOptionsInputs();
    document.getElementById("modal-options").classList.remove("hidden");
  }

  syncOptionsInputs() {
    document.getElementById("opt-music-vol").value = Math.round(GameState.options.musicVol * 100);
    document.getElementById("opt-sfx-vol").value = Math.round(GameState.options.sfxVol * 100);
    document.getElementById("opt-autosell").checked = Boolean(GameState.options.autoSellWhenFull);
    this.updateMuteIcon();
  }

  updateMuteIcon() {
    const btn = document.getElementById("btn-toggle-mute");
    if (btn) btn.textContent = GameState.options.muted ? "🔇" : "🔊";
  }

  updateCastButtons() {
    const castBtn = document.getElementById("btn-cast-hold");
    const reelBtn = document.getElementById("btn-reel-action");
    if (this.phase === FISHING_PHASE.BITING) {
      castBtn.classList.add("hidden");
      reelBtn.classList.remove("hidden");
    } else {
      reelBtn.classList.add("hidden");
      castBtn.classList.remove("hidden");
      castBtn.disabled = this.phase !== FISHING_PHASE.IDLE && this.phase !== FISHING_PHASE.CHARGING;
    }
  }

  renderHud() {
    const cap = getCoolerCapacity(getUpgradeLevel("cooler_tier"));
    document.getElementById("hud-cash").textContent = `$${GameState.cash.toFixed(2)}`;
    document.getElementById("hud-cooler").textContent = `${GameState.cooler.length} / ${cap}`;
    document.getElementById("hud-bait").textContent = `${GameState.bait}`;
    document.getElementById("hud-caught").textContent = `${GameState.totalCaughtRun}`;
    document.getElementById("hud-pearls").textContent = `${GameState.pearls}`;
    document.getElementById("boat-badge").textContent = getBoatByTier(getUpgradeLevel("boat_upgrade")).name;
    this.renderCoolerStrip();
  }

  createUpgradeIcon(def) {
    const folder = def.isConsumable ? "bait" : "gear";
    const img = document.createElement("img");
    img.alt = def.name;
    img.style.width = "36px";
    img.style.height = "36px";
    img.style.objectFit = "contain";
    img.style.borderRadius = "7px";
    img.style.flexShrink = "0";
    const cached = getArtUrlSync(folder, def.id);
    if (cached) {
      img.src = cached;
    } else if (cached === null) {
      img.style.display = "none";
    } else {
      img.style.display = "none";
      findArtUrl(folder, def.id).then((url) => {
        if (url) { img.src = url; img.style.display = ""; } else { img.remove(); }
      });
    }
    return img;
  }

  renderUpgrades() {
    const grids = {
      tackle: document.getElementById("grid-tackle"),
      vessel: document.getElementById("grid-vessel"),
      idle: document.getElementById("grid-idle"),
      tuning: document.getElementById("grid-tuning")
    };
    Object.values(grids).forEach((g) => (g.innerHTML = ""));

    for (const def of UPGRADE_CATALOG) {
      const targetGrid = grids[def.row];
      if (!targetGrid) continue;

      const lvl = getUpgradeLevel(def.id);
      const isMax = lvl >= def.maxLevel;
      const cost = getUpgradeCost(def);
      const canAfford = !isMax && GameState.cash >= cost;
      const refund = getSellPriceForUpgrade(def);

      const card = document.createElement("div");
      card.className = "module-card";

      const top = document.createElement("div");
      top.className = "module-top";

      const leftWrap = document.createElement("div");
      leftWrap.style.display = "flex";
      leftWrap.style.alignItems = "flex-start";
      leftWrap.style.gap = "9px";

      const icon = this.createUpgradeIcon(def);
      const textWrap = document.createElement("div");
      textWrap.innerHTML = `<h3 class="module-name">${def.name}</h3><p class="module-desc">${def.desc}</p>`;

      leftWrap.appendChild(icon);
      leftWrap.appendChild(textWrap);

      const badge = document.createElement("span");
      badge.className = "tier-badge";
      badge.textContent = def.isConsumable ? "Stock" : `Lv.${lvl}`;

      top.appendChild(leftWrap);
      top.appendChild(badge);

      const meta = document.createElement("div");
      meta.className = "module-meta";
      meta.innerHTML =
        `<span>${def.effectLabel(lvl)}</span>` +
        `<span>${isMax ? "MAX" : `Cost: $${cost.toLocaleString()}`}</span>`;

      const actions = document.createElement("div");
      actions.className = "module-actions";

      const buyBtn = document.createElement("button");
      buyBtn.type = "button";
      buyBtn.className = "btn btn-accent btn-buy";
      buyBtn.textContent = isMax ? "Maxed" : `Buy ($${cost.toLocaleString()})`;
      buyBtn.disabled = !canAfford;
      buyBtn.addEventListener("click", () => this.buyUpgrade(def));
      actions.appendChild(buyBtn);

      if (refund > 0) {
        const sellBtn = document.createElement("button");
        sellBtn.type = "button";
        sellBtn.className = "btn btn-ghost";
        sellBtn.textContent = `Sell +$${refund}`;
        sellBtn.addEventListener("click", () => this.sellUpgradeLevel(def));
        actions.appendChild(sellBtn);
      }

      card.appendChild(top);
      card.appendChild(meta);
      card.appendChild(actions);
      targetGrid.appendChild(card);
    }
  }

  renderAll() {
    this.renderHud();
    this.renderUpgrades();
    this.updateCastButtons();
    this.bookUI.updateHudPill();
  }

  stepSimulation(dtSec) {
    if (this.phase === FISHING_PHASE.WAITING_BITE) {
      this.biteTimerSec -= dtSec;
      if (this.biteTimerSec <= 0) {
        this.triggerBite();
      }
    } else if (this.phase === FISHING_PHASE.BITING) {
      this.biteWindowSec -= dtSec;
      if (this.biteWindowSec <= 0) {
        this.hookedCatch = null;
        this.phase = FISHING_PHASE.IDLE;
        this.waterScene.retractLine();
        this.setStatusBanner("Fish got off the hook! Hold Cast to try again.");
        this.updateCastButtons();
      }
    }

    const rate = getPassiveFishPerSec();
    if (rate > 0) {
      this.passiveAccumulator += rate * dtSec;
      const cap = getCoolerCapacity(getUpgradeLevel("cooler_tier"));

      while (this.passiveAccumulator >= 1) {
        this.passiveAccumulator -= 1;
        if (GameState.cooler.length >= cap && !GameState.options.autoSellWhenFull) {
          continue;
        }
        if (GameState.bait > 0) {
          GameState.bait -= 1;
        }
        const roll = rollFishCatch(
          GameState.currentZone,
          1.0,
          1 + getUpgradeLevel("lure_craft") * 0.1,
          1 + getUpgradeLevel("lure_craft") * 0.1
        );
        const crewMult = 1 + getUpgradeLevel("deckhand_crew") * 0.08;
        const val = Math.max(1, Math.round(roll.value * crewMult * 100) / 100);
        const item = {
          id: roll.species.id,
          name: roll.species.name,
          value: val,
          lengthIn: roll.lengthIn,
          isShiny: roll.isShiny,
          rarity: roll.species.rarity,
          emoji: roll.species.emoji
        };

        if (GameState.cooler.length < cap) {
          GameState.cooler.push(item);
        } else if (GameState.options.autoSellWhenFull) {
          GameState.cash = Math.round((GameState.cash + val) * 100) / 100;
        }

        GameState.totalCaughtRun += 1;
        GameState.totalCaughtAllTime += 1;
        recordFishInBook(roll);
        this.renderHud();
        this.bookUI.updateHudPill();
      }
    }
  }

  loop(nowMs) {
    const dtSec = Math.min(0.1, Math.max(0, (nowMs - this.lastFrameMs) / 1000));
    this.lastFrameMs = nowMs;

    this.stepSimulation(dtSec);
    this.castDial.update(dtSec, nowMs);
    const charging = this.castDial.isCharging;
    this.waterScene.setCharge(
      charging,
      charging ? this.castDial.evaluateCurrentBand().color : null,
      charging ? this.castDial.getCurrentQuality() : 0
    );
    this.waterScene.render(nowMs, GameState.currentZone);

    if (nowMs - this.lastSaveMs > 10000) {
      this.lastSaveMs = nowMs;
      saveGameToLocal();
    }

    requestAnimationFrame((ts) => this.loop(ts));
  }
}

window.addEventListener("DOMContentLoaded", () => {
  window.flyFishingApp = new FlyFishingGame();
});

// Save when the tab is hidden/closed so offline progress and the cooler never lose a catch.
document.addEventListener("visibilitychange", () => {
  if (document.hidden) saveGameToLocal();
});
window.addEventListener("beforeunload", () => saveGameToLocal());
