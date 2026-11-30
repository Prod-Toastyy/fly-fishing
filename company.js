/* company.js — Fishing company identity: name + emblem setup, company menu, UI themes, account login */

/* Same Supabase project as Pete's Pretzels, so one login works across both games.
 * (The anon key is a public, browser-safe key — it is meant to live in front-end code.) */
const SUPABASE_URL = "https://eefwqgonvdcvtghnaacr.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVlZndxZ29udmRjdnRnaG5hYWNyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTUzMTkyNzAsImV4cCI6MjExMDg5NTI3MH0.xgaJykpiB8oeGUi1Gg1Bs_qaIn_zVurfm_Yr5ycjYps";
const SUPABASE_JS_SRC = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js";



function validateCompanyName(raw) {
  const name = String(raw || "").replace(/\s+/g, " ").trim();
  if (name.length < 3) return { ok: false, name, error: "At least 3 characters." };
  if (name.length > 24) return { ok: false, name, error: "24 characters max." };
  if (!/^[\p{L}\p{N} '’.&!,\-]+$/u.test(name)) return { ok: false, name, error: "Letters, numbers and ' . & ! , - only." };
  return { ok: true, name, error: "" };
}

/* ------------------------------------------------------------------ */
/* Account (Supabase email + password)                                 */
/* ------------------------------------------------------------------ */

class AccountManager {
  constructor(onChange) {
    this.onChange = onChange;
    this.client = null;
    this.user = null;
    this.state = "loading"; // loading | ready | offline
  }

  loadScript() {
    return new Promise((resolve, reject) => {
      if (window.supabase && window.supabase.createClient) { resolve(); return; }
      const s = document.createElement("script");
      s.src = SUPABASE_JS_SRC;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error("Could not load the login service."));
      document.head.appendChild(s);
    });
  }

  async init() {
    try {
      await this.loadScript();
      this.client = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
        auth: { persistSession: true, autoRefreshToken: true }
      });
      const { data } = await this.client.auth.getSession();
      this.user = data && data.session ? data.session.user : null;
      this.client.auth.onAuthStateChange((_evt, session) => {
        this.user = session ? session.user : null;
        this.onChange();
      });
      this.state = "ready";
    } catch (err) {
      console.warn("[account]", err);
      this.state = "offline";
    }
    this.onChange();
  }

  async signIn(email, password) {
    const { error } = await this.client.auth.signInWithPassword({ email, password });
    if (error) throw error;
  }

  async signUp(email, password) {
    const { data, error } = await this.client.auth.signUp({ email, password });
    if (error) throw error;
    return Boolean(data && data.session); // false => email confirmation required
  }

  async signOut() {
    await this.client.auth.signOut();
  }
}

/* ------------------------------------------------------------------ */
/* Company UI                                                          */
/* ------------------------------------------------------------------ */

class CompanyUI {
  constructor(game) {
    this.game = game;
    this.editor = null;
    this.mode = "first";
    this.account = new AccountManager(() => this.renderAccount());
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
    this.account.init();
    this.ensureSetup();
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
    document.title = co.name ? `${co.name} — Fly Fishing` : "Fly Fishing — Cozy Idle & Cast";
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
    saveGameToLocal();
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

  /* ---------- account ---------- */

  renderAccount() {
    const box = this.$("account-box");
    if (!box) return;
    box.innerHTML = "";
    const acc = this.account;

    const msg = (text, cls = "") => {
      const d = document.createElement("div");
      d.className = "acct-msg " + cls;
      d.textContent = text;
      return d;
    };

    if (acc.state === "loading") { box.appendChild(msg("Connecting to login service…")); return; }
    if (acc.state === "offline") {
      box.appendChild(msg("Can't reach the login service right now (are you offline?). Your game still saves locally.", "is-warn"));
      return;
    }

    if (acc.user) {
      box.appendChild(msg(`Signed in as ${acc.user.email}`, "is-ok"));
      box.appendChild(msg("Same login as Pete's Pretzels. Cloud saves and the shared leaderboard are coming next."));
      const out = document.createElement("button");
      out.type = "button";
      out.className = "btn btn-ghost";
      out.textContent = "Sign out";
      out.addEventListener("click", async () => { await acc.signOut(); });
      box.appendChild(out);
      return;
    }

    box.appendChild(msg("Use your Pete's Pretzels login, or create a new account."));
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
      status.className = "acct-msg";
      status.textContent = "Working…";
      try {
        if (kind === "in") await acc.signIn(email.value.trim(), pass.value);
        else {
          const signedIn = await acc.signUp(email.value.trim(), pass.value);
          if (!signedIn) { status.className = "acct-msg is-ok"; status.textContent = "Account created — check your email to confirm, then sign in."; }
        }
      } catch (err) {
        status.className = "acct-msg is-warn";
        status.textContent = err && err.message ? err.message : "Something went wrong.";
      }
    };
    const inBtn = document.createElement("button");
    inBtn.type = "button";
    inBtn.className = "btn btn-accent";
    inBtn.textContent = "Sign in";
    inBtn.addEventListener("click", () => run("in"));
    const upBtn = document.createElement("button");
    upBtn.type = "button";
    upBtn.className = "btn btn-ghost";
    upBtn.textContent = "Create account";
    upBtn.addEventListener("click", () => run("up"));
    pass.addEventListener("keydown", (e) => { if (e.key === "Enter") run("in"); });
    row.append(inBtn, upBtn);
    box.append(email, pass, row, status);
  }
}
