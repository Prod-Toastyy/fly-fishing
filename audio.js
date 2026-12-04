/* audio.js — Game SFX Engine + Unified Music Player Bridge
 *
 * All background music (both Zone Ambient and Toastyy Beats) runs through the single
 * unified player (`window.ToastyyMusicDeck` / `#toast-audio`) so tracks can never overlap
 * and mute/volume work reliably on both desktop and mobile iOS.
 *
 * Drop files into audio/sfx/ named after these slots to override the Web Audio synth:
 *   swoosh.mp3  (rod whip on release)      plop.mp3   (lure hits water)
 *   charge.mp3  (rod drawing back)         bite.mp3   catch.mp3   sell.mp3   upgrade.mp3   perfect.mp3
 * Legacy names still work: cast.mp3 is used as the swoosh, splash.mp3 as the plop.
 * .mp3, .wav and .ogg are all detected.
 */

// Optional custom SFX file overrides (add paths here when dropping files into audio/sfx/
// so browsers don't spam 404 console errors probing missing files on every load).
// Example: { swoosh: "audio/sfx/swoosh.mp3", plop: "audio/sfx/plop.mp3" }
const CUSTOM_SFX_FILES = {};

class SoundManager {
  constructor() {
    this.currentZoneId = null;
    this.audioCtx = null;
    this.noiseBuf = null;

    this.sfxSlots = ["swoosh", "plop", "charge", "cast", "splash", "perfect", "bite", "catch", "sell", "upgrade", "achievement", "modifier", "prismatic"];
    this.aliases = {
      swoosh: ["swoosh", "cast"],
      plop: ["plop", "splash"]
    };
    this.files = {};
    this.probeSfxFiles();
    this.bindTabVisibility();
  }

  bindTabVisibility() {
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        if (this.audioCtx && this.audioCtx.state === "running") {
          this.audioCtx.suspend().catch(() => {});
        }
      } else {
        if (this.audioCtx && this.audioCtx.state === "suspended") {
          this.audioCtx.resume().catch(() => {});
        }
      }
    });
  }

  probeSfxFiles() {
    for (const slot of this.sfxSlots) {
      const entry = { audio: null, ok: false };
      this.files[slot] = entry;
      const src = CUSTOM_SFX_FILES[slot];
      if (!src) continue;
      const a = new Audio();
      a.preload = "auto";
      a.addEventListener("canplaythrough", () => { entry.audio = a; entry.ok = true; }, { once: true });
      a.src = src;
    }
  }

  ensureAudioCtx() {
    if (!this.audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) {
        this.audioCtx = new Ctx();
      }
    }
    if (this.audioCtx && this.audioCtx.state === "suspended") {
      this.audioCtx.resume().catch(() => {});
    }
    if (window.ToastyyMusicDeck && typeof window.ToastyyMusicDeck.onUserGesture === "function") {
      window.ToastyyMusicDeck.onUserGesture();
    }
  }

  applyVolumes() {
    // Music volume/mute is managed directly by the unified music bar (`window.ToastyyMusicDeck`).
    // SFX volume is read live from `GameState.options.sfxVol` on each `playSfx()` call.
  }

  playZoneMusic(zoneId, opts = {}) {
    this.currentZoneId = zoneId;
    if (window.ToastyyMusicDeck && typeof window.ToastyyMusicDeck.onZoneChange === "function") {
      window.ToastyyMusicDeck.onZoneChange(zoneId, opts);
    }
  }

  playSfx(slot, opts = {}) {
    if (document.hidden) return;
    const rawVol = GameState && GameState.options && Number.isFinite(GameState.options.sfxVol)
      ? GameState.options.sfxVol
      : 0.65;
    const vol = Math.max(0, Math.min(1, rawVol));
    if (vol <= 0.005) return;

    const power = typeof opts.power === "number" ? Math.max(0, Math.min(1, opts.power)) : 0.5;
    const keys = this.aliases[slot] || [slot];

    for (const key of keys) {
      const entry = this.files[key];
      if (entry && entry.ok && entry.audio) {
        const node = entry.audio.cloneNode();
        node.volume = Math.min(1, vol * (0.65 + 0.35 * power));
        node.playbackRate = 0.95 + Math.random() * 0.1;
        node.play().catch(() => this.synthSlot(slot, vol, power));
        return;
      }
    }
    this.synthSlot(slot, vol, power);
  }

  getNoise() {
    if (!this.noiseBuf) {
      const ctx = this.audioCtx;
      const len = ctx.sampleRate;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      this.noiseBuf = buf;
    }
    return this.noiseBuf;
  }

  synthSwoosh(vol, power) {
    const ctx = this.audioCtx;
    const now = ctx.currentTime;
    const dur = 0.2 + 0.22 * power;

    const src = ctx.createBufferSource();
    src.buffer = this.getNoise();
    src.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.Q.value = 0.8;
    bp.frequency.setValueAtTime(380, now);
    bp.frequency.exponentialRampToValueAtTime(1700 + 2600 * power, now + dur * 0.4);
    bp.frequency.exponentialRampToValueAtTime(420, now + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime((0.55 + 0.45 * power) * vol, now + dur * 0.28);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(bp);
    bp.connect(g);
    g.connect(ctx.destination);
    src.start(now);
    src.stop(now + dur + 0.03);

    const osc = ctx.createOscillator();
    const og = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(280 + 140 * power, now);
    osc.frequency.exponentialRampToValueAtTime(85, now + 0.15);
    og.gain.setValueAtTime(0.16 * vol, now);
    og.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    osc.connect(og);
    og.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  synthPlop(vol, power) {
    const ctx = this.audioCtx;
    const now = ctx.currentTime;
    const f0 = 480 - 200 * power;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(f0 * 0.55, now);
    osc.frequency.exponentialRampToValueAtTime(f0 * 1.6, now + 0.07);
    osc.frequency.exponentialRampToValueAtTime(f0 * 0.9, now + 0.22);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.42 * vol, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.28);

    const t2 = now + 0.11;
    const o2 = ctx.createOscillator();
    const g2 = ctx.createGain();
    o2.type = "sine";
    o2.frequency.setValueAtTime(1000, t2);
    o2.frequency.exponentialRampToValueAtTime(1500, t2 + 0.05);
    g2.gain.setValueAtTime(0.0001, t2);
    g2.gain.exponentialRampToValueAtTime(0.12 * vol, t2 + 0.005);
    g2.gain.exponentialRampToValueAtTime(0.0001, t2 + 0.08);
    o2.connect(g2);
    g2.connect(ctx.destination);
    o2.start(t2);
    o2.stop(t2 + 0.09);

    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoise();
    noise.loop = true;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(2600, now);
    lp.frequency.exponentialRampToValueAtTime(350, now + 0.24);
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.0001, now);
    ng.gain.exponentialRampToValueAtTime((0.2 + 0.25 * power) * vol, now + 0.012);
    ng.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
    noise.connect(lp);
    lp.connect(ng);
    ng.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.28);
  }

  synthCharge(vol) {
    const ctx = this.audioCtx;
    const now = ctx.currentTime;
    for (let i = 0; i < 4; i++) {
      const t = now + i * 0.07;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(1500 - i * 120, t);
      g.gain.setValueAtTime(0.045 * vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.025);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.03);
    }
  }

  synthModifierFanfare(vol, isPrismatic = false) {
    const ctx = this.audioCtx;
    const now = ctx.currentTime;
    const notes = isPrismatic
      ? [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98, 2093.0]
      : [523.25, 659.25, 783.99, 1046.5, 1318.51];
    const step = isPrismatic ? 0.068 : 0.075;
    for (let i = 0; i < notes.length; i++) {
      const t = now + i * step;
      const osc = ctx.createOscillator();
      const harm = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "triangle";
      harm.type = "sine";
      osc.frequency.setValueAtTime(notes[i], t);
      harm.frequency.setValueAtTime(notes[i] * 2, t);
      const isLast = i === notes.length - 1;
      const dur = isLast ? (isPrismatic ? 0.65 : 0.45) : 0.22;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime((isLast ? 0.16 : 0.12) * vol, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g);
      harm.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      harm.start(t);
      osc.stop(t + dur + 0.03);
      harm.stop(t + dur + 0.03);
    }
  }

  synthSlot(slot, vol, power = 0.5) {
    this.ensureAudioCtx();
    if (!this.audioCtx) return;

    if (slot === "swoosh" || slot === "cast") { this.synthSwoosh(vol, power); return; }
    if (slot === "plop" || slot === "splash") { this.synthPlop(vol, power); return; }
    if (slot === "charge") { this.synthCharge(vol); return; }
    if (slot === "modifier" || slot === "prismatic") { this.synthModifierFanfare(vol, slot === "prismatic"); return; }

    const ctx = this.audioCtx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (slot === "perfect") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(659.25, now + 0.06);
      osc.frequency.setValueAtTime(783.99, now + 0.12);
      gain.gain.setValueAtTime(0.14 * vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.start(now);
      osc.stop(now + 0.29);
    } else if (slot === "levelup") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(659.25, now + 0.07);
      osc.frequency.setValueAtTime(783.99, now + 0.14);
      osc.frequency.setValueAtTime(1046.5, now + 0.21);
      gain.gain.setValueAtTime(0.16 * vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
      osc.start(now);
      osc.stop(now + 0.45);
    } else if (slot === "bite") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.setValueAtTime(587.33, now + 0.05);
      gain.gain.setValueAtTime(0.14 * vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.start(now);
      osc.stop(now + 0.15);
    } else if (slot === "catch") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(392, now);
      osc.frequency.exponentialRampToValueAtTime(660, now + 0.18);
      gain.gain.setValueAtTime(0.14 * vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.start(now);
      osc.stop(now + 0.21);
    } else if (slot === "sell") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(600, now);
      osc.frequency.setValueAtTime(900, now + 0.07);
      gain.gain.setValueAtTime(0.11 * vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.start(now);
      osc.stop(now + 0.17);
    } else if (slot === "achievement") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(659.25, now + 0.08);
      osc.frequency.setValueAtTime(783.99, now + 0.16);
      osc.frequency.setValueAtTime(1046.5, now + 0.24);
      gain.gain.setValueAtTime(0.15 * vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
      osc.start(now);
      osc.stop(now + 0.52);
    } else {
      osc.type = "sine";
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(190, now + 0.1);
      gain.gain.setValueAtTime(0.08 * vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.start(now);
      osc.stop(now + 0.12);
    }
  }
}

const sound = new SoundManager();
