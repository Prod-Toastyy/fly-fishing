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
const PROFILE_CACHE_KEY = "toastyy_profile_v1";
const USERNAME_PROMPT_DISMISSED_KEY = "toastyy_username_prompt_dismissed_v1";
const USERNAME_REGEX = /^[A-Za-z0-9][A-Za-z0-9_]{2,19}$/;
const RESERVED_USERNAMES = new Set([
  "admin", "administrator", "mod", "moderator", "staff", "system",
  "support", "root", "owner", "official", "guest", "anonymous",
  "null", "undefined", "unknown", "nobody", "everyone", "all"
]);
const CLOUD_PUSH_MIN_INTERVAL_MS = 20000;

function validateToastyyUsername(raw) {
  const clean = String(raw || "").trim();
  if (!clean) return { ok: false, clean: "", error: "Pick a username (3–20 characters)." };
  if (clean.length < 3 || clean.length > 20) {
    return { ok: false, clean, error: "Username must be 3–20 characters." };
  }
  if (!USERNAME_REGEX.test(clean)) {
    return { ok: false, clean, error: "Letters, numbers, and underscores only (start with a letter or number)." };
  }
  if (RESERVED_USERNAMES.has(clean.toLowerCase())) {
    return { ok: false, clean, error: "That username is reserved. Please pick another." };
  }
  return { ok: true, clean, error: "" };
}

function isMissingProfilesSchemaError(err) {
  if (!err) return false;
  const code = String(err.code || "");
  const status = Number(err.status) || 0;
  const msg = String(err.message || err.details || err.hint || "").toLowerCase();
  return (
    code === "42P01" ||
    code === "PGRST205" ||
    code === "PGRST202" ||
    code === "42883" ||
    status === 404 ||
    msg.includes("does not exist") ||
    msg.includes("could not find the table") ||
    msg.includes("could not find the function") ||
    msg.includes("schema cache")
  );
}

function isDuplicateUsernameError(err) {
  if (!err) return false;
  const code = String(err.code || "");
  const status = Number(err.status) || 0;
  const msg = String(err.message || err.details || "").toLowerCase();
  return code === "23505" || status === 409 || msg.includes("duplicate key") || msg.includes("unique");
}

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
  username: null,
  profileLoaded: false,
  profilesAvailable: true,
  state: "loading", // loading | ready | offline
  isConfigured: false,
  syncInFlight: false,
  lastSyncedAt: 0,
  lastError: "",
  _lastPushAt: 0,
  _pendingSnapshot: null,
  _pushTimer: null,
  _initPromise: null,
  _profilePromise: null,
  _statusText: "Cloud: Connecting…",
  _statusClass: "",
  onChange: null,

  validateUsername: validateToastyyUsername,

  get needsUsername() {
    return Boolean(this.user && this.profileLoaded && this.profilesAvailable && !this.username);
  },

  getDisplayName() {
    return this.username || "";
  },

  isUsernamePromptDismissed() {
    if (!this.user) return false;
    try {
      return sessionStorage.getItem(USERNAME_PROMPT_DISMISSED_KEY) === this.user.id;
    } catch (_) {
      return false;
    }
  },

  dismissUsernamePrompt() {
    if (!this.user) return;
    try {
      sessionStorage.setItem(USERNAME_PROMPT_DISMISSED_KEY, this.user.id);
    } catch (_) {}
  },

  _loadCachedProfile(userId) {
    try {
      const raw = localStorage.getItem(PROFILE_CACHE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.username) return null;
      if (userId && parsed.userId !== userId) return null;
      this.username = String(parsed.username);
      return this.username;
    } catch (_) {
      return null;
    }
  },

  _saveCachedProfile(userId, username) {
    try {
      if (userId && username) {
        localStorage.setItem(PROFILE_CACHE_KEY, JSON.stringify({ userId, username, at: Date.now() }));
      } else {
        localStorage.removeItem(PROFILE_CACHE_KEY);
      }
    } catch (_) {}
  },

  _clearProfile() {
    this.username = null;
    this.profileLoaded = false;
    try {
      localStorage.removeItem(PROFILE_CACHE_KEY);
      sessionStorage.removeItem(USERNAME_PROMPT_DISMISSED_KEY);
    } catch (_) {}
  },

  syncUsernameFromCache(username) {
    if (username) {
      this.username = String(username);
      this.profileLoaded = true;
    } else if (this.user) {
      this._loadCachedProfile(this.user.id);
    }
    this._notifyChange();
  },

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
          const prevId = this.user ? this.user.id : null;
          this.session = session || null;
          this.user = session && session.user ? session.user : null;
          if (event === "SIGNED_OUT") {
            this._clearProfile();
            this.setStatus("Cloud: Signed Out", "offline");
          } else if (event === "SIGNED_IN" || event === "INITIAL_SESSION") {
            this.setStatus(this.user ? "Cloud: Synced" : "Cloud: Ready", "online");
            if (this.user && this.user.id !== prevId) {
              this._loadCachedProfile(this.user.id);
              this.profileLoaded = false;
              this.fetchProfile();
            }
          }
          this._notifyChange();
        });

        const { data } = await this.client.auth.getSession();
        this.session = data && data.session ? data.session : null;
        this.user = this.session && this.session.user ? this.session.user : null;
        if (this.user) {
          this._loadCachedProfile(this.user.id);
        }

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

  async checkUsernameAvailable(raw) {
    const v = validateToastyyUsername(raw);
    if (!v.ok) return { ok: false, available: false, unavailable: false, reason: v.error };
    if (!(await this.ensureReady())) {
      return { ok: false, available: false, unavailable: true, reason: "Cloud save is unavailable." };
    }
    try {
      const { data, error } = await this.client.rpc("is_username_available", { candidate: v.clean });
      if (!error) {
        this.profilesAvailable = true;
        const avail = Boolean(data);
        return { ok: true, available: avail, clean: v.clean, reason: avail ? "Available" : "Already taken" };
      }
      if (!isMissingProfilesSchemaError(error)) {
        return { ok: false, available: false, unavailable: true, reason: error.message || "Could not check username." };
      }
      const res = await this.client.from("profiles").select("user_id").ilike("username", v.clean).limit(1);
      if (res.error) {
        if (isMissingProfilesSchemaError(res.error)) {
          this.profilesAvailable = false;
          return { ok: true, available: true, skipped: true, clean: v.clean, reason: "" };
        }
        return { ok: false, available: false, unavailable: true, reason: res.error.message || "Could not check username." };
      }
      this.profilesAvailable = true;
      const avail = !Array.isArray(res.data) || res.data.length === 0;
      return { ok: true, available: avail, clean: v.clean, reason: avail ? "Available" : "Already taken" };
    } catch (err) {
      return { ok: false, available: false, unavailable: true, reason: err && err.message ? err.message : "Could not check username." };
    }
  },

  async fetchProfile() {
    if (!(await this.ensureReady()) || !this.user) {
      this.username = null;
      this.profileLoaded = false;
      return null;
    }
    if (this._profilePromise) return this._profilePromise;
    const uid = this.user.id;
    this._profilePromise = (async () => {
      try {
        const { data, error } = await this.client
          .from("profiles")
          .select("username")
          .eq("user_id", uid)
          .maybeSingle();
        if (error) {
          if (isMissingProfilesSchemaError(error)) {
            this.profilesAvailable = false;
            this.profileLoaded = true;
            return null;
          }
          console.warn("[cloud] Profile fetch skipped:", error.message || error);
          return this.username;
        }
        this.profilesAvailable = true;
        this.profileLoaded = true;
        const uname = data && data.username ? String(data.username) : null;
        this.username = uname;
        if (uname) this._saveCachedProfile(uid, uname);
        else this._saveCachedProfile(null, null);
        this._notifyChange();
        return uname;
      } catch (e) {
        console.warn("[cloud] Profile fetch error:", e);
        return this.username;
      } finally {
        this._profilePromise = null;
      }
    })();
    return this._profilePromise;
  },

  async claimUsername(raw) {
    const v = validateToastyyUsername(raw);
    if (!v.ok) throw new Error(v.error);
    if (!(await this.ensureReady()) || !this.user) throw new Error("Sign in first to set a username.");
    const uid = this.user.id;
    const { data, error } = await this.client
      .from("profiles")
      .upsert({ user_id: uid, username: v.clean }, { onConflict: "user_id" })
      .select("username")
      .single();
    if (error) {
      if (isMissingProfilesSchemaError(error)) {
        this.profilesAvailable = false;
        throw new Error("Usernames are not enabled on the server yet.");
      }
      if (isDuplicateUsernameError(error)) {
        throw new Error("That username is already taken. Please pick another.");
      }
      throw new Error(error.message || "Could not save username.");
    }
    const saved = (data && data.username) ? String(data.username) : v.clean;
    this.profilesAvailable = true;
    this.profileLoaded = true;
    this.username = saved;
    this._saveCachedProfile(uid, saved);
    try { sessionStorage.removeItem(USERNAME_PROMPT_DISMISSED_KEY); } catch (_) {}
    this._notifyChange();
    notifyShellAuthChange("username_set");
    return saved;
  },

  async signUp(email, password, username) {
    if (!(await this.ensureReady())) throw new Error("Cloud save is unavailable right now.");
    let cleanUsername = "";
    if (typeof username === "string" && username.trim()) {
      const v = validateToastyyUsername(username);
      if (!v.ok) throw new Error(v.error);
      const avail = await this.checkUsernameAvailable(v.clean);
      if (avail.ok && !avail.skipped && !avail.available) {
        throw new Error("That username is already taken. Please choose another.");
      }
      cleanUsername = v.clean;
    } else if (this.profilesAvailable) {
      throw new Error("Pick a unique username (3–20 characters) to sign up.");
    }
    const payload = cleanUsername
      ? { email, password, options: { data: { username: cleanUsername } } }
      : { email, password };
    const { data, error } = await this.client.auth.signUp(payload);
    if (error) throw error;
    this.user = data && data.user ? data.user : null;
    this.session = data && data.session ? data.session : null;
    this.profileLoaded = false;
    if (this.session && this.user && cleanUsername) {
      try {
        await this.claimUsername(cleanUsername);
      } catch (profileErr) {
        console.warn("[cloud] Post-signup profile claim:", profileErr && profileErr.message ? profileErr.message : profileErr);
      }
      await this.fetchProfile();
    }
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
    this.profileLoaded = false;
    if (this.user) {
      this._loadCachedProfile(this.user.id);
      await this.fetchProfile();
    }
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
    this._clearProfile();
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
      this._cloudStamp = data ? data.updated_at : null;
      this.setStatus("Cloud: Synced", "online");
      return { ok: true, data: data ? data.save_data : null, updatedAt: data ? data.updated_at : null, error: null };
    } catch (error) {
      console.error("[cloud] Load error:", error);
      this.lastError = error && error.message ? error.message : "Cloud load failed.";
      this.setStatus("Cloud: Load Error", "offline");
      return { ok: false, data: null, error };
    }
  },

  async loadWingAwards() {
    if (!(await this.ensureReady()) || !this.user) return { ok: false, awards: null };
    try {
      const { data, error } = await this.client
        .from("wing_saves")
        .select("awards:save_data->awards")
        .eq("user_id", this.user.id)
        .maybeSingle();
      if (error) throw error;
      return { ok: true, awards: data ? data.awards : null };
    } catch (error) {
      console.warn("[cloud] Wing Hero unlocks skipped:", error);
      return { ok: false, awards: null };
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

  // Only upload once this device has seen what the cloud holds (company.js syncWithCloud). An older save on another
  // device, or in a tab that was asleep, would otherwise replace newer progress before the two were compared.
  comparedUserId: null,
  // updated_at of the cloud save this page last read or wrote. An upload only goes through while the cloud still
  // has exactly that save; if another device saved in between, the two are compared again first.
  _cloudStamp: null,

  canPush() {
    return Boolean(this.user && this.comparedUserId === this.user.id);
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
    if (snap && this.canPush()) this.pushToCloud(snap);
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

  async _writeSave(rowPayload, force) {
    const table = this.client.from(CLOUD_SAVES_TABLE);
    let query;
    if (force) query = table.upsert(rowPayload, { onConflict: "user_id" });
    else if (this._cloudStamp) query = table.update(rowPayload).eq("user_id", rowPayload.user_id).eq("updated_at", this._cloudStamp);
    else query = table.insert(rowPayload);
    const { data, error } = await query.select("updated_at");
    const changedElsewhere = error ? error.code === "23505" : !(data && data.length);
    if (!error && !changedElsewhere) this._cloudStamp = data[0].updated_at;
    return { error: changedElsewhere ? null : error, changedElsewhere };
  },

  async pushToCloud(snapshotObj, force = false) {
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
      let { error, changedElsewhere } = await this._writeSave(rowPayload, force);

      if (error && (error.status === 401 || /jwt/i.test(error.message || ""))) {
        const { data: refreshed } = await this.client.auth.refreshSession();
        if (refreshed && refreshed.session) {
          this.session = refreshed.session;
          this.user = refreshed.session.user || this.user;
          rowPayload.user_id = this.user.id;
          ({ error, changedElsewhere } = await this._writeSave(rowPayload, force));
        }
      }

      if (error) throw error;
      if (changedElsewhere) {
        this.comparedUserId = null; // the next autosave compares and merges
        this._pendingSnapshot = null;
        this.lastError = "Your save changed on another device. Merging…";
        return false;
      }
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
      if (!this._cloudStamp) return;
      const row = this._buildRowPayload(snapshotObj);
      const body = JSON.stringify(row);
      if (body.length > 60000) return;
      const match = `user_id=eq.${row.user_id}&updated_at=eq.${encodeURIComponent(this._cloudStamp)}`;
      fetch(`${SUPABASE_URL}/rest/v1/${CLOUD_SAVES_TABLE}?${match}`, {
        method: "PATCH",
        keepalive: true,
        headers: {
          "Content-Type": "application/json",
          "apikey": SUPABASE_ANON_KEY,
          "Authorization": `Bearer ${this.session.access_token}`,
          "Prefer": "return=minimal"
        },
        body
      }).catch(() => {});
      this._cloudStamp = row.updated_at;
    } catch (e) { /* ignore */ }
  }
};

window.FishingCloud = CloudSave;
