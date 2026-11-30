/* company.js — Fishing company identity: name + emblem setup, company menu, UI themes, cloud account sync */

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
  const pearls = Number(saveObj.pearls) || 0;
  const caught = Number(saveObj.totalCaughtAllTime) || 0;
  const items = Array.isArray(saveObj.ownedItems) ? saveObj.ownedItems.length : 0;
  const researched = Array.isArray(saveObj.researched) ? saveObj.researched.length : 0;
  return pearls * 100000 + caught * 100 + items * 10 + researched * 10;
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

    this.renderThemeGrid();
    this.applyTheme();
    window.addEventListener("toastyy-fx-change", () => this.renderThemeGrid());
    this.updateHud();
    this.ensureSetup();
    this.initCloudSync();
  }

  async initCloudSync() {
    if (typeof CloudSave === "undefined") return;
    CloudSave.onChange = () => this.renderAccount();
    this.renderAccount();
    const ready = await CloudSave.init();
    if (!ready) return;
    const existingUser = await CloudSave.getSessionUser();
    this.renderAccount();
    if (existingUser) {
      await this.syncWithCloud({ silent: true });
    }
  }

  async syncWithCloud({ silent = false, forcePush = false } = {}) {
    if (typeof CloudSave === "undefined" || !CloudSave.user) {
      return { ok: false, message: "Sign in first to sync." };
    }
    if (this._syncingCloud) {
      return { ok: false, message: "Sync already in progress…" };
    }

    this._syncingCloud = true;
    try {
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

      const cloudHas = saveHasProgress(cloudSave);
      const localHas = saveHasProgress(GameState);
      const cloudScore = computeSaveProgressScore(cloudSave);
      const localScore = computeSaveProgressScore(GameState);
      const cloudTime = Number(cloudSave && cloudSave.lastSavedAt) || 0;
      const localTime = Number(GameState.lastSavedAt) || 0;

      const shouldLoadCloud = Boolean(
        !forcePush &&
        cloudHas &&
        (!localHas || cloudScore > localScore || (cloudScore === localScore && cloudTime > localTime))
      );

      if (shouldLoadCloud) {
        if (applyLoadedState(cloudSave)) {
          this.game.resetFishingPhase();
          const offlineCatches = computeOfflineProgress();
          saveGameToLocal(false);
          this.game.applyZoneTheme(GameState.currentZone);
          sound.applyVolumes();
          this.game.syncOptionsInputs();
          this.game.castDial.markDirty();
          this.game.renderAll();
          this.updateHud();
          if (this.company.name) this.closeSetup();
          this.renderAccount();

          const name = this.company.name || "your account";
          const offlineNote = offlineCatches > 0 ? ` (+${offlineCatches} offline catches)` : "";
          this.game.showToast(`Cloud save loaded for ${name}${offlineNote}!`);
          return { ok: true, action: "loaded", message: `Loaded cloud save for ${name}.` };
        }
      }

      if (localHas || forcePush) {
        const pushed = await CloudSave.pushToCloud(getGameSnapshot());
        this.renderAccount();
        if (!pushed) {
          const msg = CloudSave.lastError || "Cloud upload failed.";
          if (!silent) this.game.showToast(msg);
          return { ok: false, message: msg };
        }
        if (!silent) this.game.showToast("Saved to cloud!");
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

    const start = co.emblem ? sanitizeEmblem(co.emblem) : randomEmblem();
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
    const { pct } = this.game.bookUI.getCompletionStats("all");
    this.$("company-menu-stats").textContent =
      `${caught.toLocaleString()} fish caught • ${GameState.pearls} Pearls • Collection ${pct}%`;

    const earn = Math.floor(GameState.totalCaughtRun / 25);
    this.$("btn-prestige-reset").textContent = earn > 0 ? `Prestige for +${earn} Pearls` : "Prestige (catch 25+ fish first)";

    this.renderThemeGrid();
    this.renderAccount();
    this.menuModal.classList.remove("hidden");
  }

  closeMenu() {
    this.menuModal.classList.add("hidden");
  }

  /* ---------- themes (shared with toastyy.art via toastyy-fx.js) ---------- */

  applyTheme() {
    ToastyyFX.setTheme(ToastyyFX.getTheme(), { persist: false });
  }

  renderThemeGrid() {
    const grid = this.$("theme-grid");
    if (!grid) return;
    grid.innerHTML = "";
    const current = ToastyyFX.getTheme();
    for (const t of ToastyyFX.THEMES) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "theme-tile" + (t.id === current ? " is-active" : "");
      const dots = document.createElement("span");
      dots.className = "theme-dots";
      const colors = t.bg ? [t.bg, t.card, t.accent] : ["#7bd389", "#63b3ed", "#f4a261"];
      for (const col of colors) {
        const d = document.createElement("i");
        d.style.background = col;
        dots.appendChild(d);
      }
      const name = document.createElement("span");
      name.className = "theme-name";
      name.textContent = t.name;
      const note = document.createElement("span");
      note.className = "theme-note";
      note.textContent = t.note;
      b.append(dots, name, note);
      b.addEventListener("click", () => {
        ToastyyFX.setTheme(t.id);
        this.renderThemeGrid();
      });
      grid.appendChild(b);
    }

    const fx = this.$("fx-row");
    if (fx) {
      fx.innerHTML = "";
      const label = document.createElement("span");
      label.className = "fx-label";
      label.textContent = "Graphics & effects";
      fx.appendChild(label);
      const cur = ToastyyFX.getFx();
      for (const [id, text] of [["full", "High"], ["low", "Low"], ["off", "Off"]]) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn ee-btn " + (cur === id ? "btn-accent" : "btn-ghost");
        btn.textContent = text;
        btn.addEventListener("click", () => { ToastyyFX.setFx(id); this.renderThemeGrid(); });
        fx.appendChild(btn);
      }
    }
  }

  /* ---------- account & cloud save ---------- */

  renderAccount() {
    const box = this.$("account-box");
    if (!box) return;
    box.innerHTML = "";

    const cloud = typeof CloudSave !== "undefined" ? CloudSave : null;
    if (cloud) cloud.syncStatusPill();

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
      box.appendChild(msg(`Signed in as ${cloud.user.email}`, "is-ok"));
      box.appendChild(msg("Same login as Pete's Pretzels. Your Fly Fishing save syncs automatically to the cloud."));
      const status = msg(cloud.lastError || "", cloud.lastError ? "is-warn" : "");

      const row = document.createElement("div");
      row.className = "ee-row";

      const syncBtn = document.createElement("button");
      syncBtn.type = "button";
      syncBtn.id = "btn-cloud-sync-now";
      syncBtn.className = "btn btn-accent";
      syncBtn.textContent = "Sync Now";
      syncBtn.addEventListener("click", async () => {
        syncBtn.disabled = true;
        status.className = "acct-msg";
        status.textContent = "Syncing…";
        const res = await this.syncWithCloud({ silent: false });
        syncBtn.disabled = false;
        status.className = "acct-msg " + (res.ok ? "is-ok" : "is-warn");
        status.textContent = res.message || (res.ok ? "Synced with cloud!" : "Sync failed.");
      });

      const outBtn = document.createElement("button");
      outBtn.type = "button";
      outBtn.id = "btn-cloud-logout";
      outBtn.className = "btn btn-ghost";
      outBtn.textContent = "Log Out";
      outBtn.addEventListener("click", async () => {
        outBtn.disabled = true;
        await cloud.signOut();
        this.game.showToast("Signed out of cloud save.");
      });

      row.append(syncBtn, outBtn);
      box.append(row, status);
      return;
    }

    box.appendChild(msg("Use your Pete's Pretzels login, or create a new account to sync your save across devices."));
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
    const run = async (kind) => {
      const em = email.value.trim();
      const pw = pass.value;
      if (!em || (kind === "up" ? pw.length < 6 : !pw)) {
        status.className = "acct-msg is-warn";
        status.textContent = kind === "up"
          ? "Use a valid email and 6+ character password."
          : "Enter both email and password.";
        return;
      }
      status.className = "acct-msg";
      status.textContent = kind === "in" ? "Logging in…" : "Creating account…";
      try {
        if (kind === "in") {
          const data = await cloud.signIn(em, pw);
          if (data && data.user) await this.syncWithCloud({ silent: false });
        } else {
          const data = await cloud.signUp(em, pw);
          if (data && data.session && data.user) {
            await this.syncWithCloud({ silent: false });
          } else {
            status.className = "acct-msg is-ok";
            status.textContent = "Account created — check your email to confirm, then log in.";
          }
        }
      } catch (err) {
        status.className = "acct-msg is-warn";
        status.textContent = err && err.message ? err.message : "Something went wrong.";
      }
    };
    const inBtn = document.createElement("button");
    inBtn.type = "button";
    inBtn.className = "btn btn-accent";
    inBtn.textContent = "Log In";
    inBtn.addEventListener("click", () => run("in"));
    const upBtn = document.createElement("button");
    upBtn.type = "button";
    upBtn.className = "btn btn-ghost";
    upBtn.textContent = "Sign Up";
    upBtn.addEventListener("click", () => run("up"));
    pass.addEventListener("keydown", (e) => { if (e.key === "Enter") run("in"); });
    row.append(inBtn, upBtn);
    box.append(email, pass, row, status);
  }
}
