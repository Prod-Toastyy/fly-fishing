/* toastyy-fx.js — the shared Toastyy look for toastyy.art, pretzels.toastyy.art and fishing.toastyy.art
 *
 * Drop this ONE file into every site and call ToastyyFX.init({ current: "fishing" }).
 * - Shared themes across Home, Fly Fishing, and Pete's Pretzels + animated canvas backgrounds:
 *   stars, meteors, waves, clouds, lanterns, aurora, biolum, embers, fireworks, opal, trippy,
 *   sparkles, golddust, rainbow, snow, CRT scanlines
 * - Top nav bar with the Games menu
 * - Theme + effects choice is saved in a cookie on .toastyy.art, so picking a theme carries across sites.
 */
(function () {
  const THEMES = [
    /* --- Starters & Classic ToastyyFX themes --- */
    { id: "amber",    name: "Amber CRT",        note: "Stars",            fx: ["stars", "crt"],            bg: "#0d0a05", surface: "#17110a", card: "#211a0f", hover: "#2c2314", accent: "#ffb000", ink: "#1a1000", text: "#ffe9bf", muted: "#b79a62", warm: "#ffd166" },
    { id: "meteors",  name: "Midnight Meteors", note: "Shooting stars",   fx: ["stars", "meteors"],        bg: "#070914", surface: "#0e1226", card: "#151b36", hover: "#1d2548", accent: "#8fb8ff", ink: "#06122b", text: "#eaf1ff", muted: "#8a99bd", warm: "#ffd166" },
    { id: "tide",     name: "Deep Tide",        note: "Waves",            fx: ["waves"],                   bg: "#04121c", surface: "#0a1f2d", card: "#102b3d", hover: "#173a50", accent: "#3fd0d4", ink: "#031a1c", text: "#e4f7fa", muted: "#7fa9b5", warm: "#f6bd60" },
    { id: "cloud",    name: "Cloud Drift",      note: "Clouds",           fx: ["clouds"],                  bg: "#101a2b", surface: "#18253b", card: "#213250", hover: "#2b4066", accent: "#9ad0ff", ink: "#071428", text: "#eef5ff", muted: "#92a6c4", warm: "#ffd9a0" },
    { id: "phosphor", name: "Phosphor Green",   note: "CRT + matrix",     fx: ["matrix", "stars", "crt"],  bg: "#020a04", surface: "#07140a", card: "#0c1f10", hover: "#12301a", accent: "#39ff6a", ink: "#02150a", text: "#c9ffd9", muted: "#5fa874", warm: "#b6ff5c" },
    { id: "synth",    name: "Synth Sunset",     note: "Meteors + waves",  fx: ["meteors", "waves"],        bg: "#14061f", surface: "#1f0b2e", card: "#2b1241", hover: "#3a1a58", accent: "#ff5ea8", ink: "#2a0518", text: "#ffe6f4", muted: "#b988b0", warm: "#ffb35c" },
    { id: "frost",    name: "Frost Sky",        note: "Clouds + stars",   fx: ["clouds", "stars"],         bg: "#0a1622", surface: "#122336", card: "#1a3249", hover: "#234160", accent: "#bfe6ff", ink: "#08202f", text: "#f2faff", muted: "#8fb0c6", warm: "#ffe08a" },
    { id: "abyss",    name: "Abyss CRT",        note: "Waves + stars",    fx: ["waves", "stars", "crt"],   bg: "#020812", surface: "#06121f", card: "#0b1c2f", hover: "#122a44", accent: "#4cc9f0", ink: "#03141c", text: "#dff6ff", muted: "#6f9bb3", warm: "#f6bd60" },
    { id: "velvet",   name: "Velvet Eclipse",   note: "Shooting stars",   fx: ["meteors", "stars"],        bg: "#12060c", surface: "#1c0b14", card: "#2a1220", hover: "#3b1a2e", accent: "#e0457b", ink: "#2a0614", text: "#ffe3ec", muted: "#b0808f", warm: "#ffb08a" },
    { id: "storm",    name: "Storm Cloud",      note: "Storm lightning",  fx: ["lightning", "waves", "clouds"], bg: "#0d1117", surface: "#151b24", card: "#1d2631", hover: "#27333f", accent: "#7aa2c7", ink: "#0a1520", text: "#e6edf3", muted: "#8795a5", warm: "#e3b341" },
    { id: "zone",     name: "Zone Colors",      note: "Game's own water palette", fx: ["stars"],           bg: null },

    /* --- 4 New Fly Fishing Island Themes + 3 Trophy Themes --- */
    { id: "lantern",  name: "Koi Lantern",         note: "Floating lanterns",  fx: ["lanterns", "stars"],  bg: "#071412", surface: "#0d221e", card: "#13312c", hover: "#1a423b", accent: "#ff7849", ink: "#210b04", text: "#fff1e0", muted: "#8fb3a8", warm: "#ffc857" },
    { id: "aurora",   name: "River Aurora",        note: "Aurora ribbons",     fx: ["aurora", "stars"],    bg: "#061118", surface: "#0c1d28", card: "#132c3b", hover: "#1b3d52", accent: "#4fffb0", ink: "#041c12", text: "#e6fff7", muted: "#7db3b8", warm: "#a78bfa" },
    { id: "biolum",   name: "Bioluminescent Reef", note: "Glowing reef orbs",  fx: ["biolum", "waves"],    bg: "#030b17", surface: "#07162b", card: "#0d2342", hover: "#14335e", accent: "#00f5d4", ink: "#021a18", text: "#e0fffb", muted: "#76a9c4", warm: "#f72585" },
    { id: "volcanic", name: "Abyssal Magma",       note: "Rising embers",      fx: ["embers"],             bg: "#130706", surface: "#210d0b", card: "#301410", hover: "#421c16", accent: "#ff5a1f", ink: "#210802", text: "#ffe8dc", muted: "#b88474", warm: "#ffb703" },
    { id: "firework", name: "Firework Festival",   note: "Bursting fireworks", fx: ["fireworks", "stars"], bg: "#08081c", surface: "#111132", card: "#1b1b4a", hover: "#262666", accent: "#ff4d8d", ink: "#240310", text: "#fff0f7", muted: "#9a96cc", warm: "#ffd166" },
    { id: "opal",     name: "Prismatic Opal",      note: "Iridescent shimmer", fx: ["opal", "sparkles"],   bg: "#0f1320", surface: "#181f33", card: "#232d47", hover: "#303d5e", accent: "#b8f2e6", ink: "#0c1824", text: "#f7f4ff", muted: "#a9b3d4", warm: "#f3c6ff" },
    { id: "trippy",   name: "Trippy Kaleidoscope", note: "Psychedelic waves",  fx: ["trippy"],             bg: "#120421", surface: "#1e0836", card: "#2c0d4d", hover: "#3d1469", accent: "#d4ff00", ink: "#161a00", text: "#f6e8ff", muted: "#b98cd9", warm: "#ff3cf7" },
    { id: "starlight",name: "Celestial Tide",      note: "Starlight aurora",   fx: ["aurora", "sparkles", "waves", "stars"], bg: "#050918", surface: "#0b122b", card: "#121d42", hover: "#1a2a5c", accent: "#7ef9ff", ink: "#041421", text: "#eef8ff", muted: "#8ca8d4", warm: "#ffe082" },
    { id: "northern-lights", name: "Northern Lights", note: "Secret", secret: true, fx: ["borealis", "stars"], bg: "#02060f", surface: "#07121c", card: "#0c1d2b", hover: "#12303f", accent: "#5dffb4", ink: "#02140d", text: "#eafff6", muted: "#7fb9b0", warm: "#ff6bf0" },

    /* --- Cross-Game Pete's Pretzels Unlockable Themes --- */
    { id: "emerald",         name: "Amazon Emerald",     note: "Canopy fireflies",  fx: ["canopy", "fireflies"],          bg: "#081612", surface: "#0e221c", card: "#142e26", hover: "#1c3f34", accent: "#2fd49b", ink: "#06140f", text: "#d5f5ea", muted: "#7ab5a2", warm: "#ffd23f" },
    { id: "indigo",          name: "Royal Lye Indigo",   note: "Royal nebula",      fx: ["royal", "aurora", "stars"],     bg: "#0e101d", surface: "#16192c", card: "#1e223b", hover: "#282e4f", accent: "#7c93ff", ink: "#0c0f1d", text: "#e2e6ff", muted: "#929ac7", warm: "#ffd23f" },
    { id: "sahara",          name: "Sahara Gold",        note: "Golden dunes",      fx: ["dunes", "golddust", "stars"],   bg: "#1c150c", surface: "#281e12", card: "#332617", hover: "#42311e", accent: "#f0b23a", ink: "#1c1409", text: "#faecd4", muted: "#c7ab7c", warm: "#ffc454" },
    { id: "cyber",           name: "Neon Tokyo Cyber",   note: "Retrowave grid",    fx: ["cybergrid", "meteors", "crt"],  bg: "#0c0b18", surface: "#141226", card: "#1c1936", hover: "#26224a", accent: "#ff5ec4", ink: "#160914", text: "#f3e8ff", muted: "#a996cf", warm: "#42d4f5" },
    { id: "coral",           name: "Coral Reef Teal",    note: "Sunlit caustics",   fx: ["caustics", "biolum", "waves"],  bg: "#09161a", surface: "#0f2228", card: "#152e36", hover: "#1e404b", accent: "#38d6e8", ink: "#061418", text: "#dcf6fa", muted: "#7eb6c2", warm: "#ffd23f" },
    { id: "glacial",         name: "Glacial Cryo Frost", note: "Cryo crystals",     fx: ["cryo", "snow", "stars"],        bg: "#0b131c", surface: "#121e2b", card: "#18283a", hover: "#21364f", accent: "#7cc4fa", ink: "#08121c", text: "#e6f2ff", muted: "#8fb0d1", warm: "#b8ecff" },
    { id: "gold-solid",      name: "Solid Gold UI",      note: "Liquid gold",       fx: ["goldrays", "golddust", "sparkles"], bg: "#1b1404", surface: "#281e06", card: "#362808", hover: "#47350b", accent: "#ffd23f", ink: "#1c1402", text: "#fff1b8", muted: "#d4b456", warm: "#ffe066" },
    { id: "diamond-sparkly", name: "Diamond Sparkly",    note: "Prism diamonds",    fx: ["diamonds", "sparkles", "stars"], bg: "#08121c", surface: "#0e1f30", card: "#142b42", hover: "#1c3b59", accent: "#b8ecff", ink: "#06121c", text: "#f0faff", muted: "#9ec9e6", warm: "#ffffff" },
    { id: "rgb-rainbow",     name: "Moving RGB Rainbow", note: "Spectrum prism",    fx: ["rainbow", "stars"],             bg: "#111018", surface: "#191724", card: "#221f30", hover: "#2e2a40", accent: "#ff5964", ink: "#120c14", text: "#f5f3ff", muted: "#b2a8cc", warm: "#ffd166" }
  ];
  const DEFAULT_THEME = "meteors";
  // Calm / cozy themes that intentionally stay serene and non-reactive even on FX: HIGH
  const CHILL_THEMES = new Set(["amber", "cloud", "frost", "tide", "zone"]);
  const SITES = [
    { id: "pretzels", name: "Pete's Pretzels", path: "/petes-pretzels/", url: "https://toastyy.art/petes-pretzels/" },
    { id: "fishing",  name: "Fly Fishing",     path: "/fly-fishing/",    url: "https://toastyy.art/fly-fishing/" }
  ];
  const COOKIE_THEME = "toastyy_theme";
  const COOKIE_FX = "toastyy_fx";
  const THEME_TS_KEY = "toastyy_theme_ts_v1";
  const DEV_UNLOCK_KEY = "toastyy_dev_all_v1";
  const DEV_CODE_HASH = "95b31c2d";

  function getParentShell() {
    try {
      if (window.parent && window.parent !== window && window.parent.ToastyyShell) {
        return window.parent.ToastyyShell;
      }
    } catch (_) {}
    return null;
  }

  function getActiveShell() {
    if (window.ToastyyShell) return window.ToastyyShell;
    return getParentShell();
  }

  function isUnifiedOrigin() {
    if (getActiveShell()) return true;
    const h = location.hostname || "";
    return h === "toastyy.art" || h === "www.toastyy.art" || h === "localhost" || h === "127.0.0.1";
  }

  function getRouteHref(route) {
    const useRelative = isUnifiedOrigin();
    if (route === "home") return useRelative ? "/" : "https://toastyy.art/";
    const site = SITES.find((s) => s.id === route);
    if (!site) return useRelative ? "/" : "https://toastyy.art/";
    return useRelative ? site.path : site.url;
  }

  function resolveRouteFromHref(href) {
    if (!href) return null;
    try {
      const u = new URL(href, location.href);
      const host = u.hostname.toLowerCase();
      const sameOrigin = u.origin === location.origin;
      const isToastyy = host === "toastyy.art" || host === "www.toastyy.art" || host === "prod-toastyy.github.io";
      if (!sameOrigin && !isToastyy) return null;
      const p = u.pathname.replace(/\/+$/, "") || "/";
      if (p === "/fly-fishing" || p === "/fly-fishing/index.html" || p === "/fly-fishing/game.html") return "fishing";
      if (p === "/petes-pretzels" || p === "/petes-pretzels/index.html" || p === "/petes-pretzels/game.html") return "pretzels";
      if ((p === "/" || p === "/index.html") && (host === "toastyy.art" || host === "www.toastyy.art" || sameOrigin)) return "home";
    } catch (_) {}
    return null;
  }

  function fnv1aHex(str) {
    let v = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      v ^= str.charCodeAt(i);
      v = Math.imul(v, 16777619) >>> 0;
    }
    return v.toString(16);
  }

  /* ---------- storage (cookie on .toastyy.art, localStorage fallback for file:// and localhost) ---------- */
  function readCookie(name) {
    const m = document.cookie.match(new RegExp("(?:^|; )" + name + "=([^;]*)"));
    return m ? decodeURIComponent(m[1]) : null;
  }
  function writeValue(name, value) {
    try { localStorage.setItem(name, value); } catch (e) { /* ignore */ }
    const dom = /(^|\.)toastyy\.art$/.test(location.hostname) ? ";domain=.toastyy.art" : "";
    document.cookie = `${name}=${encodeURIComponent(value)};path=/;max-age=31536000;SameSite=Lax${dom}`;
  }
  function readValue(name) {
    let v = readCookie(name);
    if (v == null) { try { v = localStorage.getItem(name); } catch (e) { v = null; } }
    return v;
  }

  /* ---------- color helpers ---------- */
  function rgb(hex) { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function rgba(hex, a) { const c = rgb(hex); return `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${a})`; }
  function shade(hex, f) { const c = rgb(hex).map((v) => Math.max(0, Math.min(255, Math.round(v * f)))); return "#" + c.map((v) => v.toString(16).padStart(2, "0")).join(""); }

  function themeCss() {
    let css = "";
    for (const t of THEMES) {
      if (!t.bg) continue;
      css += `html[data-ui-theme="${t.id}"],body[data-ui-theme="${t.id}"]{` +
        `--bg-page:${t.bg};--bg-surface:${t.surface};--bg-card:${t.card};--bg-card-hover:${t.hover};` +
        `--accent:${t.accent};--accent-strong:${shade(t.accent, 0.86)};--accent-ink:${t.ink};` +
        `--text-main:${t.text};--text-muted:${t.muted};--warm:${t.warm};` +
        `--border-subtle:${rgba(t.accent, 0.16)};--border-strong:${rgba(t.accent, 0.34)};` +
        `--hud-bg:${rgba(t.bg, 0.9)};--panel-bg:${rgba(t.surface, 0.86)};}\n`;
    }
    css += `
@property --toastyy-rgb-accent{syntax:"<color>";inherits:true;initial-value:#ff5964}
@property --toastyy-rgb-strong{syntax:"<color>";inherits:true;initial-value:#d93f4b}
@keyframes toastyy-rgb-accent-cycle{
  0%{--toastyy-rgb-accent:#ff5964;--toastyy-rgb-strong:#d93f4b}
  20%{--toastyy-rgb-accent:#ffd166;--toastyy-rgb-strong:#e0b043}
  40%{--toastyy-rgb-accent:#06d6a0;--toastyy-rgb-strong:#05b385}
  60%{--toastyy-rgb-accent:#38d6ff;--toastyy-rgb-strong:#19b2db}
  80%{--toastyy-rgb-accent:#c77dff;--toastyy-rgb-strong:#a55be0}
  100%{--toastyy-rgb-accent:#ff5964;--toastyy-rgb-strong:#d93f4b}
}
@keyframes toastyy-rgb-border{0%{border-color:#ff5964}20%{border-color:#ffd166}40%{border-color:#06d6a0}60%{border-color:#38d6ff}80%{border-color:#c77dff}100%{border-color:#ff5964}}
@keyframes toastyy-opal-border{0%,100%{border-color:rgba(184,242,230,.48);box-shadow:0 0 14px rgba(184,242,230,.14)}50%{border-color:rgba(243,198,255,.58);box-shadow:0 0 18px rgba(243,198,255,.18)}}
@keyframes toastyy-trippy-border{0%{border-color:#d4ff00}33%{border-color:#ff3cf7}66%{border-color:#00f5d4}100%{border-color:#d4ff00}}
@keyframes toastyy-starlight-border{0%,100%{border-color:rgba(126,249,255,.5);box-shadow:0 0 16px rgba(126,249,255,.16)}50%{border-color:rgba(255,224,130,.58);box-shadow:0 0 20px rgba(255,224,130,.18)}}
@keyframes toastyy-gold-border{0%,100%{border-color:rgba(255,210,63,.55);box-shadow:0 0 14px rgba(255,210,63,.16)}50%{border-color:rgba(255,243,176,.78);box-shadow:0 0 22px rgba(255,210,63,.28)}}
@keyframes toastyy-cyber-border{0%,100%{border-color:rgba(255,94,196,.55);box-shadow:0 0 14px rgba(255,94,196,.18)}50%{border-color:rgba(66,212,245,.65);box-shadow:0 0 18px rgba(66,212,245,.22)}}
@keyframes toastyy-diamond-border{0%,100%{border-color:rgba(184,236,255,.55);box-shadow:0 0 16px rgba(184,236,255,.2)}50%{border-color:rgba(255,255,255,.82);box-shadow:0 0 24px rgba(184,236,255,.35)}}
html:not([data-fx="off"])[data-ui-theme="rgb-rainbow"],
html:not([data-fx="off"]) body[data-ui-theme="rgb-rainbow"],
html:not([data-fx="off"]) body.theme-rgb-rainbow{
  animation:toastyy-rgb-accent-cycle 6s linear infinite;
  --accent:var(--toastyy-rgb-accent);
  --accent-strong:var(--toastyy-rgb-strong);
  --accent-hover:var(--toastyy-rgb-accent);
  --border-subtle:color-mix(in srgb,var(--toastyy-rgb-accent) 28%,transparent);
  --border-strong:color-mix(in srgb,var(--toastyy-rgb-accent) 56%,transparent);
}
html:not([data-fx="off"]) body[data-ui-theme="rgb-rainbow"] .row-panel,
html:not([data-fx="off"]) body[data-ui-theme="rgb-rainbow"] .modal-card,
html:not([data-fx="off"]) body[data-ui-theme="rgb-rainbow"] .hud-bar,
html:not([data-fx="off"]) body[data-ui-theme="rgb-rainbow"] .cast-dock,
html:not([data-fx="off"]) body[data-ui-theme="rgb-rainbow"] .cooler-bar,
html:not([data-fx="off"]) body[data-ui-theme="rgb-rainbow"] .status-banner,
html:not([data-fx="off"]) body[data-ui-theme="rgb-rainbow"] .stat-box,
html:not([data-fx="off"]) body[data-ui-theme="rgb-rainbow"] .pill-zone,
html:not([data-fx="off"]) body[data-ui-theme="rgb-rainbow"] #toastyy-bar,
html:not([data-fx="off"]) body.theme-rgb-rainbow #toastyy-bar{animation:toastyy-rgb-border 6s linear infinite}
html:not([data-fx="off"]) body[data-ui-theme="opal"] .row-panel,html:not([data-fx="off"]) body[data-ui-theme="opal"] .modal-card{animation:toastyy-opal-border 4.5s ease-in-out infinite}
html:not([data-fx="off"]) body[data-ui-theme="trippy"] .row-panel,html:not([data-fx="off"]) body[data-ui-theme="trippy"] .modal-card{animation:toastyy-trippy-border 4s linear infinite}
html:not([data-fx="off"]) body[data-ui-theme="starlight"] .row-panel,html:not([data-fx="off"]) body[data-ui-theme="starlight"] .modal-card{animation:toastyy-starlight-border 5s ease-in-out infinite}
html:not([data-fx="off"]) body[data-ui-theme="gold-solid"] .row-panel,html:not([data-fx="off"]) body[data-ui-theme="gold-solid"] .modal-card{animation:toastyy-gold-border 4s ease-in-out infinite}
html:not([data-fx="off"]) body[data-ui-theme="cyber"] .row-panel,html:not([data-fx="off"]) body[data-ui-theme="cyber"] .modal-card{animation:toastyy-cyber-border 4.5s ease-in-out infinite}
html:not([data-fx="off"]) body[data-ui-theme="diamond-sparkly"] .row-panel,html:not([data-fx="off"]) body[data-ui-theme="diamond-sparkly"] .modal-card{animation:toastyy-diamond-border 3.8s ease-in-out infinite}
`;
    return css;
  }

  const BASE_CSS = `
:root{--font-mono:ui-monospace,"JetBrains Mono","SFMono-Regular",Menlo,Consolas,"Liberation Mono",monospace}
#toastyy-fx{position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none;display:block}
.toastyy-crt{position:fixed;inset:0;z-index:95;pointer-events:none;
  background:repeating-linear-gradient(0deg,rgba(0,0,0,.16) 0,rgba(0,0,0,.16) 1px,transparent 1px,transparent 3px);
  box-shadow:inset 0 0 120px rgba(0,0,0,.55);animation:toastyy-flicker 6s infinite}
@keyframes toastyy-flicker{0%,100%{opacity:.9}48%{opacity:1}50%{opacity:.82}52%{opacity:1}}
#toastyy-bar{position:relative;z-index:60;display:flex;flex-wrap:wrap;align-items:center;gap:12px;padding:4px max(14px,env(safe-area-inset-right,14px)) 4px max(14px,env(safe-area-inset-left,14px));min-height:36px;
  font-family:var(--font-mono);font-size:11px;letter-spacing:.12em;text-transform:uppercase;
  background:var(--hud-bg,rgba(8,12,18,.94));border-bottom:1px solid var(--border-subtle,rgba(255,255,255,.12));color:var(--text-muted,#9eb6cc)}
#toastyy-bar a{color:inherit;text-decoration:none;white-space:nowrap}
#toastyy-bar a:hover,#toastyy-bar .tb-games:hover{color:var(--accent,#4ecdc4)}
#toastyy-bar .tb-brand{color:var(--accent,#4ecdc4);font-weight:700}
#toastyy-bar .tb-brand::before{content:"> ";opacity:.7}
#toastyy-bar .tb-games{all:unset;cursor:pointer;color:inherit;font:inherit;letter-spacing:inherit;text-transform:inherit;white-space:nowrap}
.tb-nav{display:inline-flex;align-items:center;gap:14px;flex-shrink:0}
.tb-menu{position:relative}
.tb-pop{position:absolute;top:calc(100% + 6px);left:0;min-width:190px;max-width:calc(100vw - 20px);padding:6px;border-radius:8px;display:none;z-index:65;
  background:var(--bg-surface,#132333);border:1px solid var(--border-strong,rgba(186,224,255,.28));box-shadow:0 10px 28px rgba(0,0,0,.5)}
.tb-menu.open .tb-pop{display:block}
.tb-pop a{display:block;padding:7px 10px;border-radius:6px}
.tb-pop a:hover{background:var(--bg-card-hover,#1e3750)}
.tb-pop a.is-current{color:var(--accent,#4ecdc4)}
.tb-spacer{flex:1 1 8px;min-width:4px}
.tb-deck{display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:flex-end;text-transform:none;letter-spacing:normal;color:var(--text-main,#e8f4f8)}
#toastyy-bar button{min-height:auto}
@media (min-width:769px) and (max-width:1080px){
  #toastyy-bar{gap:8px;padding:4px 10px}
  .tb-nav{gap:10px}
}
@media (max-width:768px){
  #toastyy-bar{flex-wrap:nowrap;gap:8px;padding:4px max(10px,env(safe-area-inset-right,10px)) 4px max(10px,env(safe-area-inset-left,10px));font-size:10.5px;letter-spacing:.08em}
  .tb-nav{gap:10px;min-width:0}
}
`;

  /* ---------- animated background ---------- */
  const FX = {
    canvas: null, ctx: null, raf: 0, last: 0, t: 0, names: [], mode: "full", theme: null, paused: false,
    stars: [], meteors: [], clouds: [], nextMeteor: 2,
    particles: [], rockets: [], bursts: [], nextRocket: 0.6,
    audio: {
      playing: false, kick: 0, bass: 0, mid: 0, high: 0, loudness: 0,
      lastAt: 0, kickMeteorCd: 0, kickFireworkCd: 0
    },
    w: 0, h: 0, dpr: 1
  };

  function isMobileDevice() {
    const ua = navigator.userAgent || "";
    if (/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile/i.test(ua)) return true;
    if (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1) return true;
    const mq = (q) => Boolean(window.matchMedia && window.matchMedia(q).matches);
    if (mq("(pointer: coarse)")) return true;
    const hasTouch = ("ontouchstart" in window) || (navigator.maxTouchPoints > 0);
    const minW = Math.min(window.innerWidth || 9999, window.screen ? (window.screen.width || 9999) : 9999);
    if (hasTouch && minW <= 1024) return true;
    if (mq("(max-width: 768px) and (hover: none)") || (window.innerWidth > 0 && window.innerWidth <= 640)) return true;
    return false;
  }

  function syncDomFx() {
    document.documentElement.dataset.fx = FX.mode;
    if (document.body) document.body.dataset.fx = FX.mode;
  }

  function clearFxArrays() {
    FX.stars = []; FX.clouds = []; FX.meteors = [];
    FX.particles = []; FX.rockets = []; FX.bursts = [];
  }

  function resizeFx() {
    if (!FX.canvas) return;
    if (FX.mode === "off" || !FX.names.length) {
      FX.w = 0; FX.h = 0;
      if (FX.canvas.width !== 0) FX.canvas.width = 0;
      if (FX.canvas.height !== 0) FX.canvas.height = 0;
      clearFxArrays();
      return;
    }
    const nextW = window.innerWidth;
    const nextH = window.innerHeight;
    if (nextW < 2 || nextH < 2) return;
    const nextDpr = FX.mode === "low" ? 1 : Math.min(window.devicePixelRatio || 1, 1.25);
    const prevW = FX.w;
    const prevH = FX.h;
    if (prevW === nextW && prevH === nextH && FX.dpr === nextDpr && FX.canvas.width > 0) return;
    FX.dpr = nextDpr;
    FX.w = nextW; FX.h = nextH;
    FX.canvas.width = Math.floor(FX.w * FX.dpr);
    FX.canvas.height = Math.floor(FX.h * FX.dpr);
    const needsSeed = (!FX.stars.length && !FX.particles.length) || prevW !== nextW || Math.abs(prevH - nextH) > 120;
    if (needsSeed) seedFx();
  }

  function seedFx() {
    const low = FX.mode === "low";
    const area = FX.w * FX.h;
    const nStars = Math.min(low ? 50 : 130, Math.floor(area / 9000));
    FX.stars = [];
    for (let i = 0; i < nStars; i++) FX.stars.push({ x: Math.random() * FX.w, y: Math.random() * FX.h, r: 0.5 + Math.random() * 1.3, p: Math.random() * 6.28, s: 0.6 + Math.random() * 1.8 });
    FX.clouds = [];
    for (let i = 0; i < (low ? 4 : 7); i++) FX.clouds.push({ x: Math.random() * FX.w, y: Math.random() * FX.h * 0.7, r: 120 + Math.random() * 160, v: 6 + Math.random() * 14, a: 0.04 + Math.random() * 0.04 });
    FX.meteors = [];
    FX.rockets = [];
    FX.bursts = [];
    FX.nextRocket = 0.4;

    const pCount = low ? 22 : 48;
    FX.particles = [];
    for (let i = 0; i < pCount; i++) {
      FX.particles.push({
        x: Math.random() * FX.w,
        y: Math.random() * FX.h,
        r: 2 + Math.random() * 6,
        vy: 14 + Math.random() * 34,
        vx: (Math.random() - 0.5) * 16,
        p: Math.random() * 6.28,
        s: 0.8 + Math.random() * 1.8,
        hue: Math.random() * 360
      });
    }
  }

  function drawSparkleStar(ctx, x, y, size, color, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.quadraticCurveTo(size * 0.16, -size * 0.16, size, 0);
    ctx.quadraticCurveTo(size * 0.16, size * 0.16, 0, size);
    ctx.quadraticCurveTo(-size * 0.16, size * 0.16, -size, 0);
    ctx.quadraticCurveTo(-size * 0.16, -size * 0.16, 0, -size);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function frame(ts) {
    if (FX.mode === "off" || FX.paused || !FX.names.length || document.hidden) {
      FX.raf = 0;
      return;
    }
    FX.raf = requestAnimationFrame(frame);
    const step = FX.mode === "low" ? 50 : 33;
    if (ts - FX.last < step) return;
    const dt = Math.min(0.1, (ts - FX.last) / 1000 || 0.03);
    FX.last = ts;
    const ctx = FX.ctx;
    ctx.setTransform(FX.dpr, 0, 0, FX.dpr, 0, 0);
    ctx.clearRect(0, 0, FX.w, FX.h);
    const th = FX.theme;
    const accent = th && th.accent ? th.accent : "#9ad0ff";
    const warm = th && th.warm ? th.warm : "#ffd166";
    const text = th && th.text ? th.text : "#ffffff";

    // Audio reactivity is strictly FX: HIGH ("full") only, and skipped for the 5 calm chill themes
    const a = FX.audio;
    const isChill = Boolean(th && CHILL_THEMES.has(th.id));
    const reactiveOn = FX.mode === "full" && !isChill && a.playing && (performance.now() - a.lastAt) < 420;
    const rKick = reactiveOn ? a.kick : 0;
    const rBass = reactiveOn ? a.bass : 0;
    const rMid = reactiveOn ? a.mid : 0;
    const rHigh = reactiveOn ? a.high : 0;
    const rLoud = reactiveOn ? a.loudness : 0;
    if (reactiveOn) {
      a.kick *= Math.exp(-9 * dt);
      if (a.kick < 0.01) a.kick = 0;
      a.high *= Math.exp(-7 * dt);
      if (a.high < 0.01) a.high = 0;
      a.bass *= Math.exp(-4.5 * dt);
      a.mid *= Math.exp(-4.5 * dt);
      a.kickMeteorCd = Math.max(0, a.kickMeteorCd - dt);
      a.kickFireworkCd = Math.max(0, a.kickFireworkCd - dt);
    } else {
      a.kick = 0; a.bass = 0; a.mid = 0; a.high = 0; a.loudness = 0;
      a.kickMeteorCd = 0; a.kickFireworkCd = 0;
    }

    FX.t += dt * (1 + rBass * 0.28 + rKick * 0.42);

    if (FX.names.includes("aurora")) {
      const bands = FX.mode === "low" ? 2 : 3;
      const cols = [accent, warm, "#60a5fa"];
      const ampBoost = 1 + rBass * 0.45 + rKick * 0.55;
      const alphaBoost = 0.13 + rMid * 0.10 + rKick * 0.13;
      for (let b = 0; b < bands; b++) {
        ctx.beginPath();
        const y0 = FX.h * (0.14 + b * 0.11);
        ctx.moveTo(0, y0);
        for (let x = 0; x <= FX.w; x += 24) {
          const y = y0 + Math.sin(x * 0.0045 + FX.t * (0.55 + b * 0.18) + b * 2) * 32 * ampBoost
                       + Math.cos(x * 0.009 - FX.t * 0.35 + b) * 14 * ampBoost;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(FX.w, y0 + 170 + rKick * 32);
        ctx.lineTo(0, y0 + 170 + rKick * 32);
        ctx.closePath();
        const g = ctx.createLinearGradient(0, y0 - 20, 0, y0 + 160 + rKick * 32);
        g.addColorStop(0, rgba(cols[b % cols.length], 0));
        g.addColorStop(0.35, rgba(cols[b % cols.length], Math.min(0.42, alphaBoost)));
        g.addColorStop(1, rgba(cols[b % cols.length], 0));
        ctx.fillStyle = g;
        ctx.fill();
      }
    }

    if (FX.names.includes("borealis")) {
      // Secret Northern Lights: vertical curtains, hue-cycling green > cyan > violet > magenta
      const cols = FX.mode === "low" ? 34 : 70;
      const cw = FX.w / cols;
      const glowTop = Math.min(0.36, 0.17 + rKick * 0.15 + rMid * 0.08);
      const glowMid = Math.min(0.24, 0.10 + rBass * 0.08 + rKick * 0.07);
      const dropBoost = (rBass * 0.08 + rKick * 0.07) * FX.h;
      const liftBoost = rKick * 0.03 * FX.h;
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < cols; i++) {
        const wave = Math.sin(i * 0.18 + FX.t * 0.6) + Math.sin(i * 0.07 - FX.t * 0.35) * 1.4;
        const top = Math.max(0, FX.h * 0.08 + (wave + 2.4) * FX.h * 0.035 - liftBoost);
        const bot = FX.h * 0.62 + Math.sin(i * 0.11 + FX.t * 0.45) * FX.h * 0.06 + dropBoost;
        const flick = 0.55 + 0.45 * Math.sin(FX.t * 1.7 + i * 0.9);
        const hue = (140 + Math.sin(i * 0.05 + FX.t * 0.25) * 70 + FX.t * 14 + rHigh * 24) % 360;
        const g = ctx.createLinearGradient(0, top, 0, bot);
        g.addColorStop(0, "hsla(" + (hue + 60) + ",100%,70%,0)");
        g.addColorStop(0.25, "hsla(" + (hue + 60) + ",100%,65%," + (glowTop * flick).toFixed(3) + ")");
        g.addColorStop(0.6, "hsla(" + hue + ",100%,55%," + (glowMid * flick).toFixed(3) + ")");
        g.addColorStop(1, "hsla(" + hue + ",100%,50%,0)");
        ctx.fillStyle = g;
        ctx.fillRect(i * cw, top, cw + 1, bot - top);
      }
      ctx.globalCompositeOperation = "source-over";
    }

    if (FX.names.includes("opal")) {
      const ribbons = FX.mode === "low" ? 3 : 5;
      const pal = ["#b8f2e6", "#f3c6ff", "#ffd6a5", "#a0c4ff", "#fdffb6"];
      const radMult = 1 + rBass * 0.22 + rKick * 0.18;
      const a0 = Math.min(0.28, 0.12 + rMid * 0.08 + rKick * 0.09);
      const a1 = Math.min(0.14, 0.05 + rHigh * 0.05 + rKick * 0.04);
      for (let i = 0; i < ribbons; i++) {
        const cx = FX.w * (0.18 + ((i * 0.21 + Math.sin(FX.t * 0.22 + i) * 0.08 + 1) % 0.8));
        const cy = FX.h * (0.2 + ((i * 0.19 + Math.cos(FX.t * 0.18 + i * 1.4) * 0.1 + 1) % 0.7));
        const rad = Math.max(FX.w, FX.h) * (0.22 + (i % 3) * 0.07) * radMult;
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
        g.addColorStop(0, rgba(pal[i % pal.length], a0));
        g.addColorStop(0.5, rgba(pal[(i + 2) % pal.length], a1));
        g.addColorStop(1, rgba(pal[i % pal.length], 0));
        ctx.fillStyle = g;
        ctx.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
      }
    }

    if (FX.names.includes("trippy")) {
      const cx = FX.w * 0.5;
      const cy = FX.h * 0.45;
      const maxR = Math.hypot(FX.w, FX.h) * 0.72;
      const rings = FX.mode === "low" ? 6 : 11;
      const wobbleMult = 1 + rBass * 0.65 + rKick * 0.85;
      const alphaBase = Math.min(0.42, 0.18 + rKick * 0.18 + rLoud * 0.08);
      ctx.lineWidth = 2.2 + rKick * 2.4;
      for (let i = 0; i < rings; i++) {
        const prog = ((FX.t * 0.18 + i / rings) % 1);
        const r = 24 + prog * maxR + rKick * 14;
        const hue = (FX.t * 48 + i * 34 + rHigh * 30) % 360;
        ctx.beginPath();
        const steps = FX.mode === "low" ? 36 : 64;
        for (let aIdx = 0; aIdx <= steps; aIdx++) {
          const ang = (aIdx / steps) * Math.PI * 2;
          const wobble = Math.sin(ang * 5 + FX.t * 1.9 * (i % 2 ? 1 : -1) + i) * (10 + prog * 18) * wobbleMult;
          const px = cx + Math.cos(ang) * (r + wobble);
          const py = cy + Math.sin(ang) * (r + wobble);
          if (aIdx === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.strokeStyle = `hsla(${hue.toFixed(0)}, 95%, 62%, ${(alphaBase * (1 - prog * 0.65)).toFixed(3)})`;
        ctx.stroke();
      }
    }

    if (FX.names.includes("rainbow")) {
      // Pete's Pretzels signature Moving RGB Rainbow:
      // 1) Trippy rotating rainbow sacred-geometry prism petals (distinct from Fly Fishing's Kaleidoscope rings)
      // 2) Full-spectrum RGB 4-point diamond stars twinkling & flaring on beats
      const cx = FX.w * 0.5;
      const cy = FX.h * 0.48;
      const maxR = Math.hypot(FX.w, FX.h) * 0.68;
      const layers = FX.mode === "low" ? 4 : 7;
      const steps = FX.mode === "low" ? 48 : 84;
      const pulseR = 1 + rBass * 0.14 + rKick * 0.18;
      const layerAlpha = Math.min(0.38, 0.16 + rMid * 0.08 + rKick * 0.14);

      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.lineWidth = 1.8 + rKick * 2.1;
      for (let i = 0; i < layers; i++) {
        const prog = ((FX.t * 0.14 + i / layers) % 1);
        const baseR = (36 + prog * maxR) * pulseR;
        const petals = i % 2 === 0 ? 6 : 8;
        const rot = FX.t * (0.28 + i * 0.04) * (i % 2 === 0 ? 1 : -1);
        const hue = (FX.t * 52 + i * 52 + rHigh * 35) % 360;
        const petalDepth = (0.20 + 0.09 * Math.sin(FX.t * 1.1 + i)) * (1 + rBass * 0.35 + rKick * 0.45);
        ctx.beginPath();
        for (let s = 0; s <= steps; s++) {
          const ang = (s / steps) * Math.PI * 2;
          const wave = Math.cos(ang * petals + rot * 2.2) * petalDepth
                     + Math.sin(ang * (petals * 0.5) - rot * 1.4) * (petalDepth * 0.45);
          const rad = baseR * (1 + wave);
          const px = cx + Math.cos(ang + rot) * rad;
          const py = cy + Math.sin(ang + rot) * rad;
          if (s === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
        const a = layerAlpha * (1 - prog * 0.62) * Math.min(1, prog * 4.5);
        ctx.strokeStyle = `hsla(${hue.toFixed(0)}, 100%, 62%, ${a.toFixed(3)})`;
        ctx.stroke();
      }
      ctx.restore();

      // Full-spectrum RGB diamond sparkle stars (like Diamond Sparkly, shifting through RGB hues)
      const starCount = FX.mode === "low" ? 16 : 34;
      const glint = Math.min(1, rHigh * 0.8 + rKick * 0.6);
      for (let i = 0; i < Math.min(starCount, FX.particles.length); i++) {
        const p = FX.particles[i];
        const baseTw = Math.pow(0.5 + 0.5 * Math.sin(FX.t * (1.8 + p.s) + p.p), 3);
        const tw = Math.min(1, baseTw + glint * (i % 3 === 0 ? 0.55 : 0.24));
        if (tw > 0.1) {
          const hue = (FX.t * 65 + p.hue + i * 24) % 360;
          const sz = (4.5 + p.r * 1.15) * (1 + glint * 0.55);
          const col = `hsl(${hue.toFixed(0)}, 100%, 66%)`;
          drawSparkleStar(ctx, p.x, p.y, sz, col, Math.min(0.95, tw * (0.76 + glint * 0.24)));
          if (tw > 0.55) {
            drawSparkleStar(ctx, p.x, p.y, sz * 0.48, "#ffffff", Math.min(0.9, tw * 0.72));
          }
        }
      }
    }

    if (FX.names.includes("canopy")) {
      // Amazon Emerald: swaying translucent rainforest light shafts from canopy above
      const beams = FX.mode === "low" ? 4 : 7;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const beamAlpha = Math.min(0.24, 0.08 + rMid * 0.07 + rKick * 0.09);
      for (let i = 0; i < beams; i++) {
        const bx = FX.w * ((i + 0.5) / beams) + Math.sin(FX.t * 0.35 + i * 1.3) * 34;
        const bw = (FX.w / beams) * (0.42 + 0.14 * Math.sin(FX.t * 0.6 + i)) * (1 + rBass * 0.25 + rKick * 0.2);
        const tilt = 40 + Math.sin(FX.t * 0.4 + i) * 28;
        const g = ctx.createLinearGradient(bx, 0, bx + tilt, FX.h * 0.85);
        g.addColorStop(0, rgba(accent, beamAlpha));
        g.addColorStop(0.55, rgba(warm, beamAlpha * 0.42));
        g.addColorStop(1, rgba(accent, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(bx - bw * 0.4, 0);
        ctx.lineTo(bx + bw * 0.4, 0);
        ctx.lineTo(bx + tilt + bw, FX.h * 0.88);
        ctx.lineTo(bx + tilt - bw * 0.6, FX.h * 0.88);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    if (FX.names.includes("fireflies")) {
      // Amazon Emerald: glowing neon-emerald & gold rainforest fireflies pulsing on beats
      const count = FX.mode === "low" ? 20 : 42;
      const spd = 0.5 + rBass * 0.45 + rKick * 0.7;
      const glowMult = 1 + rMid * 0.45 + rKick * 0.55;
      for (let idx = 0; idx < Math.min(count, FX.particles.length); idx++) {
        const p = FX.particles[idx];
        p.y -= p.vy * spd * dt;
        const fx = p.x + Math.sin(FX.t * (0.9 + p.s * 0.4) + p.p) * 30;
        if (p.y < -20) { p.y = FX.h + 20; p.x = Math.random() * FX.w; }
        const col = idx % 3 === 0 ? warm : accent;
        const pulse = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(FX.t * (2.2 + p.s) + p.p), 2);
        const rad = (p.r * 2.2 + 3) * (1 + rKick * 0.35);
        const g = ctx.createRadialGradient(fx, p.y, 0, fx, p.y, rad);
        g.addColorStop(0, rgba("#ffffff", Math.min(0.95, 0.72 * pulse * glowMult)));
        g.addColorStop(0.32, rgba(col, Math.min(0.85, 0.48 * pulse * glowMult)));
        g.addColorStop(1, rgba(col, 0));
        ctx.fillStyle = g;
        ctx.fillRect(fx - rad, p.y - rad, rad * 2, rad * 2);
      }
    }

    if (FX.names.includes("royal")) {
      // Royal Lye Indigo: deep indigo-violet twilight nebula clouds + golden starburst rings
      const orbs = FX.mode === "low" ? 3 : 5;
      const pal = ["#7c93ff", "#b388ff", "#ffd23f", "#64b5f6", "#c77dff"];
      const rBoost = 1 + rBass * 0.2 + rKick * 0.24;
      for (let i = 0; i < orbs; i++) {
        const cx = FX.w * (0.15 + ((i * 0.22 + Math.sin(FX.t * 0.16 + i) * 0.07 + 1) % 0.78));
        const cy = FX.h * (0.22 + ((i * 0.17 + Math.cos(FX.t * 0.14 + i * 1.2) * 0.08 + 1) % 0.62));
        const rad = Math.max(FX.w, FX.h) * (0.20 + (i % 3) * 0.06) * rBoost;
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
        g.addColorStop(0, rgba(pal[i % pal.length], Math.min(0.24, 0.10 + rMid * 0.07 + rKick * 0.08)));
        g.addColorStop(1, rgba(pal[i % pal.length], 0));
        ctx.fillStyle = g;
        ctx.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
      }
      // Subtle golden royal star glints
      const sc = FX.mode === "low" ? 8 : 16;
      const glint = Math.min(1, rHigh * 0.75 + rKick * 0.55);
      for (let i = 0; i < Math.min(sc, FX.particles.length); i++) {
        const p = FX.particles[i];
        const tw = Math.min(1, Math.pow(0.5 + 0.5 * Math.sin(FX.t * (1.4 + p.s) + p.p), 3) + glint * 0.45);
        if (tw > 0.16) {
          drawSparkleStar(ctx, p.x, p.y, (3.5 + p.r * 0.85) * (1 + glint * 0.5), i % 2 === 0 ? warm : accent, tw * 0.78);
        }
      }
    }

    if (FX.names.includes("dunes")) {
      // Sahara Gold: shimmering layered golden desert dune silhouettes + warm heat-haze sun glow
      const sunX = FX.w * 0.72;
      const sunY = FX.h * 0.26;
      const sunR = Math.max(FX.w, FX.h) * (0.24 + rBass * 0.05 + rKick * 0.06);
      const sg = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, sunR);
      sg.addColorStop(0, rgba(warm, Math.min(0.28, 0.14 + rKick * 0.12 + rMid * 0.05)));
      sg.addColorStop(0.5, rgba(accent, 0.06 + rBass * 0.04));
      sg.addColorStop(1, rgba(accent, 0));
      ctx.fillStyle = sg;
      ctx.fillRect(sunX - sunR, sunY - sunR, sunR * 2, sunR * 2);

      for (let i = 0; i < 3; i++) {
        const base = FX.h * (0.72 + i * 0.085);
        const amp = (14 + i * 7) * (1 + rBass * 0.35 + rKick * 0.3);
        const len = 320 + i * 110;
        ctx.beginPath();
        ctx.moveTo(0, FX.h);
        for (let x = 0; x <= FX.w; x += 20) {
          ctx.lineTo(x, base + Math.sin((x / len) * 6.28 + FX.t * (0.22 + i * 0.1) + i * 1.4) * amp);
        }
        ctx.lineTo(FX.w, FX.h);
        ctx.closePath();
        ctx.fillStyle = rgba(i === 0 ? warm : accent, 0.065 + i * 0.03 + rMid * 0.025);
        ctx.fill();
      }
    }

    if (FX.names.includes("cybergrid")) {
      // Neon Tokyo Cyber: retrowave scrolling perspective horizon grid + vertical neon data streaks
      const horizonY = FX.h * 0.56;
      const glow = Math.min(1, 0.42 + rBass * 0.32 + rKick * 0.48);
      // Horizon neon sunset glow
      const hg = ctx.createLinearGradient(0, horizonY - 90, 0, horizonY + 80);
      hg.addColorStop(0, rgba(accent, 0));
      hg.addColorStop(0.5, rgba(accent, Math.min(0.32, 0.12 + rKick * 0.16 + rMid * 0.06)));
      hg.addColorStop(1, rgba(warm, 0));
      ctx.fillStyle = hg;
      ctx.fillRect(0, horizonY - 90, FX.w, 170);

      // Perspective horizontal scrolling lines
      const hLines = FX.mode === "low" ? 7 : 12;
      const scroll = (FX.t * (0.48 + rBass * 0.35)) % 1;
      ctx.lineWidth = 1.1 + rKick * 1.1;
      for (let i = 0; i < hLines; i++) {
        const p = (i + scroll) / hLines;
        const y = horizonY + Math.pow(p, 2.2) * (FX.h - horizonY);
        ctx.strokeStyle = rgba(warm, (0.08 + p * 0.28) * glow);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(FX.w, y);
        ctx.stroke();
      }
      // Perspective radiating vertical grid lines
      const vLines = FX.mode === "low" ? 9 : 15;
      const cx = FX.w * 0.5;
      for (let i = -vLines; i <= vLines; i++) {
        const xTop = cx + i * (FX.w / vLines) * 0.32;
        const xBot = cx + i * (FX.w / vLines) * 1.85;
        ctx.strokeStyle = rgba(accent, 0.18 * glow);
        ctx.beginPath();
        ctx.moveTo(xTop, horizonY);
        ctx.lineTo(xBot, FX.h);
        ctx.stroke();
      }
      // Subtle vertical neon Tokyo rain streaks in upper sky
      const streaks = FX.mode === "low" ? 10 : 22;
      const rainSpd = 2.1 + rBass * 1.2 + rKick * 1.8;
      for (let i = 0; i < Math.min(streaks, FX.particles.length); i++) {
        const p = FX.particles[i];
        p.y += p.vy * rainSpd * dt;
        if (p.y > horizonY) { p.y = -24; p.x = Math.random() * FX.w; }
        const len = 14 + p.r * 2.5 + rHigh * 14;
        ctx.strokeStyle = rgba(i % 2 === 0 ? warm : accent, Math.min(0.75, 0.25 + rHigh * 0.35 + rKick * 0.2));
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x, p.y + len);
        ctx.stroke();
      }
    }

    if (FX.names.includes("caustics")) {
      // Coral Reef Teal: sunlit underwater caustic rays shimmering down from the surface
      const rays = FX.mode === "low" ? 4 : 8;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const rayA = Math.min(0.24, 0.085 + rMid * 0.075 + rKick * 0.09);
      for (let i = 0; i < rays; i++) {
        const x0 = FX.w * ((i + 0.5) / rays) + Math.sin(FX.t * 0.55 + i * 1.7) * 42;
        const spread = (38 + (i % 3) * 24) * (1 + rBass * 0.3 + rKick * 0.25);
        const sway = Math.cos(FX.t * 0.45 + i * 1.1) * 56;
        const g = ctx.createLinearGradient(x0, 0, x0 + sway, FX.h * 0.82);
        g.addColorStop(0, rgba(accent, rayA));
        g.addColorStop(0.5, rgba(text, rayA * 0.45));
        g.addColorStop(1, rgba(accent, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(x0 - spread * 0.3, 0);
        ctx.lineTo(x0 + spread * 0.3, 0);
        ctx.lineTo(x0 + sway + spread, FX.h * 0.85);
        ctx.lineTo(x0 + sway - spread * 0.8, FX.h * 0.85);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    if (FX.names.includes("cryo")) {
      // Glacial Cryo Frost: icy hexagonal frost prisms & polar aurora haze flaring on highs/kicks
      const crystals = FX.mode === "low" ? 4 : 8;
      const glint = Math.min(1, rHigh * 0.7 + rKick * 0.65);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < crystals; i++) {
        const p = FX.particles[i % FX.particles.length];
        const cx = p.x;
        const cy = p.y;
        const r = (18 + (i % 3) * 14) * (1 + rBass * 0.2 + rKick * 0.32);
        const rot = FX.t * (0.25 + (i % 3) * 0.1) * (i % 2 === 0 ? 1 : -1) + i;
        const a = Math.min(0.55, 0.12 + 0.14 * (0.5 + 0.5 * Math.sin(FX.t * 1.3 + i)) + glint * 0.25);
        ctx.strokeStyle = rgba(i % 2 === 0 ? accent : warm, a);
        ctx.lineWidth = 1.2 + glint * 1.0;
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const ang = rot + (k * Math.PI) / 3;
          const vx = cx + Math.cos(ang) * r;
          const vy = cy + Math.sin(ang) * r;
          if (k === 0) ctx.moveTo(vx, vy); else ctx.lineTo(vx, vy);
        }
        ctx.closePath();
        ctx.stroke();
        // Inner star spokes
        for (let k = 0; k < 3; k++) {
          const ang = rot + (k * Math.PI) / 3;
          ctx.beginPath();
          ctx.moveTo(cx - Math.cos(ang) * r, cy - Math.sin(ang) * r);
          ctx.lineTo(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    if (FX.names.includes("goldrays")) {
      // Solid Gold UI: rotating radiant liquid-gold sunbeams + molten shimmer halo
      const cx = FX.w * 0.5;
      const cy = FX.h * 0.42;
      const maxR = Math.hypot(FX.w, FX.h) * 0.78;
      const rays = FX.mode === "low" ? 6 : 12;
      const alpha = Math.min(0.24, 0.075 + rMid * 0.065 + rKick * 0.095);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < rays; i++) {
        const ang = (i / rays) * Math.PI * 2 + FX.t * (0.12 + rBass * 0.1);
        const span = (Math.PI / rays) * (0.38 + rKick * 0.18);
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxR);
        g.addColorStop(0, rgba(warm, alpha * 1.4));
        g.addColorStop(0.5, rgba(accent, alpha * 0.65));
        g.addColorStop(1, rgba(accent, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, maxR, ang - span, ang + span);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    if (FX.names.includes("diamonds")) {
      // Diamond Sparkly: faceted icy crystal diamonds with crisp prismatic refraction flares
      const count = FX.mode === "low" ? 6 : 14;
      const glint = Math.min(1, rHigh * 0.85 + rKick * 0.65);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < Math.min(count, FX.particles.length); i++) {
        const p = FX.particles[i];
        const tw = Math.min(1, Math.pow(0.5 + 0.5 * Math.sin(FX.t * (1.7 + p.s * 0.6) + p.p), 2) + glint * 0.5);
        if (tw < 0.15) continue;
        const r = (7 + p.r * 1.6) * (1 + glint * 0.45);
        const hue = (195 + Math.sin(FX.t * 1.8 + i) * 45 + rHigh * 40) % 360;
        ctx.strokeStyle = `hsla(${hue.toFixed(0)}, 100%, 84%, ${(tw * 0.68).toFixed(3)})`;
        ctx.fillStyle = `hsla(${hue.toFixed(0)}, 100%, 92%, ${(tw * 0.16).toFixed(3)})`;
        ctx.lineWidth = 1.2 + glint * 0.9;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - r * 1.35);
        ctx.lineTo(p.x + r * 0.85, p.y);
        ctx.lineTo(p.x, p.y + r * 1.35);
        ctx.lineTo(p.x - r * 0.85, p.y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    if (FX.names.includes("matrix")) {
      // Phosphor Green: subtle falling phosphor terminal streaks surging on beats
      const count = FX.mode === "low" ? 14 : 30;
      const spd = 1.5 + rBass * 1.1 + rKick * 1.8;
      for (let i = 0; i < Math.min(count, FX.particles.length); i++) {
        const p = FX.particles[i];
        p.y += p.vy * spd * dt;
        if (p.y > FX.h + 40) { p.y = -30; p.x = Math.random() * FX.w; }
        const len = 18 + p.r * 4 + rKick * 18;
        const g = ctx.createLinearGradient(p.x, p.y - len, p.x, p.y);
        g.addColorStop(0, rgba(accent, 0));
        g.addColorStop(1, rgba(accent, Math.min(0.75, 0.24 + rHigh * 0.25 + rKick * 0.28)));
        ctx.strokeStyle = g;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - len);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      }
    }

    if (FX.names.includes("lightning")) {
      // Storm Cloud: atmospheric distant lightning sheet flash on strong kicks (FX: HIGH)
      if (reactiveOn && rKick > 0.36) {
        const lx = FX.w * (0.2 + ((Math.sin(FX.t * 17) * 0.5 + 0.5) * 0.6));
        const ly = FX.h * 0.22;
        const lr = Math.max(FX.w, FX.h) * (0.35 + rKick * 0.22);
        const lg = ctx.createRadialGradient(lx, ly, 0, lx, ly, lr);
        lg.addColorStop(0, rgba("#e6f4ff", Math.min(0.32, rKick * 0.32)));
        lg.addColorStop(0.5, rgba(accent, rKick * 0.14));
        lg.addColorStop(1, rgba(accent, 0));
        ctx.fillStyle = lg;
        ctx.fillRect(0, 0, FX.w, FX.h);
      }
    }

    if (FX.names.includes("clouds")) {
      for (const c of FX.clouds) {
        c.x += c.v * (1 + rBass * 0.35) * dt;
        if (c.x - c.r > FX.w) c.x = -c.r;
        const g = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, c.r);
        g.addColorStop(0, rgba(text, c.a + rKick * 0.04));
        g.addColorStop(1, rgba(text, 0));
        ctx.fillStyle = g;
        ctx.fillRect(c.x - c.r, c.y - c.r, c.r * 2, c.r * 2);
      }
    }

    if (FX.names.includes("stars")) {
      ctx.fillStyle = text;
      const starBoost = rHigh * 0.35 + rKick * 0.25;
      for (const s of FX.stars) {
        ctx.globalAlpha = Math.min(1, 0.18 + 0.5 * (0.5 + 0.5 * Math.sin(FX.t * s.s + s.p)) + starBoost);
        const sz = s.r * (1 + rKick * 0.35);
        ctx.fillRect(s.x, s.y, sz, sz);
      }
      ctx.globalAlpha = 1;
    }

    if (FX.names.includes("waves")) {
      const waveBoost = 1 + rBass * 0.55 + rKick * 0.65;
      for (let i = 0; i < 3; i++) {
        const base = FX.h * (0.78 + i * 0.07);
        const amp = (9 + i * 6) * waveBoost;
        const len = 240 + i * 90;
        ctx.beginPath();
        ctx.moveTo(0, FX.h);
        for (let x = 0; x <= FX.w; x += 16) {
          ctx.lineTo(x, base + Math.sin((x / len) * 6.28 + FX.t * (0.5 + i * 0.25) * (i % 2 ? -1 : 1)) * amp);
        }
        ctx.lineTo(FX.w, FX.h);
        ctx.closePath();
        ctx.fillStyle = rgba(accent, Math.min(0.24, 0.05 + i * 0.025 + rMid * 0.04 + rKick * 0.05));
        ctx.fill();
      }
    }

    if (FX.names.includes("lanterns")) {
      const lSpd = 0.45 + rBass * 0.35 + rKick * 0.55;
      const lGlow = 1 + rMid * 0.35 + rKick * 0.45;
      for (const p of FX.particles) {
        p.y -= p.vy * lSpd * dt;
        const swayX = p.x + Math.sin(FX.t * p.s + p.p) * 18;
        if (p.y < -30) { p.y = FX.h + 25; p.x = Math.random() * FX.w; }
        const rad = p.r * 2.6 * (1 + rKick * 0.28);
        const pulse = 0.55 + 0.45 * Math.sin(FX.t * p.s * 1.4 + p.p);
        const g = ctx.createRadialGradient(swayX, p.y, 0, swayX, p.y, rad);
        g.addColorStop(0, rgba(warm, Math.min(0.85, 0.42 * pulse * lGlow)));
        g.addColorStop(0.45, rgba(accent, Math.min(0.6, 0.2 * pulse * lGlow)));
        g.addColorStop(1, rgba(accent, 0));
        ctx.fillStyle = g;
        ctx.fillRect(swayX - rad, p.y - rad, rad * 2, rad * 2);
      }
    }

    if (FX.names.includes("biolum")) {
      const bioRadMult = 1 + rBass * 0.35 + rKick * 0.42;
      const bioAlpha = Math.min(0.75, 0.36 + rMid * 0.22 + rKick * 0.26);
      const bioSpeed = 0.55 + rBass * 0.45 + rKick * 0.6;
      for (let idx = 0; idx < FX.particles.length; idx++) {
        const p = FX.particles[idx];
        p.y -= p.vy * bioSpeed * dt;
        const bx = p.x + Math.sin(FX.t * p.s + p.p) * 22;
        if (p.y < -25) { p.y = FX.h + 20; p.x = Math.random() * FX.w; }
        const col = idx % 3 === 0 ? warm : accent;
        const pulse = 0.45 + 0.55 * Math.sin(FX.t * p.s * 1.7 + p.p);
        const rad = p.r * 2.4 * bioRadMult;
        const g = ctx.createRadialGradient(bx, p.y, 0, bx, p.y, rad);
        g.addColorStop(0, rgba(col, bioAlpha * pulse));
        g.addColorStop(1, rgba(col, 0));
        ctx.fillStyle = g;
        ctx.fillRect(bx - rad, p.y - rad, rad * 2, rad * 2);
      }
    }

    if (FX.names.includes("embers")) {
      const emberSpeed = 1.15 + rBass * 1.05 + rKick * 1.75;
      const emberRadMult = 1 + rKick * 0.45 + rBass * 0.2;
      const emberAlpha = Math.min(0.95, 0.65 + rKick * 0.30);
      for (let idx = 0; idx < FX.particles.length; idx++) {
        const p = FX.particles[idx];
        p.y -= p.vy * emberSpeed * dt;
        p.x += (p.vx + Math.sin(FX.t * 2.2 + p.p) * 14) * dt;
        if (p.y < -15) { p.y = FX.h + 10; p.x = Math.random() * FX.w; }
        if (p.x < -10) p.x = FX.w + 10;
        if (p.x > FX.w + 10) p.x = -10;
        const flicker = 0.4 + 0.6 * Math.abs(Math.sin(FX.t * 4.5 + p.p));
        const col = idx % 2 === 0 ? accent : warm;
        const rad = Math.max(2, p.r * 1.4 * emberRadMult);
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rad * 2);
        g.addColorStop(0, rgba(col, emberAlpha * flicker));
        g.addColorStop(1, rgba(col, 0));
        ctx.fillStyle = g;
        ctx.fillRect(p.x - rad * 2, p.y - rad * 2, rad * 4, rad * 4);
      }
    }

    if (FX.names.includes("golddust")) {
      const gdSpd = 0.35 + rBass * 0.45 + rKick * 0.7;
      const gdBoost = rHigh * 0.35 + rKick * 0.3;
      for (const p of FX.particles) {
        p.y -= p.vy * gdSpd * dt;
        p.x += Math.sin(FX.t * p.s + p.p) * (8 + rMid * 14) * dt;
        if (p.y < -10) { p.y = FX.h + 10; p.x = Math.random() * FX.w; }
        const a = Math.min(1, 0.18 + 0.52 * (0.5 + 0.5 * Math.sin(FX.t * p.s * 2 + p.p)) + gdBoost);
        ctx.fillStyle = rgba(warm, a);
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(1.2, p.r * 0.42) * (1 + rKick * 0.4), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (FX.names.includes("snow")) {
      const sSpd = 0.75 + rBass * 0.35 + rKick * 0.55;
      for (const p of FX.particles) {
        p.y += p.vy * sSpd * dt;
        p.x += Math.sin(FX.t * p.s + p.p) * (16 + rMid * 18) * dt;
        if (p.y > FX.h + 12) { p.y = -10; p.x = Math.random() * FX.w; }
        ctx.fillStyle = rgba(text, Math.min(0.85, 0.35 + rHigh * 0.32 + rKick * 0.2));
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(1.1, p.r * 0.42) * (1 + rHigh * 0.35), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (FX.names.includes("sparkles")) {
      const count = FX.mode === "low" ? 14 : 26;
      const glint = Math.min(1, rHigh * 0.75 + rKick * 0.55);
      for (let i = 0; i < Math.min(count, FX.particles.length); i++) {
        const p = FX.particles[i];
        const baseTw = Math.pow(0.5 + 0.5 * Math.sin(FX.t * (1.6 + p.s) + p.p), 4);
        const tw = Math.min(1, baseTw + glint * (i % 3 === 0 ? 0.55 : 0.22));
        if (tw > 0.12) {
          const sz = (4 + p.r * 1.1) * (1 + glint * 0.55);
          drawSparkleStar(ctx, p.x, p.y, sz, i % 2 === 0 ? "#ffffff" : accent, Math.min(0.96, tw * (0.72 + glint * 0.26)));
        }
      }
    }

    if (FX.names.includes("fireworks")) {
      const palette = ["#ff4d8d", "#ffd166", "#00f5d4", "#a78bfa", "#ff7849", "#6ee79c"];
      // On FX: HIGH, big kicks pop an instant sky burst right on the beat!
      if (reactiveOn && rKick > 0.36 && a.kickFireworkCd <= 0 && FX.bursts.length < 95) {
        a.kickFireworkCd = 0.42;
        const bx = FX.w * (0.14 + Math.random() * 0.72);
        const by = FX.h * (0.14 + Math.random() * 0.36);
        const col = palette[Math.floor(Math.random() * palette.length)];
        const sparks = 18 + Math.round(rKick * 8);
        for (let k = 0; k < sparks; k++) {
          const ang = (Math.PI * 2 * k) / sparks + (Math.random() - 0.5) * 0.22;
          const spd = (75 + Math.random() * 125) * (0.9 + rKick * 0.35);
          FX.bursts.push({
            x: bx, y: by,
            vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
            life: 1, decay: 0.75 + Math.random() * 0.4, color: col
          });
        }
      }
      FX.nextRocket -= dt;
      if (FX.nextRocket <= 0 && FX.rockets.length < (FX.mode === "low" ? 2 : 3)) {
        FX.nextRocket = FX.mode === "low" ? 1.8 + Math.random() * 1.4 : 0.95 + Math.random() * 1.1;
        FX.rockets.push({
          x: FX.w * (0.14 + Math.random() * 0.72),
          y: FX.h + 10,
          ty: FX.h * (0.14 + Math.random() * 0.36),
          vy: -(320 + Math.random() * 140),
          vx: (Math.random() - 0.5) * 45,
          color: palette[Math.floor(Math.random() * palette.length)]
        });
      }
      for (let i = FX.rockets.length - 1; i >= 0; i--) {
        const r = FX.rockets[i];
        r.x += r.vx * dt;
        r.y += r.vy * dt;
        ctx.fillStyle = rgba(r.color, 0.85);
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.2, 0, Math.PI * 2);
        ctx.fill();
        if (r.y <= r.ty) {
          const sparks = FX.mode === "low" ? 12 : 20;
          for (let k = 0; k < sparks; k++) {
            const ang = (Math.PI * 2 * k) / sparks + (Math.random() - 0.5) * 0.25;
            const spd = 65 + Math.random() * 115;
            FX.bursts.push({
              x: r.x, y: r.y,
              vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
              life: 1, decay: 0.7 + Math.random() * 0.45, color: r.color
            });
          }
          FX.rockets.splice(i, 1);
        }
      }
      for (let i = FX.bursts.length - 1; i >= 0; i--) {
        const b = FX.bursts[i];
        b.vx *= 0.985;
        b.vy = b.vy * 0.985 + 68 * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.life -= b.decay * dt;
        if (b.life <= 0) { FX.bursts.splice(i, 1); continue; }
        ctx.fillStyle = rgba(b.color, Math.max(0, b.life * 0.85));
        ctx.beginPath();
        ctx.arc(b.x, b.y, 1.8 * b.life + 0.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (FX.names.includes("meteors") && FX.mode === "full") {
      // On FX: HIGH, big kicks launch an extra bright shooting star right on the beat!
      if (reactiveOn && rKick > 0.34 && a.kickMeteorCd <= 0 && FX.meteors.length < 5) {
        a.kickMeteorCd = 0.36;
        FX.meteors.push({
          x: FX.w * (0.28 + Math.random() * 0.72),
          y: Math.random() * FX.h * 0.36,
          vx: -(440 + Math.random() * 240),
          vy: 240 + Math.random() * 130,
          life: 1,
          boost: 1 + rKick * 0.95
        });
      }
      FX.nextMeteor -= dt;
      if (FX.nextMeteor <= 0 && FX.meteors.length < 3) {
        FX.nextMeteor = 2 + Math.random() * 4;
        FX.meteors.push({ x: FX.w * (0.3 + Math.random() * 0.7), y: Math.random() * FX.h * 0.4, vx: -(380 + Math.random() * 220), vy: 220 + Math.random() * 120, life: 1, boost: 1 });
      }
      for (let i = FX.meteors.length - 1; i >= 0; i--) {
        const m = FX.meteors[i];
        m.x += m.vx * dt; m.y += m.vy * dt; m.life -= dt * 0.7;
        if (m.life <= 0 || m.x < -200 || m.y > FX.h + 100) { FX.meteors.splice(i, 1); continue; }
        const boost = m.boost || 1;
        const len = 0.22 * (1 + (boost - 1) * 0.35);
        const g = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * len, m.y - m.vy * len);
        g.addColorStop(0, rgba(text, Math.min(1, 0.9 * m.life * boost)));
        g.addColorStop(1, rgba(accent, 0));
        ctx.strokeStyle = g;
        ctx.lineWidth = 1.6 * boost;
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(m.x - m.vx * len, m.y - m.vy * len);
        ctx.stroke();
      }
    }
  }

  function startFx() {
    if (FX.raf) cancelAnimationFrame(FX.raf);
    FX.raf = 0;
    syncDomFx();
    if (!FX.canvas) return;
    const visible = !FX.paused && FX.mode !== "off" && FX.names.length > 0;
    FX.canvas.style.display = visible ? "block" : "none";
    const crt = document.querySelector(".toastyy-crt");
    if (crt) crt.style.display = !FX.paused && FX.mode === "full" && FX.names.includes("crt") ? "block" : "none";
    if (!visible) {
      if (FX.ctx && FX.canvas.width && FX.canvas.height) {
        FX.ctx.clearRect(0, 0, FX.canvas.width, FX.canvas.height);
      }
      if (FX.mode === "off" || !FX.names.length) {
        FX.canvas.width = 0;
        FX.canvas.height = 0;
        FX.w = 0;
        FX.h = 0;
        clearFxArrays();
      }
      return;
    }
    if (!FX.canvas.width || !FX.canvas.height || FX.w !== window.innerWidth || FX.h !== window.innerHeight) {
      resizeFx();
    } else if (!FX.stars.length && !FX.particles.length) {
      seedFx();
    }
    FX.last = 0;
    if (!document.hidden && !FX.paused) FX.raf = requestAnimationFrame(frame);
  }

  /* ---------- nav bar ---------- */
  function mountBar(current, opts) {
    if (getParentShell()) return; // outer persistent shell already mounts #toastyy-bar
    if (document.getElementById("toastyy-bar")) return;
    const bar = document.createElement("div");
    bar.id = "toastyy-bar";
    const links = SITES.map((s) =>
      `<a href="${getRouteHref(s.id)}" data-toastyy-route="${s.id}" class="${s.id === current ? "is-current" : ""}">${s.name}</a>`
    ).join("");
    bar.innerHTML =
      `<div class="tb-nav">` +
        `<a class="tb-brand${current === "home" ? " is-current" : ""}" data-toastyy-route="home" href="${getRouteHref("home")}">toastyy.art</a>` +
        `<div class="tb-menu"><button type="button" class="tb-games">Games ▾</button><div class="tb-pop">${links}</div></div>` +
        `<a href="https://soundcloud.com/cheftoasty" target="_blank" rel="noopener">My Music</a>` +
      `</div>` +
      `<span class="tb-spacer"></span>` +
      `<div id="toastyy-bar-deck" class="tb-deck" aria-label="Music Player"></div>`;
    if (opts && opts.barTarget) {
      opts.barTarget.appendChild(bar);
    } else {
      document.body.insertBefore(bar, document.body.firstChild);
    }
    const menu = bar.querySelector(".tb-menu");
    bar.querySelector(".tb-games").addEventListener("click", (e) => { e.stopPropagation(); menu.classList.toggle("open"); });
    bar.addEventListener("click", (e) => {
      const a = e.target && e.target.closest ? e.target.closest("a[data-toastyy-route]") : null;
      if (!a) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      const shell = getActiveShell();
      if (shell && typeof shell.navigate === "function") {
        e.preventDefault();
        menu.classList.remove("open");
        shell.navigate(a.dataset.toastyyRoute);
      }
    });
    document.addEventListener("click", () => menu.classList.remove("open"));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") menu.classList.remove("open"); });
    window.dispatchEvent(new CustomEvent("toastyy-bar-mounted", { detail: { bar, deckSlot: bar.querySelector("#toastyy-bar-deck") } }));
  }

  let frameBridgeBound = false;
  function bindFrameShellBridge() {
    const shell = getParentShell();
    if (!shell || frameBridgeBound) return;
    frameBridgeBound = true;
    document.addEventListener("pointerdown", () => {
      try { if (typeof shell.closeBarMenus === "function") shell.closeBarMenus(); } catch (_) {}
    }, { passive: true, capture: true });
    document.addEventListener("click", (e) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      const a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
      if (!a) return;
      if (a.target && a.target !== "_self" && a.target !== "_top") return;
      const route = a.dataset.toastyyRoute || resolveRouteFromHref(a.getAttribute("href"));
      if (route && typeof shell.navigate === "function") {
        e.preventDefault();
        shell.navigate(route);
      }
    });
  }

  /* ---------- public API ---------- */
  const API = {
    THEMES,
    isMobile: isMobileDevice,
    inShell() { return Boolean(getParentShell()); },
    getShell: getActiveShell,
    getThemeTimestamp() {
      try { return Number(localStorage.getItem(THEME_TS_KEY)) || 0; } catch (_) { return 0; }
    },
    setPaused(paused) {
      const next = Boolean(paused);
      if (FX.paused === next) return;
      FX.paused = next;
      startFx();
    },
    setCurrentRoute(route) {
      const bar = document.getElementById("toastyy-bar");
      if (!bar) return;
      bar.querySelectorAll("a[data-toastyy-route]").forEach((a) => {
        a.classList.toggle("is-current", a.dataset.toastyyRoute === route);
      });
    },
    closeBarMenus() {
      const bar = document.getElementById("toastyy-bar");
      if (!bar) return;
      bar.querySelectorAll(".tb-menu.open").forEach((m) => m.classList.remove("open"));
    },
    applyBarThemeOverride(vars) {
      const bar = document.getElementById("toastyy-bar");
      if (!bar) return;
      const keys = [
        "--hud-bg", "--bg-surface", "--bg-card", "--bg-card-hover",
        "--accent", "--accent-strong", "--accent-ink",
        "--text-main", "--text-muted", "--border-subtle", "--border-strong", "--bg-page"
      ];
      for (const k of keys) {
        if (vars && vars[k]) bar.style.setProperty(k, vars[k]);
        else bar.style.removeProperty(k);
      }
    },
    isReactive(idOrTheme) {
      const id = typeof idOrTheme === "string" ? idOrTheme : (idOrTheme && idOrTheme.id);
      return Boolean(id && !CHILL_THEMES.has(id));
    },
    formatThemeLabel(idOrTheme, opts) {
      const t = typeof idOrTheme === "string"
        ? THEMES.find((x) => x.id === idOrTheme)
        : idOrTheme;
      const name = (opts && opts.name) || (t && t.name) || String(idOrTheme || "");
      const unlocked = !opts || opts.unlocked !== false;
      if (!unlocked) {
        const req = opts && opts.lockReason ? ` (${opts.lockReason})` : "";
        return `\uD83D\uDD12 ${name}${req}`;
      }
      return name;
    },
    setAudioPulse(sample) {
      const a = FX.audio;
      if (FX.mode !== "full" || !sample || !sample.playing) {
        a.playing = false;
        a.kick = 0; a.bass = 0; a.mid = 0; a.high = 0; a.loudness = 0;
        return;
      }
      const c01 = (v) => (v > 0 ? (v < 1 ? v : 1) : 0);
      a.playing = true;
      a.lastAt = performance.now();
      a.kick = Math.max(a.kick, c01(Number(sample.kick) || 0));
      a.bass = Math.max(a.bass * 0.65, c01(Number(sample.bass) || 0));
      a.mid = Math.max(a.mid * 0.65, c01(Number(sample.mid) || 0));
      a.high = Math.max(a.high, c01(Number(sample.high) || 0));
      a.loudness = c01(Number(sample.loudness) || 0);
    },
    bindWheelCycle(selectEl, targetEl, onPick) {
      const host = targetEl || selectEl;
      if (!selectEl || !host || host.__toastyyWheelBound) return;
      host.__toastyyWheelBound = true;
      if (!selectEl.title) selectEl.title = "Scroll mouse wheel to cycle themes";
      let lastWheelMs = 0;
      host.addEventListener("wheel", (e) => {
        if (!e || !e.deltaY) return;
        const enabled = Array.from(selectEl.options || []).filter((o) => !o.disabled);
        if (enabled.length < 2) return;
        e.preventDefault();
        const now = performance.now();
        if (now - lastWheelMs < 85) return;
        lastWheelMs = now;
        const curIdx = enabled.findIndex((o) => o.value === selectEl.value);
        const dir = e.deltaY > 0 ? 1 : -1;
        const nextIdx = curIdx < 0 ? 0 : (curIdx + dir + enabled.length) % enabled.length;
        const nextVal = enabled[nextIdx].value;
        if (nextVal === selectEl.value) return;
        selectEl.value = nextVal;
        if (typeof onPick === "function") {
          onPick(nextVal);
        } else {
          selectEl.dispatchEvent(new Event("change", { bubbles: true }));
        }
      }, { passive: false });
    },
    getTheme() {
      const v = readValue(COOKIE_THEME);
      return THEMES.some((t) => t.id === v && API.isUnlocked(v)) ? v : DEFAULT_THEME;
    },
    setTheme(id, opts) {
      const t = THEMES.find((x) => x.id === id) || THEMES[0];
      const persist = !opts || opts.persist !== false;
      if (persist) {
        writeValue(COOKIE_THEME, t.id);
        try { localStorage.setItem(THEME_TS_KEY, String(Date.now())); } catch (_) {}
      }
      for (const el of [document.documentElement, document.body]) {
        if (t.bg) el.dataset.uiTheme = t.id; else delete el.dataset.uiTheme;
      }
      FX.theme = t;
      FX.names = t.fx || [];
      startFx();
      const shell = getParentShell();
      if (shell && typeof shell.onFrameThemeChange === "function" && (!opts || opts.syncShell !== false)) {
        try { shell.onFrameThemeChange(t.id, { persist, nativeVars: null }); } catch (_) {}
      }
    },
    setBgOnly(id) {
      const t = id ? THEMES.find((x) => x.id === id) : null;
      FX.theme = t || null;
      FX.names = t && Array.isArray(t.fx) ? t.fx : [];
      startFx();
    },
    clearTheme() {
      for (const el of [document.documentElement, document.body]) {
        if (el) delete el.dataset.uiTheme;
      }
      FX.theme = null;
      FX.names = [];
      startFx();
    },
    getDefaultFx() {
      if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return "off";
      return isMobileDevice() ? "off" : "full";
    },
    isDevUnlocked() {
      return readValue(DEV_UNLOCK_KEY) === "1";
    },
    devUnlock(code) {
      const clean = String(code || "").trim().toLowerCase();
      if (fnv1aHex(clean) !== DEV_CODE_HASH) return false;
      writeValue(DEV_UNLOCK_KEY, "1");
      API.unlockTheme("northern-lights");
      window.dispatchEvent(new CustomEvent("toastyy-dev-unlock", { detail: { unlocked: true } }));
      const shell = getParentShell();
      if (shell && typeof shell.onFrameDevUnlock === "function") {
        try { shell.onFrameDevUnlock(true); } catch (_) {}
      }
      return true;
    },
    devLock() {
      try { localStorage.removeItem(DEV_UNLOCK_KEY); } catch (_) {}
      const dom = /(^|\.)toastyy\.art$/.test(location.hostname) ? ";domain=.toastyy.art" : "";
      document.cookie = `${DEV_UNLOCK_KEY}=;path=/;max-age=0;SameSite=Lax${dom}`;
      API.lockTheme("northern-lights");
      window.dispatchEvent(new CustomEvent("toastyy-dev-unlock", { detail: { unlocked: false } }));
      const shell = getParentShell();
      if (shell && typeof shell.onFrameDevUnlock === "function") {
        try { shell.onFrameDevUnlock(false); } catch (_) {}
      }
      return true;
    },
    bindDevTrigger(el) {
      if (!el || el.__toastyyDevTriggerBound) return;
      el.__toastyyDevTriggerBound = true;
      let taps = 0;
      let timer = 0;
      el.addEventListener("click", () => {
        taps += 1;
        clearTimeout(timer);
        if (taps >= 5) {
          taps = 0;
          const input = window.prompt("Dev code (or enter 'lock' to reset):");
          if (!input) return;
          const clean = input.trim().toLowerCase();
          if (clean === "lock") {
            API.devLock();
            window.alert("Dev unlock cleared.");
          } else if (API.devUnlock(clean)) {
            window.alert("Dev mode: all themes unlocked!");
          } else {
            window.alert("Invalid code.");
          }
          return;
        }
        timer = setTimeout(() => { taps = 0; }, 2200);
      });
    },
    isUnlocked(id) {
      const t = THEMES.find((x) => x.id === id);
      if (!t || !t.secret) return true;
      if (API.isDevUnlocked()) return true;
      try { return localStorage.getItem("toastyy_unlock_" + id) === "1"; } catch (_) { return false; }
    },
    unlockTheme(id) {
      try { localStorage.setItem("toastyy_unlock_" + id, "1"); } catch (_) {}
    },
    lockTheme(id) {
      try { localStorage.removeItem("toastyy_unlock_" + id); } catch (_) {}
    },
    getFx() {
      const v = readValue(COOKIE_FX);
      if (v === "off" || v === "low" || v === "full") return v;
      return API.getDefaultFx();
    },
    setFx(mode, opts) {
      const next = (mode === "off" || mode === "low" || mode === "full") ? mode : API.getDefaultFx();
      FX.mode = next;
      const persist = !opts || opts.persist !== false;
      if (persist) writeValue(COOKIE_FX, next);
      startFx();
      window.dispatchEvent(new CustomEvent("toastyy-fx-change", { detail: { mode: next } }));
      const shell = getParentShell();
      if (shell && typeof shell.onFrameFxChange === "function" && (!opts || opts.syncShell !== false)) {
        try { shell.onFrameFxChange(next, { persist }); } catch (_) {}
      }
    },
    init(opts) {
      opts = opts || {};
      const manageTheme = opts.manageTheme !== false;
      const mountFxCanvas = opts.fxCanvas !== undefined ? Boolean(opts.fxCanvas) : manageTheme;

      if (!document.getElementById("toastyy-theme-style")) {
        const style = document.createElement("style");
        style.id = "toastyy-theme-style";
        style.textContent = BASE_CSS + themeCss();
        document.head.appendChild(style);
      }

      if (mountFxCanvas && !document.getElementById("toastyy-fx")) {
        FX.canvas = document.createElement("canvas");
        FX.canvas.id = "toastyy-fx";
        if (opts.fxZIndex !== undefined) FX.canvas.style.zIndex = String(opts.fxZIndex);
        FX.ctx = FX.canvas.getContext("2d");
        document.body.insertBefore(FX.canvas, document.body.firstChild);
        const crt = document.createElement("div");
        crt.className = "toastyy-crt";
        crt.style.display = "none";
        document.body.appendChild(crt);

        FX.mode = API.getFx();
        syncDomFx();
        let rz = 0;
        const onFxResize = () => { clearTimeout(rz); rz = setTimeout(resizeFx, 150); };
        window.addEventListener("resize", onFxResize);
        window.addEventListener("orientationchange", onFxResize);
        document.addEventListener("visibilitychange", () => {
          if (document.hidden || FX.paused) { cancelAnimationFrame(FX.raf); FX.raf = 0; }
          else if (FX.mode !== "off" && FX.names.length && !FX.raf) { FX.last = 0; FX.raf = requestAnimationFrame(frame); }
        });
        if (FX.mode !== "off" && FX.names.length && !FX.paused) resizeFx();
        else { FX.canvas.width = 0; FX.canvas.height = 0; FX.canvas.style.display = "none"; }
      }

      if (getParentShell()) {
        bindFrameShellBridge();
      } else if (opts.mountBar !== false) {
        mountBar(opts.current || "", opts);
      }
      if (manageTheme) {
        API.setTheme(API.getTheme(), { persist: false, syncShell: false });
      }
    }
  };
  window.ToastyyFX = API;
})();
