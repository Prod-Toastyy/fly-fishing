/* toastyy-fx.js — the shared Toastyy look for toastyy.art, pretzels.toastyy.art and fishing.toastyy.art
 *
 * Drop this ONE file into every site and call ToastyyFX.init({ current: "fishing" }) (fishing does it automatically).
 * - 10 themes (same names as toastyy.art) + animated backgrounds: stars, meteors, waves, clouds, CRT scanlines
 * - Top nav bar with the Games menu
 * - Theme + effects choice is saved in a cookie on .toastyy.art, so picking a theme on one site carries to the others.
 *   (Cookie name: toastyy_theme / toastyy_fx — have toastyy.art read/write the same names and ids.)
 * - To tweak a palette, edit the THEMES table below. That's the only place colors live.
 */
(function () {
  const THEMES = [
    { id: "amber",    name: "Amber CRT",        note: "Stars",            fx: ["stars", "crt"],            bg: "#0d0a05", surface: "#17110a", card: "#211a0f", hover: "#2c2314", accent: "#ffb000", ink: "#1a1000", text: "#ffe9bf", muted: "#b79a62", warm: "#ffd166" },
    { id: "meteors",  name: "Midnight Meteors", note: "Shooting stars",   fx: ["stars", "meteors"],        bg: "#070914", surface: "#0e1226", card: "#151b36", hover: "#1d2548", accent: "#8fb8ff", ink: "#06122b", text: "#eaf1ff", muted: "#8a99bd", warm: "#ffd166" },
    { id: "tide",     name: "Deep Tide",        note: "Waves",            fx: ["waves"],                   bg: "#04121c", surface: "#0a1f2d", card: "#102b3d", hover: "#173a50", accent: "#3fd0d4", ink: "#031a1c", text: "#e4f7fa", muted: "#7fa9b5", warm: "#f6bd60" },
    { id: "cloud",    name: "Cloud Drift",      note: "Clouds",           fx: ["clouds"],                  bg: "#101a2b", surface: "#18253b", card: "#213250", hover: "#2b4066", accent: "#9ad0ff", ink: "#071428", text: "#eef5ff", muted: "#92a6c4", warm: "#ffd9a0" },
    { id: "phosphor", name: "Phosphor Green",   note: "CRT + stars",      fx: ["stars", "crt"],            bg: "#020a04", surface: "#07140a", card: "#0c1f10", hover: "#12301a", accent: "#39ff6a", ink: "#02150a", text: "#c9ffd9", muted: "#5fa874", warm: "#b6ff5c" },
    { id: "synth",    name: "Synth Sunset",     note: "Meteors + waves",  fx: ["meteors", "waves"],        bg: "#14061f", surface: "#1f0b2e", card: "#2b1241", hover: "#3a1a58", accent: "#ff5ea8", ink: "#2a0518", text: "#ffe6f4", muted: "#b988b0", warm: "#ffb35c" },
    { id: "frost",    name: "Frost Sky",        note: "Clouds + stars",   fx: ["clouds", "stars"],         bg: "#0a1622", surface: "#122336", card: "#1a3249", hover: "#234160", accent: "#bfe6ff", ink: "#08202f", text: "#f2faff", muted: "#8fb0c6", warm: "#ffe08a" },
    { id: "abyss",    name: "Abyss CRT",        note: "Waves + stars",    fx: ["waves", "stars", "crt"],   bg: "#020812", surface: "#06121f", card: "#0b1c2f", hover: "#122a44", accent: "#4cc9f0", ink: "#03141c", text: "#dff6ff", muted: "#6f9bb3", warm: "#f6bd60" },
    { id: "velvet",   name: "Velvet Eclipse",   note: "Shooting stars",   fx: ["meteors", "stars"],        bg: "#12060c", surface: "#1c0b14", card: "#2a1220", hover: "#3b1a2e", accent: "#e0457b", ink: "#2a0614", text: "#ffe3ec", muted: "#b0808f", warm: "#ffb08a" },
    { id: "storm",    name: "Storm Cloud",      note: "Waves + clouds",   fx: ["waves", "clouds"],         bg: "#0d1117", surface: "#151b24", card: "#1d2631", hover: "#27333f", accent: "#7aa2c7", ink: "#0a1520", text: "#e6edf3", muted: "#8795a5", warm: "#e3b341" },
    { id: "zone",     name: "Zone Colors",      note: "Game's own water palette", fx: ["stars"],           bg: null }
  ];
  const DEFAULT_THEME = "amber";
  const SITES = [
    { id: "pretzels", name: "Pete's Pretzels", url: "https://prod-toastyy.github.io/petes-pretzels/" },
    { id: "fishing",  name: "Fly Fishing",     url: "https://prod-toastyy.github.io/fly-fishing/" }
  ];
  const COOKIE_THEME = "toastyy_theme";
  const COOKIE_FX = "toastyy_fx";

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
    return css;
  }

  const BASE_CSS = `
:root{--font-mono:ui-monospace,"JetBrains Mono","SFMono-Regular",Menlo,Consolas,"Liberation Mono",monospace}
#toastyy-fx{position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none;display:block}
.toastyy-crt{position:fixed;inset:0;z-index:95;pointer-events:none;
  background:repeating-linear-gradient(0deg,rgba(0,0,0,.16) 0,rgba(0,0,0,.16) 1px,transparent 1px,transparent 3px);
  box-shadow:inset 0 0 120px rgba(0,0,0,.55);animation:toastyy-flicker 6s infinite}
@keyframes toastyy-flicker{0%,100%{opacity:.9}48%{opacity:1}50%{opacity:.82}52%{opacity:1}}
#toastyy-bar{position:relative;z-index:60;display:flex;flex-wrap:wrap;align-items:center;gap:12px;padding:4px 14px;min-height:36px;
  font-family:var(--font-mono);font-size:11px;letter-spacing:.12em;text-transform:uppercase;
  background:var(--hud-bg,rgba(8,12,18,.94));border-bottom:1px solid var(--border-subtle,rgba(255,255,255,.12));color:var(--text-muted,#9eb6cc)}
#toastyy-bar a{color:inherit;text-decoration:none;white-space:nowrap}
#toastyy-bar a:hover,#toastyy-bar .tb-games:hover{color:var(--accent,#4ecdc4)}
#toastyy-bar .tb-brand{color:var(--accent,#4ecdc4);font-weight:700}
#toastyy-bar .tb-brand::before{content:"> ";opacity:.7}
#toastyy-bar .tb-games{all:unset;cursor:pointer;color:inherit;font:inherit;letter-spacing:inherit;text-transform:inherit;white-space:nowrap}
.tb-nav{display:inline-flex;align-items:center;gap:14px;flex-shrink:0}
.tb-menu{position:relative}
.tb-pop{position:absolute;top:calc(100% + 6px);left:0;min-width:190px;padding:6px;border-radius:8px;display:none;z-index:65;
  background:var(--bg-surface,#132333);border:1px solid var(--border-strong,rgba(186,224,255,.28));box-shadow:0 10px 28px rgba(0,0,0,.5)}
.tb-menu.open .tb-pop{display:block}
.tb-pop a{display:block;padding:7px 10px;border-radius:6px}
.tb-pop a:hover{background:var(--bg-card-hover,#1e3750)}
.tb-pop a.is-current{color:var(--accent,#4ecdc4)}
.tb-spacer{flex:1 1 8px;min-width:4px}
.tb-deck{display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:flex-end;text-transform:none;letter-spacing:normal;color:var(--text-main,#e8f4f8)}
`;

  /* ---------- animated background ---------- */
  const FX = { canvas: null, ctx: null, raf: 0, last: 0, t: 0, names: [], mode: "full", theme: null,
               stars: [], meteors: [], clouds: [], nextMeteor: 2, w: 0, h: 0, dpr: 1 };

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

  function resizeFx() {
    if (!FX.canvas) return;
    if (FX.mode === "off") {
      FX.w = 0; FX.h = 0;
      if (FX.canvas.width !== 0) FX.canvas.width = 0;
      if (FX.canvas.height !== 0) FX.canvas.height = 0;
      FX.stars = []; FX.clouds = []; FX.meteors = [];
      return;
    }
    FX.dpr = FX.mode === "low" ? 1 : Math.min(window.devicePixelRatio || 1, 1.25);
    FX.w = window.innerWidth; FX.h = window.innerHeight;
    FX.canvas.width = Math.floor(FX.w * FX.dpr);
    FX.canvas.height = Math.floor(FX.h * FX.dpr);
    seedFx();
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
  }

  function frame(ts) {
    if (FX.mode === "off" || document.hidden) {
      FX.raf = 0;
      return;
    }
    FX.raf = requestAnimationFrame(frame);
    const step = FX.mode === "low" ? 50 : 33;
    if (ts - FX.last < step) return;
    const dt = Math.min(0.1, (ts - FX.last) / 1000 || 0.03);
    FX.last = ts;
    FX.t += dt;
    const ctx = FX.ctx;
    ctx.setTransform(FX.dpr, 0, 0, FX.dpr, 0, 0);
    ctx.clearRect(0, 0, FX.w, FX.h);
    const th = FX.theme;
    const accent = th && th.accent ? th.accent : "#9ad0ff";
    const text = th && th.text ? th.text : "#ffffff";

    if (FX.names.includes("clouds")) {
      for (const c of FX.clouds) {
        c.x += c.v * dt;
        if (c.x - c.r > FX.w) c.x = -c.r;
        const g = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, c.r);
        g.addColorStop(0, rgba(text, c.a));
        g.addColorStop(1, rgba(text, 0));
        ctx.fillStyle = g;
        ctx.fillRect(c.x - c.r, c.y - c.r, c.r * 2, c.r * 2);
      }
    }
    if (FX.names.includes("stars")) {
      ctx.fillStyle = text;
      for (const s of FX.stars) {
        ctx.globalAlpha = 0.18 + 0.5 * (0.5 + 0.5 * Math.sin(FX.t * s.s + s.p));
        ctx.fillRect(s.x, s.y, s.r, s.r);
      }
      ctx.globalAlpha = 1;
    }
    if (FX.names.includes("waves")) {
      for (let i = 0; i < 3; i++) {
        const base = FX.h * (0.78 + i * 0.07);
        const amp = 9 + i * 6;
        const len = 240 + i * 90;
        ctx.beginPath();
        ctx.moveTo(0, FX.h);
        for (let x = 0; x <= FX.w; x += 16) {
          ctx.lineTo(x, base + Math.sin((x / len) * 6.28 + FX.t * (0.5 + i * 0.25) * (i % 2 ? -1 : 1)) * amp);
        }
        ctx.lineTo(FX.w, FX.h);
        ctx.closePath();
        ctx.fillStyle = rgba(accent, 0.05 + i * 0.025);
        ctx.fill();
      }
    }
    if (FX.names.includes("meteors") && FX.mode === "full") {
      FX.nextMeteor -= dt;
      if (FX.nextMeteor <= 0 && FX.meteors.length < 3) {
        FX.nextMeteor = 2 + Math.random() * 4;
        FX.meteors.push({ x: FX.w * (0.3 + Math.random() * 0.7), y: Math.random() * FX.h * 0.4, vx: -(380 + Math.random() * 220), vy: 220 + Math.random() * 120, life: 1 });
      }
      for (let i = FX.meteors.length - 1; i >= 0; i--) {
        const m = FX.meteors[i];
        m.x += m.vx * dt; m.y += m.vy * dt; m.life -= dt * 0.7;
        if (m.life <= 0 || m.x < -200 || m.y > FX.h + 100) { FX.meteors.splice(i, 1); continue; }
        const len = 0.22;
        const g = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * len, m.y - m.vy * len);
        g.addColorStop(0, rgba(text, 0.9 * m.life));
        g.addColorStop(1, rgba(accent, 0));
        ctx.strokeStyle = g;
        ctx.lineWidth = 1.6;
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
    const visible = FX.mode !== "off";
    FX.canvas.style.display = visible ? "block" : "none";
    const crt = document.querySelector(".toastyy-crt");
    if (crt) crt.style.display = FX.mode === "full" && FX.names.includes("crt") ? "block" : "none";
    if (!visible) {
      if (FX.ctx && FX.canvas.width && FX.canvas.height) {
        FX.ctx.clearRect(0, 0, FX.canvas.width, FX.canvas.height);
      }
      FX.canvas.width = 0;
      FX.canvas.height = 0;
      FX.w = 0;
      FX.h = 0;
      FX.stars = [];
      FX.clouds = [];
      FX.meteors = [];
      return;
    }
    if (!FX.canvas.width || !FX.canvas.height || FX.w !== window.innerWidth || FX.h !== window.innerHeight) {
      resizeFx();
    } else {
      seedFx();
    }
    FX.last = 0;
    if (!document.hidden) FX.raf = requestAnimationFrame(frame);
  }

  /* ---------- nav bar ---------- */
  function mountBar(current) {
    if (document.getElementById("toastyy-bar")) return;
    const bar = document.createElement("div");
    bar.id = "toastyy-bar";
    const links = SITES.map((s) => `<a href="${s.url}" class="${s.id === current ? "is-current" : ""}">${s.name}</a>`).join("");
    bar.innerHTML =
      `<div class="tb-nav">` +
        `<a class="tb-brand${current === "home" ? " is-current" : ""}" href="https://toastyy.art">toastyy.art</a>` +
        `<div class="tb-menu"><button type="button" class="tb-games">Games ▾</button><div class="tb-pop">${links}</div></div>` +
        `<a href="https://soundcloud.com/cheftoasty" target="_blank" rel="noopener">My Music</a>` +
      `</div>` +
      `<span class="tb-spacer"></span>` +
      `<div id="toastyy-bar-deck" class="tb-deck" aria-label="Music Player"></div>`;
    document.body.insertBefore(bar, document.body.firstChild);
    const menu = bar.querySelector(".tb-menu");
    bar.querySelector(".tb-games").addEventListener("click", (e) => { e.stopPropagation(); menu.classList.toggle("open"); });
    document.addEventListener("click", () => menu.classList.remove("open"));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") menu.classList.remove("open"); });
    window.dispatchEvent(new CustomEvent("toastyy-bar-mounted", { detail: { bar, deckSlot: bar.querySelector("#toastyy-bar-deck") } }));
  }

  /* ---------- public API ---------- */
  const API = {
    THEMES,
    isMobile: isMobileDevice,
    getTheme() {
      const v = readValue(COOKIE_THEME);
      return THEMES.some((t) => t.id === v) ? v : DEFAULT_THEME;
    },
    setTheme(id, opts) {
      const t = THEMES.find((x) => x.id === id) || THEMES[0];
      if (!opts || opts.persist !== false) writeValue(COOKIE_THEME, t.id);
      for (const el of [document.documentElement, document.body]) {
        if (t.bg) el.dataset.uiTheme = t.id; else delete el.dataset.uiTheme;
      }
      FX.theme = t;
      FX.names = t.fx || [];
      startFx();
    },
    getDefaultFx() {
      if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return "off";
      return isMobileDevice() ? "off" : "full";
    },
    getFx() {
      const v = readValue(COOKIE_FX);
      if (v === "off" || v === "low" || v === "full") return v;
      return API.getDefaultFx();
    },
    setFx(mode) {
      const next = (mode === "off" || mode === "low" || mode === "full") ? mode : API.getDefaultFx();
      FX.mode = next;
      writeValue(COOKIE_FX, next);
      startFx();
      window.dispatchEvent(new CustomEvent("toastyy-fx-change", { detail: { mode: next } }));
    },
    init(opts) {
      opts = opts || {};
      const manageTheme = opts.manageTheme !== false;
      const mountFxCanvas = opts.fxCanvas !== undefined ? Boolean(opts.fxCanvas) : manageTheme;

      if (!document.getElementById("toastyy-theme-style")) {
        const style = document.createElement("style");
        style.id = "toastyy-theme-style";
        style.textContent = manageTheme ? (BASE_CSS + themeCss()) : BASE_CSS;
        document.head.appendChild(style);
      }

      if (mountFxCanvas && !document.getElementById("toastyy-fx")) {
        FX.canvas = document.createElement("canvas");
        FX.canvas.id = "toastyy-fx";
        FX.ctx = FX.canvas.getContext("2d");
        document.body.insertBefore(FX.canvas, document.body.firstChild);
        const crt = document.createElement("div");
        crt.className = "toastyy-crt";
        crt.style.display = "none";
        document.body.appendChild(crt);

        FX.mode = API.getFx();
        syncDomFx();
        let rz = 0;
        window.addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(resizeFx, 150); });
        document.addEventListener("visibilitychange", () => {
          if (document.hidden) { cancelAnimationFrame(FX.raf); FX.raf = 0; }
          else if (FX.mode !== "off" && !FX.raf) { FX.last = 0; FX.raf = requestAnimationFrame(frame); }
        });
        if (FX.mode !== "off") resizeFx();
        else { FX.canvas.width = 0; FX.canvas.height = 0; FX.canvas.style.display = "none"; }
      }

      mountBar(opts.current || "");
      if (manageTheme) {
        API.setTheme(API.getTheme(), { persist: false });
      }
    }
  };
  window.ToastyyFX = API;
})();
