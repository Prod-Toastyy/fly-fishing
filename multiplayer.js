/* multiplayer.js — Supabase Realtime Party Lobbies (up to 4 anglers)
 * Uses Presence + Broadcast on the shared CloudSave Supabase client (no auth changes).
 * Works for both logged-in accounts and guests with stable per-session IDs.
 */

(function () {
  const ROOM_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // excludes ambiguous 0, O, 1, I
  const ROOM_CODE_LEN = 6;
  const MAX_PARTY_SIZE = 4;
  const HEARTBEAT_MS = 4500;
  const MIN_SYNC_GAP_MS = 600;
  const MAX_FEED_ITEMS = 25;
  const GUEST_ID_KEY = "flyfishing_mp_guest_id_v1";

  function generateRoomCode() {
    let out = "";
    if (window.crypto && typeof window.crypto.getRandomValues === "function") {
      const buf = new Uint8Array(ROOM_CODE_LEN);
      window.crypto.getRandomValues(buf);
      for (let i = 0; i < ROOM_CODE_LEN; i++) {
        out += ROOM_ALPHABET[buf[i] % ROOM_ALPHABET.length];
      }
      return out;
    }
    for (let i = 0; i < ROOM_CODE_LEN; i++) {
      out += ROOM_ALPHABET[Math.floor(Math.random() * ROOM_ALPHABET.length)];
    }
    return out;
  }

  function sanitizeRoomCode(raw) {
    const cleaned = String(raw || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    let out = "";
    for (const ch of cleaned) {
      if (ROOM_ALPHABET.includes(ch)) out += ch;
      if (out.length >= ROOM_CODE_LEN) break;
    }
    return out;
  }

  function getOrCreateGuestToken() {
    try {
      const existing = sessionStorage.getItem(GUEST_ID_KEY);
      if (existing && existing.length >= 6) return existing;
    } catch (_) {}
    const rand = Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
    try {
      sessionStorage.setItem(GUEST_ID_KEY, rand);
    } catch (_) {}
    return rand;
  }

  function formatShortTime(ts) {
    const d = new Date(ts || Date.now());
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    return `${hh}:${mm}`;
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  const FishingMultiplayer = {
    game: null,
    channel: null,
    roomCode: null,
    connecting: false,
    isMock: false,
    memberId: null,
    joinedAt: 0,
    members: [], // [{ id, name, level, zone, boatTier, angler, action, joinedAt, isHost, isSelf }]
    feed: [],    // recent catch events
    currentAction: "idle",
    _peerActions: new Map(),
    _heartbeatTimer: null,
    _syncDebounceTimer: null,
    _lastPresenceSig: "",
    _lastSyncAt: 0,
    _statusMsg: "",
    _statusKind: "", // "" | "ok" | "warn"

    init(game) {
      this.game = game;
      this.memberId = this._buildMemberId();
      this.bindModalUI();
      this.bindCleanupHooks();
      this._prefillRoomFromUrl();
      this.updateHudBadge();
      this.renderModal();
    },

    _buildMemberId() {
      const tabToken = getOrCreateGuestToken();
      if (typeof CloudSave !== "undefined" && CloudSave && CloudSave.user && CloudSave.user.id) {
        return `u_${CloudSave.user.id.slice(0, 12)}_${tabToken.slice(0, 4)}`;
      }
      return `g_${tabToken}`;
    },

    getDisplayName() {
      try {
        if (window.FishingCloud && typeof window.FishingCloud.getDisplayName === "function") {
          const cloudName = String(window.FishingCloud.getDisplayName() || "").trim();
          if (cloudName) return cloudName.slice(0, 24);
        }
      } catch (_) {}
      if (typeof GameState !== "undefined" && GameState && GameState.company && typeof GameState.company.name === "string") {
        const co = GameState.company.name.trim();
        if (co) return co.slice(0, 24);
      }
      const suffix = (this.memberId || "0000").slice(-4).toUpperCase();
      return `Angler #${suffix}`;
    },

    _buildSelfPresence() {
      const zone = (typeof GameState !== "undefined" && GameState && GameState.currentZone) ? GameState.currentZone : "pier";
      const level = typeof getAnglerLevel === "function" ? getAnglerLevel() : 1;
      const boatTier = typeof getCurrentBoatTier === "function" ? getCurrentBoatTier() : 1;
      const angler = (typeof sanitizeAngler === "function" && typeof GameState !== "undefined" && GameState)
        ? sanitizeAngler(GameState.angler)
        : null;
      return {
        id: this.memberId,
        name: this.getDisplayName(),
        level,
        zone,
        boatTier,
        angler,
        action: this.currentAction || "idle",
        joinedAt: this.joinedAt || Date.now()
      };
    },

    isInRoom() {
      return Boolean(this.roomCode && (this.channel || this.isMock));
    },

    getMemberCount() {
      if (!this.isInRoom()) return 0;
      return Math.max(1, Math.min(MAX_PARTY_SIZE, this.members.length || 1));
    },

    getExtraMemberCount() {
      if (!this.isInRoom()) return 0;
      return Math.max(0, Math.min(MAX_PARTY_SIZE - 1, this.getMemberCount() - 1));
    },

    getXpBoostPct() {
      return this.getExtraMemberCount() * 10; // +10% per extra member, max +30%
    },

    getXpMultiplier() {
      return 1 + this.getExtraMemberCount() * 0.10;
    },

    getSameZonePeers() {
      if (!this.isInRoom()) return [];
      const curZone = (typeof GameState !== "undefined" && GameState && GameState.currentZone) ? GameState.currentZone : "pier";
      return this.members
        .filter((m) => !m.isSelf && m.zone === curZone)
        .slice(0, MAX_PARTY_SIZE - 1);
    },

    async _getClient() {
      if (typeof CloudSave === "undefined" || !CloudSave) return null;
      const ready = await CloudSave.ensureReady();
      if (!ready || !CloudSave.client || typeof CloudSave.client.channel !== "function") return null;
      return CloudSave.client;
    },

    setStatus(msg, kind = "") {
      this._statusMsg = msg || "";
      this._statusKind = kind || "";
      const el = document.getElementById("party-status-msg");
      if (el) {
        el.textContent = this._statusMsg;
        el.className = "party-status" + (kind ? ` is-${kind}` : "");
      }
    },

    async createRoom() {
      if (this.connecting) return;
      const code = generateRoomCode();
      await this.joinRoom(code, { isCreate: true });
    },

    async joinRoom(rawCode, { isCreate = false } = {}) {
      if (this.connecting) return;
      const code = sanitizeRoomCode(rawCode);
      if (code.length !== ROOM_CODE_LEN) {
        this.setStatus("Enter a valid 6-character Room ID (letters & digits 2-9).", "warn");
        return;
      }
      if (this.isInRoom() && this.roomCode === code && !this.isMock) {
        this.setStatus(`Already connected to room ${code}.`, "ok");
        return;
      }

      if (this.isInRoom()) {
        await this.leaveRoom({ silent: true });
      }

      this.connecting = true;
      this.setStatus(isCreate ? `Creating room ${code}…` : `Joining room ${code}…`);
      this.renderModal();

      try {
        const client = await this._getClient();
        if (!client) {
          this.setStatus("Multiplayer is offline right now (could not reach Realtime service).", "warn");
          return;
        }

        this.memberId = this._buildMemberId();
        this.joinedAt = Date.now();
        this.roomCode = code;
        this.isMock = false;
        this.feed = [];
        this._lastPresenceSig = "";

        const channelName = `flyfishing_room_${code}`;
        const ch = client.channel(channelName, {
          config: {
            broadcast: { self: false },
            presence: { key: this.memberId }
          }
        });
        this.channel = ch;

        let initialCapacityChecked = false;
        const enforceCapacity = () => {
          const all = this._extractPresenceList(ch);
          // Count members strictly earlier/other than us; if > MAX_PARTY_SIZE and we are beyond the first 4, reject!
          if (all.length > MAX_PARTY_SIZE) {
            const myIndex = all.findIndex((m) => m.id === this.memberId);
            if (myIndex >= MAX_PARTY_SIZE || myIndex === -1) {
              this.leaveRoom({ silent: true });
              this.setStatus(`Room ${code} is full (${MAX_PARTY_SIZE}/${MAX_PARTY_SIZE}).`, "warn");
              this.game?.showToast?.(`Room ${code} is full (4/4).`);
              return false;
            }
          }
          return true;
        };

        ch.on("presence", { event: "sync" }, () => {
          if (this.channel !== ch) return;
          if (!enforceCapacity()) return;
          initialCapacityChecked = true;
          this._rebuildMembersFromChannel(ch);
        });

        ch.on("presence", { event: "join" }, ({ newPresences }) => {
          if (this.channel !== ch) return;
          if (!enforceCapacity()) return;
          this._rebuildMembersFromChannel(ch);
          if (initialCapacityChecked && Array.isArray(newPresences)) {
            for (const p of newPresences) {
              if (p && p.id && p.id !== this.memberId && p.name) {
                this.game?.showToast?.(`👥 ${p.name} joined the party!`);
              }
            }
          }
        });

        ch.on("presence", { event: "leave" }, ({ leftPresences }) => {
          if (this.channel !== ch) return;
          this._rebuildMembersFromChannel(ch);
          if (Array.isArray(leftPresences)) {
            for (const p of leftPresences) {
              if (p && p.id && p.id !== this.memberId && p.name) {
                this.game?.showToast?.(`👥 ${p.name} left the party.`);
              }
            }
          }
        });

        ch.on("broadcast", { event: "catch" }, ({ payload }) => {
          if (this.channel !== ch || !payload) return;
          this._handleIncomingCatch(payload);
        });

        ch.on("broadcast", { event: "action" }, ({ payload }) => {
          if (this.channel !== ch || !payload) return;
          this._handleIncomingAction(payload);
        });

        const subscribed = await new Promise((resolve) => {
          let settled = false;
          const timeout = setTimeout(() => {
            if (!settled) { settled = true; resolve("TIMED_OUT"); }
          }, 9000);
          ch.subscribe((status) => {
            if (settled) return;
            if (status === "SUBSCRIBED") {
              settled = true;
              clearTimeout(timeout);
              resolve("SUBSCRIBED");
            } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT" || status === "CLOSED") {
              settled = true;
              clearTimeout(timeout);
              resolve(status);
            }
          });
        });

        if (subscribed !== "SUBSCRIBED") {
          await this.leaveRoom({ silent: true });
          this.setStatus("Could not connect to room — check your connection and try again.", "warn");
          return;
        }

        // Check existing presence before tracking if available
        const preList = this._extractPresenceList(ch);
        const otherCount = preList.filter((m) => m.id !== this.memberId).length;
        if (otherCount >= MAX_PARTY_SIZE) {
          await this.leaveRoom({ silent: true });
          this.setStatus(`Room ${code} is full (${MAX_PARTY_SIZE}/${MAX_PARTY_SIZE}).`, "warn");
          this.game?.showToast?.(`Room ${code} is full (4/4).`);
          return;
        }

        await this._trackSelf(true);
        this._rebuildMembersFromChannel(ch);
        this._startHeartbeat();
        this.setStatus(isCreate ? `Room ${code} created! Share the code to fish together.` : `Joined room ${code}!`, "ok");
        this.game?.showToast?.(isCreate ? `👥 Party room ${code} created!` : `👥 Joined party room ${code}!`);
      } catch (err) {
        console.warn("[multiplayer] join failed:", err);
        await this.leaveRoom({ silent: true });
        this.setStatus("Could not join room right now.", "warn");
      } finally {
        this.connecting = false;
        this.updateHudBadge();
        this.renderModal();
        this._syncRemoteBoatsToScene();
      }
    },

    async leaveRoom({ silent = false } = {}) {
      this._stopHeartbeat();
      if (this._syncDebounceTimer) {
        clearTimeout(this._syncDebounceTimer);
        this._syncDebounceTimer = null;
      }
      const prevCode = this.roomCode;
      const ch = this.channel;
      this.channel = null;
      this.roomCode = null;
      this.isMock = false;
      this.members = [];
      this.feed = [];
      this._peerActions.clear();
      this._lastPresenceSig = "";

      if (ch) {
        try {
          await ch.untrack();
        } catch (_) {}
        try {
          if (typeof CloudSave !== "undefined" && CloudSave && CloudSave.client && typeof CloudSave.client.removeChannel === "function") {
            await CloudSave.client.removeChannel(ch);
          } else if (typeof ch.unsubscribe === "function") {
            await ch.unsubscribe();
          }
        } catch (_) {}
      }

      this._syncRemoteBoatsToScene();
      this.updateHudBadge();
      this.renderModal();
      if (!silent && prevCode) {
        this.setStatus(`Left room ${prevCode}.`);
        this.game?.showToast?.(`Left party room ${prevCode}.`);
      }
    },

    _leaveRoomSyncOnUnload() {
      this._stopHeartbeat();
      const ch = this.channel;
      this.channel = null;
      this.roomCode = null;
      this.isMock = false;
      this.members = [];
      if (ch) {
        try { ch.untrack(); } catch (_) {}
        try {
          if (typeof CloudSave !== "undefined" && CloudSave && CloudSave.client && typeof CloudSave.client.removeChannel === "function") {
            CloudSave.client.removeChannel(ch);
          } else if (typeof ch.unsubscribe === "function") {
            ch.unsubscribe();
          }
        } catch (_) {}
      }
    },

    _extractPresenceList(ch) {
      if (!ch || typeof ch.presenceState !== "function") return [];
      const state = ch.presenceState() || {};
      const byId = new Map();
      for (const [key, entries] of Object.entries(state)) {
        if (!Array.isArray(entries) || !entries.length) continue;
        const latest = entries[entries.length - 1];
        if (!latest || typeof latest !== "object") continue;
        const id = latest.id || key;
        const presAction = latest.action === "cast_back" || latest.action === "in_water" || latest.action === "biting"
          ? latest.action
          : "idle";
        byId.set(id, {
          id,
          name: String(latest.name || "Angler").slice(0, 24),
          level: Math.max(1, Math.floor(Number(latest.level) || 1)),
          zone: typeof normalizeZoneId === "function" ? normalizeZoneId(latest.zone) : (latest.zone || "pier"),
          boatTier: Math.max(1, Math.min(5, Math.floor(Number(latest.boatTier) || 1))),
          angler: typeof sanitizeAngler === "function" ? sanitizeAngler(latest.angler) : null,
          action: this._peerActions.get(id) || presAction,
          joinedAt: Number(latest.joinedAt) || Date.now(),
          isSelf: id === this.memberId
        });
      }
      const list = Array.from(byId.values());
      list.sort((a, b) => (a.joinedAt - b.joinedAt) || a.id.localeCompare(b.id));
      return list;
    },

    _rebuildMembersFromChannel(ch) {
      const list = this._extractPresenceList(ch).slice(0, MAX_PARTY_SIZE);
      if (!list.some((m) => m.isSelf) && this.roomCode) {
        list.push({ ...this._buildSelfPresence(), isSelf: true });
        list.sort((a, b) => (a.joinedAt - b.joinedAt) || a.id.localeCompare(b.id));
      }
      if (list.length > 0) {
        list.forEach((m, idx) => { m.isHost = idx === 0; });
      }
      this.members = list;
      this.updateHudBadge();
      this.renderModal();
      this._syncRemoteBoatsToScene();
    },

    _startHeartbeat() {
      this._stopHeartbeat();
      this._heartbeatTimer = setInterval(() => {
        if (!this.isInRoom() || this.isMock) return;
        this._trackSelf(false);
      }, HEARTBEAT_MS);
    },

    _stopHeartbeat() {
      if (this._heartbeatTimer) {
        clearInterval(this._heartbeatTimer);
        this._heartbeatTimer = null;
      }
    },

    async _trackSelf(force = false) {
      if (!this.channel || this.isMock) return;
      const payload = this._buildSelfPresence();
      const sig = JSON.stringify({
        n: payload.name,
        l: payload.level,
        z: payload.zone,
        b: payload.boatTier,
        a: payload.angler
      });
      const now = Date.now();
      if (!force && sig === this._lastPresenceSig && now - this._lastSyncAt < HEARTBEAT_MS * 2.5) {
        return;
      }
      this._lastPresenceSig = sig;
      this._lastSyncAt = now;
      try {
        await this.channel.track(payload);
      } catch (err) {
        console.warn("[multiplayer] presence track skipped:", err);
      }
    },

    syncLocalState() {
      if (!this.isInRoom()) return;
      if (this.isMock) {
        const selfPayload = this._buildSelfPresence();
        const selfIdx = this.members.findIndex((m) => m.isSelf);
        if (selfIdx >= 0) {
          this.members[selfIdx] = { ...this.members[selfIdx], ...selfPayload, isSelf: true };
        }
        this._syncRemoteBoatsToScene();
        this.updateHudBadge();
        this.renderModal();
        return;
      }
      const gap = Date.now() - this._lastSyncAt;
      if (gap >= MIN_SYNC_GAP_MS) {
        this._trackSelf(true);
      } else if (!this._syncDebounceTimer) {
        this._syncDebounceTimer = setTimeout(() => {
          this._syncDebounceTimer = null;
          this._trackSelf(true);
        }, MIN_SYNC_GAP_MS - gap + 50);
      }
    },

    broadcastAction(action) {
      const clean = action === "cast_back" || action === "in_water" || action === "biting" ? action : "idle";
      if (this.currentAction === clean) return;
      this.currentAction = clean;
      if (!this.isInRoom() || this.isMock || !this.channel) return;
      try {
        this.channel.send({
          type: "broadcast",
          event: "action",
          payload: {
            senderId: this.memberId,
            action: clean,
            ts: Date.now()
          }
        });
      } catch (err) {
        console.warn("[multiplayer] action broadcast failed:", err);
      }
    },

    _handleIncomingAction(payload) {
      if (!payload || !payload.senderId || payload.senderId === this.memberId) return;
      const senderId = String(payload.senderId);
      const clean = payload.action === "cast_back" || payload.action === "in_water" || payload.action === "biting"
        ? payload.action
        : "idle";
      this._peerActions.set(senderId, clean);
      const member = this.members.find((m) => m.id === senderId);
      if (member) member.action = clean;
      if (this.game && this.game.waterScene && typeof this.game.waterScene.setRemoteAction === "function") {
        this.game.waterScene.setRemoteAction(senderId, clean);
      }
    },

    broadcastCatch(catchRecord, soldVal) {
      this.currentAction = "idle";
      if (!this.isInRoom() || !catchRecord) return;
      const payload = {
        senderId: this.memberId,
        name: this.getDisplayName(),
        fishId: catchRecord.id,
        fishName: catchRecord.name,
        rarity: catchRecord.rarity || "common",
        isShiny: Boolean(catchRecord.isShiny),
        modifier: catchRecord.modifier || null,
        lengthIn: Number(catchRecord.lengthIn) || 0,
        value: Number(soldVal) || Number(catchRecord.value) || 0,
        zone: (typeof GameState !== "undefined" && GameState && GameState.currentZone) ? GameState.currentZone : "pier",
        ts: Date.now()
      };

      // Add own catch to local feed too so the party log feels alive
      this._pushFeedItem({ ...payload, isSelf: true });

      if (this.channel && !this.isMock) {
        try {
          this.channel.send({
            type: "broadcast",
            event: "catch",
            payload
          });
        } catch (err) {
          console.warn("[multiplayer] catch broadcast failed:", err);
        }
      }
    },

    _handleIncomingCatch(payload) {
      if (!payload || payload.senderId === this.memberId) return;
      const clean = {
        senderId: String(payload.senderId || ""),
        name: String(payload.name || "Angler").slice(0, 24),
        fishId: String(payload.fishId || ""),
        fishName: String(payload.fishName || "Fish").slice(0, 40),
        rarity: String(payload.rarity || "common"),
        isShiny: Boolean(payload.isShiny),
        modifier: (typeof payload.modifier === "string" && typeof FISH_MODIFIERS === "object" && FISH_MODIFIERS[payload.modifier])
          ? payload.modifier
          : null,
        lengthIn: Number(payload.lengthIn) || 0,
        value: Number(payload.value) || 0,
        zone: typeof normalizeZoneId === "function" ? normalizeZoneId(payload.zone) : (payload.zone || "pier"),
        ts: Number(payload.ts) || Date.now(),
        isSelf: false
      };

      this._pushFeedItem(clean);

      // Animate remote angler boat & floating catch callout bubble on the water
      if (this.game && this.game.waterScene && typeof this.game.waterScene.triggerRemoteCatch === "function") {
        this.game.waterScene.triggerRemoteCatch(clean.senderId, clean);
      }

      // Highlight exciting catches from party members with a subtle toast
      const modInfo = typeof getFishModifierInfo === "function" ? getFishModifierInfo(clean.modifier) : null;
      if (modInfo) {
        this.game?.showToast?.(`${modInfo.icon} ${clean.name} landed a ${modInfo.label} ${clean.fishName}!`, `toast-modifier mod-${modInfo.id}`);
      } else if (clean.isShiny) {
        this.game?.showToast?.(`✨ ${clean.name} caught a Shiny ${clean.fishName}!`);
      } else if (clean.rarity === "legendary") {
        this.game?.showToast?.(`👑 ${clean.name} caught a Legendary ${clean.fishName}!`);
      }
    },

    _pushFeedItem(item) {
      this.feed.unshift(item);
      if (this.feed.length > MAX_FEED_ITEMS) {
        this.feed.length = MAX_FEED_ITEMS;
      }
      const modal = document.getElementById("modal-party");
      if (modal && !modal.classList.contains("hidden")) {
        this.renderFeed();
      }
    },

    _syncRemoteBoatsToScene() {
      if (this.game && this.game.waterScene && typeof this.game.waterScene.setRemotePlayers === "function") {
        this.game.waterScene.setRemotePlayers(this.getSameZonePeers());
      }
    },

    /* ---------- UI & Modals ---------- */

    bindModalUI() {
      document.getElementById("btn-open-party")?.addEventListener("click", () => this.openModal());
      document.getElementById("hud-party-pill")?.addEventListener("click", () => this.openModal());
      document.getElementById("btn-company-party")?.addEventListener("click", () => {
        this.game?.company?.closeMenu();
        this.openModal();
      });

      document.getElementById("btn-party-create")?.addEventListener("click", () => this.createRoom());

      const input = document.getElementById("party-code-input");
      if (input) {
        input.addEventListener("input", () => {
          const clean = sanitizeRoomCode(input.value);
          if (input.value !== clean) input.value = clean;
        });
        input.addEventListener("keydown", (e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            this.joinRoom(input.value);
          }
        });
      }

      document.getElementById("btn-party-join")?.addEventListener("click", () => {
        const val = document.getElementById("party-code-input")?.value || "";
        this.joinRoom(val);
      });

      document.getElementById("btn-party-copy")?.addEventListener("click", () => this.copyRoomCode());
      document.getElementById("btn-party-leave")?.addEventListener("click", () => this.leaveRoom());
    },

    bindCleanupHooks() {
      window.addEventListener("beforeunload", () => this._leaveRoomSyncOnUnload());
      window.addEventListener("pagehide", () => this._leaveRoomSyncOnUnload());
      window.addEventListener("toastyy:shell-hide", () => this.leaveRoom({ silent: true }));
      window.addEventListener("toastyy:route-change", () => this.leaveRoom({ silent: true }));
    },

    _prefillRoomFromUrl() {
      try {
        const params = new URLSearchParams(window.location.search);
        const room = sanitizeRoomCode(params.get("room") || "");
        if (room.length === ROOM_CODE_LEN) {
          const input = document.getElementById("party-code-input");
          if (input) input.value = room;
        }
      } catch (_) {}
    },

    async copyRoomCode() {
      if (!this.roomCode) return;
      const text = this.roomCode;
      try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
          await navigator.clipboard.writeText(text);
          this.game?.showToast?.(`Copied Room ID: ${text}`);
          this.setStatus(`Copied Room ID ${text} to clipboard!`, "ok");
          return;
        }
      } catch (_) {}
      // Fallback copy
      const tmp = document.createElement("textarea");
      tmp.value = text;
      tmp.style.position = "fixed";
      tmp.style.opacity = "0";
      document.body.appendChild(tmp);
      tmp.select();
      try { document.execCommand("copy"); } catch (_) {}
      tmp.remove();
      this.game?.showToast?.(`Copied Room ID: ${text}`);
      this.setStatus(`Room ID: ${text}`, "ok");
    },

    openModal() {
      this.renderModal();
      document.getElementById("modal-party")?.classList.remove("hidden");
    },

    closeModal() {
      document.getElementById("modal-party")?.classList.add("hidden");
    },

    updateHudBadge() {
      const pill = document.getElementById("hud-party-pill");
      const openBtn = document.getElementById("btn-open-party");
      const inRoom = this.isInRoom();
      if (pill) {
        if (inRoom) {
          const count = this.getMemberCount();
          const boost = this.getXpBoostPct();
          pill.textContent = `👥 ${count}/${MAX_PARTY_SIZE} · +${boost}% XP`;
          pill.classList.remove("hidden");
          pill.title = `Party Room ${this.roomCode} — +${boost}% Angler XP Boost active! Click to open Party menu.`;
        } else {
          pill.classList.add("hidden");
        }
      }
      if (openBtn) {
        openBtn.classList.toggle("hidden", inRoom);
      }
    },

    renderModal() {
      const lobbyView = document.getElementById("party-view-lobby");
      const roomView = document.getElementById("party-view-room");
      if (!lobbyView || !roomView) return;

      const inRoom = this.isInRoom();
      lobbyView.classList.toggle("hidden", inRoom);
      roomView.classList.toggle("hidden", !inRoom);

      const createBtn = document.getElementById("btn-party-create");
      const joinBtn = document.getElementById("btn-party-join");
      if (createBtn) createBtn.disabled = this.connecting;
      if (joinBtn) joinBtn.disabled = this.connecting;

      this.setStatus(this._statusMsg, this._statusKind);

      if (!inRoom) return;

      const codeEl = document.getElementById("party-room-code");
      if (codeEl) codeEl.textContent = this.roomCode + (this.isMock ? " (MOCK)" : "");

      const boostEl = document.getElementById("party-xp-banner");
      if (boostEl) {
        const count = this.getMemberCount();
        const boost = this.getXpBoostPct();
        boostEl.innerHTML =
          `<span>⚡ <strong>Party XP Boost: +${boost}% XP</strong></span>` +
          `<span class="party-xp-sub">${count}/${MAX_PARTY_SIZE} anglers (+10% per extra member, max +30%)</span>`;
      }

      this.renderMembers();
      this.renderFeed();
    },

    renderMembers() {
      const listEl = document.getElementById("party-members-list");
      if (!listEl) return;
      listEl.innerHTML = "";
      const myZone = (typeof GameState !== "undefined" && GameState && GameState.currentZone) ? GameState.currentZone : "pier";

      for (const m of this.members) {
        const zoneObj = typeof getZoneById === "function" ? getZoneById(m.zone) : { name: m.zone };
        const boatObj = typeof getBoatByTier === "function" ? getBoatByTier(m.boatTier) : { name: `Tier ${m.boatTier}` };
        const sameZone = m.zone === myZone;
        const row = document.createElement("div");
        row.className = "party-member-card" + (m.isSelf ? " is-self" : "");
        row.innerHTML =
          `<div class="party-member-main">` +
            `<div class="party-member-name">` +
              `<span>${escapeHtml(m.name)}</span>` +
              (m.isSelf ? `<span class="party-tag party-tag-self">You</span>` : "") +
              (m.isHost ? `<span class="party-tag party-tag-host">👑 Host</span>` : "") +
            `</div>` +
            `<div class="party-member-meta">` +
              `Lv. ${m.level} • ${escapeHtml(boatObj.name)} (T${m.boatTier})` +
            `</div>` +
          `</div>` +
          `<div class="party-member-zone ${sameZone ? "is-here" : "is-away"}">` +
            `${escapeHtml(zoneObj.name)}` +
            (!m.isSelf ? `<small>${sameZone ? "On water" : "Other water"}</small>` : "") +
          `</div>`;
        listEl.appendChild(row);
      }
    },

    renderFeed() {
      const feedEl = document.getElementById("party-catch-feed");
      if (!feedEl) return;
      feedEl.innerHTML = "";

      if (!this.feed.length) {
        const empty = document.createElement("div");
        empty.className = "party-feed-empty";
        empty.textContent = "Cast a line! Party catches will appear live here.";
        feedEl.appendChild(empty);
        return;
      }

      for (const item of this.feed) {
        const modInfo = typeof getFishModifierInfo === "function" ? getFishModifierInfo(item.modifier) : null;
        const rarInfo = (typeof RARITY_CONFIG === "object" && RARITY_CONFIG[item.rarity]) || { label: "Common", color: "#cbd5e1" };
        const isSpecial = Boolean(modInfo || item.isShiny || item.rarity === "legendary");

        const row = document.createElement("div");
        row.className =
          "party-feed-item" +
          (isSpecial ? " is-special" : "") +
          (modInfo ? ` mod-${modInfo.id}` : "") +
          (item.isShiny ? " is-shiny" : "");

        const badges = [];
        if (modInfo) badges.push(`<span class="party-feed-badge mod-${modInfo.id}">${escapeHtml(modInfo.badgeText)}</span>`);
        if (item.isShiny) badges.push(`<span class="party-feed-badge is-shiny">✨ SHINY</span>`);
        if (item.rarity === "legendary") badges.push(`<span class="party-feed-badge is-legendary">👑 LEGENDARY</span>`);

        row.innerHTML =
          `<div class="party-feed-top">` +
            `<span class="party-feed-who">${escapeHtml(item.name)}</span>` +
            `<span class="party-feed-time">${formatShortTime(item.ts)}</span>` +
          `</div>` +
          `<div class="party-feed-body">` +
            `caught <strong style="color:${rarInfo.color}">${escapeHtml(item.fishName)}</strong>` +
            (item.lengthIn ? ` (${item.lengthIn.toFixed(1)}")` : "") +
            (badges.length ? ` <span class="party-feed-badges">${badges.join(" ")}</span>` : "") +
          `</div>`;
        feedEl.appendChild(row);
      }
    },

    /* ---------- Local Dev / Verification Mock Helper ---------- */

    mockParty(peerCount = 3) {
      const count = Math.max(1, Math.min(MAX_PARTY_SIZE - 1, Math.floor(Number(peerCount) || 3)));
      this._stopHeartbeat();
      this.channel = null;
      this.isMock = true;
      this.roomCode = "TEST42";
      this.memberId = this._buildMemberId();
      this.joinedAt = Date.now() - 120000;

      const curZone = (typeof GameState !== "undefined" && GameState && GameState.currentZone) ? GameState.currentZone : "pier";
      const samplePeers = [
        {
          id: "mock_peer_1",
          name: "Captain Finn",
          level: 28,
          zone: curZone,
          boatTier: 2,
          angler: {
            body: "guy",
            skin: "#d9a06c",
            hairStyle: "spiky",
            hairColor: "#2c1d15",
            hat: "bucket",
            hatColor: "#f6bd60",
            outfitColor: "#2a9d8f"
          },
          action: "cast_back",
          joinedAt: Date.now() - 90000,
          isHost: false,
          isSelf: false
        },
        {
          id: "mock_peer_2",
          name: "Coral Maya",
          level: 54,
          zone: curZone,
          boatTier: 4,
          angler: {
            body: "girl",
            skin: "#f0c8a0",
            hairStyle: "ponytail",
            hairColor: "#9e4324",
            hat: "straw",
            hatColor: "#e76f51",
            outfitColor: "#6d597a"
          },
          action: "idle",
          joinedAt: Date.now() - 60000,
          isHost: false,
          isSelf: false
        },
        {
          id: "mock_peer_3",
          name: "Deepwater Kai",
          level: 86,
          zone: curZone,
          boatTier: 5,
          angler: {
            body: "guy",
            skin: "#854e2b",
            hairStyle: "short",
            hairColor: "#171a21",
            hat: "beanie",
            hatColor: "#3a86ff",
            outfitColor: "#355070"
          },
          action: "in_water",
          joinedAt: Date.now() - 30000,
          isHost: false,
          isSelf: false
        }
      ].slice(0, count);

      const selfMember = { ...this._buildSelfPresence(), isHost: true, isSelf: true };
      this.members = [selfMember, ...samplePeers];

      this.feed = [
        {
          senderId: "mock_peer_2",
          name: "Coral Maya",
          fishId: "pier_koi",
          fishName: "Lantern Pier Koi",
          rarity: "rare",
          isShiny: false,
          modifier: "rainbow",
          lengthIn: 24.6,
          value: 412,
          zone: curZone,
          ts: Date.now() - 12000,
          isSelf: false
        },
        {
          senderId: "mock_peer_1",
          name: "Captain Finn",
          fishId: "pier_golden_carp",
          fishName: "Golden Dock Carp",
          rarity: "legendary",
          isShiny: true,
          modifier: null,
          lengthIn: 35.2,
          value: 520,
          zone: curZone,
          ts: Date.now() - 35000,
          isSelf: false
        }
      ];

      this._syncRemoteBoatsToScene();
      if (this.game && this.game.waterScene && typeof this.game.waterScene.triggerRemoteCatch === "function") {
        this.game.waterScene.triggerRemoteCatch("mock_peer_2", this.feed[0]);
      }
      this.setStatus("Mock party active for local testing.", "ok");
      this.updateHudBadge();
      this.renderModal();
      return { roomCode: this.roomCode, members: this.members.length, xpBoostPct: this.getXpBoostPct() };
    },

    clearMockParty() {
      if (!this.isMock) return false;
      this.leaveRoom({ silent: true });
      this.setStatus("");
      return true;
    }
  };

  window.FishingMultiplayer = FishingMultiplayer;
})();
