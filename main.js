/* main.js — Core Game Loop, Cast/Reel Flow, Store & Research, Travel, Toasts & Save/Load */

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
    this.shopTab = "poles";
    this.lastFrameMs = performance.now();
    this.lastSaveMs = performance.now();
    this._tabTitleCooldownMs = 750;
    this._lastTitleUpdateMs = 0;
    this._lastTitleCash = null;
    this._lastTitleCompany = null;
    this._lastTabTitle = "";

    ToastyyFX.init({ current: "fishing" });
    this.waterScene = new WaterScene(
      document.getElementById("water-canvas"),
      document.getElementById("scene-overlay"),
      ToastyyFX.getFx()
    );
    this.castDial = new CastDial(
      document.getElementById("cast-dial"),
      (band, quality) => this.handleCastReleased(band, quality)
    );
    this.bookUI = new CollectionBookUI();

    this.bindUI();
    this.initState();
    this.company = new CompanyUI(this);
    this.company.init();
    if (window.FishingAchievements) window.FishingAchievements.init(this);
    this.company.seedKnownTrophies();
    this.company.renderThemeDropdown();
    this.renderAll();
    requestAnimationFrame((ts) => this.loop(ts));
  }

  initState() {
    const loaded = loadGameFromLocal();
    if (loaded) {
      const offlineCatches = computeOfflineProgress();
      if (offlineCatches > 0) {
        this.showToast(`Welcome back! Nets hauled ${offlineCatches} fish while away.`);
      }
      saveGameToLocal();
    }
    this.applyZoneTheme(GameState.currentZone);
    sound.applyVolumes();
    this.syncOptionsInputs();
    this.castDial.markDirty();
  }

  resetFishingPhase() {
    this.phase = FISHING_PHASE.IDLE;
    this.biteTimerSec = 0;
    this.pendingBiteTimer = 0;
    this.biteWindowSec = 3.2;
    this.hookedCatch = null;
    this.castDial.cancelCharge();
    document.getElementById("btn-cast-hold")?.classList.remove("is-holding");
    if (this.waterScene) {
      this.waterScene.pendingLaunch = null;
      this.waterScene.flight = null;
      this.waterScene.setCharge(false, null, 0);
      this.waterScene.setBobber(false, false);
    }
    this.setStatusBanner("Hold Cast (or Space) to sweep the arc");
    this.updateCastButtons();
  }

  applyZoneTheme(zoneId) {
    const zone = getZoneById(zoneId);
    document.body.classList.remove("theme-pier", "theme-pond", "theme-lake", "theme-river", "theme-coast", "theme-ocean");
    document.body.classList.add(zone.themeClass);
    document.getElementById("zone-badge").textContent = zone.name;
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

    const art = createFishArtElement(species, { shiny: rec.isShiny, size: 112 });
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
    const displayVal = Math.round(rec.value * getSellMultiplier() * 100) / 100;
    metaEl.innerHTML = `${rec.lengthIn.toFixed(1)}" &bull; <b>+$${displayVal.toFixed(2)}</b>`;
    info.append(rarityEl, nameEl, metaEl);
    card.append(art, info);

    card.classList.remove("hidden", "pop");
    void card.offsetWidth;
    card.classList.add("pop");
    clearTimeout(this._catchCardTimer);
    this._catchCardTimer = setTimeout(() => card.classList.add("hidden"), 2800);
  }

  shakeScene(kind) {
    if (window.ToastyyFX && ToastyyFX.getFx() === "off") return;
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
    const sellMult = getSellMultiplier();
    const last = items[items.length - 1];
    const key = `${items.length}|${sellMult}|${last ? last.id + last.value : ""}`;
    if (key === this._coolerKey) return;
    this._coolerKey = key;

    const sellBtn = document.getElementById("btn-sell-all");
    if (sellBtn) {
      if (items.length === 0) {
        sellBtn.textContent = "Sell Cooler";
        sellBtn.disabled = true;
      } else {
        const total = items.reduce((sum, item) => sum + item.value, 0) * sellMult;
        sellBtn.textContent = `Sell Cooler ($${total.toFixed(2)})`;
        sellBtn.disabled = false;
      }
    }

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
      chip.title = `${it.name} — ${it.lengthIn}" — $${(it.value * sellMult).toFixed(2)}`;
      chip.appendChild(createFishArtElement(getFishById(it.id), { shiny: it.isShiny, size: 26, useImg: true }));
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

      const cap = getCoolerCapacity();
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
    const isTypingTarget = () => {
      const el = document.activeElement;
      if (!el) return false;
      const tag = el.tagName;
      return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el.isContentEditable;
    };
    window.addEventListener("keydown", (e) => {
      if (e.code !== "Space") return;
      if (isTypingTarget()) return;
      if (modalOpen()) return;
      e.preventDefault();
      if (e.repeat) return;
      if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
      startHold(e);
    });
    window.addEventListener("keyup", (e) => {
      if (e.code !== "Space") return;
      if (isTypingTarget()) return;
      if (modalOpen()) return;
      e.preventDefault();
      endHold(e);
    });

    this.initCollapsibleSections();

    document.querySelectorAll("[data-shop-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.shopTab = btn.getAttribute("data-shop-tab");
        document.querySelectorAll("[data-shop-tab]").forEach((b) => {
          b.classList.toggle("is-active", b === btn);
        });
        this.renderShop();
      });
    });

    document.getElementById("btn-sell-all")?.addEventListener("click", () => this.sellCooler());
    document.getElementById("btn-open-achievements")?.addEventListener("click", () => window.FishingAchievements?.openModal());
    document.getElementById("btn-company-achievements")?.addEventListener("click", () => {
      this.company?.closeMenu();
      window.FishingAchievements?.openModal();
    });
    document.getElementById("btn-open-book").addEventListener("click", () => this.bookUI.open());
    document.getElementById("btn-open-travel").addEventListener("click", () => this.openTravelModal());
    document.getElementById("btn-open-options").addEventListener("click", () => this.openOptionsModal());
    document.getElementById("btn-edit-angler")?.addEventListener("click", () => {
      this.company?.closeMenu();
      this.openAnglerModal();
    });
    document.getElementById("btn-angler-random")?.addEventListener("click", () => this.randomizeAngler());

    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-close-modal");
        document.getElementById(id)?.classList.add("hidden");
      });
    });

    document.getElementById("opt-sfx-vol")?.addEventListener("input", (e) => {
      const pct = Math.max(0, Math.min(100, Number(e.target.value) || 0));
      GameState.options.sfxVol = pct / 100;
      const lbl = document.getElementById("sfx-vol-label");
      if (lbl) lbl.textContent = `${Math.round(pct)}%`;
      saveGameToLocal();
    });

    document.getElementById("opt-autosell")?.addEventListener("change", (e) => {
      GameState.options.autoSellWhenFull = e.target.checked;
      saveGameToLocal();
    });

    const gfxSel = document.getElementById("opt-graphics");
    if (gfxSel) {
      gfxSel.addEventListener("change", (e) => {
        ToastyyFX.setFx(e.target.value);
      });
    }

    window.addEventListener("toastyy-fx-change", (e) => {
      const mode = e && e.detail && e.detail.mode ? e.detail.mode : ToastyyFX.getFx();
      this.waterScene.setQuality(mode);
      if (gfxSel && gfxSel.value !== mode) gfxSel.value = mode;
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
          this.resetFishingPhase();
          saveGameToLocal(true, true);
          this.applyZoneTheme(GameState.currentZone);
          this.syncOptionsInputs();
          this.castDial.markDirty();
          this.renderAll();
          this.company.seedKnownTrophies();
          this.company.applyTheme();
          this.company.renderThemeDropdown();
          this.company.updateHud();
          this.showToast("Save imported successfully!");
        }
      } catch {
        this.showToast("Invalid save JSON.");
      }
    });

    document.getElementById("btn-prestige-reset")?.addEventListener("click", () => this.handlePrestigeReset());
    document.getElementById("btn-opt-prestige")?.addEventListener("click", () => this.handlePrestigeReset());
    document.getElementById("btn-hard-reset")?.addEventListener("click", () => this.handleHardReset());
    document.getElementById("btn-opt-wipe")?.addEventListener("click", () => this.handleHardReset());
  }

  handlePrestigeReset() {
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
    const keepLifetimeEarnings = GameState.lifetimeEarnings || 0;
    const keepBestCatchValue = GameState.bestCatchValue || 0;
    const keepDiscoveredZones = Array.isArray(GameState.discoveredZones)
      ? Array.from(new Set([...GameState.discoveredZones, ...(GameState.unlockedZones || [])]))
      : ["pier"];
    const keepCompany = GameState.company;
    const keepAngler = GameState.angler;
    const keepPerfectCasts = GameState.perfectCasts || 0;
    const keepAchievements = Array.isArray(GameState.achievements) ? [...GameState.achievements] : [];

    GameState = createDefaultState();
    GameState.pearls = keepPearls;
    GameState.book = keepBook;
    GameState.options = keepOptions;
    GameState.totalCaughtAllTime = keepAllTime;
    GameState.lifetimeEarnings = keepLifetimeEarnings;
    GameState.bestCatchValue = keepBestCatchValue;
    GameState.discoveredZones = keepDiscoveredZones;
    GameState.company = keepCompany;
    GameState.angler = sanitizeAngler(keepAngler);
    GameState.perfectCasts = keepPerfectCasts;
    GameState.achievements = keepAchievements;
    this.resetFishingPhase();
    saveGameToLocal(true, true);
    if (window.FishingLeaderboard) window.FishingLeaderboard.push(true);
    this.company.closeMenu();
    document.getElementById("modal-options")?.classList.add("hidden");
    this.applyZoneTheme(GameState.currentZone);
    this.renderAll();
    window.FishingAchievements?.check(false);
    this.company.checkNewTrophyThemes();
    this.showToast(`Prestiged for +${earnedPearls} Pearls!`);
  }

  handleHardReset() {
    if (!confirm("Wipe all save data (local & cloud if signed in) and start completely fresh?")) return;
    GameState = createDefaultState();
    localStorage.removeItem(SAVE_KEY);
    if (typeof CloudSave !== "undefined" && CloudSave.user) {
      CloudSave.pushToCloud(getGameSnapshot());
    }
    if (window.FishingLeaderboard && typeof window.FishingLeaderboard.clear === "function") {
      window.FishingLeaderboard.clear();
    }
    this.resetFishingPhase();
    this.applyZoneTheme(GameState.currentZone);
    this.syncOptionsInputs();
    this.castDial.markDirty();
    this.renderAll();
    this.company.closeMenu();
    document.getElementById("modal-options")?.classList.add("hidden");
    this.company.seedKnownTrophies();
    this.company.applyTheme();
    this.company.renderThemeDropdown();
    this.company.updateHud();
    window.FishingAchievements?.updateHudPill();
    this.company.ensureSetup();
    this.showToast("Save wiped.");
  }

  handleCastReleased(band, quality = 0.5) {
    this.activeCastBand = band || CAST_BANDS[3];
    const zone = getZoneById(GameState.currentZone);
    const boat = getBoatByTier(getCurrentBoatTier());
    const pole = getEquippedPole();

    const biteInterval = Number.isFinite(zone.biteIntervalSec) && zone.biteIntervalSec > 0 ? zone.biteIntervalSec : 3.45;
    const speedMult = (boat.biteSpeedMult || 1.0) * (pole.biteSpeedMult || 1.0);
    const baseWait = biteInterval / (Number.isFinite(speedMult) && speedMult > 0 ? speedMult : 1.0);
    const bandMult = Number.isFinite(this.activeCastBand.biteWaitMult) ? this.activeCastBand.biteWaitMult : 1.0;
    this.pendingBiteTimer = Math.max(0.45, baseWait * bandMult);
    this.biteWindowSec = 3.2;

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
      GameState.perfectCasts = (Number(GameState.perfectCasts) || 0) + 1;
      setTimeout(() => sound.playSfx("perfect"), 90);
      window.FishingAchievements?.check(false);
    }
    this.shakeScene(perfect ? "big" : "small");
    this.setStatusBanner(`${this.activeCastBand.label} cast (${ft} ft) — waiting for a bite...`);
    this.updateCastButtons();
  }

  triggerBite() {
    GameState.currentZone = normalizeZoneId(GameState.currentZone);
    const rareBoost = GameState.activeBaitBonus && Number.isFinite(GameState.activeBaitBonus.rareMult)
      ? GameState.activeBaitBonus.rareMult
      : 1.0;
    this.hookedCatch = rollFishCatch(
      GameState.currentZone,
      this.activeCastBand.valueMult,
      rareBoost,
      rareBoost
    );
    if (!this.hookedCatch) {
      this.phase = FISHING_PHASE.IDLE;
      this.biteTimerSec = 0;
      this.waterScene.retractLine();
      this.setStatusBanner("Nothing bit — Hold Cast (or Space) to try again.");
      this.updateCastButtons();
      return;
    }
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
    const pole = getEquippedPole();
    const poleMult = pole.valueMult || 1.0;
    const sellMult = getSellMultiplier();
    const pearlMult = 1 + GameState.pearls * 0.05;
    const baitBonus = GameState.bait > 0 && GameState.activeBaitBonus
      ? GameState.activeBaitBonus.valueBonus
      : 1.0;

    if (GameState.bait > 0) {
      GameState.bait -= 1;
    }

    const finalLen = Number(this.hookedCatch.lengthIn.toFixed(1));
    const baseCatchVal = Math.max(
      1,
      Math.round(this.hookedCatch.value * poleMult * pearlMult * baitBonus * 100) / 100
    );
    const soldVal = Math.max(1, Math.round(baseCatchVal * sellMult * 100) / 100);

    const catchRecord = {
      id: this.hookedCatch.species.id,
      name: this.hookedCatch.species.name,
      value: baseCatchVal,
      lengthIn: finalLen,
      isShiny: this.hookedCatch.isShiny,
      rarity: this.hookedCatch.species.rarity
    };

    const cap = getCoolerCapacity();
    if (GameState.cooler.length < cap) {
      GameState.cooler.push(catchRecord);
    } else if (GameState.options.autoSellWhenFull) {
      GameState.cash = Math.round((GameState.cash + soldVal) * 100) / 100;
      GameState.lifetimeEarnings = Math.round(((GameState.lifetimeEarnings || 0) + soldVal) * 100) / 100;
    } else {
      this.showToast("Cooler full! Catch slipped back—sell to make room.");
    }

    GameState.totalCaughtRun += 1;
    GameState.totalCaughtAllTime += 1;
    if (soldVal > (GameState.bestCatchValue || 0)) {
      GameState.bestCatchValue = soldVal;
    }
    const wasNewSpecies = !(GameState.book[this.hookedCatch.species.id] && GameState.book[this.hookedCatch.species.id].caughtCount > 0);
    recordFishInBook({ ...this.hookedCatch, lengthIn: finalLen });
    window.FishingAchievements?.check(false);
    if (wasNewSpecies || catchRecord.isShiny) {
      this.company?.checkNewTrophyThemes();
    }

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
    const sellMult = getSellMultiplier();
    const total = Math.round(GameState.cooler.reduce((sum, item) => sum + item.value, 0) * sellMult * 100) / 100;
    const count = GameState.cooler.length;
    GameState.cash = Math.round((GameState.cash + total) * 100) / 100;
    GameState.lifetimeEarnings = Math.round(((GameState.lifetimeEarnings || 0) + total) * 100) / 100;
    GameState.cooler = [];
    sound.playSfx("sell");
    this.showToast(`Sold ${count} fish for $${total.toFixed(2)}!`);
    window.FishingAchievements?.check(false);
    this.renderAll();
    if (window.FishingLeaderboard) window.FishingLeaderboard.push(false);
  }

  buyShopItem(item) {
    if (!isShopItemUnlocked(item)) return;
    if (GameState.cash < item.cost) return;

    const owned = isShopItemOwned(item);
    if (item.category !== "baits" && owned) {
      if (item.category === "poles") {
        GameState.equippedPole = item.id;
        this.castDial.markDirty();
        this.showToast(`Equipped ${item.name}.`);
        this.renderAll();
      }
      return;
    }

    GameState.cash = Math.round((GameState.cash - item.cost) * 100) / 100;

    if (item.category === "baits") {
      const hadBait = GameState.bait > 0 && GameState.activeBaitBonus;
      const nextVal = item.valueBonus || 1.15;
      const nextRare = item.rareMult || 1.0;
      GameState.bait += item.baitGain || 25;
      GameState.activeBaitBonus = hadBait
        ? {
            valueBonus: Math.max(GameState.activeBaitBonus.valueBonus || 1.0, nextVal),
            rareMult: Math.max(GameState.activeBaitBonus.rareMult || 1.0, nextRare)
          }
        : { valueBonus: nextVal, rareMult: nextRare };
      this.showToast(`Stocked ${item.name}!`);
    } else {
      if (!GameState.ownedItems.includes(item.id)) {
        GameState.ownedItems.push(item.id);
      }
      if (item.category === "poles") {
        GameState.equippedPole = item.id;
        this.castDial.markDirty();
      }
      if (item.category === "boats") {
        const newTier = getCurrentBoatTier();
        if (!Array.isArray(GameState.discoveredZones)) GameState.discoveredZones = ["pier"];
        for (const z of FISHING_ZONES) {
          if (z.requiredBoatTier <= newTier) {
            if (!GameState.unlockedZones.includes(z.id)) {
              GameState.unlockedZones.push(z.id);
            }
            if (!GameState.discoveredZones.includes(z.id)) {
              GameState.discoveredZones.push(z.id);
            }
          }
        }
        this.company?.renderThemeDropdown();
        this.showToast(`Bought ${item.name}! New waters & themes unlocked.`);
      } else {
        this.showToast(`Purchased ${item.name}!`);
      }
    }

    sound.playSfx("upgrade");
    window.FishingAchievements?.check(false);
    this.renderAll();
  }

  buyResearch(res) {
    if (isResearched(res.id)) return;
    if (res.prereq && !isResearched(res.prereq)) return;
    if (GameState.cash < res.cost) return;

    GameState.cash = Math.round((GameState.cash - res.cost) * 100) / 100;
    GameState.researched.push(res.id);
    sound.playSfx("upgrade");
    this.showToast(`Researched ${res.name}! Check the Store.`);
    window.FishingAchievements?.check(false);
    this.renderAll();
  }

  openTravelModal() {
    const listEl = document.getElementById("travel-list");
    listEl.innerHTML = "";
    const boatTier = getCurrentBoatTier();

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
          this.resetFishingPhase();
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
    this.company?.renderAccount();
    const earn = Math.floor(GameState.totalCaughtRun / 25);
    const pill = document.getElementById("opt-prestige-pill");
    if (pill) {
      const bonus = GameState.pearls * 5;
      pill.textContent = `Pearls: ${GameState.pearls} (+${bonus}%)`;
    }
    const pBtn = document.getElementById("btn-opt-prestige");
    if (pBtn) {
      pBtn.textContent = earn > 0 ? `Prestige (+${earn} Pearls)` : "Prestige (25+ fish)";
    }
    document.getElementById("modal-options").classList.remove("hidden");
  }

  openAnglerModal() {
    GameState.angler = sanitizeAngler(GameState.angler);
    this.renderAnglerCustomizer();
    document.getElementById("modal-angler")?.classList.remove("hidden");
  }

  updateAnglerField(key, value) {
    const cur = sanitizeAngler(GameState.angler);
    const next = { ...cur, [key]: value };
    // Smoothly pair default hair when toggling Guy <-> Girl if still on the other's starter cut
    if (key === "body" && value === "girl" && cur.hairStyle === "short") {
      next.hairStyle = "ponytail";
    } else if (key === "body" && value === "guy" && cur.hairStyle === "ponytail") {
      next.hairStyle = "short";
    }
    GameState.angler = sanitizeAngler(next);
    if (this.waterScene) this.waterScene.forceRedraw = true;
    saveGameToLocal(true);
    this.renderAnglerCustomizer();
  }

  randomizeAngler() {
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    const body = pick(ANGLER_OPTIONS.bodies).id;
    GameState.angler = sanitizeAngler({
      body,
      skin: pick(ANGLER_OPTIONS.skins).color,
      hairStyle: pick(ANGLER_OPTIONS.hairStyles).id,
      hairColor: pick(ANGLER_OPTIONS.hairColors).color,
      hat: pick(ANGLER_OPTIONS.hats).id,
      hatColor: pick(ANGLER_OPTIONS.hatColors).color,
      outfitColor: pick(ANGLER_OPTIONS.outfitColors).color
    });
    if (this.waterScene) this.waterScene.forceRedraw = true;
    saveGameToLocal(true);
    this.renderAnglerCustomizer();
  }

  renderAnglerCustomizer() {
    const root = document.getElementById("angler-controls");
    if (!root || typeof ANGLER_OPTIONS === "undefined") return;
    const angler = sanitizeAngler(GameState.angler);
    root.innerHTML = "";

    const addPillGroup = (label, key, items) => {
      const group = document.createElement("div");
      group.className = "angler-group";
      const lbl = document.createElement("span");
      lbl.className = "angler-group-label";
      lbl.textContent = label;
      const row = document.createElement("div");
      row.className = "angler-pill-row";
      for (const item of items) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn btn-ghost angler-pill" + (angler[key] === item.id ? " is-active" : "");
        btn.textContent = item.label;
        btn.addEventListener("click", () => this.updateAnglerField(key, item.id));
        row.appendChild(btn);
      }
      group.append(lbl, row);
      root.appendChild(group);
    };

    const addSwatchGroup = (label, key, items) => {
      const group = document.createElement("div");
      group.className = "angler-group";
      const lbl = document.createElement("span");
      lbl.className = "angler-group-label";
      lbl.textContent = label;
      const row = document.createElement("div");
      row.className = "angler-swatch-row";
      for (const item of items) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "angler-swatch" + (angler[key].toLowerCase() === item.color.toLowerCase() ? " is-active" : "");
        btn.style.background = item.color;
        btn.title = item.label;
        btn.setAttribute("aria-label", `${label}: ${item.label}`);
        btn.addEventListener("click", () => this.updateAnglerField(key, item.color));
        row.appendChild(btn);
      }
      group.append(lbl, row);
      root.appendChild(group);
    };

    addPillGroup("Angler", "body", ANGLER_OPTIONS.bodies);
    addSwatchGroup("Skin Tone", "skin", ANGLER_OPTIONS.skins);
    addPillGroup("Hair Style", "hairStyle", ANGLER_OPTIONS.hairStyles);
    addSwatchGroup("Hair Color", "hairColor", ANGLER_OPTIONS.hairColors);
    addPillGroup("Hat", "hat", ANGLER_OPTIONS.hats);
    addSwatchGroup(angler.hat === "none" ? "Accent / Hair Tie" : "Hat Color", "hatColor", ANGLER_OPTIONS.hatColors);
    addSwatchGroup("Jacket Color", "outfitColor", ANGLER_OPTIONS.outfitColors);

    this.renderAnglerPreview();
  }

  renderAnglerPreview() {
    const canvas = document.getElementById("angler-preview-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    const zoneId = GameState.currentZone || "pier";
    const pal = (typeof ZONE_PALETTES !== "undefined" && ZONE_PALETTES[zoneId]) || {
      top: [0.22, 0.56, 0.52],
      deep: [0.06, 0.22, 0.28],
      foam: [0.88, 0.98, 0.90],
      skyTop: [0.14, 0.25, 0.42],
      skyBot: [0.96, 0.63, 0.36]
    };

    const horizonY = Math.round(h * 0.64);
    const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
    skyGrad.addColorStop(0, `rgb(${Math.round(pal.skyTop[0] * 255)}, ${Math.round(pal.skyTop[1] * 255)}, ${Math.round(pal.skyTop[2] * 255)})`);
    skyGrad.addColorStop(1, `rgb(${Math.round(pal.skyBot[0] * 255)}, ${Math.round(pal.skyBot[1] * 255)}, ${Math.round(pal.skyBot[2] * 255)})`);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, horizonY);

    const waterGrad = ctx.createLinearGradient(0, horizonY, 0, h);
    waterGrad.addColorStop(0, `rgb(${Math.round(pal.top[0] * 255)}, ${Math.round(pal.top[1] * 255)}, ${Math.round(pal.top[2] * 255)})`);
    waterGrad.addColorStop(1, `rgb(${Math.round(pal.deep[0] * 255)}, ${Math.round(pal.deep[1] * 255)}, ${Math.round(pal.deep[2] * 255)})`);
    ctx.fillStyle = waterGrad;
    ctx.fillRect(0, horizonY, w, h - horizonY);

    ctx.fillStyle = `rgba(${Math.round(pal.foam[0] * 255)}, ${Math.round(pal.foam[1] * 255)}, ${Math.round(pal.foam[2] * 255)}, 0.45)`;
    ctx.fillRect(0, horizonY, w, 2);

    const currentBoat = typeof getBoatByTier === "function"
      ? getBoatByTier(typeof getCurrentBoatTier === "function" ? getCurrentBoatTier() : 1)
      : { id: "boat_pier_skiff" };
    const vecBoat = (typeof VECTOR_BOATS !== "undefined" && (VECTOR_BOATS[currentBoat.id] || VECTOR_BOATS.jon_boat_1)) || null;

    ctx.save();
    ctx.translate(w * 0.48, horizonY + 8);
    const scale = 2.05;
    ctx.scale(scale, scale);

    if (vecBoat) vecBoat.draw(ctx, vecBoat.w);

    const offX = vecBoat ? vecBoat.w * (vecBoat.anglerX || 0) : 0;
    const offY = vecBoat ? (vecBoat.anglerY || 0) : 0;
    ctx.save();
    ctx.translate(offX, offY);
    const rodAngle = typeof ROD !== "undefined" ? ROD.REST : -0.78;
    const dir = { x: Math.cos(rodAngle), y: Math.sin(rodAngle) };
    const pivot = { x: typeof ROD !== "undefined" ? ROD.PX : 6, y: typeof ROD !== "undefined" ? ROD.PY : -12 };
    const len = 34;
    const tipL = { x: pivot.x + len * dir.x, y: pivot.y + len * dir.y };
    const ctrl = { x: pivot.x + 0.5 * len * dir.x - dir.y * 2, y: pivot.y + 0.5 * len * dir.y + dir.x * 2 };
    if (typeof drawAnglerCharacter === "function") {
      drawAnglerCharacter(ctx, GameState.angler, { lean: 0, hip: { x: 0, y: -4 }, pivot, tipL, ctrl, dir, showRod: true });
    }
    ctx.restore();

    if (vecBoat && typeof vecBoat.drawFront === "function") {
      vecBoat.drawFront(ctx, vecBoat.w);
    }
    ctx.restore();
  }

  syncOptionsInputs() {
    const sfxPct = Math.round(Math.max(0, Math.min(1, Number.isFinite(GameState.options.sfxVol) ? GameState.options.sfxVol : 0.65)) * 100);
    const sfxEl = document.getElementById("opt-sfx-vol");
    if (sfxEl) sfxEl.value = sfxPct;
    const sfxLbl = document.getElementById("sfx-vol-label");
    if (sfxLbl) sfxLbl.textContent = `${sfxPct}%`;
    const autoSellEl = document.getElementById("opt-autosell");
    if (autoSellEl) autoSellEl.checked = Boolean(GameState.options.autoSellWhenFull);
    const gfxSel = document.getElementById("opt-graphics");
    if (gfxSel && window.ToastyyFX) gfxSel.value = ToastyyFX.getFx();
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

  formatTabCash(amount) {
    const safe = Number.isFinite(amount) ? Math.max(0, amount) : 0;
    return `$${safe.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;
  }

  updateTabTitle(force = false, nowMs = performance.now()) {
    if (!force && this._lastTabTitle && nowMs - this._lastTitleUpdateMs < this._tabTitleCooldownMs) {
      return;
    }
    const cashVal = Number.isFinite(GameState.cash) ? Math.max(0, Math.round(GameState.cash * 100) / 100) : 0;
    const coName = GameState.company && typeof GameState.company.name === "string"
      ? GameState.company.name.trim()
      : "";
    this._lastTitleUpdateMs = nowMs;
    if (!force && cashVal === this._lastTitleCash && coName === this._lastTitleCompany) {
      return;
    }
    this._lastTitleCash = cashVal;
    this._lastTitleCompany = coName;
    const baseTitle = coName ? `${coName} — Fly Fishing` : "Fly Fishing — Cozy Idle & Cast";
    const nextTitle = `(${this.formatTabCash(cashVal)}) ${baseTitle}`;
    if (nextTitle !== this._lastTabTitle) {
      this._lastTabTitle = nextTitle;
      document.title = nextTitle;
    }
  }

  renderHud() {
    const cap = getCoolerCapacity();
    document.getElementById("hud-cash").textContent = `$${GameState.cash.toFixed(2)}`;
    document.getElementById("hud-cooler").textContent = `${GameState.cooler.length} / ${cap}`;
    document.getElementById("hud-bait").textContent = `${GameState.bait}`;
    document.getElementById("hud-caught").textContent = `${GameState.totalCaughtRun}`;
    document.getElementById("hud-pearls").textContent = `${GameState.pearls}`;
    this.renderCoolerStrip();
    this.updateTabTitle();
  }

  initCollapsibleSections() {
    const storageKey = "flyfishing_collapsed_sections_v1";
    let collapsed = {};
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) collapsed = JSON.parse(raw) || {};
    } catch (_) {
      collapsed = {};
    }

    const applyState = (sectionId, isCollapsed) => {
      const panel = document.getElementById(sectionId);
      if (!panel) return;
      panel.classList.toggle("collapsed", Boolean(isCollapsed));
      const btn = panel.querySelector(`.section-collapse-btn[data-section="${sectionId}"]`);
      if (btn) {
        btn.setAttribute("aria-expanded", String(!isCollapsed));
        btn.textContent = isCollapsed ? "▸" : "▾";
      }
    };

    const toggleSection = (sectionId) => {
      const panel = document.getElementById(sectionId);
      if (!panel) return;
      const next = !panel.classList.contains("collapsed");
      collapsed[sectionId] = next;
      applyState(sectionId, next);
      try {
        localStorage.setItem(storageKey, JSON.stringify(collapsed));
      } catch (_) {}
    };

    document.querySelectorAll("[data-toggle-section]").forEach((header) => {
      const id = header.getAttribute("data-toggle-section");
      applyState(id, Boolean(collapsed[id]));
      header.addEventListener("click", () => toggleSection(id));
    });
  }

  renderShop() {
    const grid = document.getElementById("grid-shop");
    if (!grid) return;
    grid.innerHTML = "";

    const affordableUpgrades = SHOP_CATALOG.filter(
      (it) => it.category !== "baits" && isShopItemUnlocked(it) && !isShopItemOwned(it) && GameState.cash >= it.cost
    ).length;
    const shopBadge = document.getElementById("shop-summary-badge");
    if (shopBadge) {
      if (affordableUpgrades > 0) {
        shopBadge.textContent = `${affordableUpgrades} Available`;
        shopBadge.classList.remove("hidden");
        shopBadge.classList.add("is-ready");
      } else {
        shopBadge.classList.add("hidden");
        shopBadge.classList.remove("is-ready");
      }
    }

    const items = SHOP_CATALOG.filter((it) => it.category === this.shopTab && isShopItemUnlocked(it));

    for (const item of items) {
      const owned = isShopItemOwned(item);
      const equipped = item.category === "poles" && GameState.equippedPole === item.id;
      const canAfford = !owned && GameState.cash >= item.cost;

      const card = document.createElement("div");
      card.className = "module-card";

      const top = document.createElement("div");
      top.className = "module-top";
      top.innerHTML =
        `<div><h3 class="module-name">${item.name}</h3><p class="module-desc">${item.desc}</p></div>` +
        `<span class="tier-badge">${equipped ? "Equipped" : owned ? "Owned" : `$${item.cost}`}</span>`;

      const meta = document.createElement("div");
      meta.className = "module-meta";
      let statText = "";
      if (item.category === "poles") statText = `${item.valueMult}x Value • ${item.biteSpeedMult}x Bite`;
      else if (item.category === "baits") statText = `+${item.baitGain} Bait • ${item.valueBonus}x Val`;
      else if (item.category === "boats") statText = `Boat Tier ${item.boatTier}`;
      else if (item.category === "docks") statText = item.coolerBonus ? `+${item.coolerBonus} Cooler` : "Dock Upgrade";
      else if (item.category === "nets") statText = `${item.passiveRate} fish/sec`;
      meta.innerHTML = `<span>${statText}</span><span>${owned ? "Ready" : `Cost: $${item.cost}`}</span>`;

      const actions = document.createElement("div");
      actions.className = "module-actions";

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-accent btn-buy";
      if (item.category === "poles" && owned) {
        btn.textContent = equipped ? "Equipped" : "Equip Pole";
        btn.disabled = equipped;
      } else if (owned) {
        btn.textContent = "Owned";
        btn.disabled = true;
      } else {
        btn.textContent = `Buy ($${item.cost})`;
        btn.disabled = !canAfford;
      }
      btn.addEventListener("click", () => this.buyShopItem(item));
      actions.appendChild(btn);

      card.appendChild(top);
      card.appendChild(meta);
      card.appendChild(actions);
      grid.appendChild(card);
    }
  }

  renderResearch() {
    const grid = document.getElementById("grid-research");
    if (!grid) return;
    grid.innerHTML = "";

    const total = RESEARCH_CATALOG.length;
    const remaining = RESEARCH_CATALOG.filter((res) => !isResearched(res.id));
    const doneCount = total - remaining.length;
    const readyCount = remaining.filter((res) => (!res.prereq || isResearched(res.prereq)) && GameState.cash >= res.cost).length;

    const badge = document.getElementById("research-summary-badge");
    if (badge) {
      badge.classList.remove("hidden");
      if (remaining.length === 0) {
        badge.textContent = `All ${total} Complete ✓`;
        badge.classList.remove("is-ready");
      } else if (readyCount > 0) {
        badge.textContent = `${readyCount} Ready • ${doneCount}/${total}`;
        badge.classList.add("is-ready");
      } else {
        badge.textContent = `${remaining.length} Left • ${doneCount}/${total}`;
        badge.classList.remove("is-ready");
      }
    }

    if (remaining.length === 0) {
      const empty = document.createElement("div");
      empty.className = "empty-panel-note";
      empty.textContent = "All research complete! Check the Tackle & Boat Store for your unlocked gear.";
      grid.appendChild(empty);
      return;
    }

    for (const res of remaining) {
      const prereqMet = !res.prereq || isResearched(res.prereq);
      const canAfford = prereqMet && GameState.cash >= res.cost;
      const prereqObj = res.prereq ? RESEARCH_CATALOG.find((r) => r.id === res.prereq) : null;

      const card = document.createElement("div");
      card.className = "module-card";

      const top = document.createElement("div");
      top.className = "module-top";
      top.innerHTML =
        `<div><h3 class="module-name">${res.name}</h3><p class="module-desc">${res.desc}</p></div>` +
        `<span class="tier-badge">$${res.cost}</span>`;

      const meta = document.createElement("div");
      meta.className = "module-meta";
      meta.innerHTML =
        `<span>${prereqObj ? `Req: ${prereqObj.name}` : "No prereq"}</span>` +
        `<span>Cost: $${res.cost}</span>`;

      const actions = document.createElement("div");
      actions.className = "module-actions";

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-accent btn-buy";
      btn.textContent = !prereqMet ? "Locked" : `Research ($${res.cost})`;
      btn.disabled = !canAfford;
      btn.addEventListener("click", () => this.buyResearch(res));
      actions.appendChild(btn);

      card.appendChild(top);
      card.appendChild(meta);
      card.appendChild(actions);
      grid.appendChild(card);
    }
  }

  renderAll() {
    this.renderHud();
    this.renderShop();
    this.renderResearch();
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
      const cap = getCoolerCapacity();
      const rareBoost = GameState.activeBaitBonus && Number.isFinite(GameState.activeBaitBonus.rareMult)
        ? GameState.activeBaitBonus.rareMult
        : 1.0;

      let passiveCaughtAny = false;
      let passiveShouldCheckTrophies = false;
      while (this.passiveAccumulator >= 1) {
        this.passiveAccumulator -= 1;
        if (GameState.cooler.length >= cap && !GameState.options.autoSellWhenFull) {
          continue;
        }
        const roll = rollFishCatch(GameState.currentZone, 1.0, rareBoost, rareBoost);
        if (!roll) continue;
        const pearlMult = 1 + GameState.pearls * 0.05;
        const baitBonus = GameState.bait > 0 && GameState.activeBaitBonus
          ? GameState.activeBaitBonus.valueBonus
          : 1.0;
        if (GameState.bait > 0) {
          GameState.bait -= 1;
        }
        const val = Math.max(1, Math.round(roll.value * pearlMult * baitBonus * 100) / 100);
        const soldVal = Math.max(1, Math.round(val * getSellMultiplier() * 100) / 100);
        const item = {
          id: roll.species.id,
          name: roll.species.name,
          value: val,
          lengthIn: roll.lengthIn,
          isShiny: roll.isShiny,
          rarity: roll.species.rarity
        };

        if (GameState.cooler.length < cap) {
          GameState.cooler.push(item);
        } else if (GameState.options.autoSellWhenFull) {
          GameState.cash = Math.round((GameState.cash + soldVal) * 100) / 100;
          GameState.lifetimeEarnings = Math.round(((GameState.lifetimeEarnings || 0) + soldVal) * 100) / 100;
        }

        GameState.totalCaughtRun += 1;
        GameState.totalCaughtAllTime += 1;
        if (soldVal > (GameState.bestCatchValue || 0)) {
          GameState.bestCatchValue = soldVal;
        }
        const wasNewSpecies = !(GameState.book[roll.species.id] && GameState.book[roll.species.id].caughtCount > 0);
        recordFishInBook(roll);
        passiveCaughtAny = true;
        if (wasNewSpecies || roll.isShiny) {
          passiveShouldCheckTrophies = true;
        }
      }
      if (passiveCaughtAny) {
        window.FishingAchievements?.check(false);
        if (passiveShouldCheckTrophies) {
          this.company?.checkNewTrophyThemes();
        }
        this.renderHud();
        this.bookUI.updateHudPill();
      }
    }
  }

  loop(nowMs) {
    const dtSec = Math.min(0.1, Math.max(0, (nowMs - this.lastFrameMs) / 1000));
    this.lastFrameMs = nowMs;

    this.stepSimulation(dtSec);
    if (!document.hidden) {
      this.castDial.update(dtSec, nowMs);
      const charging = this.castDial.isCharging;
      this.waterScene.setCharge(
        charging,
        charging ? this.castDial.evaluateCurrentBand().color : null,
        charging ? this.castDial.getCurrentQuality() : 0
      );
      this.waterScene.render(nowMs, GameState.currentZone);
    }

    this.updateTabTitle(false, nowMs);

    if (nowMs - this.lastSaveMs > 10000) {
      this.lastSaveMs = nowMs;
      saveGameToLocal(true);
    }

    requestAnimationFrame((ts) => this.loop(ts));
  }
}

window.addEventListener("DOMContentLoaded", () => {
  window.flyFishingApp = new FlyFishingGame();
});

// Save locally and flush to cloud when the tab is hidden/closed so offline progress and the cooler never lose a catch.
document.addEventListener("visibilitychange", () => {
  if (document.hidden) saveGameOnExit();
});
window.addEventListener("pagehide", () => saveGameOnExit());
window.addEventListener("beforeunload", () => saveGameOnExit());