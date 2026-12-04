/* music-deck.js — Shared Top-Menu-Bar Music Player (Ambient + Toastyy Beats)
 *
 * Self-contained module designed to be identical across every toastyy.art site/game:
 * - Mounts directly inside `#toastyy-bar-deck` (injected by `toastyy-fx.js`).
 * - Plays BOTH Ambient tracks and Toastyy Beats through ONE `<audio id="toast-audio">`
 *   so switching modes never overlaps and volume/mute work reliably on desktop + mobile iOS.
 * - Optional `window.TOASTYY_MUSIC_CONFIG`:
 *     {
 *       modes: ["ambient", "beats"] | ["beats"],
 *       defaultMode: "ambient" | "beats",
 *       prefsKey: "toastyy_music_deck_v2",
 *       legacyVolKey: "toastyy_fish_deck_vol_v1",
 *       defaultVolume: 55,
 *       defaultUserPaused: false,
 *       autoPlayOnFirstGesture: true,
 *       getAmbientTracks: () => [{ src, label, zoneId?, zoneName? }]
 *     }
 * - Exposes `window.ToastyyMusicDeck` including `readMeter()` & `getBassLevel()` for audio-reactive UI.
 */

(() => {
  const BEATS_FILES = [
    "yessir - toastyy (instrumental).mp3",
    "depleted - toastyy (instrumetal).mp3",
    "so fried - toastyy.mp3",
    "keoshi warrior - fettinyl x tez (p.toastyy).mp3",
    "wockyocky - fettinyl (p.toastyy).mp3",
    "chop - toastyy (instrumetnal).mp3",
    "extraterrestrial - toastyy (instrumetal).mp3",
    "keef 2016 - toastyy (instrumental).mp3",
    "make it work - toastyy x chronic b (instrumental).mp3",
    "save her - fettinyl (p. toastyy).mp3",
    "superman - toastyy.mp3",
    "my kitchen - fettinyl x toastyy.mp3",
    "highlight reel - toastyy x LC.mp3",
    "too lame - toastyy.mp3",
    "drugrich - otis (p. toastyy).mp3",
    "PHANTOM - TAGGR (instrumental).mp3",
    "space feds on me - toastyy (instrumental).mp3"
  ];

  const PREFS_KEY = "toastyy_music_deck_v2";
  const LEGACY_VOL_KEY = "toastyy_fish_deck_vol_v1";

  const DECK_CSS = `
    #toastyy-bar-deck {
      position: relative;
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      justify-content: flex-end;
      gap: 6px;
      font-family: var(--font-mono, ui-monospace, Menlo, Consolas, monospace);
      font-size: 11px;
      color: var(--text-main, #e8f4f8);
    }

    #toastyy-bar-deck .tmd-modes {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      flex-shrink: 0;
    }

    #toastyy-bar-deck .tmd-pill {
      padding: 2px 8px;
      border-radius: 999px;
      border: 1px solid var(--border-strong, rgba(186, 224, 255, 0.3));
      background: var(--bg-card, #142536);
      color: var(--text-main, #e8f4f8);
      font-family: inherit;
      font-size: 10.5px;
      font-weight: 600;
      line-height: 1.4;
      cursor: pointer;
      white-space: nowrap;
      transition: background-color 0.14s ease, color 0.14s ease, border-color 0.14s ease;
    }

    #toastyy-bar-deck .tmd-pill:hover {
      border-color: var(--accent, #4ecdc4);
      color: var(--accent, #4ecdc4);
    }

    #toastyy-bar-deck .tmd-pill.is-active,
    #toastyy-bar-deck .tmd-pill.is-active:hover {
      background: var(--accent, #4ecdc4);
      color: var(--accent-ink, #06181a);
      border-color: var(--accent, #4ecdc4);
      font-weight: 700;
    }

    #toastyy-bar-deck .tmd-modes.is-hidden {
      display: none;
    }

    #toastyy-bar-deck .tmd-title-box {
      width: 155px;
      overflow: hidden;
      white-space: nowrap;
      padding: 2px 6px;
      border-radius: 4px;
      background: var(--bg-card, #142536);
      border: 1px solid var(--border-subtle, rgba(186, 224, 255, 0.18));
      font-size: 10.5px;
      font-weight: 700;
      color: var(--text-main, #e8f4f8);
      flex-shrink: 0;
    }

    #toastyy-bar-deck #toast-now-playing {
      display: inline-block;
      white-space: nowrap;
      will-change: transform;
    }

    #toastyy-bar-deck #toast-eq-canvas {
      width: 52px;
      height: 14px;
      border-radius: 3px;
      background: var(--bg-page, #09131d);
      border: 1px solid var(--border-subtle, rgba(186, 224, 255, 0.2));
      flex-shrink: 0;
      display: block;
    }

    #toastyy-bar-deck .tmd-controls {
      display: inline-flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 4px;
    }

    #toastyy-bar-deck .tmd-btn {
      padding: 2px 7px;
      border-radius: 4px;
      border: 1px solid var(--border-strong, rgba(186, 224, 255, 0.3));
      background: var(--bg-card, #142536);
      color: var(--text-main, #e8f4f8);
      font-family: inherit;
      font-size: 10.5px;
      font-weight: 600;
      line-height: 1.4;
      cursor: pointer;
      white-space: nowrap;
      transition: border-color 0.14s ease, color 0.14s ease, background-color 0.14s ease;
    }

    #toastyy-bar-deck .tmd-btn:hover,
    #toastyy-bar-deck .tmd-btn[aria-expanded="true"] {
      border-color: var(--accent, #4ecdc4);
      background: var(--bg-card-hover, #1c344a);
      color: var(--accent, #4ecdc4);
    }

    #toastyy-bar-deck .tmd-mute-btn {
      padding: 2px 6px;
    }

    #toastyy-bar-deck #toast-seek {
      width: 60px;
      accent-color: var(--accent, #4ecdc4);
      cursor: pointer;
      margin: 0 2px;
    }

    #toastyy-bar-deck #toast-volume {
      width: 52px;
      accent-color: var(--accent, #4ecdc4);
      cursor: pointer;
      margin: 0 2px;
    }

    /* Compact, opaque, high-contrast dropdown popovers */
    #toastyy-bar-deck .tmd-dropdown {
      display: none;
      position: absolute;
      top: calc(100% + 6px);
      right: 0;
      left: auto;
      z-index: 65;
      padding: 10px 12px 12px;
      background: var(--bg-surface, #101e2b);
      color: var(--text-main, #e8f4f8);
      border: 1px solid var(--border-strong, rgba(186, 224, 255, 0.36));
      border-radius: 10px;
      box-shadow: 0 14px 32px rgba(0, 0, 0, 0.65);
      transform-origin: top right;
      animation: tmd-drop-in 0.14s ease-out;
    }

    #toastyy-bar-deck #toast-fx-xy-dropdown {
      width: min(500px, calc(100vw - 24px));
    }

    #toastyy-bar-deck #toast-music-dropdown {
      width: min(330px, calc(100vw - 24px));
    }

    #toastyy-bar-deck .tmd-dropdown.open {
      display: block;
    }

    @keyframes tmd-drop-in {
      from { opacity: 0; transform: translateY(-5px); }
      to   { opacity: 1; transform: translateY(0); }
    }

    #toastyy-bar-deck .tmd-drawer-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      font-size: 10.5px;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: var(--accent, #4ecdc4);
      margin-bottom: 8px;
      padding-bottom: 6px;
      border-bottom: 1px solid var(--border-subtle, rgba(186, 224, 255, 0.2));
    }

    #toastyy-bar-deck .tmd-time {
      color: var(--text-muted, #9eb6cc);
      font-variant-numeric: tabular-nums;
      font-weight: 600;
    }

    #toastyy-bar-deck .tmd-fx-combo {
      display: grid;
      grid-template-columns: minmax(140px, 168px) minmax(245px, 1fr);
      gap: 12px;
      align-items: center;
    }

    #toastyy-bar-deck .tmd-xy-section {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    #toastyy-bar-deck .tmd-xy-pad {
      position: relative;
      width: 100%;
      height: 58px;
      border-radius: 6px;
      background:
        linear-gradient(to right, transparent calc(50% - 0.5px), rgba(255, 255, 255, 0.16) 50%, transparent calc(50% + 0.5px)),
        linear-gradient(to bottom, transparent calc(50% - 0.5px), rgba(255, 255, 255, 0.16) 50%, transparent calc(50% + 0.5px)),
        var(--bg-page, #08121b);
      border: 1px solid var(--border-strong, rgba(186, 224, 255, 0.3));
      cursor: crosshair;
      touch-action: none;
      user-select: none;
      -webkit-user-select: none;
      -webkit-touch-callout: none;
      -webkit-tap-highlight-color: transparent;
      overflow: hidden;
      contain: layout paint;
    }

    #toastyy-bar-deck .tmd-xy-puck {
      position: absolute;
      left: 50%;
      top: 50%;
      width: 11px;
      height: 11px;
      margin-left: -5.5px;
      margin-top: -5.5px;
      border-radius: 50%;
      background: var(--accent, #4ecdc4);
      border: 1.5px solid var(--text-main, #ffffff);
      box-shadow: 0 0 6px var(--accent, #4ecdc4);
      pointer-events: none;
      will-change: transform;
      transform: translate3d(0px, 0px, 0);
      backface-visibility: hidden;
    }

    #toastyy-bar-deck .tmd-xy-readout {
      display: flex;
      justify-content: space-between;
      gap: 8px;
      font-size: 10px;
      color: var(--text-muted, #9eb6cc);
      font-variant-numeric: tabular-nums;
      user-select: none;
      -webkit-user-select: none;
      contain: layout style;
    }

    #toastyy-bar-deck .tmd-knob-grid {
      display: grid;
      grid-template-columns: repeat(5, minmax(42px, 1fr));
      gap: 6px;
    }

    #toastyy-bar-deck .tmd-knob-slot {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 2px;
    }

    #toastyy-bar-deck .tmd-knob-dial {
      --angle: -135deg;
      position: relative;
      width: 30px;
      height: 30px;
      border-radius: 50%;
      background: var(--bg-card, #172b3e);
      border: 1.5px solid var(--border-strong, rgba(186, 224, 255, 0.35));
      cursor: ns-resize;
      touch-action: none;
      user-select: none;
      -webkit-user-select: none;
      -webkit-touch-callout: none;
      -webkit-tap-highlight-color: transparent;
    }

    #toastyy-bar-deck .tmd-knob-dial.is-dragging,
    #toastyy-bar-deck .tmd-knob-dial:hover {
      border-color: var(--accent, #4ecdc4);
    }

    #toastyy-bar-deck .tmd-knob-dial::after {
      content: "";
      position: absolute;
      left: 50%;
      top: 3px;
      width: 2px;
      height: 8px;
      margin-left: -1px;
      border-radius: 2px;
      background: var(--accent, #4ecdc4);
      transform-origin: 50% 11px;
      transform: rotate(var(--angle));
    }

    #toastyy-bar-deck .tmd-knob-name {
      font-size: 9px;
      color: var(--text-main, #e8f4f8);
      font-weight: 700;
    }

    #toastyy-bar-deck .tmd-knob-val {
      font-size: 9px;
      color: var(--text-muted, #9eb6cc);
    }

    /* Track List: explicit flex-shrink: 0 & solid row contrast so rows never squish or become illegible */
    #toastyy-bar-deck .tmd-track-list {
      display: flex;
      flex-direction: column;
      gap: 4px;
      max-height: 220px;
      overflow-y: auto;
      padding-right: 2px;
    }

    #toastyy-bar-deck .tmd-track-item {
      display: block;
      width: 100%;
      flex-shrink: 0;
      text-align: left;
      overflow: hidden;
      white-space: nowrap;
      padding: 6px 9px;
      border-radius: 6px;
      background: var(--bg-card, #16283a);
      color: var(--text-main, #eef5fb);
      border: 1px solid var(--border-subtle, rgba(186, 224, 255, 0.18));
      font-family: inherit;
      font-size: 11.5px;
      line-height: 1.3;
      cursor: pointer;
      transition: background-color 0.12s ease, border-color 0.12s ease, color 0.12s ease;
    }

    #toastyy-bar-deck .tmd-track-item-inner {
      display: inline-block;
      white-space: nowrap;
      will-change: transform;
    }

    #toastyy-bar-deck .tmd-track-item:hover,
    #toastyy-bar-deck .tmd-track-item:focus-visible {
      background: var(--bg-card-hover, #1f3952);
      border-color: var(--accent, #4ecdc4);
      color: var(--text-main, #ffffff);
      outline: none;
    }

    #toastyy-bar-deck .tmd-track-item.active {
      background: var(--accent, #4ecdc4);
      color: var(--accent-ink, #06181a);
      border-color: var(--accent, #4ecdc4);
      font-weight: 700;
    }

    /* Mobile trigger bar (hidden on desktop, compact dropdown toggle on phones) */
    #toastyy-bar-deck .tmd-mobile-bar {
      display: none;
      align-items: center;
      gap: 5px;
    }

    #toastyy-bar-deck .tmd-mobile-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--text-muted, #9eb6cc);
      display: inline-block;
      margin-right: 4px;
      vertical-align: middle;
    }

    #toastyy-bar-deck.is-playing .tmd-mobile-dot {
      background: var(--accent, #4ecdc4);
      box-shadow: 0 0 6px var(--accent, #4ecdc4);
    }

    #toastyy-bar-deck .tmd-deck-body {
      display: contents;
    }

    @media (min-width: 769px) and (max-width: 1080px) {
      #toastyy-bar-deck {
        gap: 4px;
      }

      #toastyy-bar-deck .tmd-title-box {
        width: 112px;
      }

      #toastyy-bar-deck #toast-seek {
        width: 46px;
      }

      #toastyy-bar-deck #toast-volume {
        width: 42px;
      }
    }

    @media (max-width: 768px) {
      #toastyy-bar-deck {
        flex-wrap: nowrap;
        justify-content: flex-end;
        flex-shrink: 0;
      }

      #toastyy-bar-deck .tmd-mobile-bar {
        display: inline-flex;
      }

      #toastyy-bar-deck .tmd-mobile-bar .tmd-btn {
        min-height: 28px;
        padding: 3px 9px;
        font-size: 11px;
      }

      #toastyy-bar-deck .tmd-deck-body {
        display: none;
        position: fixed;
        top: 42px;
        left: 8px;
        right: 8px;
        z-index: 75;
        max-height: calc(100dvh - 54px - env(safe-area-inset-bottom, 0px));
        overflow-y: auto;
        padding: 12px;
        border-radius: 10px;
        background: var(--bg-surface, #101e2b);
        border: 1px solid var(--border-strong, rgba(186, 224, 255, 0.36));
        box-shadow: 0 16px 36px rgba(0, 0, 0, 0.72);
        flex-direction: column;
        align-items: stretch;
        gap: 9px;
      }

      #toastyy-bar-deck.mobile-open .tmd-deck-body {
        display: flex;
      }

      #toastyy-bar-deck .tmd-modes {
        width: 100%;
        justify-content: stretch;
      }

      #toastyy-bar-deck .tmd-modes .tmd-pill {
        flex: 1;
        min-height: 32px;
        padding: 5px 10px;
        font-size: 11.5px;
        text-align: center;
      }

      #toastyy-bar-deck .tmd-title-box {
        width: 100%;
        padding: 5px 8px;
        font-size: 11.5px;
      }

      #toastyy-bar-deck #toast-eq-canvas {
        width: 100%;
        height: 16px;
      }

      #toastyy-bar-deck .tmd-controls {
        width: 100%;
        gap: 6px;
      }

      #toastyy-bar-deck .tmd-controls .tmd-btn {
        min-height: 34px;
        padding: 5px 10px;
        font-size: 11.5px;
      }

      #toastyy-bar-deck #toast-seek {
        flex: 1 1 100%;
        width: 100%;
        height: 22px;
      }

      #toastyy-bar-deck #toast-volume {
        flex: 1 1 90px;
        width: auto;
        height: 22px;
      }

      #toastyy-bar-deck .tmd-dropdown {
        position: static;
        width: 100% !important;
        max-width: 100%;
        margin-top: 2px;
        box-shadow: none;
        animation: none;
      }

      #toastyy-bar-deck .tmd-fx-combo {
        grid-template-columns: 1fr;
      }

      #toastyy-bar-deck .tmd-knob-grid {
        grid-template-columns: repeat(5, minmax(0, 1fr));
        gap: 4px;
      }
    }
  `;

  function getParentShell() {
    try {
      if (window.parent && window.parent !== window && window.parent.ToastyyShell) {
        return window.parent.ToastyyShell;
      }
    } catch (_) {}
    return null;
  }

  function useRootMusicPath() {
    if (getParentShell() || (typeof window !== "undefined" && window.ToastyyShell)) return true;
    if (location.protocol === "file:") return false;
    const p = location.pathname || "/";
    return /^\/(fly-fishing|petes-pretzels)(\/|$)/i.test(p);
  }

  function resolveMusicSrc(src) {
    const s = String(src || "");
    if (!s) return "";
    if (/^(https?:|blob:|data:|\/)/i.test(s)) return s;
    if (/^music\//i.test(s) && useRootMusicPath()) {
      return "/" + s;
    }
    return s;
  }

  function normalizeTrackKey(src) {
    try {
      return decodeURI(String(src || "")).replace(/^\/+/, "").toLowerCase();
    } catch (_) {
      return String(src || "").replace(/^\/+/, "").toLowerCase();
    }
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function prettifyTrackName(pathOrFile) {
    const base = String(pathOrFile || "").replace(/^\/?music\//i, "").replace(/\.mp3$/i, "");
    return base
      .replace(/[_-]+/g, " ")
      .replace(/\b\w/g, (ch) => ch.toUpperCase());
  }

  function getConfig() {
    const raw = (typeof window !== "undefined" && window.TOASTYY_MUSIC_CONFIG && typeof window.TOASTYY_MUSIC_CONFIG === "object")
      ? window.TOASTYY_MUSIC_CONFIG
      : {};
    const modes = Array.isArray(raw.modes) && raw.modes.length
      ? raw.modes.filter((m) => m === "ambient" || m === "beats")
      : ["ambient", "beats"];
    const validModes = modes.length ? modes : ["ambient", "beats"];
    const defaultMode = validModes.includes(raw.defaultMode) ? raw.defaultMode : validModes[0];
    return {
      modes: validModes,
      defaultMode,
      prefsKey: typeof raw.prefsKey === "string" && raw.prefsKey ? raw.prefsKey : PREFS_KEY,
      legacyVolKey: typeof raw.legacyVolKey === "string" && raw.legacyVolKey ? raw.legacyVolKey : LEGACY_VOL_KEY,
      defaultVolume: Number.isFinite(Number(raw.defaultVolume)) ? Math.max(0, Math.min(100, Number(raw.defaultVolume))) : 55,
      defaultUserPaused: Boolean(raw.defaultUserPaused),
      autoPlayOnFirstGesture: raw.autoPlayOnFirstGesture !== false,
      getAmbientTracks: typeof raw.getAmbientTracks === "function" ? raw.getAmbientTracks : null,
      ambientTracks: Array.isArray(raw.ambientTracks) ? raw.ambientTracks : null
    };
  }

  function buildAmbientBank(cfg) {
    const sourceList = cfg && cfg.getAmbientTracks
      ? cfg.getAmbientTracks()
      : (cfg && cfg.ambientTracks ? cfg.ambientTracks : null);

    if (Array.isArray(sourceList) && sourceList.length) {
      return sourceList.map((item) => ({
        src: resolveMusicSrc(item.src),
        label: item.label || prettifyTrackName(item.src),
        zoneId: item.zoneId !== undefined ? item.zoneId : "default",
        zoneName: item.zoneName || ""
      }));
    }

    const seen = new Set();
    const out = [];
    const zones = typeof FISHING_ZONES !== "undefined" && Array.isArray(FISHING_ZONES)
      ? FISHING_ZONES
      : [{ id: "pier", name: "Home Pier", tracks: ["music/painted_sky.mp3", "music/chill.mp3"] }];

    for (const z of zones) {
      const tracks = Array.isArray(z.tracks) ? z.tracks : [];
      for (const rawSrc of tracks) {
        const src = resolveMusicSrc(rawSrc);
        if (seen.has(src)) continue;
        seen.add(src);
        out.push({
          src,
          label: `${prettifyTrackName(src)} — ${z.name}`,
          zoneId: z.id,
          zoneName: z.name
        });
      }
    }
    return out;
  }

  function buildBeatsBank() {
    return shuffleArray(BEATS_FILES).map((filename) => ({
      src: resolveMusicSrc(encodeURI(`music/${filename}`)),
      label: filename.replace(/\.mp3$/i, ""),
      filename
    }));
  }

  function loadPrefs(cfg) {
    let volume = cfg.defaultVolume;
    let mode = cfg.defaultMode;
    let muted = false;
    let userPaused = cfg.defaultUserPaused;

    try {
      const legacy = localStorage.getItem(cfg.legacyVolKey);
      if (legacy !== null && Number.isFinite(Number(legacy))) {
        volume = Math.max(0, Math.min(100, Number(legacy)));
      }
      const raw = localStorage.getItem(cfg.prefsKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          if (cfg.modes.includes(parsed.mode)) mode = parsed.mode;
          if (Number.isFinite(Number(parsed.volume))) volume = Math.max(0, Math.min(100, Number(parsed.volume)));
          if (typeof parsed.muted === "boolean") muted = parsed.muted;
          if (typeof parsed.userPaused === "boolean") userPaused = parsed.userPaused;
        }
      }
    } catch (_) {}

    if (!cfg.modes.includes(mode)) mode = cfg.defaultMode;
    return { mode, volume, muted, userPaused };
  }

  let mounted = false;
  let pendingZoneCall = null;
  let pendingSrcCall = null;
  let pendingSubscribers = [];
  let pendingPulseTarget = null;
  let pendingBarVisible = null;
  let deckApi = null;

  function mountDeck(host) {
    if (mounted || !host) return;
    mounted = true;

    if (!document.getElementById("toastyy-music-deck-style")) {
      const style = document.createElement("style");
      style.id = "toastyy-music-deck-style";
      style.textContent = DECK_CSS;
      document.head.appendChild(style);
    }

    host.innerHTML = `
      <div class="tmd-mobile-bar">
        <button id="toast-mobile-play" type="button" class="tmd-btn" title="Play / Pause Music" aria-label="Play or pause music">▶</button>
        <button id="toast-mobile-toggle" type="button" class="tmd-btn" aria-expanded="false" aria-controls="toast-mobile-panel"><span class="tmd-mobile-dot" aria-hidden="true"></span>Music ▾</button>
      </div>
      <div id="toast-mobile-panel" class="tmd-deck-body">
        <div class="tmd-modes" role="group" aria-label="Music Mode">
          <button id="mode-ambient-btn" type="button" class="tmd-pill is-active">Ambient</button>
          <button id="mode-beats-btn" type="button" class="tmd-pill">Toastyy Beats</button>
        </div>
        <div id="toast-now-playing-box" class="tmd-title-box" title="Loading..."><span id="toast-now-playing">Loading...</span></div>
        <canvas id="toast-eq-canvas" width="52" height="14" aria-hidden="true"></canvas>
        <div class="tmd-controls">
          <button id="toast-prev-btn" type="button" class="tmd-btn" title="Previous">Prev</button>
          <button id="toast-play-toggle" type="button" class="tmd-btn">Play</button>
          <button id="toast-next-btn" type="button" class="tmd-btn" title="Next">Next</button>
          <input id="toast-seek" type="range" min="0" max="100" value="0" step="0.1" aria-label="Seek" />
          <button id="toast-mute-btn" type="button" class="tmd-btn tmd-mute-btn" title="Mute / Unmute Music" aria-label="Mute or unmute music">🔊</button>
          <input id="toast-volume" type="range" min="0" max="100" value="55" step="1" aria-label="Music Volume" />
          <button id="toast-fx-btn" type="button" class="tmd-btn" aria-expanded="false" aria-controls="toast-fx-xy-dropdown">FX</button>
          <button id="toast-list-btn" type="button" class="tmd-btn" aria-expanded="false" aria-controls="toast-music-dropdown">List</button>
          <audio id="toast-audio" preload="metadata" playsinline></audio>
        </div>

        <div id="toast-fx-xy-dropdown" class="tmd-dropdown">
          <div class="tmd-drawer-head">
            <span>X/Y PAD &amp; FX RACK</span>
            <div style="display:flex;gap:5px;">
              <button type="button" id="xy-reset-btn" class="tmd-btn">Reset XY</button>
              <button type="button" id="fx-reset-btn" class="tmd-btn">Flat FX</button>
            </div>
          </div>
          <div class="tmd-fx-combo">
            <div class="tmd-xy-section">
              <div id="xy-pad" class="tmd-xy-pad" role="slider" aria-label="X Speed and Y Tone Pad" tabindex="0">
                <div id="xy-puck" class="tmd-xy-puck"></div>
              </div>
              <div class="tmd-xy-readout">
                <span id="xy-speed-readout">SPD 1.00x</span>
                <span id="xy-tone-readout">TONE 0%</span>
              </div>
            </div>
            <div class="tmd-knob-grid">
              <div class="tmd-knob-slot">
                <div id="knob-hpf" class="tmd-knob-dial" role="slider" tabindex="0" aria-label="High Pass Filter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"></div>
                <span class="tmd-knob-name">HI-PASS</span>
                <span id="val-hpf" class="tmd-knob-val">20Hz</span>
              </div>
              <div class="tmd-knob-slot">
                <div id="knob-lpf" class="tmd-knob-dial" role="slider" tabindex="0" aria-label="Low Pass Filter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="100"></div>
                <span class="tmd-knob-name">LOW-PASS</span>
                <span id="val-lpf" class="tmd-knob-val">20kHz</span>
              </div>
              <div class="tmd-knob-slot">
                <div id="knob-reverb" class="tmd-knob-dial" role="slider" tabindex="0" aria-label="Reverb" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"></div>
                <span class="tmd-knob-name">REVERB</span>
                <span id="val-reverb" class="tmd-knob-val">0%</span>
              </div>
              <div class="tmd-knob-slot">
                <div id="knob-bass" class="tmd-knob-dial" role="slider" tabindex="0" aria-label="Bass Boost" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"></div>
                <span class="tmd-knob-name">BASS</span>
                <span id="val-bass" class="tmd-knob-val">+0.0dB</span>
              </div>
              <div class="tmd-knob-slot">
                <div id="knob-bitcrush" class="tmd-knob-dial" role="slider" tabindex="0" aria-label="Bitcrush" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"></div>
                <span class="tmd-knob-name">CRUSH</span>
                <span id="val-bitcrush" class="tmd-knob-val">0%</span>
              </div>
            </div>
          </div>
        </div>

        <div id="toast-music-dropdown" class="tmd-dropdown">
          <div class="tmd-drawer-head">
            <span id="toast-list-title">AMBIENT TRACKS</span>
            <span id="toast-time-readout" class="tmd-time">0:00 / 0:00</span>
          </div>
          <div class="tmd-track-list" id="toast-track-list"></div>
        </div>
      </div>
    `;

    const mobilePlayBtn = host.querySelector("#toast-mobile-play");
    const mobileToggleBtn = host.querySelector("#toast-mobile-toggle");
    const mobilePanel = host.querySelector("#toast-mobile-panel");
    const audio = host.querySelector("#toast-audio");
    const playBtn = host.querySelector("#toast-play-toggle");
    const prevBtn = host.querySelector("#toast-prev-btn");
    const nextBtn = host.querySelector("#toast-next-btn");
    const muteBtn = host.querySelector("#toast-mute-btn");
    const fxBtn = host.querySelector("#toast-fx-btn");
    const listBtn = host.querySelector("#toast-list-btn");
    const modesGroup = host.querySelector(".tmd-modes");
    const modeAmbientBtn = host.querySelector("#mode-ambient-btn");
    const modeBeatsBtn = host.querySelector("#mode-beats-btn");
    const fxXyDropdown = host.querySelector("#toast-fx-xy-dropdown");
    const listDropdown = host.querySelector("#toast-music-dropdown");
    const listTitle = host.querySelector("#toast-list-title");
    const listEl = host.querySelector("#toast-track-list");
    const nowPlayingBox = host.querySelector("#toast-now-playing-box");
    const nowPlaying = host.querySelector("#toast-now-playing");
    const timeReadout = host.querySelector("#toast-time-readout");
    const seek = host.querySelector("#toast-seek");
    const volSlider = host.querySelector("#toast-volume");
    const eqCanvas = host.querySelector("#toast-eq-canvas");

    const cfg = getConfig();
    const prefs = loadPrefs(cfg);
    const banks = {
      ambient: cfg.modes.includes("ambient") ? buildAmbientBank(cfg) : [],
      beats: cfg.modes.includes("beats") ? buildBeatsBank() : []
    };

    if (modesGroup && cfg.modes.length <= 1) {
      modesGroup.classList.add("is-hidden");
    }

    const state = {
      mode: prefs.mode,
      volume: prefs.volume,
      muted: prefs.muted,
      userPaused: prefs.userPaused,
      index: { ambient: 0, beats: 0 },
      activeZoneId: (pendingZoneCall && pendingZoneCall.zoneId) || (banks.ambient[0] && banks.ambient[0].zoneId) || "pier",
      hasGesture: false,
      pausedForTab: false,
      loadedKey: ""
    };

    let xyNormX = 0;
    let xyNormY = 0;
    let draggingXY = false;
    let suppressDocClickUntil = 0;
    let barVisible = true;
    let customPulseTarget = null;
    const listeners = new Set();

    function emitState(event = "update", detail = null) {
      for (const fn of listeners) {
        try { fn(event, detail); } catch (_) {}
      }
    }

    function sendAudioPulse(sample) {
      if (typeof customPulseTarget === "function") {
        try { customPulseTarget(sample); } catch (_) {}
        return;
      }
      if (window.ToastyyFX && typeof window.ToastyyFX.setAudioPulse === "function") {
        window.ToastyyFX.setAudioPulse(sample);
      }
    }

    function savePrefs() {
      try {
        localStorage.setItem(cfg.prefsKey, JSON.stringify({
          mode: state.mode,
          volume: state.volume,
          muted: state.muted,
          userPaused: state.userPaused
        }));
      } catch (_) {}
    }

    function activeBank() {
      return banks[state.mode] || banks.beats || banks.ambient;
    }

    function isFxOff() {
      if (document.documentElement.dataset.fx) {
        return document.documentElement.dataset.fx === "off";
      }
      return Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    }

    const BITCRUSH_WORKLET_CODE = `
      class ToastyyBitcrusher extends AudioWorkletProcessor {
        static get parameterDescriptors() {
          return [{ name: "amount", defaultValue: 0, minValue: 0, maxValue: 1, automationRate: "k-rate" }];
        }
        constructor() {
          super();
          this._phase = 0;
          this._last = [];
        }
        process(inputs, outputs, parameters) {
          const input = inputs[0];
          const output = outputs[0];
          if (!input || !output || !output.length) return true;
          const inCh = input.length;
          if (!inCh) return true;
          const outCh = output.length;
          const amt = parameters.amount[0];
          if (amt <= 0.001) {
            for (let c = 0; c < outCh; c++) {
              const src = input[Math.min(c, inCh - 1)];
              if (src) output[c].set(src);
            }
            return true;
          }
          const bits = 12 - Math.pow(amt, 0.72) * 9.5;
          const step = Math.pow(0.5, bits - 1);
          const normFreq = Math.max(0.045, Math.pow(1 - amt * 0.88, 2.3));
          const wet = Math.min(1, amt * 8);
          const dry = 1 - wet;
          const len = output[0].length;
          for (let i = 0; i < len; i++) {
            this._phase += normFreq;
            const hold = this._phase >= 1.0;
            if (hold) this._phase -= 1.0;
            for (let c = 0; c < outCh; c++) {
              const s = input[Math.min(c, inCh - 1)][i];
              if (hold) {
                this._last[c] = step * Math.floor(s / step + 0.5);
              }
              output[c][i] = dry * s + wet * (this._last[c] || 0);
            }
          }
          return true;
        }
      }
      registerProcessor("toastyy-bitcrusher", ToastyyBitcrusher);
    `;

    function computeIsMobileDeck() {
      return Boolean(
        (window.ToastyyFX && typeof window.ToastyyFX.isMobile === "function" && window.ToastyyFX.isMobile()) ||
        window.innerWidth <= 768
      );
    }
    let cachedIsMobileDeck = computeIsMobileDeck();
    const isMobileDeck = () => cachedIsMobileDeck;

    function makeBitcrushCurve(amt) {
      if (amt <= 0.001) return null;
      const n = isMobileDeck() ? 1024 : 4096;
      const curve = new Float32Array(n);
      const bits = 10 - Math.pow(amt, 0.75) * 7.5;
      const levels = Math.max(2, Math.pow(2, bits - 1));
      const wet = Math.min(1, amt * 6);
      const dry = 1 - wet;
      for (let i = 0; i < n; i++) {
        const x = (i * 2) / (n - 1) - 1;
        const q = Math.round(x * levels) / levels;
        curve[i] = dry * x + wet * q;
      }
      return curve;
    }

    // Web Audio FX + Master Gain (essential on iOS where HTMLAudioElement.volume is read-only)
    // Performance: ConvolverNode (reverb) & Bitcrush AudioWorklet are lazy-created and bypassed when at 0%
    // so mobile devices pay ZERO idle DSP overhead during normal playback.
    const meter = {
      actx: null,
      analyser: null,
      freqData: null,
      timeData: null,
      sourceNode: null,
      hpfNode: null,
      lpfNode: null,
      bassNode: null,
      crushIn: null,
      crushOut: null,
      crushShaper: null,
      crushWorklet: null,
      crushWorkletReady: false,
      crushWorkletLoading: false,
      crushRoute: "bypass", // "bypass" | "shaper" | "worklet"
      lastShaperPct: -1,
      dryGain: null,
      wetGain: null,
      masterGain: null,
      convolverNode: null,
      reverbConnected: false,
      fxParams: { hpf: 0, lpf: 1, reverb: 0, bass: 0, bitcrush: 0 },
      lastAppliedFx: { hpfFreq: -1, lpfFreq: -1, bassDb: -1, revMix: -1, crushAmt: -1 },

      createReverbBuffer(actx) {
        const sr = actx.sampleRate;
        const durSec = isMobileDeck() ? 0.95 : 1.8;
        const len = Math.floor(sr * durSec);
        const buf = actx.createBuffer(2, len, sr);
        for (let ch = 0; ch < 2; ch++) {
          const data = buf.getChannelData(ch);
          for (let i = 0; i < len; i++) {
            const decay = Math.pow(1 - i / len, 2.1);
            data[i] = ((Math.random() * 2 - 1) * 0.7 + Math.sin(i * 0.03) * 0.15) * decay;
          }
        }
        return buf;
      },

      setReverbConnected(shouldConnect) {
        if (!this.actx || !this.crushOut || !this.wetGain || !this.analyser) return;
        if (shouldConnect && !this.reverbConnected) {
          if (!this.convolverNode) {
            this.convolverNode = this.actx.createConvolver();
            this.convolverNode.buffer = this.createReverbBuffer(this.actx);
          }
          try {
            this.crushOut.connect(this.convolverNode);
            this.convolverNode.connect(this.wetGain);
            this.wetGain.connect(this.analyser);
            this.reverbConnected = true;
          } catch (_) {}
        } else if (!shouldConnect && this.reverbConnected) {
          try { this.crushOut.disconnect(this.convolverNode); } catch (_) {}
          try { this.convolverNode.disconnect(this.wetGain); } catch (_) {}
          try { this.wetGain.disconnect(this.analyser); } catch (_) {}
          this.reverbConnected = false;
        }
      },

      setCrushRoute(mode) {
        if (!this.crushIn || !this.crushOut || this.crushRoute === mode) return;
        try { this.crushIn.disconnect(); } catch (_) {}
        if (this.crushShaper) { try { this.crushShaper.disconnect(); } catch (_) {} }
        if (this.crushWorklet) { try { this.crushWorklet.disconnect(); } catch (_) {} }

        if (mode === "worklet" && this.crushWorklet) {
          this.crushIn.connect(this.crushWorklet);
          this.crushWorklet.connect(this.crushOut);
          this.crushRoute = "worklet";
        } else if (mode === "shaper" && this.crushShaper) {
          this.crushIn.connect(this.crushShaper);
          this.crushShaper.connect(this.crushOut);
          this.crushRoute = "shaper";
        } else {
          this.crushIn.connect(this.crushOut);
          this.crushRoute = "bypass";
        }
      },

      initBitcrushWorklet() {
        if (this.crushWorkletReady || this.crushWorkletLoading) return;
        if (!this.actx || !this.actx.audioWorklet || typeof AudioWorkletNode === "undefined") return;
        if (typeof Blob === "undefined" || typeof URL === "undefined" || !URL.createObjectURL) return;
        this.crushWorkletLoading = true;
        let blobUrl = "";
        try {
          blobUrl = URL.createObjectURL(new Blob([BITCRUSH_WORKLET_CODE], { type: "application/javascript" }));
          this.actx.audioWorklet.addModule(blobUrl).then(() => {
            try { URL.revokeObjectURL(blobUrl); } catch (_) {}
            if (!this.actx || !this.crushIn || !this.crushOut) return;
            try {
              const node = new AudioWorkletNode(this.actx, "toastyy-bitcrusher");
              this.crushWorklet = node;
              this.crushWorkletReady = true;
              this.applyFxToNodes(true);
            } catch (_) {}
          }).catch(() => {
            try { URL.revokeObjectURL(blobUrl); } catch (_) {}
          });
        } catch (_) {
          if (blobUrl) {
            try { URL.revokeObjectURL(blobUrl); } catch (_) {}
          }
        }
      },

      applyFxToNodes(force = false) {
        if (!this.actx || !this.hpfNode || !this.lpfNode || !this.bassNode || !this.dryGain || !this.wetGain) return;
        const now = this.actx.currentTime;
        const prev = this.lastAppliedFx;
        const hpfFreq = 20 * Math.pow(2500 / 20, this.fxParams.hpf);
        const lpfFreq = 200 * Math.pow(20000 / 200, this.fxParams.lpf);
        const bassDb = this.fxParams.bass * 14;
        const revMix = this.fxParams.reverb * 0.75;
        const crushAmt = this.fxParams.bitcrush || 0;

        if (force || Math.abs(hpfFreq - prev.hpfFreq) > 0.15) {
          prev.hpfFreq = hpfFreq;
          this.hpfNode.frequency.setTargetAtTime(hpfFreq, now, 0.015);
        }
        if (force || Math.abs(lpfFreq - prev.lpfFreq) > 0.5) {
          prev.lpfFreq = lpfFreq;
          this.lpfNode.frequency.setTargetAtTime(lpfFreq, now, 0.015);
        }
        if (force || Math.abs(bassDb - prev.bassDb) > 0.02) {
          prev.bassDb = bassDb;
          this.bassNode.gain.setTargetAtTime(bassDb, now, 0.015);
        }

        if (force || Math.abs(revMix - prev.revMix) > 0.001) {
          prev.revMix = revMix;
          if (revMix > 0.004) {
            this.setReverbConnected(true);
            this.wetGain.gain.setTargetAtTime(revMix, now, 0.015);
            this.dryGain.gain.setTargetAtTime(1 - revMix * 0.15, now, 0.015);
          } else {
            this.wetGain.gain.setTargetAtTime(0, now, 0.015);
            this.dryGain.gain.setTargetAtTime(1, now, 0.015);
            this.setReverbConnected(false);
          }
        }

        if (force || Math.abs(crushAmt - prev.crushAmt) > 0.001) {
          prev.crushAmt = crushAmt;
          if (crushAmt <= 0.005) {
            this.setCrushRoute("bypass");
            this.lastShaperPct = 0;
          } else {
            if (!this.crushWorkletReady && !this.crushWorkletLoading) {
              this.initBitcrushWorklet();
            }
            if (this.crushWorkletReady && this.crushWorklet) {
              this.setCrushRoute("worklet");
              const p = this.crushWorklet.parameters && this.crushWorklet.parameters.get("amount");
              if (p) p.setTargetAtTime(crushAmt, now, 0.015);
            } else if (this.crushShaper) {
              this.setCrushRoute("shaper");
              const pct = Math.round(crushAmt * 100);
              if (pct !== this.lastShaperPct) {
                this.lastShaperPct = pct;
                this.crushShaper.curve = makeBitcrushCurve(crushAmt);
              }
            }
          }
        }
      },

      applyMasterGain(gainVal, instant = false) {
        if (!this.actx || !this.masterGain) return;
        const clamped = Math.max(0, Math.min(1, Number(gainVal) || 0));
        const now = this.actx.currentTime;
        if (instant) {
          this.masterGain.gain.cancelScheduledValues(now);
          this.masterGain.gain.setValueAtTime(clamped, now);
        } else {
          this.masterGain.gain.setTargetAtTime(clamped, now, 0.015);
        }
      },

      setFxParam(key, normVal) {
        this.fxParams[key] = Math.max(0, Math.min(1, Number(normVal) || 0));
        if (this.sourceNode) {
          if (this.actx && this.actx.state === "suspended") this.actx.resume().catch(() => {});
          this.applyFxToNodes();
        }
      },

      ensureGraph() {
        if (window.location.protocol === "file:") return false;
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return false;
        try {
          if (!this.actx) this.actx = new AudioCtx();
          if (!this.sourceNode) {
            this.sourceNode = this.actx.createMediaElementSource(audio);
            this.hpfNode = this.actx.createBiquadFilter();
            this.hpfNode.type = "highpass";
            this.hpfNode.Q.value = 0.7;

            this.lpfNode = this.actx.createBiquadFilter();
            this.lpfNode.type = "lowpass";
            this.lpfNode.Q.value = 0.7;

            this.bassNode = this.actx.createBiquadFilter();
            this.bassNode.type = "lowshelf";
            this.bassNode.frequency.value = 115;

            this.crushIn = this.actx.createGain();
            this.crushOut = this.actx.createGain();
            this.crushShaper = this.actx.createWaveShaper();
            this.crushShaper.oversample = "none";
            this.crushShaper.curve = null;

            this.dryGain = this.actx.createGain();
            this.wetGain = this.actx.createGain();
            this.wetGain.gain.value = 0;

            this.analyser = this.actx.createAnalyser();
            this.analyser.fftSize = isMobileDeck() ? 512 : 1024;
            this.analyser.smoothingTimeConstant = 0.16;
            this.freqData = new Uint8Array(this.analyser.frequencyBinCount);
            this.timeData = new Uint8Array(this.analyser.fftSize);

            this.masterGain = this.actx.createGain();

            this.sourceNode.connect(this.hpfNode);
            this.hpfNode.connect(this.lpfNode);
            this.lpfNode.connect(this.bassNode);
            this.bassNode.connect(this.crushIn);
            this.crushIn.connect(this.crushOut);
            this.crushRoute = "bypass";

            this.crushOut.connect(this.dryGain);
            this.dryGain.connect(this.analyser);

            this.analyser.connect(this.masterGain);
            this.masterGain.connect(this.actx.destination);

            this.applyFxToNodes(true);
            applyOutputGain(true);
          }
          if (this.actx && this.actx.state === "suspended") {
            this.actx.resume().catch(() => {});
          }
          return true;
        } catch (_) {
          return false;
        }
      }
    };

    function applyOutputGain(instant = false) {
      const effective = state.muted || state.volume <= 0 ? 0 : state.volume / 100;
      audio.muted = effective <= 0.0005;
      if (meter.sourceNode && meter.masterGain) {
        try { audio.volume = 1; } catch (_) {}
        meter.applyMasterGain(effective, instant);
      } else {
        try { audio.volume = effective; } catch (_) {}
      }

      if (muteBtn) {
        muteBtn.textContent = effective <= 0.0005 ? "🔇" : "🔊";
        muteBtn.setAttribute("aria-pressed", String(effective <= 0.0005));
      }
      if (volSlider && Number(volSlider.value) !== state.volume) {
        volSlider.value = String(state.volume);
      }
      syncPlayButtonsUI();
      emitState("volume");
    }

    function updateModePills() {
      const isBeats = state.mode === "beats";
      modeAmbientBtn.classList.toggle("is-active", !isBeats);
      modeBeatsBtn.classList.toggle("is-active", isBeats);
      listTitle.textContent = isBeats ? "TOASTYY BEATS" : "AMBIENT TRACKS";
    }

    function setMobileOpen(open) {
      host.classList.toggle("mobile-open", Boolean(open));
      if (mobileToggleBtn) mobileToggleBtn.setAttribute("aria-expanded", String(Boolean(open)));
      if (open) {
        requestAnimationFrame(() => {
          updatePillMarquee();
          if (fxXyDropdown.classList.contains("open")) {
            invalidateXYMetrics();
            syncDeckXYUI(true);
          }
          syncEqLoop();
        });
      } else {
        if (draggingXY) endXYDrag();
        fxXyDropdown.classList.remove("open");
        listDropdown.classList.remove("open");
        fxBtn.setAttribute("aria-expanded", "false");
        listBtn.setAttribute("aria-expanded", "false");
        clearRowMarquee();
      }
    }

    function syncPlayButtonsUI() {
      const playing = !audio.paused;
      playBtn.textContent = playing ? "Pause" : "Play";
      if (mobilePlayBtn) mobilePlayBtn.textContent = playing ? "❚❚" : "▶";
      host.classList.toggle("is-playing", playing && !state.muted && state.volume > 0);
    }

    function closeAllDropdowns() {
      if (draggingXY) endXYDrag();
      fxXyDropdown.classList.remove("open");
      listDropdown.classList.remove("open");
      fxBtn.setAttribute("aria-expanded", "false");
      listBtn.setAttribute("aria-expanded", "false");
      if (window.innerWidth <= 768) {
        host.classList.remove("mobile-open");
        if (mobileToggleBtn) mobileToggleBtn.setAttribute("aria-expanded", "false");
      }
      clearRowMarquee();
    }

    function fmtTime(sec) {
      if (!Number.isFinite(sec) || sec < 0) return "0:00";
      const m = Math.floor(sec / 60);
      const s = Math.floor(sec % 60);
      return `${m}:${String(s).padStart(2, "0")}`;
    }

    // ---------- 8fps (125ms) Marquee for Now-Playing + Dropdown Track Rows (matches toastyy.art) ----------
    let pillScrollOffset = 0;
    let pillPauseTicks = 8;
    let pillShouldScroll = false;
    let pillMaxTravel = 0;

    let activeMarqueeRow = null;
    let activeMarqueeInner = null;
    let rowScrollOffset = 0;
    let rowPauseTicks = 6;
    let rowShouldScroll = false;
    let rowMaxTravel = 0;

    function clearRowMarquee() {
      if (activeMarqueeInner) {
        activeMarqueeInner.style.transform = "translate3d(0px, 0, 0)";
      }
      activeMarqueeRow = null;
      activeMarqueeInner = null;
      rowScrollOffset = 0;
      rowPauseTicks = 6;
      rowShouldScroll = false;
      rowMaxTravel = 0;
    }

    function startRowMarquee(row, inner) {
      if (activeMarqueeInner && activeMarqueeInner !== inner) {
        activeMarqueeInner.style.transform = "translate3d(0px, 0, 0)";
      }
      activeMarqueeRow = row;
      activeMarqueeInner = inner;
      rowScrollOffset = 0;
      rowPauseTicks = 6;
      const avail = Math.max(0, row.clientWidth - 18);
      rowMaxTravel = Math.max(0, inner.scrollWidth - avail);
      rowShouldScroll = rowMaxTravel > 1;
      inner.style.transform = "translate3d(0px, 0, 0)";
    }

    function updatePillMarquee() {
      nowPlaying.style.transform = "translate3d(0px, 0, 0)";
      pillScrollOffset = 0;
      pillPauseTicks = 8;
      const avail = Math.max(0, nowPlayingBox.clientWidth - 12);
      pillMaxTravel = Math.max(0, nowPlaying.scrollWidth - avail);
      pillShouldScroll = pillMaxTravel > 1;
    }

    // Single lightweight 8fps (125ms) tick driving both now-playing & active/hovered track row (zero layout reads)
    setInterval(() => {
      if (document.hidden || !barVisible) return;
      if (draggingXY && isMobileDeck()) return;
      if (window.innerWidth <= 768 && !host.classList.contains("mobile-open")) return;

      if (pillShouldScroll) {
        if (pillPauseTicks > 0) {
          pillPauseTicks--;
        } else if (pillMaxTravel <= 0) {
          pillShouldScroll = false;
          nowPlaying.style.transform = "translate3d(0px, 0, 0)";
        } else {
          pillScrollOffset += 4;
          if (pillScrollOffset >= pillMaxTravel + 16) {
            pillScrollOffset = 0;
            pillPauseTicks = 10;
          }
          nowPlaying.style.transform = `translate3d(${-pillScrollOffset}px, 0, 0)`;
        }
      }

      if (rowShouldScroll && activeMarqueeRow && activeMarqueeInner && activeMarqueeRow.isConnected && listDropdown.classList.contains("open")) {
        if (rowPauseTicks > 0) {
          rowPauseTicks--;
        } else if (rowMaxTravel <= 0) {
          rowShouldScroll = false;
          activeMarqueeInner.style.transform = "translate3d(0px, 0, 0)";
        } else {
          rowScrollOffset += 4;
          if (rowScrollOffset >= rowMaxTravel + 16) {
            rowScrollOffset = 0;
            rowPauseTicks = 8;
          }
          activeMarqueeInner.style.transform = `translate3d(${-rowScrollOffset}px, 0, 0)`;
        }
      }
    }, 125);

    const handleDeckResize = () => {
      cachedIsMobileDeck = computeIsMobileDeck();
      invalidateXYMetrics();
      if (window.innerWidth > 768 && host.classList.contains("mobile-open")) {
        host.classList.remove("mobile-open");
        if (mobileToggleBtn) mobileToggleBtn.setAttribute("aria-expanded", "false");
      }
      updatePillMarquee();
      if (activeMarqueeRow && activeMarqueeInner && listDropdown.classList.contains("open")) {
        startRowMarquee(activeMarqueeRow, activeMarqueeInner);
      }
      if (barVisible && fxXyDropdown.classList.contains("open")) {
        syncDeckXYUI(true);
      }
    };
    window.addEventListener("resize", handleDeckResize);
    window.addEventListener("orientationchange", handleDeckResize);

    function renderList() {
      clearRowMarquee();
      const bank = activeBank();
      const curIdx = state.index[state.mode] || 0;
      const frag = document.createDocumentFragment();
      let activeBtn = null;
      let activeInner = null;

      bank.forEach((track, i) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "tmd-track-item" + (i === curIdx ? " active" : "");
        btn.title = track.label;

        const inner = document.createElement("span");
        inner.className = "tmd-track-item-inner";
        inner.textContent = `${i + 1}. ${track.label}`;
        btn.appendChild(inner);

        if (i === curIdx) {
          activeBtn = btn;
          activeInner = inner;
        }

        btn.addEventListener("mouseenter", () => startRowMarquee(btn, inner));
        btn.addEventListener("focus", () => startRowMarquee(btn, inner));
        btn.addEventListener("mouseleave", () => {
          if (activeMarqueeRow === btn) {
            if (activeBtn && activeInner && activeBtn !== btn) {
              startRowMarquee(activeBtn, activeInner);
            } else {
              clearRowMarquee();
            }
          }
        });
        btn.addEventListener("blur", () => {
          if (activeMarqueeRow === btn) clearRowMarquee();
        });
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          state.hasGesture = true;
          state.userPaused = false;
          if (state.muted) {
            state.muted = false;
            if (state.volume <= 0) state.volume = 50;
            applyOutputGain(true);
          }
          selectTrack(i, true);
          savePrefs();
        });
        frag.appendChild(btn);
      });

      listEl.replaceChildren(frag);

      // Start scrolling the currently active track row automatically if it overflows
      if (activeBtn && activeInner) {
        requestAnimationFrame(() => {
          if (listDropdown.classList.contains("open")) {
            startRowMarquee(activeBtn, activeInner);
          }
        });
      }
    }

    function playCurrent() {
      if (document.hidden) {
        state.pausedForTab = true;
        return;
      }
      meter.ensureGraph();
      applyOutputGain(false);
      commitPlaybackRate(computeTargetRate(xyNormX), true);

      const p = audio.play();
      if (p && typeof p.then === "function") {
        p.then(() => {
          syncPlayButtonsUI();
          syncEqLoop();
        }).catch(() => {
          syncPlayButtonsUI();
        });
      }
    }

    function selectTrack(index, autoplay) {
      const bank = activeBank();
      if (!bank.length) return;
      const normIdx = ((index % bank.length) + bank.length) % bank.length;
      state.index[state.mode] = normIdx;
      const track = bank[normIdx];
      const key = `${state.mode}:${track.src}`;

      if (state.loadedKey !== key) {
        state.loadedKey = key;
        audio.pause();
        audio.src = track.src;
        audio.currentTime = 0;
        seek.value = 0;
        timeReadout.textContent = "0:00 / 0:00";
      }

      nowPlaying.textContent = track.label;
      nowPlayingBox.title = track.label;
      requestAnimationFrame(updatePillMarquee);
      if (listDropdown.classList.contains("open")) renderList();

      if (autoplay) {
        playCurrent();
      } else {
        syncPlayButtonsUI();
      }
      emitState("track");
    }

    function pickAmbientIndexForZone(zoneId, { avoidCurrent = false } = {}) {
      const bank = banks.ambient;
      const matches = [];
      for (let i = 0; i < bank.length; i++) {
        if (bank[i].zoneId === zoneId) matches.push(i);
      }
      if (!matches.length) return 0;
      if (!avoidCurrent) return matches[0];
      const curIdx = state.index.ambient;
      const pool = matches.length > 1
        ? matches.filter((i) => i !== curIdx)
        : matches;
      const chosen = pool.length ? pool : matches;
      return chosen[0];
    }

    function switchMode(nextMode, { autoplay = true } = {}) {
      if (!cfg.modes.includes(nextMode)) return;
      state.hasGesture = true;
      const changed = state.mode !== nextMode;
      state.mode = nextMode;
      state.userPaused = false;
      if (autoplay && state.muted) {
        state.muted = false;
        if (state.volume <= 0) state.volume = 50;
        applyOutputGain(true);
      }
      updateModePills();

      if (nextMode === "ambient") {
        const curTrack = banks.ambient[state.index.ambient];
        if (!curTrack) {
          state.index.ambient = pickAmbientIndexForZone(state.activeZoneId);
        }
      }

      if (changed || !audio.src) {
        selectTrack(state.index[state.mode], autoplay);
      } else if (autoplay && audio.paused) {
        playCurrent();
      }
      if (listDropdown.classList.contains("open")) renderList();
      savePrefs();
      emitState("mode");
    }

    function refreshAmbientBank(newTracks) {
      if (!cfg.modes.includes("ambient")) return;
      const prevSrc = banks.ambient[state.index.ambient] ? normalizeTrackKey(banks.ambient[state.index.ambient].src) : null;
      if (Array.isArray(newTracks) && newTracks.length) {
        banks.ambient = newTracks.map((item) => ({
          src: resolveMusicSrc(item.src),
          label: item.label || prettifyTrackName(item.src),
          zoneId: item.zoneId !== undefined ? item.zoneId : "default",
          zoneName: item.zoneName || ""
        }));
      } else {
        banks.ambient = buildAmbientBank(cfg);
      }
      const keptIdx = prevSrc ? banks.ambient.findIndex((t) => normalizeTrackKey(t.src) === prevSrc) : -1;
      state.index.ambient = keptIdx >= 0 ? keptIdx : 0;
      if (listDropdown.classList.contains("open") && state.mode === "ambient") {
        renderList();
      }
      emitState("bank");
    }

    function selectTrackBySrc(src, { mode = "ambient", autoplay = false, force = false } = {}) {
      if (!cfg.modes.includes(mode)) return false;
      const bank = banks[mode] || [];
      const targetKey = normalizeTrackKey(src);
      const idx = bank.findIndex((t) => normalizeTrackKey(t.src) === targetKey);
      if (idx < 0) return false;
      // Never interrupt an already-playing song on passive game boot calls
      if (!audio.paused && !autoplay && !force) {
        if (state.mode !== mode) state.index[mode] = idx;
        return true;
      }
      state.index[mode] = idx;
      if (state.mode !== mode) return true;
      const shouldPlay = autoplay && state.hasGesture && !state.userPaused && !state.muted && !document.hidden;
      selectTrack(idx, shouldPlay);
      return true;
    }

    function onZoneChange(zoneId, { forceNewTrack = false, isTravel = false } = {}) {
      if (!cfg.modes.includes("ambient")) return;
      state.activeZoneId = zoneId || (banks.ambient[0] && banks.ambient[0].zoneId) || "pier";
      const curTrack = banks.ambient[state.index.ambient];
      const sameZone = curTrack && curTrack.zoneId === state.activeZoneId;

      if (state.mode !== "ambient") {
        if (!sameZone) state.index.ambient = pickAmbientIndexForZone(state.activeZoneId);
        return;
      }

      // If another track is already playing (e.g. carried over from Pete's Pretzels or Home),
      // don't interrupt it unless the player explicitly traveled to a new zone.
      if (!audio.paused && !forceNewTrack && !isTravel) {
        return;
      }

      if (sameZone && !forceNewTrack && state.loadedKey) {
        if (state.hasGesture && !state.userPaused && !state.muted && audio.paused && !document.hidden) {
          playCurrent();
        }
        return;
      }

      const nextIdx = pickAmbientIndexForZone(state.activeZoneId, { avoidCurrent: forceNewTrack });
      const shouldPlay = state.hasGesture && !state.userPaused && !state.muted && !document.hidden;
      selectTrack(nextIdx, shouldPlay);
    }

    function onUserGesture() {
      state.hasGesture = true;
      if (meter.actx && meter.actx.state === "suspended") {
        meter.actx.resume().catch(() => {});
      }
      if (cfg.autoPlayOnFirstGesture && !state.userPaused && !state.muted && audio.paused && !document.hidden) {
        if (!audio.src) selectTrack(state.index[state.mode], true);
        else playCurrent();
      }
    }

    function readMeter() {
      if (audio.paused) {
        return { bassHit: 0, loudness: 0, playing: false };
      }
      const vol = state.muted || state.volume <= 0 ? 0 : state.volume / 100;
      if (vol <= 0.001) {
        return { bassHit: 0, loudness: 0, playing: true };
      }
      if (meter.analyser && meter.freqData && meter.timeData && meter.actx && meter.actx.state === "running") {
        meter.analyser.getByteFrequencyData(meter.freqData);
        meter.analyser.getByteTimeDomainData(meter.timeData);

        const bassBins = Math.max(3, Math.floor(meter.freqData.length * 0.07));
        let bassSum = 0;
        for (let i = 0; i < bassBins; i++) bassSum += meter.freqData[i];
        const rawBass = bassSum / (bassBins * 255);
        const bassThreshold = 0.42;
        const gatedBass = rawBass > bassThreshold
          ? Math.min(1, (rawBass - bassThreshold) / (1 - bassThreshold))
          : 0;
        const bassHit = Math.pow(gatedBass, 1.4) * vol;

        let sqSum = 0;
        for (let i = 0; i < meter.timeData.length; i++) {
          const centered = (meter.timeData[i] - 128) / 128;
          sqSum += centered * centered;
        }
        const rms = Math.sqrt(sqSum / meter.timeData.length);
        const loudness = Math.min(1, rms * 2.6) * vol;

        return { bassHit, loudness, playing: true };
      }
      return { bassHit: 0, loudness: 0, playing: true };
    }

    function getBassLevel() {
      if (audio.paused || state.muted || state.volume <= 0) return 0;
      if (!meter.analyser || !meter.freqData || !meter.actx || meter.actx.state !== "running") return 0;
      try {
        meter.analyser.getByteFrequencyData(meter.freqData);
        let sum = 0;
        const bins = Math.min(16, meter.freqData.length);
        for (let i = 0; i < bins; i++) sum += meter.freqData[i];
        const norm = sum / (bins * 255);
        return Math.max(0, Math.min(1, (norm - 0.18) * 1.45));
      } catch (_) {
        return 0;
      }
    }

    function setVolume(pct) {
      const clamped = Math.max(0, Math.min(100, Math.round(Number(pct) || 0)));
      state.volume = clamped;
      if (clamped > 0 && state.muted) state.muted = false;
      applyOutputGain(false);
      savePrefs();
    }

    function toggleMute() {
      state.muted = !state.muted;
      if (!state.muted && state.volume <= 0) state.volume = 50;
      applyOutputGain(true);
      savePrefs();
    }

    // Bind controls
    modeAmbientBtn.addEventListener("click", (e) => { e.stopPropagation(); switchMode("ambient", { autoplay: true }); });
    modeBeatsBtn.addEventListener("click", (e) => { e.stopPropagation(); switchMode("beats", { autoplay: true }); });

    function togglePlayPause(e) {
      if (e) e.stopPropagation();
      state.hasGesture = true;
      if (!audio.src) selectTrack(state.index[state.mode], false);
      if (audio.paused) {
        state.userPaused = false;
        if (state.muted) {
          state.muted = false;
          if (state.volume <= 0) state.volume = 50;
          applyOutputGain(true);
        }
        playCurrent();
      } else {
        state.userPaused = true;
        audio.pause();
        syncPlayButtonsUI();
      }
      savePrefs();
    }

    playBtn.addEventListener("click", togglePlayPause);
    if (mobilePlayBtn) mobilePlayBtn.addEventListener("click", togglePlayPause);
    if (mobileToggleBtn) {
      mobileToggleBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        setMobileOpen(!host.classList.contains("mobile-open"));
      });
    }
    if (mobilePanel) {
      mobilePanel.addEventListener("click", (e) => e.stopPropagation());
    }

    prevBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      state.hasGesture = true;
      selectTrack((state.index[state.mode] || 0) - 1, !audio.paused && !state.userPaused);
    });

    nextBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      state.hasGesture = true;
      selectTrack((state.index[state.mode] || 0) + 1, !audio.paused && !state.userPaused);
    });

    muteBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      state.hasGesture = true;
      toggleMute();
    });

    volSlider.addEventListener("input", (e) => {
      state.hasGesture = true;
      setVolume(e.target.value);
    });

    seek.addEventListener("input", () => {
      if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
      audio.currentTime = (Number(seek.value) / 100) * audio.duration;
    });

    audio.addEventListener("play", () => { syncPlayButtonsUI(); syncEqLoop(); emitState("play"); });
    audio.addEventListener("pause", () => { syncPlayButtonsUI(); syncEqLoop(); emitState("pause"); });
    audio.addEventListener("timeupdate", () => {
      if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
      seek.value = (audio.currentTime / audio.duration) * 100;
      timeReadout.textContent = `${fmtTime(audio.currentTime)} / ${fmtTime(audio.duration)}`;
      emitState("time");
    });
    audio.addEventListener("ended", () => {
      if (state.mode === "ambient") {
        const bank = banks.ambient;
        const zoneMatches = bank.filter((t) => t.zoneId === state.activeZoneId);
        if (zoneMatches.length > 1) {
          const nextIdx = pickAmbientIndexForZone(state.activeZoneId, { avoidCurrent: true });
          selectTrack(nextIdx, !state.userPaused);
        } else if (bank.length === 1) {
          audio.currentTime = 0;
          if (!state.userPaused) playCurrent();
        } else {
          selectTrack((state.index.ambient || 0) + 1, !state.userPaused);
        }
      } else {
        selectTrack((state.index.beats || 0) + 1, !state.userPaused);
      }
    });

    // Tab visibility pause/resume
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        if (!audio.paused) {
          state.pausedForTab = true;
          audio.pause();
        }
        if (meter.actx && meter.actx.state === "running") meter.actx.suspend().catch(() => {});
      } else {
        if (meter.actx && meter.actx.state === "suspended") meter.actx.resume().catch(() => {});
        if (state.pausedForTab) {
          state.pausedForTab = false;
          if (!state.userPaused && !state.muted) playCurrent();
        }
      }
      syncEqLoop();
    });

    // First gesture unlock
    const handleFirstGesture = (e) => {
      if (host.contains(e.target)) return;
      onUserGesture();
      window.removeEventListener("pointerdown", handleFirstGesture);
      window.removeEventListener("keydown", handleFirstGesture);
    };
    window.addEventListener("pointerdown", handleFirstGesture, { passive: true });
    window.addEventListener("keydown", handleFirstGesture, { passive: true });

    // XY Pad (rAF-coalesced compositor transforms + apply-on-release playbackRate on mobile)
    const xyPad = host.querySelector("#xy-pad");
    const xyPuck = host.querySelector("#xy-puck");
    const xyResetBtn = host.querySelector("#xy-reset-btn");
    const xySpeedReadout = host.querySelector("#xy-speed-readout");
    const xyToneReadout = host.querySelector("#xy-tone-readout");

    let xyRect = null;
    let xyHalfW = 0;
    let xyHalfH = 0;
    let xyActivePointerId = null;
    let xyRafId = 0;
    let xyPendingClientX = 0;
    let xyPendingClientY = 0;
    let xyHasPendingMove = false;
    let deckXYDirty = false;
    let lastPuckTransform = "";
    let lastSpeedText = "";
    let lastToneText = "";
    let lastAppliedRate = 1;
    let lastRateApplyMs = 0;
    let pendingRateTimer = 0;

    function invalidateXYMetrics() {
      xyRect = null;
      xyHalfW = 0;
      xyHalfH = 0;
    }

    function cacheXYMetrics() {
      if (!xyPad) return false;
      const rect = xyPad.getBoundingClientRect();
      if (!rect.width || !rect.height) return false;
      xyRect = rect;
      xyHalfW = (xyPad.clientWidth || rect.width) * 0.5;
      xyHalfH = (xyPad.clientHeight || rect.height) * 0.5;
      return true;
    }

    function computeTargetRate(nx) {
      const mob = isMobileDeck();
      const spanDown = mob ? 0.25 : 0.35;
      const rate = nx < 0 ? 1 + nx * spanDown : 1 + nx * 0.35;
      return Math.max(mob ? 0.75 : 0.65, Math.min(1.35, Number(rate.toFixed(2))));
    }

    function applyAudioPlaybackRate(rate, mob) {
      // Desktop: preservesPitch=false gives full tape/vinyl pitch shift (0.65x..1.35x).
      // Mobile/iOS WebKit: playbackRate < 1.0 with preservesPitch=false through a
      // MediaElementAudioSourceNode triggers CoreAudio ring-buffer glitching; keeping
      // preservesPitch=true below 1.0x uses AVFoundation's clean time-stretch while
      // keeping pitched speedup at >= 1.0x.
      const preserve = Boolean(mob && rate < 1.0);
      try {
        if ("preservesPitch" in audio) audio.preservesPitch = preserve;
        if ("webkitPreservesPitch" in audio) audio.webkitPreservesPitch = preserve;
        if ("mozPreservesPitch" in audio) audio.mozPreservesPitch = preserve;
        audio.playbackRate = rate;
      } catch (_) {}
    }

    function commitPlaybackRate(rate, immediate = false) {
      const mob = isMobileDeck();
      const clamped = Math.max(mob ? 0.75 : 0.65, Math.min(1.35, Number(rate.toFixed(2))));
      if (pendingRateTimer) {
        clearTimeout(pendingRateTimer);
        pendingRateTimer = 0;
      }
      // On mobile, never spam audio.playbackRate mid-drag (forces AVPlayer flushes on iOS);
      // apply cleanly once on release / tap / reset / play.
      if (mob && !immediate) return;
      if (!immediate && Math.abs(clamped - lastAppliedRate) < 0.02) return;
      const minGap = 30;
      const now = performance.now();
      if (immediate || now - lastRateApplyMs >= minGap) {
        lastRateApplyMs = now;
        lastAppliedRate = clamped;
        applyAudioPlaybackRate(clamped, mob);
      } else {
        pendingRateTimer = setTimeout(() => {
          pendingRateTimer = 0;
          lastRateApplyMs = performance.now();
          lastAppliedRate = clamped;
          applyAudioPlaybackRate(clamped, mob);
        }, minGap - (now - lastRateApplyMs));
      }
    }

    function syncDeckXYUI(forceMeasure = false) {
      if (!barVisible || !fxXyDropdown.classList.contains("open")) {
        deckXYDirty = true;
        return;
      }
      if (forceMeasure || xyHalfW <= 0 || xyHalfH <= 0) {
        cacheXYMetrics();
      }
      const tx = xyHalfW > 0 ? (xyNormX * xyHalfW).toFixed(1) : "0";
      const ty = xyHalfH > 0 ? (-xyNormY * xyHalfH).toFixed(1) : "0";
      const nextTransform = `translate3d(${tx}px, ${ty}px, 0)`;
      if (nextTransform !== lastPuckTransform) {
        lastPuckTransform = nextTransform;
        xyPuck.style.transform = nextTransform;
      }
      const rate = computeTargetRate(xyNormX);
      const speedText = `SPD ${rate.toFixed(2)}x`;
      if (speedText !== lastSpeedText) {
        lastSpeedText = speedText;
        xySpeedReadout.textContent = speedText;
      }
      const tonePct = Math.round(xyNormY * 100);
      const toneText = `TONE ${tonePct >= 0 ? "+" : ""}${tonePct}%`;
      if (toneText !== lastToneText) {
        lastToneText = toneText;
        xyToneReadout.textContent = toneText;
      }
      deckXYDirty = false;
    }

    function applyXYPad(nx, ny, opts = {}) {
      const immediate = Boolean(opts && opts.immediate);
      const source = opts && opts.source ? opts.source : "deck";
      xyNormX = Math.max(-1, Math.min(1, nx));
      xyNormY = Math.max(-1, Math.min(1, ny));
      const rate = computeTargetRate(xyNormX);
      commitPlaybackRate(rate, immediate);
      syncDeckXYUI(false);
      // During active non-immediate drags, avoid redundant cross-view broadcasts; always emit on release/reset/deck updates.
      if (immediate || source !== "home") {
        emitState("xy", { immediate, source });
      }
    }

    function updateXYFromClient(clientX, clientY, immediate = false) {
      if (!xyRect && !cacheXYMetrics()) return;
      if (!xyRect || !xyRect.width || !xyRect.height) return;
      const nx = ((clientX - xyRect.left) / xyRect.width) * 2 - 1;
      const ny = 1 - ((clientY - xyRect.top) / xyRect.height) * 2;
      applyXYPad(nx, ny, { immediate, source: "deck" });
    }

    function flushPendingXYFrame() {
      xyRafId = 0;
      if (!draggingXY || !xyHasPendingMove) return;
      xyHasPendingMove = false;
      updateXYFromClient(xyPendingClientX, xyPendingClientY, false);
    }

    function onWindowXYPointerMove(e) {
      if (!draggingXY) return;
      if (xyActivePointerId !== null && e.pointerId !== xyActivePointerId) return;
      if (e.cancelable) e.preventDefault();
      xyPendingClientX = e.clientX;
      xyPendingClientY = e.clientY;
      xyHasPendingMove = true;
      if (!xyRafId) {
        xyRafId = requestAnimationFrame(flushPendingXYFrame);
      }
    }

    function detachXYWindowListeners() {
      window.removeEventListener("pointermove", onWindowXYPointerMove);
      window.removeEventListener("pointerup", endXYDrag);
      window.removeEventListener("pointercancel", endXYDrag);
    }

    function endXYDrag(e) {
      if (!draggingXY) return;
      if (e && xyActivePointerId !== null && typeof e.pointerId === "number" && e.pointerId !== xyActivePointerId) return;
      if (xyRafId) {
        cancelAnimationFrame(xyRafId);
        xyRafId = 0;
      }
      if (e && Number.isFinite(e.clientX) && Number.isFinite(e.clientY) && (e.type === "pointerup" || xyHasPendingMove)) {
        xyPendingClientX = e.clientX;
        xyPendingClientY = e.clientY;
        xyHasPendingMove = true;
      }
      if (xyHasPendingMove && xyRect && xyRect.width && xyRect.height) {
        xyHasPendingMove = false;
        xyNormX = Math.max(-1, Math.min(1, ((xyPendingClientX - xyRect.left) / xyRect.width) * 2 - 1));
        xyNormY = Math.max(-1, Math.min(1, 1 - ((xyPendingClientY - xyRect.top) / xyRect.height) * 2));
      } else {
        xyHasPendingMove = false;
      }
      const releaseId = xyActivePointerId;
      draggingXY = false;
      xyActivePointerId = null;
      xyRect = null;
      suppressDocClickUntil = performance.now() + 80;
      detachXYWindowListeners();
      if (releaseId !== null && typeof xyPad.releasePointerCapture === "function") {
        try { xyPad.releasePointerCapture(releaseId); } catch (_) {}
      }
      applyXYPad(xyNormX, xyNormY, { immediate: true, source: "deck" });
    }

    xyPad.addEventListener("pointerdown", (e) => {
      if (e.button !== undefined && e.button !== 0 && e.pointerType === "mouse") return;
      if (draggingXY && xyActivePointerId !== null && e.pointerId !== xyActivePointerId) return;
      e.preventDefault();
      e.stopPropagation();
      draggingXY = true;
      xyActivePointerId = e.pointerId;
      xyHasPendingMove = false;
      cacheXYMetrics();
      try { xyPad.setPointerCapture(e.pointerId); } catch (_) {}
      window.addEventListener("pointermove", onWindowXYPointerMove);
      window.addEventListener("pointerup", endXYDrag);
      window.addEventListener("pointercancel", endXYDrag);
      updateXYFromClient(e.clientX, e.clientY, false);
    });
    xyPad.addEventListener("touchmove", (e) => {
      if (draggingXY && e.cancelable) e.preventDefault();
    }, { passive: false });
    xyPad.addEventListener("lostpointercapture", (e) => {
      if (draggingXY && (xyActivePointerId === null || e.pointerId === xyActivePointerId)) {
        endXYDrag(e);
      }
    });
    xyPad.addEventListener("dblclick", () => applyXYPad(0, 0, { immediate: true, source: "deck" }));
    xyResetBtn.addEventListener("click", (e) => { e.stopPropagation(); applyXYPad(0, 0, { immediate: true, source: "deck" }); });
    applyXYPad(0, 0, { immediate: true, source: "deck" });

    // FX Knobs
    const knobState = { hpf: 0, lpf: 1, reverb: 0, bass: 0, bitcrush: 0 };
    const knobConfigs = [
      {
        id: "hpf", el: host.querySelector("#knob-hpf"), valEl: host.querySelector("#val-hpf"),
        format: (v) => {
          const hz = Math.round(20 * Math.pow(2500 / 20, v));
          return hz >= 1000 ? `${(hz / 1000).toFixed(1)}k` : `${hz}Hz`;
        }
      },
      {
        id: "lpf", el: host.querySelector("#knob-lpf"), valEl: host.querySelector("#val-lpf"),
        format: (v) => {
          const hz = Math.round(200 * Math.pow(20000 / 200, v));
          return hz >= 1000 ? `${(hz / 1000).toFixed(1)}k` : `${hz}Hz`;
        }
      },
      {
        id: "reverb", el: host.querySelector("#knob-reverb"), valEl: host.querySelector("#val-reverb"),
        format: (v) => `${Math.round(v * 100)}%`
      },
      {
        id: "bass", el: host.querySelector("#knob-bass"), valEl: host.querySelector("#val-bass"),
        format: (v) => `+${(v * 14).toFixed(1)}dB`
      },
      {
        id: "bitcrush", el: host.querySelector("#knob-bitcrush"), valEl: host.querySelector("#val-bitcrush"),
        format: (v) => `${Math.round(v * 100)}%`
      }
    ];

    function setKnobValue(cfg, norm, userInitiated = false, force = false) {
      const clamped = Math.max(0, Math.min(1, norm));
      if (!force && Math.abs(clamped - knobState[cfg.id]) < 0.0005) return;
      knobState[cfg.id] = clamped;
      cfg.el.style.setProperty("--angle", `${(-135 + clamped * 270).toFixed(1)}deg`);
      cfg.el.setAttribute("aria-valuenow", String(Math.round(clamped * 100)));
      const nextText = cfg.format(clamped);
      if (cfg.valEl.textContent !== nextText) cfg.valEl.textContent = nextText;
      if (userInitiated) meter.ensureGraph();
      meter.setFxParam(cfg.id, clamped);
      emitState("fx");
    }

    function resetAllKnobs(userInitiated = false) {
      setKnobValue(knobConfigs[0], 0, userInitiated, true);
      setKnobValue(knobConfigs[1], 1, userInitiated, true);
      setKnobValue(knobConfigs[2], 0, userInitiated, true);
      setKnobValue(knobConfigs[3], 0, userInitiated, true);
      setKnobValue(knobConfigs[4], 0, userInitiated, true);
    }

    knobConfigs.forEach((cfg) => {
      let startY = 0;
      let startVal = 0;
      let activeKnobPointerId = null;
      let knobRafId = 0;
      let pendingKnobY = 0;
      let hasPendingKnobY = false;

      const flushKnob = () => {
        knobRafId = 0;
        if (activeKnobPointerId === null || !hasPendingKnobY) return;
        hasPendingKnobY = false;
        setKnobValue(cfg, startVal + (startY - pendingKnobY) / 85, true);
      };

      cfg.el.addEventListener("pointerdown", (e) => {
        if (activeKnobPointerId !== null && e.pointerId !== activeKnobPointerId) return;
        e.preventDefault();
        e.stopPropagation();
        startY = e.clientY;
        startVal = knobState[cfg.id];
        activeKnobPointerId = e.pointerId;
        hasPendingKnobY = false;
        cfg.el.classList.add("is-dragging");
        try { cfg.el.setPointerCapture(e.pointerId); } catch (_) {}
      });
      cfg.el.addEventListener("pointermove", (e) => {
        if (activeKnobPointerId === null || e.pointerId !== activeKnobPointerId) return;
        if (e.cancelable) e.preventDefault();
        pendingKnobY = e.clientY;
        hasPendingKnobY = true;
        if (!knobRafId) knobRafId = requestAnimationFrame(flushKnob);
      });
      cfg.el.addEventListener("touchmove", (e) => {
        if (activeKnobPointerId !== null && e.cancelable) e.preventDefault();
      }, { passive: false });
      const endDrag = (e) => {
        if (activeKnobPointerId === null) return;
        if (e && typeof e.pointerId === "number" && e.pointerId !== activeKnobPointerId) return;
        if (knobRafId) {
          cancelAnimationFrame(knobRafId);
          knobRafId = 0;
        }
        if (hasPendingKnobY) {
          hasPendingKnobY = false;
          setKnobValue(cfg, startVal + (startY - pendingKnobY) / 85, true);
        }
        const pid = activeKnobPointerId;
        activeKnobPointerId = null;
        cfg.el.classList.remove("is-dragging");
        suppressDocClickUntil = performance.now() + 80;
        try { cfg.el.releasePointerCapture(pid); } catch (_) {}
      };
      cfg.el.addEventListener("pointerup", endDrag);
      cfg.el.addEventListener("pointercancel", endDrag);
      cfg.el.addEventListener("lostpointercapture", endDrag);
      cfg.el.addEventListener("dblclick", () => setKnobValue(cfg, cfg.id === "lpf" ? 1 : 0, true, true));
      cfg.el.addEventListener("keydown", (e) => {
        const step = 0.05;
        if (e.key === "ArrowUp" || e.key === "ArrowRight") {
          e.preventDefault();
          setKnobValue(cfg, knobState[cfg.id] + step, true);
        } else if (e.key === "ArrowDown" || e.key === "ArrowLeft") {
          e.preventDefault();
          setKnobValue(cfg, knobState[cfg.id] - step, true);
        }
      });
    });

    host.querySelector("#fx-reset-btn").addEventListener("click", (e) => { e.stopPropagation(); resetAllKnobs(true); });
    resetAllKnobs(false);

    // Dropdown toggles
    function toggleDropdown(target) {
      const openFxXy = target === "fx-xy" ? !fxXyDropdown.classList.contains("open") : false;
      const openList = target === "list" ? !listDropdown.classList.contains("open") : false;
      fxXyDropdown.classList.toggle("open", openFxXy);
      listDropdown.classList.toggle("open", openList);
      fxBtn.setAttribute("aria-expanded", String(openFxXy));
      listBtn.setAttribute("aria-expanded", String(openList));
      if (openFxXy) {
        invalidateXYMetrics();
        syncDeckXYUI(true);
      }
      if (openList) renderList();
      else clearRowMarquee();
    }

    fxBtn.addEventListener("click", (e) => { e.stopPropagation(); toggleDropdown("fx-xy"); });
    listBtn.addEventListener("click", (e) => { e.stopPropagation(); toggleDropdown("list"); });
    fxXyDropdown.addEventListener("click", (e) => e.stopPropagation());
    listDropdown.addEventListener("click", (e) => e.stopPropagation());
    document.addEventListener("click", () => {
      if (performance.now() < suppressDocClickUntil) return;
      closeAllDropdowns();
    });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeAllDropdowns(); });

    // 8-FPS Mini EQ Visualizer + FX: HIGH Background Reactivity Pulse
    let eqRaf = 0;
    const eqCtx = eqCanvas.getContext("2d");
    const eqBarCount = 8;
    const eqHeights = new Array(eqBarCount).fill(0.12);
    let lastEq = 0;
    let lastPulseMs = 0;
    let fxPrevLow = 0;
    let fxLowSlow = 0;
    let fxPeakRef = 0.35;
    let fxLastHitAt = 0;
    let fxMidPeak = 0.2;
    let fxHighPeak = 0.14;
    let cachedAccent = "#4ecdc4";
    let cachedFg = "#e8f4f8";

    function isFxFull() {
      return document.documentElement.dataset.fx === "full";
    }

    function pushIdleFxPulse() {
      fxPrevLow = 0;
      fxLowSlow = 0;
      sendAudioPulse({ playing: false });
    }

    function sampleFxAudioPulse(now) {
      if (!isFxFull()) return;
      const playing = !audio.paused && !state.muted && state.volume > 0;
      if (!playing || !meter.analyser || !meter.freqData || !meter.actx || meter.actx.state !== "running") {
        pushIdleFxPulse();
        return;
      }
      meter.analyser.getByteFrequencyData(meter.freqData);
      const f = meter.freqData;
      const n = f.length;
      const c01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

      // Bass / kick (~43-215Hz), scales cleanly for 512 (mobile, n=256) & 1024 (desktop, n=512) FFT
      const low = n <= 256
        ? (f[1] * 0.45 + f[2] * 0.38 + f[3] * 0.17) / 255
        : (f[1] * 0.24 + f[2] * 0.34 + f[3] * 0.24 + f[4] * 0.12 + f[5] * 0.06) / 255;
      const rise = low - fxPrevLow;
      fxPrevLow = low;
      fxLowSlow = fxLowSlow * 0.88 + low * 0.12;
      fxPeakRef = Math.max(low, fxPeakRef * 0.996, 0.28);
      const over = low - fxLowSlow;

      let kick = 0;
      if (now - fxLastHitAt >= 85 && low >= 0.16 && rise > 0.008 && over > Math.max(0.02, fxPeakRef * 0.045)) {
        fxLastHitAt = now;
        kick = Math.max(0.35, c01(over / (fxPeakRef * 0.38)));
      }

      const mStart = n <= 256 ? 3 : 6;
      const mEnd = Math.min(n - 1, n <= 256 ? 15 : 30);
      let mSum = 0;
      for (let i = mStart; i <= mEnd; i++) mSum += f[i];
      const midRaw = mSum / Math.max(1, mEnd - mStart + 1) / 255;
      fxMidPeak = Math.max(midRaw, fxMidPeak * 0.997, 0.12);
      const mid = Math.pow(c01(midRaw / fxMidPeak), 1.4);

      const hStart = mEnd + 1;
      const hEnd = Math.min(n - 1, Math.floor(n * 0.52));
      let hSum = 0;
      for (let i = hStart; i <= hEnd; i++) hSum += f[i];
      const highRaw = hSum / Math.max(1, hEnd - hStart + 1) / 255;
      fxHighPeak = Math.max(highRaw, fxHighPeak * 0.997, 0.08);
      const high = Math.pow(c01(highRaw / fxHighPeak), 1.4);

      const vol = Math.max(0, Math.min(1, state.volume / 100));
      sendAudioPulse({
        playing: true,
        kick: kick * vol,
        bass: c01(low / fxPeakRef) * vol,
        mid: mid * vol,
        high: high * vol,
        loudness: c01((low * 0.5 + mid * 0.3 + high * 0.2)) * vol
      });
    }

    // Dedicated high-precision onset detector for the Homepage 808-reactive ASCII logo
    const homeMeterState = {
      prevLow: 0, peakRef: 0.65, lastHitAt: 0, punchEnv: 0, lowSlow: 0,
      midPeak: 0.25, highPeak: 0.15, midEnv: 0, highEnv: 0,
      highSlow: 0, highPrev: 0, lastHighHitAt: 0, highHitEnv: 0
    };

    function readHomeMeter(now = performance.now()) {
      const hm = homeMeterState;
      const idle = (playing) => ({ beatSpike: 0, bassHit: 0, loudness: 0, mid: 0, high: 0, highHit: 0, playing });
      if (audio.paused) {
        hm.punchEnv = 0; hm.prevLow = 0; hm.lowSlow = 0;
        hm.midEnv = 0; hm.highEnv = 0; hm.highHitEnv = 0;
        return idle(false);
      }
      const vol = state.muted || state.volume <= 0 ? 0 : Math.max(0, Math.min(1, state.volume / 100));
      if (vol <= 0.001) {
        hm.punchEnv = 0; hm.midEnv = 0; hm.highEnv = 0; hm.highHitEnv = 0;
        return idle(true);
      }
      if (meter.analyser && meter.freqData && meter.timeData && meter.actx && meter.actx.state === "running") {
        meter.analyser.getByteFrequencyData(meter.freqData);
        meter.analyser.getByteTimeDomainData(meter.timeData);
        const f = meter.freqData;
        const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
        const halfFft = f.length <= 256;
        const low = halfFft
          ? (f[1] * 0.45 + f[2] * 0.38 + f[3] * 0.17) / 255
          : (f[1] * 0.24 + f[2] * 0.34 + f[3] * 0.24 + f[4] * 0.12 + f[5] * 0.06) / 255;
        const rise = low - hm.prevLow;
        hm.prevLow = low;
        hm.lowSlow = hm.lowSlow * 0.90 + low * 0.10;
        hm.peakRef = Math.max(low, hm.peakRef * 0.997, 0.30);
        const over = low - hm.lowSlow;

        let beatSpike = 0;
        if (
          now - hm.lastHitAt >= 75 &&
          low >= 0.15 &&
          rise > 0.007 &&
          over > Math.max(0.020, hm.peakRef * 0.04)
        ) {
          hm.lastHitAt = now;
          const strength = clamp01(over / (hm.peakRef * 0.38));
          beatSpike = Math.max(0.35, strength) * vol;
          hm.punchEnv = Math.max(hm.punchEnv, beatSpike);
        } else {
          hm.punchEnv *= 0.82;
          if (hm.punchEnv < 0.015) hm.punchEnv = 0;
        }

        const mStart = halfFft ? 3 : 6;
        const mEnd = Math.min(f.length - 1, halfFft ? 15 : 30);
        let mSum = 0;
        for (let i = mStart; i <= mEnd; i++) mSum += f[i];
        const midRaw = mSum / Math.max(1, mEnd - mStart + 1) / 255;
        hm.midPeak = Math.max(midRaw, hm.midPeak * 0.998, 0.12);
        const midLvl = Math.pow(clamp01(midRaw / hm.midPeak), 1.5);
        hm.midEnv = midLvl > hm.midEnv ? midLvl : hm.midEnv * 0.86 + midLvl * 0.14;

        const hStart = mEnd + 1;
        const hEnd = Math.min(f.length - 1, halfFft ? 130 : 260);
        let hSum = 0;
        for (let i = hStart; i <= hEnd; i++) hSum += f[i];
        const highRaw = hSum / Math.max(1, hEnd - hStart + 1) / 255;
        hm.highPeak = Math.max(highRaw, hm.highPeak * 0.998, 0.08);
        const highLvl = Math.pow(clamp01(highRaw / hm.highPeak), 1.5);
        hm.highEnv = highLvl > hm.highEnv ? highLvl : hm.highEnv * 0.84 + highLvl * 0.16;

        const highRise = highRaw - hm.highPrev;
        hm.highPrev = highRaw;
        hm.highSlow = hm.highSlow * 0.88 + highRaw * 0.12;
        const highOver = highRaw - hm.highSlow;
        if (
          now - hm.lastHighHitAt >= 60 &&
          highRise > 0.004 &&
          highOver > Math.max(0.008, hm.highPeak * 0.10)
        ) {
          hm.lastHighHitAt = now;
          hm.highHitEnv = Math.max(hm.highHitEnv, Math.max(0.3, clamp01(highOver / (hm.highPeak * 0.5))));
        } else {
          hm.highHitEnv *= 0.80;
          if (hm.highHitEnv < 0.015) hm.highHitEnv = 0;
        }

        let sqSum = 0;
        for (let i = 0; i < meter.timeData.length; i++) {
          const centered = (meter.timeData[i] - 128) / 128;
          sqSum += centered * centered;
        }
        const rms = Math.sqrt(sqSum / meter.timeData.length);
        const loudness = Math.min(1, rms * 2.2) * vol;

        return {
          beatSpike,
          bassHit: hm.punchEnv,
          loudness,
          mid: hm.midEnv * vol,
          high: hm.highEnv * vol,
          highHit: hm.highHitEnv * vol,
          playing: true
        };
      }
      return idle(true);
    }

    function refreshThemeColors() {
      const bodyStyle = getComputedStyle(document.body);
      const rootStyle = getComputedStyle(document.documentElement);
      cachedAccent = bodyStyle.getPropertyValue("--accent").trim() ||
        rootStyle.getPropertyValue("--accent").trim() || "#4ecdc4";
      cachedFg = bodyStyle.getPropertyValue("--text-main").trim() ||
        rootStyle.getPropertyValue("--text-main").trim() || "#e8f4f8";
    }

    function isEqVisible() {
      if (!barVisible) return false;
      if (window.innerWidth <= 768 && !host.classList.contains("mobile-open")) return false;
      return true;
    }

    function drawStaticEq() {
      refreshThemeColors();
      const w = eqCanvas.width;
      const h = eqCanvas.height;
      eqCtx.clearRect(0, 0, w, h);
      const barW = Math.max(2, (w - 2 * (eqBarCount - 1)) / eqBarCount);
      eqCtx.fillStyle = cachedAccent;
      for (let i = 0; i < eqBarCount; i++) {
        eqHeights[i] = 0.12;
        const x = Math.round(i * (barW + 2));
        eqCtx.fillRect(x, h - 3, Math.round(barW), 2);
      }
    }

    function renderEq(now) {
      const fxFull = isFxFull();
      const eqVis = isEqVisible();
      if (audio.paused || document.hidden || isFxOff() || (!eqVis && !fxFull)) {
        eqRaf = 0;
        drawStaticEq();
        pushIdleFxPulse();
        return;
      }
      eqRaf = requestAnimationFrame(renderEq);
      if (draggingXY && isMobileDeck()) return;

      if (fxFull && barVisible && now - lastPulseMs >= 40) {
        lastPulseMs = now;
        sampleFxAudioPulse(now);
      }

      if (!eqVis || now - lastEq < 1000 / 8) return;
      lastEq = now;

      const playing = !audio.paused && !state.muted && state.volume > 0;
      const w = eqCanvas.width;
      const h = eqCanvas.height;
      eqCtx.clearRect(0, 0, w, h);

      const hasFreq = playing && meter.analyser && meter.freqData &&
        meter.actx && meter.actx.state === "running";
      if (hasFreq && !(fxFull && barVisible)) meter.analyser.getByteFrequencyData(meter.freqData);

      for (let i = 0; i < eqBarCount; i++) {
        let target = 0.12;
        if (playing) {
          if (hasFreq) {
            const start = Math.floor((i / eqBarCount) * meter.freqData.length * 0.65);
            const end = Math.max(start + 1, Math.floor(((i + 1) / eqBarCount) * meter.freqData.length * 0.65));
            let sum = 0;
            for (let b = start; b < end; b++) sum += meter.freqData[b];
            target = Math.max(0.16, Math.min(1, (sum / (end - start) / 255) * 1.2));
          } else {
            target = 0.25 + 0.5 * (0.5 + 0.5 * Math.sin(now * 0.009 + i * 0.55));
          }
        }
        eqHeights[i] = eqHeights[i] * 0.35 + target * 0.65;
        const bh = Math.max(2, Math.round(eqHeights[i] * (h - 3)));
        const barW = Math.max(2, (w - 2 * (eqBarCount - 1)) / eqBarCount);
        const x = Math.round(i * (barW + 2));
        eqCtx.fillStyle = eqHeights[i] > 0.72 ? cachedFg : cachedAccent;
        eqCtx.fillRect(x, h - bh - 1, Math.round(barW), bh);
      }
    }

    function syncEqLoop() {
      const shouldRun = !audio.paused && !document.hidden && !isFxOff() && (isEqVisible() || (barVisible && isFxFull()));
      if (!shouldRun) {
        if (eqRaf) { cancelAnimationFrame(eqRaf); eqRaf = 0; }
        drawStaticEq();
        if (barVisible) pushIdleFxPulse();
        return;
      }
      refreshThemeColors();
      if (!eqRaf) {
        lastEq = 0;
        lastPulseMs = 0;
        eqRaf = requestAnimationFrame(renderEq);
      }
    }

    window.addEventListener("toastyy-fx-change", () => { refreshThemeColors(); syncEqLoop(); });

    // Initial UI sync
    updateModePills();
    applyOutputGain(true);
    selectTrack(state.index[state.mode], false);
    drawStaticEq();

    deckApi = {
      onZoneChange,
      onUserGesture,
      switchMode,
      refreshAmbientBank,
      selectTrackBySrc,
      setVolume,
      toggleMute,
      readMeter,
      readHomeMeter,
      getBassLevel,
      getMode: () => state.mode,
      isMuted: () => state.muted,
      isPlaying: () => !audio.paused,
      getAudioElement: () => audio,
      getMeter: () => ({
        analyser: meter.analyser,
        freqData: meter.freqData,
        timeData: meter.timeData,
        actx: meter.actx,
        punchEnv: homeMeterState.punchEnv
      }),
      getState() {
        const bank = activeBank();
        const curIdx = state.index[state.mode] || 0;
        return {
          mode: state.mode,
          playing: !audio.paused,
          muted: state.muted,
          volume: state.volume,
          userPaused: state.userPaused,
          index: curIdx,
          track: bank[curIdx] || null,
          bank,
          beatsBank: banks.beats,
          ambientBank: banks.ambient,
          beatsIndex: state.index.beats || 0,
          ambientIndex: state.index.ambient || 0,
          currentTime: Number.isFinite(audio.currentTime) ? audio.currentTime : 0,
          duration: Number.isFinite(audio.duration) ? audio.duration : 0,
          xyNormX,
          xyNormY,
          rate: computeTargetRate(xyNormX),
          fxParams: { ...meter.fxParams }
        };
      },
      subscribe(fn) {
        if (typeof fn === "function") listeners.add(fn);
        return () => listeners.delete(fn);
      },
      togglePlay() { togglePlayPause(); },
      prevTrack() {
        state.hasGesture = true;
        selectTrack((state.index[state.mode] || 0) - 1, !audio.paused && !state.userPaused);
      },
      nextTrack() {
        state.hasGesture = true;
        selectTrack((state.index[state.mode] || 0) + 1, !audio.paused && !state.userPaused);
      },
      seekToPct(pct) {
        if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
        const clamped = Math.max(0, Math.min(100, Number(pct) || 0));
        audio.currentTime = (clamped / 100) * audio.duration;
        seek.value = clamped;
        timeReadout.textContent = `${fmtTime(audio.currentTime)} / ${fmtTime(audio.duration)}`;
        emitState("time");
      },
      setXY(nx, ny, opts) {
        applyXYPad(nx, ny, opts || {});
      },
      setFxKnob(id, norm, userInitiated = false) {
        const found = knobConfigs.find((c) => c.id === id);
        if (found) setKnobValue(found, norm, userInitiated);
      },
      resetFx(userInitiated = false) {
        resetAllKnobs(userInitiated);
      },
      selectBeatIndex(index, autoplay = true) {
        state.hasGesture = true;
        if (autoplay) {
          state.userPaused = false;
          if (state.muted) {
            state.muted = false;
            if (state.volume <= 0) state.volume = 50;
            applyOutputGain(true);
          }
        }
        if (state.mode !== "beats" && cfg.modes.includes("beats")) {
          state.mode = "beats";
          updateModePills();
        }
        selectTrack(index, autoplay);
        savePrefs();
      },
      selectTrackInCurrentMode(index, autoplay = true) {
        state.hasGesture = true;
        if (autoplay) {
          state.userPaused = false;
          if (state.muted) {
            state.muted = false;
            if (state.volume <= 0) state.volume = 50;
            applyOutputGain(true);
          }
        }
        selectTrack(index, autoplay);
        savePrefs();
      },
      closeAllDropdowns,
      setBarVisible(visible) {
        barVisible = Boolean(visible);
        if (!barVisible) closeAllDropdowns();
        else {
          requestAnimationFrame(() => {
            updatePillMarquee();
            if (deckXYDirty && fxXyDropdown.classList.contains("open")) {
              syncDeckXYUI(true);
            }
          });
        }
        syncEqLoop();
      },
      setPulseTarget(fn) {
        customPulseTarget = typeof fn === "function" ? fn : null;
      },
      refreshThemeColors
    };

    if (pendingSubscribers.length) {
      for (const fn of pendingSubscribers) listeners.add(fn);
      pendingSubscribers = [];
    }
    if (pendingPulseTarget !== null) {
      customPulseTarget = pendingPulseTarget;
      pendingPulseTarget = null;
    }
    if (pendingBarVisible !== null) {
      barVisible = pendingBarVisible;
      pendingBarVisible = null;
      syncEqLoop();
    }
    if (pendingZoneCall) {
      const { zoneId, opts } = pendingZoneCall;
      pendingZoneCall = null;
      onZoneChange(zoneId, opts);
    } else if (pendingSrcCall) {
      const { src, opts } = pendingSrcCall;
      pendingSrcCall = null;
      selectTrackBySrc(src, opts);
    } else if (cfg.modes.includes("ambient") && typeof sound !== "undefined" && sound.currentZoneId) {
      onZoneChange(sound.currentZoneId);
    }
    emitState("ready");
  }

  // If running inside a game iframe hosted by the persistent toastyy.art shell,
  // proxy directly to the shell's single continuous music engine (zero audio interruption).
  const parentShell = getParentShell();
  if (parentShell) {
    const getParentDeck = () => {
      try { return window.parent && window.parent.ToastyyMusicDeck ? window.parent.ToastyyMusicDeck : null; }
      catch (_) { return null; }
    };

    window.ToastyyMusicDeck = {
      onZoneChange(zoneId, opts) {
        const d = getParentDeck();
        if (d) d.onZoneChange(zoneId, opts);
      },
      refreshAmbientBank(tracks) {
        const d = getParentDeck();
        if (d) d.refreshAmbientBank(tracks);
      },
      selectTrackBySrc(src, opts) {
        const d = getParentDeck();
        return d ? d.selectTrackBySrc(src, opts) : false;
      },
      onUserGesture() {
        const d = getParentDeck();
        if (d) d.onUserGesture();
      },
      switchMode(mode, opts) {
        const d = getParentDeck();
        if (d) d.switchMode(mode, opts);
      },
      setVolume(pct) {
        const d = getParentDeck();
        if (d) d.setVolume(pct);
      },
      toggleMute() {
        const d = getParentDeck();
        if (d) d.toggleMute();
      },
      readMeter() {
        const d = getParentDeck();
        return d ? d.readMeter() : { bassHit: 0, loudness: 0, playing: false };
      },
      getBassLevel() {
        const d = getParentDeck();
        return d ? d.getBassLevel() : 0;
      },
      getMode() {
        const d = getParentDeck();
        return d ? d.getMode() : "ambient";
      },
      isMuted() {
        const d = getParentDeck();
        return d ? d.isMuted() : false;
      },
      isPlaying() {
        const d = getParentDeck();
        return d ? d.isPlaying() : false;
      }
    };

    // Sync this game's ambient track bank to the shell deck once game scripts finish initializing
    const syncFrameAmbientBank = () => {
      const d = getParentDeck();
      if (!d) return;
      const frameCfg = getConfig();
      const tracks = buildAmbientBank(frameCfg);
      if (tracks && tracks.length) {
        d.refreshAmbientBank(tracks);
      }
    };
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => setTimeout(syncFrameAmbientBank, 0), { once: true });
    } else {
      setTimeout(syncFrameAmbientBank, 0);
    }

    // Forward first pointer/key gesture inside iframe to unlock parent shell audio synchronously
    const forwardFirstGesture = () => {
      const d = getParentDeck();
      if (d) d.onUserGesture();
      window.removeEventListener("pointerdown", forwardFirstGesture);
      window.removeEventListener("keydown", forwardFirstGesture);
    };
    window.addEventListener("pointerdown", forwardFirstGesture, { passive: true });
    window.addEventListener("keydown", forwardFirstGesture, { passive: true });
    return;
  }

  // Expose proxy API immediately so calls before ToastyyFX.init() are queued cleanly
  const proxyMethods = [
    "readHomeMeter", "getAudioElement", "getMeter", "getState", "subscribe",
    "togglePlay", "prevTrack", "nextTrack", "seekToPct", "setXY", "setFxKnob",
    "resetFx", "selectBeatIndex", "selectTrackInCurrentMode", "closeAllDropdowns",
    "setBarVisible", "setPulseTarget", "refreshThemeColors"
  ];

  const apiProxy = {
    onZoneChange(zoneId, opts) {
      if (deckApi) deckApi.onZoneChange(zoneId, opts);
      else pendingZoneCall = { zoneId, opts };
    },
    refreshAmbientBank(tracks) {
      if (deckApi) deckApi.refreshAmbientBank(tracks);
    },
    selectTrackBySrc(src, opts) {
      if (deckApi) return deckApi.selectTrackBySrc(src, opts);
      pendingSrcCall = { src, opts };
      return false;
    },
    onUserGesture() {
      if (deckApi) deckApi.onUserGesture();
    },
    switchMode(mode, opts) {
      if (deckApi) deckApi.switchMode(mode, opts);
    },
    setVolume(pct) {
      if (deckApi) deckApi.setVolume(pct);
    },
    toggleMute() {
      if (deckApi) deckApi.toggleMute();
    },
    readMeter() {
      return deckApi ? deckApi.readMeter() : { bassHit: 0, loudness: 0, playing: false };
    },
    getBassLevel() {
      return deckApi ? deckApi.getBassLevel() : 0;
    },
    getMode() {
      return deckApi ? deckApi.getMode() : "ambient";
    },
    isMuted() {
      return deckApi ? deckApi.isMuted() : false;
    },
    isPlaying() {
      return deckApi ? deckApi.isPlaying() : false;
    },
    isReady() {
      return Boolean(deckApi);
    }
  };

  for (const name of proxyMethods) {
    apiProxy[name] = (...args) => (deckApi && typeof deckApi[name] === "function" ? deckApi[name](...args) : undefined);
  }
  apiProxy.subscribe = (fn) => {
    if (deckApi) return deckApi.subscribe(fn);
    if (typeof fn === "function") pendingSubscribers.push(fn);
    return () => {
      if (deckApi) return;
      pendingSubscribers = pendingSubscribers.filter((x) => x !== fn);
    };
  };
  apiProxy.setPulseTarget = (fn) => {
    if (deckApi) deckApi.setPulseTarget(fn);
    else pendingPulseTarget = typeof fn === "function" ? fn : null;
  };
  apiProxy.setBarVisible = (v) => {
    if (deckApi) deckApi.setBarVisible(v);
    else pendingBarVisible = Boolean(v);
  };

  window.ToastyyMusicDeck = apiProxy;

  const existingSlot = document.getElementById("toastyy-bar-deck");
  if (existingSlot) {
    mountDeck(existingSlot);
  } else {
    window.addEventListener("toastyy-bar-mounted", (e) => {
      const slot = (e && e.detail && e.detail.deckSlot) || document.getElementById("toastyy-bar-deck");
      mountDeck(slot);
    });
  }
})();
