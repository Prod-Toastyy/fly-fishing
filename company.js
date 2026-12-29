/* company.js — Fishing company identity: name + emblem setup, company menu, UI themes, cloud account sync */

const CROSSGAME_THEMES_CACHE_KEY = "flyfishing_crossgame_themes_v1";
const PRETZELS_TOTAL_ACHIEVEMENTS = 28;

// Classics earned in Wing Hero (wing_saves.save_data.awards). Some can also be earned by reaching a Fly Fishing island.
const WING_HERO_THEME_AWARDS = {
  amber: "first_day",
  tide: "crown",
  synth: "rio",
  cloud: "stars50",
  storm: "wings1000",
  velvet: "combo50"
};

// Northern Lights takes every achievement of all three games. This id in the cross-game unlocks means the other two are done.
const WING_HERO_TOTAL_ACHIEVEMENTS = 12;
const OTHER_GAMES_DONE = "other-games-done";

function computeWingUnlockedThemeIds(awards) {
  return Object.keys(WING_HERO_THEME_AWARDS).filter((id) => awards && awards[WING_HERO_THEME_AWARDS[id]]);
}

const THEME_UNLOCK_RULES = {
  // Starter themes, the same four as on the home page plus the game's own colors
  zone:     { group: "starter", order: 1 },
  meteors:  { group: "starter", order: 2 },
  phosphor: { group: "starter", order: 3 },
  frost:    { group: "starter", order: 4 },
  abyss:    { group: "starter", order: 5 },

  // Wing Hero achievements
  amber:    { group: "wings", label: "Wing Hero: Opening Day", order: 80 },
  cloud:    { group: "wings", label: "Wing Hero: Star Chef",   order: 81 },

  // Fly Fishing island / zone unlocks
  tide:     { group: "zone", zone: "lake",  order: 11 },
  lantern:  { group: "zone", zone: "lake",  order: 12 },
  velvet:   { group: "zone", zone: "river", order: 20 },
  storm:    { group: "zone", zone: "river", order: 21 },
  aurora:   { group: "zone", zone: "river", order: 22 },
  synth:    { group: "zone", zone: "coast", order: 30 },
  biolum:   { group: "zone", zone: "coast", order: 31 },
  volcanic: { group: "zone", zone: "ocean", order: 42 },

  // Fly Fishing trophy unlocks
  firework:  { group: "trophy", trophy: "prestige",         label: "1+ Pearl",         order: 50 },
  opal:      { group: "trophy", trophy: "shinies_3",        label: "3 Shinies",        order: 51 },
  trippy:    { group: "trophy", trophy: "book_complete",    label: "100% Book",        order: 52 },
  starlight: { group: "trophy", trophy: "all_achievements", label: "All Achievements", order: 53 },

  // Cross-game Pete's Pretzels account unlocks
  emerald:           { group: "pretzels", minContinent: 1, label: "South America",        order: 60 },
  indigo:            { group: "pretzels", minContinent: 2, label: "Europe",               order: 61 },
  sahara:            { group: "pretzels", minContinent: 3, label: "Africa",               order: 62 },
  cyber:             { group: "pretzels", minContinent: 4, label: "Asia",                 order: 63 },
  coral:             { group: "pretzels", minContinent: 5, label: "Oceania",              order: 64 },
  glacial:           { group: "pretzels", minContinent: 6, label: "Antarctica",           order: 65 },
  "gold-solid":      { group: "pretzels", requiresGoldUi: true, minContinent: 7, label: "Final World",      order: 66 },
  "diamond-sparkly": { group: "pretzels", requiresSubHourWin: true,              label: "Win < 1h",         order: 67 },
  "rgb-rainbow":     { group: "pretzels", requiresAllAchievements: true,         label: "All Achievements", order: 68 }
};

function computePretzelsUnlockedThemeIds(saveObj) {
  if (!saveObj || typeof saveObj !== "object") return [];
  const currentIdx = Number(saveObj.continentIndex) || 0;
  const highestIdx = Number(saveObj.highestContinentReached) || 0;
  const highestTier = Math.max(currentIdx, highestIdx);
  const hasGoldUi = Boolean(saveObj.goldUiUnlocked);
  const bestSecs = Number(saveObj.bestRunSeconds) || 0;
  const hasSubHourWin = (Boolean(saveObj.completedFullRun) || hasGoldUi) && bestSecs > 0 && bestSecs <= 3600;
  const achCount = Array.isArray(saveObj.unlockedAchievements) ? saveObj.unlockedAchievements.length : 0;
  const hasAllAch = achCount >= PRETZELS_TOTAL_ACHIEVEMENTS;

  const unlocked = [];
  for (const [id, rule] of Object.entries(THEME_UNLOCK_RULES)) {
    if (rule.group !== "pretzels") continue;
    if (rule.requiresAllAchievements) {
      if (hasAllAch) unlocked.push(id);
    } else if (rule.requiresSubHourWin) {
      if (hasSubHourWin) unlocked.push(id);
    } else if (rule.requiresGoldUi) {
      if (hasGoldUi || highestTier >= (rule.minContinent || 7)) unlocked.push(id);
    } else if (typeof rule.minContinent === "number" && highestTier >= rule.minContinent) {
      unlocked.push(id);
    }
  }
  return unlocked;
}

function validateCompanyName(raw) {
  const name = String(raw || "").replace(/\s+/g, " ").trim();
  if (name.length < 3) return { ok: false, name, error: "At least 3 characters." };
  if (name.length > 24) return { ok: false, name, error: "24 characters max." };
  if (!/^[\p{L}\p{N} '’.&!,\-]+$/u.test(name)) return { ok: false, name, error: "Letters, numbers and ' . & ! , - only." };
  return { ok: true, name, error: "" };
}

function saveHasProgress(saveObj) {
  if (!saveObj || typeof saveObj !== "object") return false;
  const hasName = Boolean(saveObj.company && typeof saveObj.company.name === "string" && saveObj.company.name.trim());
  const caught = Number(saveObj.totalCaughtAllTime) || 0;
  const pearls = Number(saveObj.pearls) || 0;
  const items = Array.isArray(saveObj.ownedItems) ? saveObj.ownedItems.length : 0;
  const researched = Array.isArray(saveObj.researched) ? saveObj.researched.length : 0;
  return hasName || caught > 0 || pearls > 0 || items > 2 || researched > 0;
}

function computeSaveProgressScore(saveObj) {
  if (!saveObj || typeof saveObj !== "object") return 0;
  const pearls = getPearlsEarned(saveObj);
  const caught = Number(saveObj.totalCaughtAllTime) || 0;
  const items = Array.isArray(saveObj.ownedItems) ? saveObj.ownedItems.length : 0;
  const researched = Array.isArray(saveObj.researched) ? saveObj.researched.length : 0;
  return pearls * 100000 + caught * 100 + items * 10 + researched * 10;
}

/* Which account the save on this device was last synced with. Another account's save is never mixed in. */
const SAVE_OWNER_KEY = "flyfishing_save_owner_v1";

function readSaveOwner() {
  try { return localStorage.getItem(SAVE_OWNER_KEY); } catch (_) { return null; }
}

function writeSaveOwner(userId) {
  try { localStorage.setItem(SAVE_OWNER_KEY, userId); } catch (_) { /* ignore */ }
}

/* ------------------------------------------------------------------ */
/* Company UI                                                          */
/* ------------------------------------------------------------------ */

class CompanyUI {
  constructor(game) {
    this.game = game;
    this.editor = null;
    this.mode = "first";
    this._syncingCloud = false;
    this.pretzelsUnlocked = new Set();
    this._knownTrophies = new Set();
    this._loadLocalCrossGameUnlocks();
  }

  $(id) { return document.getElementById(id); }

  init() {
    this.setupModal = this.$("modal-setup");
    this.menuModal = this.$("modal-company");
    this.nameInput = this.$("setup-name");
    this.nameErr = this.$("setup-name-err");
    this.saveBtn = this.$("btn-setup-save");
    this.cancelBtn = this.$("btn-setup-cancel");

    this.$("btn-company").addEventListener("click", () => this.openMenu());
    this.$("btn-edit-company").addEventListener("click", () => { this.closeMenu(); this.openSetup("edit"); });
    this.cancelBtn.addEventListener("click", () => this.closeSetup());
    this.nameInput.addEventListener("input", () => this.validateName());
    this.nameInput.addEventListener("keydown", (e) => { if (e.key === "Enter" && !this.saveBtn.disabled) this.saveSetup(); });
    this.saveBtn.addEventListener("click", () => this.saveSetup());

    this.themeSelect = this.$("company-theme-select");
    if (this.themeSelect) {
      this.themeSelect.addEventListener("change", () => {
        const picked = this.themeSelect.value;
        if (!this.isThemeUnlocked(picked)) {
          this.renderThemeDropdown();
          return;
        }
        ToastyyFX.setTheme(picked);
        this.renderThemeDropdown();
      });
      if (window.ToastyyFX && typeof ToastyyFX.bindWheelCycle === "function") {
        ToastyyFX.bindWheelCycle(this.themeSelect, this.themeSelect);
      }
    }

    this.seedKnownTrophies();
    this.applyTheme();
    this.renderThemeDropdown();
    window.addEventListener("toastyy-fx-change", () => this.renderThemeDropdown());
    window.addEventListener("toastyy-dev-unlock", () => { this.applyTheme(); this.renderThemeDropdown(); });
    if (window.ToastyyFX && typeof ToastyyFX.bindDevTrigger === "function") {
      ToastyyFX.bindDevTrigger(this.$("theme-unlock-pill"));
    }
    this.updateHud();
    this.ensureSetup();
    this.initCloudSync();
  }

  async initCloudSync() {
    if (typeof CloudSave === "undefined") return;
    this.bindStandaloneUsernameModal();
    CloudSave.onChange = () => {
      this.renderAccount();
      if (window.FishingMultiplayer && typeof window.FishingMultiplayer.syncPresence === "function") {
        window.FishingMultiplayer.syncPresence();
      }
    };
    this.renderAccount();
    const ready = await CloudSave.init();
    if (!ready) return;
    const existingUser = await CloudSave.getSessionUser();
    if (existingUser) {
      await CloudSave.fetchProfile();
    }
    this.renderAccount();
    if (existingUser) {
      this.maybePromptLegacyUsername(false);
      await this.syncWithCloud({ silent: true });
    } else {
      this.clearCrossGameUnlocks();
    }
  }

  maybePromptLegacyUsername(force = false) {
    if (typeof CloudSave === "undefined" || !CloudSave.user) return;
    if (!force && (!CloudSave.needsUsername || CloudSave.isUsernamePromptDismissed())) return;

    // Inside persistent toastyy.art shell: let the parent shell show the single unified prompt
    try {
      if (window.parent && window.parent !== window && window.parent.ToastyyShell &&
          typeof window.parent.ToastyyShell.openUsernamePrompt === "function") {
        if (window.parent.ToastyyShell.openUsernamePrompt({ force })) return;
      }
    } catch (_) {}

    const modal = document.getElementById("modal-username-prompt");
    if (!modal) return;
    const input = document.getElementById("legacy-username-input");
    const status = document.getElementById("legacy-username-status");
    const fb = document.getElementById("legacy-username-feedback");
    if (input) input.value = "";
    if (status) { status.textContent = ""; status.className = "acct-username-status"; }
    if (fb) { fb.textContent = ""; fb.className = "acct-msg"; }
    modal.classList.remove("hidden");
    setTimeout(() => { try { input && input.focus(); } catch (_) {} }, 40);
  }

  _bindLiveUsernameCheck(inputEl, statusEl) {
    if (!inputEl || !statusEl) return;
    let timer = null;
    let seq = 0;
    inputEl.addEventListener("input", () => {
      clearTimeout(timer);
      const raw = inputEl.value.trim();
      statusEl.className = "acct-username-status";
      if (!raw) {
        statusEl.textContent = "";
        return;
      }
      const v = typeof CloudSave !== "undefined" && CloudSave.validateUsername
        ? CloudSave.validateUsername(raw)
        : { ok: true, clean: raw };
      if (!v.ok) {
        statusEl.textContent = v.error;
        statusEl.className = "acct-username-status is-bad";
        return;
      }
      statusEl.textContent = "Checking availability…";
      const mySeq = ++seq;
      timer = setTimeout(async () => {
        if (typeof CloudSave === "undefined") return;
        const res = await CloudSave.checkUsernameAvailable(v.clean);
        if (mySeq !== seq) return;
        statusEl.className = "acct-username-status";
        if (res.skipped) {
          statusEl.textContent = "";
        } else if (res.ok && res.available) {
          statusEl.textContent = "✓ Available";
          statusEl.className = "acct-username-status is-ok";
        } else if (res.ok && !res.available) {
          statusEl.textContent = "✗ Already taken";
          statusEl.className = "acct-username-status is-bad";
        } else {
          statusEl.textContent = res.reason || "";
        }
      }, 350);
    });
  }

  bindStandaloneUsernameModal() {
    if (this._usernameModalBound) return;
    this._usernameModalBound = true;
    const modal = document.getElementById("modal-username-prompt");
    const input = document.getElementById("legacy-username-input");
    const status = document.getElementById("legacy-username-status");
    const fb = document.getElementById("legacy-username-feedback");
    const saveBtn = document.getElementById("btn-save-legacy-username");
    const skipBtn = document.getElementById("btn-skip-legacy-username");
    const closeBtn = document.getElementById("btn-close-username-prompt");
    if (!modal) return;

    this._bindLiveUsernameCheck(input, status);

    const closeModal = (dismiss = true) => {
      modal.classList.add("hidden");
      if (dismiss && typeof CloudSave !== "undefined" && CloudSave.needsUsername) {
        CloudSave.dismissUsernamePrompt();
      }
    };

    closeBtn?.addEventListener("click", () => closeModal(true));
    skipBtn?.addEventListener("click", () => closeModal(true));
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal(true);
    });

    const doSave = async () => {
      const raw = (input?.value || "").trim();
      const v = CloudSave.validateUsername(raw);
      if (!v.ok) {
        if (fb) { fb.className = "acct-msg is-warn"; fb.textContent = v.error; }
        return;
      }
      if (saveBtn) saveBtn.disabled = true;
      if (fb) { fb.className = "acct-msg"; fb.textContent = "Saving username…"; }
      try {
        const saved = await CloudSave.claimUsername(v.clean);
        closeModal(false);
        this.renderAccount();
        this.game?.showToast?.(`Username set to @${saved}!`);
      } catch (err) {
        if (fb) {
          fb.className = "acct-msg is-warn";
          fb.textContent = err && err.message ? err.message : "Could not save username.";
        }
      } finally {
        if (saveBtn) saveBtn.disabled = false;
      }
    };

    saveBtn?.addEventListener("click", doSave);
    input?.addEventListener("keydown", (e) => { if (e.key === "Enter") doSave(); });
  }

  // Called with every autosave: compares with the cloud when that has not happened yet (failed, or signed in elsewhere)
  ensureCompared() {
    if (typeof CloudSave === "undefined" || !CloudSave.user || CloudSave.canPush() || this._syncingCloud) return;
    if (Date.now() < (this._nextCompareAt || 0)) return;
    this._nextCompareAt = Date.now() + 20000;
    this.syncWithCloud({ silent: true });
  }

  async syncWithCloud({ silent = false, forcePush = false } = {}) {
    if (typeof CloudSave === "undefined" || !CloudSave.user) {
      return { ok: false, message: "Sign in first to sync." };
    }
    if (this._syncingCloud) {
      return { ok: false, message: "Sync already in progress…" };
    }

    this._syncingCloud = true;
    const userId = CloudSave.user.id;
    try {
      await this.refreshCrossGameUnlocks();

      let cloudSave = null;
      if (!forcePush) {
        const res = await CloudSave.loadFromCloud();
        if (!res.ok) {
          const msg = CloudSave.lastError || "Could not load cloud save.";
          if (!silent) this.game.showToast(msg);
          return { ok: false, message: msg };
        }
        cloudSave = res.data;
      }
      if (!CloudSave.user || CloudSave.user.id !== userId) {
        return { ok: false, message: "Account changed. Please sync again." };
      }

      const cloudHas = saveHasProgress(cloudSave);
      const localHas = saveHasProgress(GameState);
      const cloudScore = computeSaveProgressScore(cloudSave);
      const localScore = computeSaveProgressScore(GameState);
      const cloudTime = Number(cloudSave && cloudSave.lastSavedAt) || 0;
      const localTime = Number(GameState.lastSavedAt) || 0;

      const owner = readSaveOwner();
      const otherOwner = Boolean(owner && owner !== userId);

      const shouldLoadCloud = Boolean(
        !forcePush &&
        cloudHas &&
        (!localHas || otherOwner || cloudScore > localScore || (cloudScore === localScore && cloudTime > localTime))
      );

      const lasting = !forcePush && cloudHas && localHas && !otherOwner
        ? mergeLastingProgress(cloudSave, GameState)
        : null;

      if (shouldLoadCloud) {
        if (applyLoadedState({ ...cloudSave, ...lasting })) {
          CloudSave.comparedUserId = userId;
          writeSaveOwner(userId);
          this.game.resetFishingPhase();
          const offlineCatches = computeOfflineProgress();
          saveGameToLocal(true, true);
          this.game.applyZoneTheme(GameState.currentZone);
          sound.applyVolumes();
          this.game.syncOptionsInputs();
          this.game.castDial.markDirty();
          this.game.renderAll();
          if (window.FishingAchievements) {
            window.FishingAchievements.check(true);
            window.FishingAchievements.updateHudPill();
          }
          this.seedKnownTrophies();
          this.updateHud();
          this.applyTheme();
          this.renderThemeDropdown();
          if (this.company.name) this.closeSetup();
          this.renderAccount();

          const name = this.company.name || "your account";
          const offlineNote = offlineCatches > 0 ? ` (+${offlineCatches} offline catches)` : "";
          this.game.showToast(`Cloud save loaded for ${name}${offlineNote}!`);
          if (window.FishingLeaderboard) {
            if (this.menuModal && !this.menuModal.classList.contains("hidden")) {
              window.FishingLeaderboard.refresh({ pushFirst: true });
            } else {
              window.FishingLeaderboard.push(true);
            }
          }
          return { ok: true, action: "loaded", message: `Loaded cloud save for ${name}.` };
        }
      }

      if (lasting) Object.assign(GameState, lasting);
      CloudSave.comparedUserId = userId;
      writeSaveOwner(userId);

      if (localHas || forcePush) {
        const pushed = await CloudSave.pushToCloud(getGameSnapshot(), forcePush);
        this.renderAccount();
        if (!pushed) {
          const msg = CloudSave.lastError || "Cloud upload failed.";
          if (!silent) this.game.showToast(msg);
          return { ok: false, message: msg };
        }
        if (!silent) this.game.showToast("Saved to cloud!");
        if (window.FishingLeaderboard) {
          if (this.menuModal && !this.menuModal.classList.contains("hidden")) {
            window.FishingLeaderboard.refresh({ pushFirst: true });
          } else {
            window.FishingLeaderboard.push(true);
          }
        }
        return { ok: true, action: "uploaded", message: "Synced with cloud!" };
      }

      this.renderAccount();
      return { ok: true, action: "noop", message: "Cloud save is ready." };
    } finally {
      this._syncingCloud = false;
    }
  }

  /* ---------- identity / HUD ---------- */

  get company() {
    if (!GameState.company) GameState.company = { name: "", emblem: null };
    return GameState.company;
  }

  ensureSetup() {
    if (!this.company.name) this.openSetup("first");
  }

  updateHud() {
    const co = this.company;
    const nameEl = this.$("company-name");
    if (nameEl) nameEl.textContent = co.name || "Name your company";
    const badge = this.$("company-emblem");
    if (badge) renderEmblemToCanvas(badge, co.emblem ? sanitizeEmblem(co.emblem) : defaultEmblem());
    if (this.game && typeof this.game.updateTabTitle === "function") {
      this.game.updateTabTitle(true);
    } else {
      document.title = co.name ? `${co.name} — Fly Fishing` : "Fly Fishing — Cozy Idle & Cast";
    }
  }

  /* ---------- setup / edit modal ---------- */

  openSetup(mode) {
    this.mode = mode;
    const co = this.company;
    this.$("setup-title").textContent = mode === "first" ? "Name your fishing company" : "Edit your company";
    this.$("setup-sub").textContent = mode === "first"
      ? "Pick a name and design your emblem. This is how you'll show up on the leaderboard."
      : "Change your company name or redraw your emblem.";
    this.saveBtn.textContent = mode === "first" ? "Launch company" : "Save changes";
    this.cancelBtn.classList.toggle("hidden", mode === "first");
    this.nameInput.value = co.name || "";
    this.setupModal.classList.remove("hidden");

    const start = co.emblem ? sanitizeEmblem(co.emblem) : blankEmblem();
    const root = this.$("emblem-editor-root");
    if (!this.editor) {
      this.editor = new EmblemEditor(root, start, (e) => this.onEmblemChange(e));
    } else {
      this.editor.setEmblem(start);
    }
    this.onEmblemChange(this.editor.getEmblem());
    this.validateName();
    setTimeout(() => this.nameInput.focus(), 50);
  }

  closeSetup() {
    this.setupModal.classList.add("hidden");
  }

  onEmblemChange(emblem) {
    const prev = this.$("setup-preview");
    if (prev) renderEmblemToCanvas(prev, emblem);
  }

  validateName() {
    const v = validateCompanyName(this.nameInput.value);
    this.nameErr.textContent = this.nameInput.value && !v.ok ? v.error : "";
    this.saveBtn.disabled = !v.ok;
    return v;
  }

  saveSetup() {
    const v = this.validateName();
    if (!v.ok) return;
    const first = this.mode === "first";
    GameState.company = { name: v.name, emblem: this.editor.getEmblem() };
    saveGameToLocal(true, true);
    if (window.FishingLeaderboard) window.FishingLeaderboard.push(true);
    window.FishingMultiplayer?.syncLocalState();
    this.updateHud();
    this.closeSetup();
    this.game.showToast(first ? `Welcome aboard, ${v.name}!` : "Company updated.");
  }

  /* ---------- company menu ---------- */

  openMenu() {
    const co = this.company;
    if (!co.name) { this.openSetup("first"); return; }

    this.$("company-menu-name").textContent = co.name;
    const big = this.$("company-menu-emblem");
    if (big) renderEmblemToCanvas(big, co.emblem ? sanitizeEmblem(co.emblem) : defaultEmblem());

    const caught = GameState.totalCaughtAllTime || 0;
    const lv = typeof getAnglerLevel === "function" ? getAnglerLevel() : (GameState.level || 1);
    const { pct } = this.game.bookUI.getCompletionStats("all");
    const modLuck = typeof getModifierLuckMultiplier === "function" ? getModifierLuckMultiplier() : 1.0;
    this.$("company-menu-stats").textContent =
      `Lv. ${lv} • ${caught.toLocaleString()} fish • ${GameState.pearls} Pearls • Luck ${modLuck.toFixed(2)}× • Book ${pct}%`;

    const earn = typeof getPendingPrestigePearls === "function"
      ? getPendingPrestigePearls()
      : Math.floor(GameState.totalCaughtRun / 900);
    this.$("btn-prestige-reset").textContent = earn > 0
      ? `Prestige for +${earn} Pearls`
      : "Prestige (Lv. 15+ to unlock)";

    this.renderThemeDropdown();
    this.renderAccount();
    if (window.FishingAchievements) window.FishingAchievements.updateHudPill();
    this.menuModal.classList.remove("hidden");
    if (window.FishingLeaderboard) {
      window.FishingLeaderboard.refresh({ pushFirst: true });
    }
  }

  closeMenu() {
    this.menuModal.classList.add("hidden");
  }

  /* ---------- themes (dropdown + island/trophy/cross-game unlocks via toastyy-fx.js) ---------- */

  _readLocalPretzelsUnlocked() {
    const ids = [];
    try {
      const raw = localStorage.getItem("petes_pretzels_save_v5");
      if (raw) {
        const parsed = JSON.parse(raw);
        ids.push(...computePretzelsUnlockedThemeIds(parsed));
      }
    } catch (_) { /* ignore */ }
    return ids;
  }

  _loadLocalCrossGameUnlocks() {
    const next = new Set(this._readLocalPretzelsUnlocked());
    try {
      const cached = localStorage.getItem(CROSSGAME_THEMES_CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed && Array.isArray(parsed.themes)) {
          for (const id of parsed.themes) {
            if (typeof id === "string") next.add(id);
          }
        }
      }
    } catch (_) { /* ignore */ }
    this.pretzelsUnlocked = next;
  }

  clearCrossGameUnlocks() {
    try { localStorage.removeItem(CROSSGAME_THEMES_CACHE_KEY); } catch (_) { /* ignore */ }
    this.pretzelsUnlocked = new Set(this._readLocalPretzelsUnlocked());
    this.syncSecretThemeUnlock();
    this.applyTheme();
    this.renderThemeDropdown();
  }

  async refreshCrossGameUnlocks() {
    const next = new Set(this._readLocalPretzelsUnlocked());
    if (typeof CloudSave !== "undefined" && CloudSave.user && typeof CloudSave.loadPretzelsSave === "function") {
      const [res, wings] = await Promise.all([CloudSave.loadPretzelsSave(), CloudSave.loadWingAwards()]);
      if (!res || !res.ok) {
        // Keep existing cached cross-game unlocks on transient network/query errors
        this.renderThemeDropdown();
        return;
      }
      const wingIds = wings.ok
        ? computeWingUnlockedThemeIds(wings.awards)
        : Object.keys(WING_HERO_THEME_AWARDS).filter((id) => this.pretzelsUnlocked.has(id));
      for (const id of wingIds) next.add(id);
      const pretzelsDone = res.data && Array.isArray(res.data.unlockedAchievements) && res.data.unlockedAchievements.length >= PRETZELS_TOTAL_ACHIEVEMENTS;
      const wingsDone = wings.ok ? Object.keys(wings.awards || {}).length >= WING_HERO_TOTAL_ACHIEVEMENTS : this.pretzelsUnlocked.has(OTHER_GAMES_DONE);
      if (pretzelsDone && wingsDone) next.add(OTHER_GAMES_DONE);
      if (res.data) {
        for (const id of computePretzelsUnlockedThemeIds(res.data)) {
          next.add(id);
        }
      }
      try {
        localStorage.setItem(CROSSGAME_THEMES_CACHE_KEY, JSON.stringify({
          userId: CloudSave.user.id,
          themes: Array.from(next),
          updatedAt: Date.now()
        }));
      } catch (_) { /* ignore */ }
    }
    const prevKey = Array.from(this.pretzelsUnlocked).sort().join(",");
    const nextKey = Array.from(next).sort().join(",");
    this.pretzelsUnlocked = next;
    if (nextKey !== prevKey) {
      this.applyTheme();
    }
    this.renderThemeDropdown();
  }

  getThemeRule(themeId) {
    if (Object.prototype.hasOwnProperty.call(THEME_UNLOCK_RULES, themeId)) {
      return THEME_UNLOCK_RULES[themeId];
    }
    const meta = window.ToastyyFX && Array.isArray(ToastyyFX.THEMES)
      ? ToastyyFX.THEMES.find((t) => t.id === themeId)
      : null;
    if (meta && meta.secret) {
      return { group: "secret", label: "Secret Easter Egg", order: 90 };
    }
    return { group: "starter", order: 99 };
  }

  getTotalShinyCount() {
    if (!GameState || !GameState.book) return 0;
    let total = 0;
    for (const entry of Object.values(GameState.book)) {
      total += Math.max(0, Number(entry && entry.shinyCount) || 0);
    }
    return total;
  }

  isBookComplete() {
    if (typeof FISH_SPECIES === "undefined" || !Array.isArray(FISH_SPECIES) || !FISH_SPECIES.length) return false;
    if (!GameState || !GameState.book) return false;
    return FISH_SPECIES.every((f) => (GameState.book[f.id] && GameState.book[f.id].caughtCount > 0));
  }

  isTrophyUnlocked(trophyId) {
    if (trophyId === "prestige") return ((Number(GameState.pearls) || 0) + (Number(GameState.pearlLuckLevel) || 0)) >= 1;
    if (trophyId === "shinies_3") return this.getTotalShinyCount() >= 3;
    if (trophyId === "book_complete") return this.isBookComplete();
    if (trophyId === "all_achievements") {
      if (window.FishingAchievements && typeof window.FishingAchievements.hasAll === "function") {
        return window.FishingAchievements.hasAll();
      }
      const total = typeof FISHING_ACHIEVEMENTS !== "undefined" ? FISHING_ACHIEVEMENTS.length : 20;
      return Array.isArray(GameState.achievements) && GameState.achievements.length >= total;
    }
    return false;
  }

  seedKnownTrophies() {
    this._knownTrophies = new Set();
    for (const [id, rule] of Object.entries(THEME_UNLOCK_RULES)) {
      if (rule.group === "trophy" && this.isTrophyUnlocked(rule.trophy)) {
        this._knownTrophies.add(id);
      }
    }
  }

  checkNewTrophyThemes() {
    if (!window.ToastyyFX) return;
    let unlockedAny = false;
    for (const [id, rule] of Object.entries(THEME_UNLOCK_RULES)) {
      if (rule.group !== "trophy") continue;
      if (!this._knownTrophies.has(id) && this.isTrophyUnlocked(rule.trophy)) {
        this._knownTrophies.add(id);
        unlockedAny = true;
        const t = ToastyyFX.THEMES.find((x) => x.id === id);
        if (this.game && typeof this.game.showToast === "function") {
          this.game.showToast(`Theme unlocked: ${t ? t.name : id}!`);
        }
      }
    }
    if (unlockedAny) this.renderThemeDropdown();
  }

  isThemeUnlocked(themeId) {
    if (window.ToastyyFX && typeof ToastyyFX.isDevUnlocked === "function" && ToastyyFX.isDevUnlocked()) {
      return true;
    }
    const rule = this.getThemeRule(themeId);
    if (rule.group === "starter") return true;
    if (this.pretzelsUnlocked.has(themeId)) return true; // earned in another game
    if (rule.group === "zone") {
      const reqZone = rule.zone;
      const unlocked = Array.isArray(GameState.unlockedZones) ? GameState.unlockedZones : [];
      const discovered = Array.isArray(GameState.discoveredZones) ? GameState.discoveredZones : [];
      if (unlocked.includes(reqZone) || discovered.includes(reqZone)) return true;
      const zone = typeof getZoneById === "function" ? getZoneById(reqZone) : null;
      if (zone && typeof getCurrentBoatTier === "function" && getCurrentBoatTier() >= zone.requiredBoatTier) {
        return true;
      }
      return false;
    }
    if (rule.group === "trophy") {
      return this.isTrophyUnlocked(rule.trophy);
    }
    if (rule.group === "secret") {
      return Boolean(window.ToastyyFX && typeof ToastyyFX.isUnlocked === "function" && ToastyyFX.isUnlocked(themeId));
    }
    return false;
  }

  getThemeLockLabel(themeId) {
    const rule = this.getThemeRule(themeId);
    if (rule.group === "zone") {
      const zone = rule.zone && typeof getZoneById === "function" ? getZoneById(rule.zone) : null;
      return zone ? zone.name : rule.zone;
    }
    if (rule.group === "trophy") {
      return rule.label || "Trophy";
    }
    if (rule.group === "pretzels") {
      return rule.label || "Pete's Pretzels";
    }
    if (rule.group === "wings") return rule.label;
    return "Locked";
  }

  applyTheme() {
    const desired = ToastyyFX.getTheme();
    const safeId = this.isThemeUnlocked(desired) ? desired : "meteors";
    ToastyyFX.setTheme(safeId, { persist: false });
  }

  syncSecretThemeUnlock() {
    if (!window.ToastyyFX || !Array.isArray(ToastyyFX.THEMES)) return;
    const allEarned = this.isTrophyUnlocked("all_achievements") && this.pretzelsUnlocked.has(OTHER_GAMES_DONE);
    const wasUnlocked = typeof ToastyyFX.isUnlocked === "function" && ToastyyFX.isUnlocked("northern-lights");
    if (allEarned) {
      if (typeof ToastyyFX.unlockTheme === "function") ToastyyFX.unlockTheme("northern-lights");
      if (!wasUnlocked && this.game && typeof this.game.showToast === "function") {
        this.game.showToast("✦ Secret theme unlocked: Northern Lights!");
      }
    } else if (typeof ToastyyFX.lockTheme === "function") {
      ToastyyFX.lockTheme("northern-lights");
    }
  }

  renderThemeDropdown() {
    const select = this.$("company-theme-select");
    if (!select || !window.ToastyyFX) return;
    this.syncSecretThemeUnlock();
    const current = ToastyyFX.getTheme();
    const effective = this.isThemeUnlocked(current) ? current : "meteors";
    if (effective !== current) {
      ToastyyFX.setTheme(effective, { persist: false });
    }

    select.innerHTML = "";
    const groups = [
      { id: "starter",  label: "Starter Themes" },
      { id: "zone",     label: "Fly Fishing Waters" },
      { id: "trophy",   label: "Fly Fishing Trophies" },
      { id: "pretzels", label: "Pete's Pretzels Unlocks" },
      { id: "wings",    label: "Wing Hero Unlocks" },
      { id: "secret",   label: "\u2726 Secret", secretOnly: true }
    ];

    const signedIn = Boolean(typeof CloudSave !== "undefined" && CloudSave.user);
    let unlockedCount = 0;
    let visibleCount = 0;

    for (const grp of groups) {
      const items = ToastyyFX.THEMES
        .filter((t) => {
          if (this.getThemeRule(t.id).group !== grp.id) return false;
          if (grp.secretOnly && !this.isThemeUnlocked(t.id)) return false;
          return true;
        })
        .sort((a, b) => (this.getThemeRule(a.id).order || 99) - (this.getThemeRule(b.id).order || 99));
      if (!items.length) continue;

      const optgroup = document.createElement("optgroup");
      optgroup.label = (grp.id === "pretzels" || grp.id === "wings") && !signedIn
        ? `${grp.label} (Sign in to sync)`
        : grp.label;

      for (const t of items) {
        const unlocked = this.isThemeUnlocked(t.id);
        visibleCount += 1;
        if (unlocked) unlockedCount += 1;
        const opt = document.createElement("option");
        opt.value = t.id;
        opt.disabled = !unlocked;
        opt.textContent = typeof ToastyyFX.formatThemeLabel === "function"
          ? ToastyyFX.formatThemeLabel(t, { unlocked, lockReason: this.getThemeLockLabel(t.id) })
          : (unlocked ? t.name : `🔒 ${t.name} (${this.getThemeLockLabel(t.id)})`);
        optgroup.appendChild(opt);
      }
      select.appendChild(optgroup);
    }
    select.value = effective;

    const pill = this.$("theme-unlock-pill");
    if (pill) pill.textContent = `${unlockedCount} / ${visibleCount} Unlocked`;

    const hint = this.$("theme-unlock-hint");
    if (hint) {
      hint.textContent = signedIn
        ? "Unlock themes via deeper waters, trophies, and your synced Pete's Pretzels and Wing Hero progress."
        : "Unlock themes via deeper waters, trophies, or sign in above to sync Pete's Pretzels and Wing Hero unlocks.";
    }

    const dots = this.$("theme-preview-dots");
    if (dots) {
      dots.innerHTML = "";
      const activeObj = ToastyyFX.THEMES.find((t) => t.id === effective) || ToastyyFX.THEMES[0];
      const colors = activeObj && activeObj.bg ? [activeObj.bg, activeObj.card, activeObj.accent] : ["#7bd389", "#63b3ed", "#f4a261"];
      for (const col of colors) {
        const i = document.createElement("i");
        i.style.background = col;
        dots.appendChild(i);
      }
    }
  }

  /* ---------- account & cloud save ---------- */

  renderAccount() {
    const boxes = document.querySelectorAll("#account-box, [data-account-box]");
    if (!boxes.length) return;
    const cloud = typeof CloudSave !== "undefined" ? CloudSave : null;
    if (cloud) cloud.syncStatusPill();

    boxes.forEach((box) => this.renderAccountInto(box, cloud));
  }

  renderAccountInto(box, cloud) {
    box.innerHTML = "";

    const msg = (text, cls = "") => {
      const d = document.createElement("div");
      d.className = "acct-msg " + cls;
      d.textContent = text;
      return d;
    };

    if (!cloud || cloud.state === "loading") {
      box.appendChild(msg("Connecting to cloud save service…"));
      return;
    }
    if (cloud.state === "offline") {
      box.appendChild(msg("Can't reach the login service right now (are you offline?). Your game still saves locally.", "is-warn"));
      return;
    }

    if (cloud.user) {
      const signedInLabel = cloud.username
        ? `Signed in as @${cloud.username} (${cloud.user.email || "account"})`
        : `Signed in as ${cloud.user.email}`;
      box.appendChild(msg(signedInLabel, "is-ok"));
      box.appendChild(msg("Same login across toastyy.art, Fly Fishing, and Pete's Pretzels. Your save syncs automatically to the cloud."));
      const status = msg(cloud.lastError || "", cloud.lastError ? "is-warn" : "");

      const row = document.createElement("div");
      row.className = "ee-row";

      if (cloud.profileLoaded && cloud.profilesAvailable && !cloud.username) {
        const pickBtn = document.createElement("button");
        pickBtn.type = "button";
        pickBtn.className = "btn btn-accent";
        pickBtn.textContent = "Pick Username";
        pickBtn.addEventListener("click", () => this.maybePromptLegacyUsername(true));
        row.appendChild(pickBtn);
      }

      const syncBtn = document.createElement("button");
      syncBtn.type = "button";
      syncBtn.className = "btn btn-accent";
      syncBtn.textContent = "Sync Now";
      syncBtn.addEventListener("click", async () => {
        syncBtn.disabled = true;
        status.className = "acct-msg";
        status.textContent = "Syncing…";
        await cloud.fetchProfile();
        const res = await this.syncWithCloud({ silent: false });
        syncBtn.disabled = false;
        status.className = "acct-msg " + (res.ok ? "is-ok" : "is-warn");
        status.textContent = res.message || (res.ok ? "Synced with cloud!" : "Sync failed.");
      });

      const outBtn = document.createElement("button");
      outBtn.type = "button";
      outBtn.className = "btn btn-ghost";
      outBtn.textContent = "Log Out";
      outBtn.addEventListener("click", async () => {
        outBtn.disabled = true;
        await cloud.signOut();
        this.clearCrossGameUnlocks();
        if (window.FishingLeaderboard && this.menuModal && !this.menuModal.classList.contains("hidden")) {
          window.FishingLeaderboard.refresh({ pushFirst: false });
        }
        this.game.showToast("Signed out of cloud save.");
      });

      row.append(syncBtn, outBtn);
      box.append(row, status);
      return;
    }

    box.appendChild(msg("Use your Toastyy / Pete's Pretzels login, or create a new account to sync your save across devices."));

    const tabs = document.createElement("div");
    tabs.className = "acct-auth-tabs";
    const tabIn = document.createElement("button");
    tabIn.type = "button";
    tabIn.className = "btn btn-ghost is-active";
    tabIn.textContent = "Log In";
    const tabUp = document.createElement("button");
    tabUp.type = "button";
    tabUp.className = "btn btn-ghost";
    tabUp.textContent = "Create Account";
    tabs.append(tabIn, tabUp);

    const usernameWrap = document.createElement("div");
    usernameWrap.className = "hidden";
    const usernameInput = document.createElement("input");
    usernameInput.type = "text";
    usernameInput.maxLength = 20;
    usernameInput.placeholder = "Username (unique, 3–20 chars)";
    usernameInput.autocomplete = "username";
    usernameInput.className = "acct-input";
    const usernameStatus = document.createElement("div");
    usernameStatus.className = "acct-username-status";
    usernameStatus.setAttribute("aria-live", "polite");
    usernameWrap.append(usernameInput, usernameStatus);
    this._bindLiveUsernameCheck(usernameInput, usernameStatus);

    const email = document.createElement("input");
    email.type = "email";
    email.placeholder = "Email";
    email.autocomplete = "email";
    email.className = "acct-input";
    const pass = document.createElement("input");
    pass.type = "password";
    pass.placeholder = "Password (6+ characters)";
    pass.autocomplete = "current-password";
    pass.className = "acct-input";
    const status = msg("");

    const row = document.createElement("div");
    row.className = "ee-row";
    let authMode = "in";

    const inBtn = document.createElement("button");
    inBtn.type = "button";
    inBtn.className = "btn btn-accent";
    inBtn.textContent = "Log In";

    const upBtn = document.createElement("button");
    upBtn.type = "button";
    upBtn.className = "btn btn-accent hidden";
    upBtn.textContent = "Create Account";

    const setMode = (mode) => {
      authMode = mode;
      const isUp = mode === "up";
      tabIn.classList.toggle("is-active", !isUp);
      tabUp.classList.toggle("is-active", isUp);
      usernameWrap.classList.toggle("hidden", !isUp);
      inBtn.classList.toggle("hidden", isUp);
      upBtn.classList.toggle("hidden", !isUp);
      pass.autocomplete = isUp ? "new-password" : "current-password";
      status.textContent = "";
      status.className = "acct-msg";
      if (isUp) setTimeout(() => { try { usernameInput.focus(); } catch (_) {} }, 20);
    };

    tabIn.addEventListener("click", () => setMode("in"));
    tabUp.addEventListener("click", () => setMode("up"));

    const run = async (kind) => {
      const em = email.value.trim();
      const pw = pass.value;
      const un = usernameInput.value.trim();
      if (kind === "up") {
        const v = cloud.validateUsername(un);
        if (!v.ok) {
          status.className = "acct-msg is-warn";
          status.textContent = v.error;
          return;
        }
      }
      if (!em || (kind === "up" ? pw.length < 6 : !pw)) {
        status.className = "acct-msg is-warn";
        status.textContent = kind === "up"
          ? "Use a valid email and 6+ character password."
          : "Enter both email and password.";
        return;
      }
      status.className = "acct-msg";
      status.textContent = kind === "in" ? "Logging in…" : "Checking username & creating account…";
      try {
        if (kind === "in") {
          const data = await cloud.signIn(em, pw);
          if (data && data.user) {
            this.maybePromptLegacyUsername(false);
            await this.syncWithCloud({ silent: false });
          }
        } else {
          const data = await cloud.signUp(em, pw, un);
          if (data && data.session && data.user) {
            await this.syncWithCloud({ silent: false });
          } else {
            status.className = "acct-msg is-ok";
            status.textContent = `Account @${un} created — check your email to confirm, then log in.`;
          }
        }
      } catch (err) {
        status.className = "acct-msg is-warn";
        status.textContent = err && err.message ? err.message : "Something went wrong.";
      }
    };
    inBtn.addEventListener("click", () => run("in"));
    upBtn.addEventListener("click", () => run("up"));
    pass.addEventListener("keydown", (e) => { if (e.key === "Enter") run(authMode); });
    row.append(inBtn, upBtn);
    box.append(tabs, usernameWrap, email, pass, row, status);
  }
}
