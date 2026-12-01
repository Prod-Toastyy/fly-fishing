/* leaderboard.js — Fly Fishing Top 10 global leaderboard (embedded inside Company menu)
 * Load AFTER company.js and BEFORE main.js:  <script defer src="leaderboard.js"></script>
 *
 * Reuses the Supabase client created by CloudSave in supabase.js.
 * Reads top 10 from public.fishing_leaderboard and upserts own row into public.fishing_profiles.
 */
(function () {
  "use strict";

  const PUSH_MIN_MS = 20000; // throttle cloud writes
  const TOP_N = 10;

  function getState() {
    return typeof GameState !== "undefined" ? GameState : (window.GameState || null);
  }

  function getCollectionPct(S) {
    if (typeof FISH_SPECIES !== "undefined" && Array.isArray(FISH_SPECIES) && FISH_SPECIES.length > 0 && S.book) {
      const caught = FISH_SPECIES.filter((f) => S.book[f.id] && S.book[f.id].caughtCount > 0).length;
      return Math.min(100, Math.max(0, Math.round((caught / FISH_SPECIES.length) * 100)));
    }
    return Math.min(100, Math.max(0, Math.floor(S.collectionPct || 0)));
  }

  // ---- 1) Map GameState -> fishing_profiles columns ----
  function map(S) {
    const co = S.company || {};
    return {
      company_name: String(co.name || "").trim().slice(0, 24),
      emblem: co.emblem || null,
      lifetime_earnings: Math.max(0, Math.round((Number(S.lifetimeEarnings) || 0) * 100) / 100),
      total_caught: Math.max(0, Math.floor(S.totalCaughtAllTime || 0)),
      best_catch: Math.max(0, Math.round((Number(S.bestCatchValue) || 0) * 100) / 100),
      pearls: Math.max(0, Math.floor(S.pearls || 0)),
      collection_pct: getCollectionPct(S),
      game_version: "fishing-1",
    };
  }

  // ---- 2) Supabase client + user (reuses CloudSave.client from supabase.js) ----
  function getCloud() {
    return typeof CloudSave !== "undefined" ? CloudSave : (window.CloudSave || null);
  }

  function getClient() {
    const C = getCloud();
    if (C && C.client) return C.client;
    const A = window.AccountManager;
    return (A && (A.client || A.supabase || (A.getClient && A.getClient()))) || null;
  }

  async function ensureClient() {
    const existing = getClient();
    if (existing) return existing;
    const C = getCloud();
    if (C && typeof C.ensureReady === "function") {
      try {
        await C.ensureReady();
      } catch (e) { /* ignore */ }
      if (C.client) return C.client;
    }
    return null;
  }

  async function getUserId() {
    const C = getCloud();
    if (C && C.user && C.user.id) return C.user.id;
    const c = await ensureClient();
    if (!c) return null;
    try {
      const { data } = await c.auth.getSession();
      return data && data.session && data.session.user ? data.session.user.id : null;
    } catch (e) {
      return null;
    }
  }

  // ---- 3) Push (throttled upsert) ----
  let lastPush = 0, pending = null, inflight = false;
  async function push(force) {
    const now = Date.now();
    if (!force && now - lastPush < PUSH_MIN_MS) {
      if (!pending) pending = setTimeout(() => { pending = null; push(true); }, PUSH_MIN_MS - (now - lastPush));
      return;
    }
    if (inflight) return;
    const S = getState();
    const c = await ensureClient();
    const uid = await getUserId();
    if (!c || !uid || !S) return;
    const row = map(S);
    if (!row.company_name) return; // not set up yet
    inflight = true;
    try {
      const { error } = await c.from("fishing_profiles").upsert(
        { user_id: uid, ...row, updated_at: new Date().toISOString() },
        { onConflict: "user_id" }
      );
      if (error) console.warn("[leaderboard] push failed:", error.message);
      else lastPush = Date.now();
    } catch (e) {
      console.warn("[leaderboard] push error", e);
    }
    inflight = false;
  }

  async function clear() {
    if (pending) {
      clearTimeout(pending);
      pending = null;
    }
    const c = await ensureClient();
    const uid = await getUserId();
    if (!c || !uid) return;
    try {
      const { error } = await c.from("fishing_profiles").delete().eq("user_id", uid);
      if (error) console.warn("[leaderboard] clear failed:", error.message);
      else lastPush = 0;
    } catch (e) {
      console.warn("[leaderboard] clear error", e);
    }
  }

  function flushOnExit() {
    try {
      const C = getCloud();
      const S = getState();
      if (!C || !C.user || !C.session || !C.session.access_token || !S) return;
      if (typeof SUPABASE_URL === "undefined" || typeof SUPABASE_ANON_KEY === "undefined") {
        push(true);
        return;
      }
      const row = map(S);
      if (!row.company_name) return;
      const body = JSON.stringify({
        user_id: C.user.id,
        ...row,
        updated_at: new Date().toISOString()
      });
      if (body.length > 60000) return;
      fetch(`${SUPABASE_URL}/rest/v1/fishing_profiles?on_conflict=user_id`, {
        method: "POST",
        keepalive: true,
        headers: {
          "Content-Type": "application/json",
          "apikey": SUPABASE_ANON_KEY,
          "Authorization": `Bearer ${C.session.access_token}`,
          "Prefer": "resolution=merge-duplicates,return=minimal"
        },
        body
      }).catch(() => {});
    } catch (e) { /* ignore */ }
  }

  // ---- 4) Fetch Top 10 ----
  async function fetchBoard(mode) {
    const c = await ensureClient();
    if (!c) return { rows: [], err: "Not connected." };
    const col = mode === "caught" ? "total_caught" : "lifetime_earnings";
    try {
      const { data, error } = await c.from("fishing_leaderboard")
        .select("user_id,company_name,emblem,lifetime_earnings,total_caught,best_catch,collection_pct")
        .order(col, { ascending: false })
        .limit(TOP_N);
      return { rows: data || [], err: error ? error.message : null };
    } catch (e) {
      return { rows: [], err: e && e.message ? e.message : "Network error." };
    }
  }

  // ---- 5) Embedded UI inside #modal-company ----
  const fmt = (n) => {
    n = Number(n) || 0;
    const u = ["", "K", "M", "B", "T", "Qa", "Qi"];
    let i = 0;
    while (n >= 1000 && i < u.length - 1) { n /= 1000; i++; }
    return (i ? n.toFixed(n < 10 ? 2 : 1) : Math.floor(n)) + u[i];
  };
  const fmtMoney = (n) => {
    n = Number(n) || 0;
    if (n < 1000) return "$" + (Number.isInteger(n) ? n : n.toFixed(2));
    return "$" + fmt(n);
  };
  const esc = (s) => String(s).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));

  let bound = false;
  let mode = "earnings";
  let renderSeq = 0;

  function bindUI() {
    if (bound) return;
    const tabs = document.querySelectorAll("#lb-tabs button");
    if (!tabs.length) return;
    bound = true;

    tabs.forEach((b) => {
      b.addEventListener("click", () => {
        mode = b.dataset.m || "earnings";
        tabs.forEach((x) => x.classList.toggle("on", x === b));
        render();
      });
    });

    const refreshBtn = document.getElementById("lb-refresh");
    if (refreshBtn) {
      refreshBtn.addEventListener("click", () => render({ pushFirst: true }));
    }
  }

  async function render(opts = {}) {
    bindUI();
    const list = document.getElementById("lb-list");
    const note = document.getElementById("lb-note");
    if (!list) return;

    const seq = ++renderSeq;
    list.innerHTML = `<div class="lb-empty">Loading top ${TOP_N}…</div>`;

    if (opts && opts.pushFirst) {
      await push(true);
      if (seq !== renderSeq) return;
    }

    const [{ rows, err }, me] = await Promise.all([fetchBoard(mode), getUserId()]);
    if (seq !== renderSeq) return;

    if (err) {
      list.innerHTML = `<div class="lb-empty">Couldn't load: ${esc(err)}</div>`;
    } else if (!rows.length) {
      list.innerHTML = `<div class="lb-empty">No anglers yet. Sign in above and catch something!</div>`;
    } else {
      list.innerHTML = rows.map((r, i) => {
        const main = mode === "caught" ? fmt(r.total_caught) + " fish" : fmtMoney(r.lifetime_earnings);
        const sub = mode === "caught" ? fmtMoney(r.lifetime_earnings) : fmt(r.total_caught) + " fish";
        const bestNote = Number(r.best_catch) > 0 ? ` • best ${fmtMoney(r.best_catch)}` : "";
        return `<div class="lb-row ${r.user_id === me ? "me" : ""}">
          <div class="lb-rank">#${i + 1}</div>
          <canvas class="lb-emb" width="52" height="52" data-i="${i}"></canvas>
          <div style="min-width:0"><div class="lb-name">${esc(r.company_name || "Angler")}</div><div class="lb-sub">${Math.max(0, Number(r.collection_pct) || 0)}% book${bestNote}</div></div>
          <div style="text-align:right"><div class="lb-val">${main}</div><div class="lb-sub">${sub}</div></div></div>`;
      }).join("");
      list.querySelectorAll("canvas.lb-emb").forEach((cv) => {
        const rawEmb = rows[+cv.dataset.i].emblem;
        try {
          if (typeof renderEmblemToCanvas === "function") {
            const safe = rawEmb && typeof sanitizeEmblem === "function"
              ? sanitizeEmblem(rawEmb)
              : (typeof defaultEmblem === "function" ? defaultEmblem() : rawEmb);
            if (safe) renderEmblemToCanvas(cv, safe);
          }
        } catch (e) { /* ignore */ }
      });
    }

    if (note) {
      note.textContent = me ? "" : "Sign in above to appear on the leaderboard.";
    }
  }

  function open() {
    if (window.flyFishingApp && window.flyFishingApp.company) {
      window.flyFishingApp.company.openMenu();
    } else {
      render({ pushFirst: true });
    }
  }

  window.FishingLeaderboard = { push, clear, open, refresh: render };

  document.addEventListener("DOMContentLoaded", () => {
    bindUI();
    setInterval(() => push(false), PUSH_MIN_MS);
    document.addEventListener("visibilitychange", () => { if (document.hidden) flushOnExit(); });
    window.addEventListener("pagehide", () => flushOnExit());
  });
})();
