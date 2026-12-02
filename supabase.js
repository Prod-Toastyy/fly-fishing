/* supabase.js — Supabase Auth + Cloud Save Sync (mirrors Pete's Pretzels CloudSave)
 * Uses the same Supabase project as Pete's Pretzels so one login works across both games,
 * stored in its own `fishing_saves` table so it never collides with `player_saves`.
 */

const SUPABASE_URL = "https://eefwqgonvdcvtghnaacr.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVlZndxZ29udmRjdnRnaG5hYWNyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTUzMTkyNzAsImV4cCI6MjExMDg5NTI3MH0.xgaJykpiB8oeGUi1Gg1Bs_qaIn_zVurfm_Yr5ycjYps";
const SUPABASE_JS_SRC = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js";
const SHARED_AUTH_STORAGE_KEY = "toastyy_auth_v1";
const LEGACY_AUTH_STORAGE_KEYS = [
  "sb-eefwqgonvdcvtghnaacr-auth-token",
  "toastyy_home_auth_v1",
  "petes_pretzels_cloud_auth_v1"
];
const CLOUD_SAVES_TABLE = "fishing_saves";
const CLOUD_PUSH_MIN_INTERVAL_MS = 20000;

function migrateSharedFishingAuthStorage() {
  try {
    const existing = localStorage.getItem(SHARED_AUTH_STORAGE_KEY);
    if (existing && existing.length > 20) return;
    for (const k of LEGACY_AUTH_STORAGE_KEYS) {
      const v = localStorage.getItem(k);
      if (v && v.length > 20) {
        localStorage.setItem(SHARED_AUTH_STORAGE_KEY, v);
        break;
      }
    }
  } catch (_) {}
}

function clearSharedFishingAuthStorage() {
  try {
    localStorage.removeItem(SHARED_AUTH_STORAGE_KEY);
    for (const k of LEGACY_AUTH_STORAGE_KEYS) localStorage.removeItem(k);
  } catch (_) {}
}

function notifyShellAuthChange(reason) {
  try {
    if (window.parent && window.parent !== window && window.parent.ToastyyShell && typeof window.parent.ToastyyShell.notifyAuthChange === "function") {
      window.parent.ToastyyShell.notifyAuthChange(reason);
    }
  } catch (_) {}
}

const CloudSave = {
  client: null,
  user: null,
  session: null,
  state: "loading", // loading | ready | offline
  isConfigured: false,
  syncInFlight: false,
  lastSyncedAt: 0,
  lastError: "",
  _lastPushAt: 0,
  _pendingSnapshot: null,
  _pushTimer: null,
  _initPromise: null,
  _statusText: "Cloud: Connecting…",
  _statusClass: "",
  onChange: null,

  hasValidCredentials() {
    return Boolean(
      SUPABASE_URL &&
      !SUPABASE_URL.includes("YOUR_PROJECT_ID") &&
      SUPABASE_ANON_KEY &&
      !SUPABASE_ANON_KEY.includes("YOUR_SUPABASE_ANON_KEY")
    );
  },

  setStatus(text, stateClass = "") {
    this._statusText = text;
    this._statusClass = stateClass;
    const els = document.querySelectorAll("#cloud-status-pill, .cloud-status-pill");
    els.forEach((el) => {
      el.textContent = text;
      el.classList.remove("cloud-online", "cloud-offline", "cloud-syncing");
      if (stateClass) el.classList.add(`cloud-${stateClass}`);
    });
  },

  syncStatusPill() {
    this.setStatus(this._statusText, this._statusClass);
  },

  _notifyChange() {
    this.syncStatusPill();
    if (typeof this.onChange === "function") {
      try {
        this.onChange();
      } catch (err) {
        console.warn("[cloud] onChange error:", err);
      }
    }
  },

  loadScript() {
    return new Promise((resolve, reject) => {
      if (window.supabase && typeof window.supabase.createClient === "function") {
        resolve();
        return;
      }
      const existing = document.querySelector(`script[src="${SUPABASE_JS_SRC}"]`);
      if (existing) {
        existing.addEventListener("load", () => resolve(), { once: true });
        existing.addEventListener("error", () => reject(new Error("Could not load the login service.")), { once: true });
        return;
      }
      const s = document.createElement("script");
      s.src = SUPABASE_JS_SRC;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error("Could not load the login service."));
      document.head.appendChild(s);
    });
  },

  async init() {
    if (this.isConfigured && this.client) return true;
    if (this._initPromise) return this._initPromise;

    this._initPromise = (async () => {
      if (!this.hasValidCredentials()) {
        this.isConfigured = false;
        this.state = "offline";
        this.setStatus("Cloud: Keys Not Set", "offline");
        this._notifyChange();
        return false;
      }

      try {
        await this.loadScript();
        if (!(window.supabase && typeof window.supabase.createClient === "function")) {
          throw new Error("Supabase client unavailable.");
        }

        migrateSharedFishingAuthStorage();
        this.client = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
          auth: {
            persistSession: true,
            autoRefreshToken: true,
            detectSessionInUrl: false,
            storageKey: SHARED_AUTH_STORAGE_KEY
          }
        });

        this.client.auth.onAuthStateChange((event, session) => {
          this.session = session || null;
          this.user = session && session.user ? session.user : null;
          if (event === "SIGNED_OUT") {
            this.setStatus("Cloud: Signed Out", "offline");
          } else if (event === "SIGNED_IN" || event === "INITIAL_SESSION") {
            this.setStatus(this.user ? "Cloud: Synced" : "Cloud: Ready", "online");
          }
          this._notifyChange();
        });

        const { data } = await this.client.auth.getSession();
        this.session = data && data.session ? data.session : null;
        this.user = this.session && this.session.user ? this.session.user : null;

        this.isConfigured = true;
        this.state = "ready";
        this.setStatus(this.user ? "Cloud: Synced" : "Cloud: Ready", "online");
        this._notifyChange();
        return true;
      } catch (err) {
        console.warn("[cloud] init failed:", err);
        this.isConfigured = false;
        this.state = "offline";
        this.setStatus("Cloud: Offline", "offline");
        this._notifyChange();
        return false;
      } finally {
        this._initPromise = null;
      }
    })();

    return this._initPromise;
  },

  async ensureReady() {
    if (this.isConfigured && this.client) return true;
    return this.init();
  },

  async getSessionUser() {
    if (!(await this.ensureReady())) return null;
    try {
      const { data, error } = await this.client.auth.getSession();
      if (!error && data && data.session) {
        this.session = data.session;
        this.user = data.session.user || null;
        this.setStatus("Cloud: Synced", "online");
        return this.user;
      }
    } catch (e) {
      console.warn("[cloud] Session check failed:", e);
    }
    return this.user;
  },

  async signUp(email, password) {
    if (!(await this.ensureReady())) throw new Error("Cloud save is unavailable right now.");
    const { data, error } = await this.client.auth.signUp({ email, password });
    if (error) throw error;
    this.user = data && data.user ? data.user : null;
    this.session = data && data.session ? data.session : null;
    this._notifyChange();
    notifyShellAuthChange("signed_up");
    return data;
  },

  async signIn(email, password) {
    if (!(await this.ensureReady())) throw new Error("Cloud save is unavailable right now.");
    const { data, error } = await this.client.auth.signInWithPassword({ email, password });
    if (error) throw error;
    this.user = data && data.user ? data.user : null;
    this.session = data && data.session ? data.session : null;
    this._notifyChange();
    notifyShellAuthChange("signed_in");
    return data;
  },

  async signOut() {
    if (this._pushTimer) {
      clearTimeout(this._pushTimer);
      this._pushTimer = null;
    }
    this._pendingSnapshot = null;
    if (this.client) {
      try {
        await this.client.auth.signOut();
      } catch (e) {
        console.error("[cloud] Sign out error:", e);
      }
    }
    clearSharedFishingAuthStorage();
    this.user = null;
    this.session = null;
    this.lastSyncedAt = 0;
    this.setStatus("Cloud: Signed Out", "offline");
    this._notifyChange();
    notifyShellAuthChange("signed_out");
  },

  async loadFromCloud() {
    if (!(await this.ensureReady()) || !this.user) return { ok: false, data: null, error: null };
    this.setStatus("Cloud: Loading…", "syncing");
    try {
      const { data, error } = await this.client
        .from(CLOUD_SAVES_TABLE)
        .select("save_data,updated_at")
        .eq("user_id", this.user.id)
        .maybeSingle();
      if (error) throw error;
      this.lastError = "";
      this.lastSyncedAt = Date.now();
      this.setStatus("Cloud: Synced", "online");
      return { ok: true, data: data ? data.save_data : null, updatedAt: data ? data.updated_at : null, error: null };
    } catch (error) {
      console.error("[cloud] Load error:", error);
      this.lastError = error && error.message ? error.message : "Cloud load failed.";
      this.setStatus("Cloud: Load Error", "offline");
      return { ok: false, data: null, error };
    }
  },

  async loadPretzelsSave() {
    if (!(await this.ensureReady()) || !this.user) return { ok: false, data: null, error: null };
    try {
      const { data, error } = await this.client
        .from("player_saves")
        .select("save_data,updated_at")
        .eq("user_id", this.user.id)
        .maybeSingle();
      if (error) throw error;
      return { ok: true, data: data ? data.save_data : null, updatedAt: data ? data.updated_at : null, error: null };
    } catch (error) {
      console.warn("[cloud] Pete's Pretzels cross-game load skipped:", error && error.message ? error.message : error);
      return { ok: false, data: null, error };
    }
  },

  queuePush(snapshotObj) {
    if (!this.user || !snapshotObj) return;
    this._pendingSnapshot = snapshotObj;
    const wait = Math.max(0, CLOUD_PUSH_MIN_INTERVAL_MS - (Date.now() - this._lastPushAt));
    if (wait === 0 && !this.syncInFlight) {
      this._flushPending();
      return;
    }
    if (!this._pushTimer) {
      this._pushTimer = setTimeout(() => {
        this._pushTimer = null;
        this._flushPending();
      }, Math.max(wait, 500));
    }
  },

  _flushPending() {
    const snap = this._pendingSnapshot;
    this._pendingSnapshot = null;
    if (snap) this.pushToCloud(snap);
  },

  _buildRowPayload(snapshotObj) {
    const companyName = (snapshotObj && snapshotObj.company && snapshotObj.company.name)
      ? String(snapshotObj.company.name).trim()
      : "Angler";
    return {
      user_id: this.user.id,
      company_name: companyName || "Angler",
      save_data: snapshotObj,
      updated_at: new Date().toISOString()
    };
  },

  async _upsertSave(rowPayload) {
    return this.client
      .from(CLOUD_SAVES_TABLE)
      .upsert(rowPayload, { onConflict: "user_id" });
  },

  async pushToCloud(snapshotObj) {
    if (!(await this.ensureReady()) || !this.user || !snapshotObj) return false;
    if (this.syncInFlight) {
      this._pendingSnapshot = snapshotObj;
      return false;
    }
    this.syncInFlight = true;
    this._lastPushAt = Date.now();
    this.setStatus("Cloud: Saving…", "syncing");

    try {
      const rowPayload = this._buildRowPayload(snapshotObj);
      let { error } = await this._upsertSave(rowPayload);

      if (error && (error.status === 401 || /jwt/i.test(error.message || ""))) {
        const { data: refreshed } = await this.client.auth.refreshSession();
        if (refreshed && refreshed.session) {
          this.session = refreshed.session;
          this.user = refreshed.session.user || this.user;
          rowPayload.user_id = this.user.id;
          ({ error } = await this._upsertSave(rowPayload));
        }
      }

      if (error) throw error;
      this.lastError = "";
      this.lastSyncedAt = Date.now();
      this.setStatus("Cloud: Synced", "online");
      return true;
    } catch (error) {
      console.error("[cloud] Save error:", error);
      this.lastError = error && error.message ? error.message : "Cloud sync failed.";
      this.setStatus("Cloud: Sync Error", "offline");
      return false;
    } finally {
      this.syncInFlight = false;
      this._lastPushAt = Date.now();
      if (this._pendingSnapshot) this.queuePush(this._pendingSnapshot);
    }
  },

  flushOnExit(snapshotObj) {
    try {
      if (!this.user || !this.session || !this.session.access_token || !snapshotObj) return;
      const body = JSON.stringify(this._buildRowPayload(snapshotObj));
      if (body.length > 60000) return;
      fetch(`${SUPABASE_URL}/rest/v1/${CLOUD_SAVES_TABLE}?on_conflict=user_id`, {
        method: "POST",
        keepalive: true,
        headers: {
          "Content-Type": "application/json",
          "apikey": SUPABASE_ANON_KEY,
          "Authorization": `Bearer ${this.session.access_token}`,
          "Prefer": "resolution=merge-duplicates,return=minimal"
        },
        body
      }).catch(() => {});
    } catch (e) { /* ignore */ }
  }
};
