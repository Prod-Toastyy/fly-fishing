const WATER_VERT_SRC = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const WATER_FRAG_SRC = `
precision mediump float;
varying vec2 v_uv;
uniform float u_time;
uniform vec2 u_res;
uniform vec3 u_topColor;
uniform vec3 u_deepColor;
uniform vec3 u_foamColor;

void main() {
  vec2 uv = v_uv;
  float wave1 = sin(uv.x * 16.0 + u_time * 2.1) * 0.018;
  float wave2 = cos(uv.x * 29.0 - u_time * 1.55) * 0.010;
  float surfaceY = 0.50 + wave1 + wave2;

  if (uv.y > surfaceY) {
    float skyT = clamp((uv.y - surfaceY) / 0.5, 0.0, 1.0);
    vec3 duskSky = mix(vec3(0.98, 0.62, 0.34), vec3(0.14, 0.24, 0.42), skyT);
    float sunGlow = exp(-length((uv - vec2(0.76, 0.68)) * vec2(2.2, 3.8)));
    duskSky += vec3(1.0, 0.82, 0.48) * sunGlow * 0.55;
    gl_FragColor = vec4(duskSky, 1.0);
    return;
  }

  float depth = clamp((surfaceY - uv.y) / 0.5, 0.0, 1.0);
  vec3 waterCol = mix(u_topColor, u_deepColor, pow(depth, 0.85));

  float causticA = sin(uv.x * 36.0 + u_time * 2.4 + depth * 9.0);
  float causticB = cos(uv.x * 22.0 - u_time * 1.9 - depth * 12.0);
  float caustic = smoothstep(0.55, 1.0, causticA * causticB) * (1.0 - depth * 0.65);
  waterCol += u_foamColor * caustic * 0.18;

  float crest = 1.0 - smoothstep(0.0, 0.024, abs(uv.y - surfaceY));
  waterCol = mix(waterCol, u_foamColor, crest * 0.62);

  gl_FragColor = vec4(waterCol, 1.0);
}
`;

const ZONE_PALETTES = {
  pier:  { top: [0.22, 0.56, 0.52], deep: [0.06, 0.22, 0.28], foam: [0.88, 0.98, 0.90] },
  lake:  { top: [0.20, 0.50, 0.74], deep: [0.05, 0.17, 0.34], foam: [0.86, 0.95, 1.00] },
  river: { top: [0.68, 0.43, 0.24], deep: [0.18, 0.14, 0.22], foam: [1.00, 0.88, 0.72] },
  coast: { top: [0.18, 0.64, 0.76], deep: [0.06, 0.22, 0.36], foam: [0.90, 0.99, 1.00] },
  ocean: { top: [0.12, 0.38, 0.64], deep: [0.03, 0.10, 0.24], foam: [0.82, 0.96, 0.95] }
};

const VECTOR_BOATS = {
  jon_boat_1: {
    w: 92,
    anglerX: 0.16,
    draw(ctx, w) {
      const hw = w * 0.5;
      ctx.fillStyle = "#2b3947";
      ctx.fillRect(-hw - 5, -10, 7, 11);
      ctx.fillStyle = "#4ecdc4";
      ctx.fillRect(-hw - 4, -9, 5, 3);

      ctx.fillStyle = "#6f4524";
      ctx.strokeStyle = "#f6bd60";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-hw, -5);
      ctx.lineTo(hw * 0.72, -5);
      ctx.lineTo(hw, -12);
      ctx.lineTo(hw * 0.76, 12);
      ctx.lineTo(-hw * 0.78, 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#9c6234";
      ctx.fillRect(-hw * 0.55, -8, 12, 4);
      ctx.fillRect(hw * 0.22, -8, 12, 4);
    }
  },
  skiff_2: {
    w: 102,
    anglerX: 0.14,
    draw(ctx, w) {
      const hw = w * 0.5;
      ctx.fillStyle = "#8d4925";
      ctx.strokeStyle = "#ffd166";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-hw * 0.92, -6);
      ctx.lineTo(hw * 0.65, -6);
      ctx.quadraticCurveTo(hw * 0.96, -7, hw, -15);
      ctx.quadraticCurveTo(hw * 0.88, 12, hw * 0.45, 13);
      ctx.lineTo(-hw * 0.72, 13);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#c97a42";
      ctx.fillRect(hw * 0.1, -14, 14, 9);
      ctx.fillStyle = "#203347";
      ctx.fillRect(hw * 0.13, -12, 8, 4);
    }
  },
  river_cat_3: {
    w: 112,
    anglerX: 0.12,
    draw(ctx, w) {
      const hw = w * 0.5;
      ctx.fillStyle = "#264653";
      ctx.strokeStyle = "#f4a261";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-hw * 0.95, -5);
      ctx.lineTo(hw * 0.55, -5);
      ctx.lineTo(hw, -13);
      ctx.lineTo(hw * 0.72, 13);
      ctx.lineTo(-hw * 0.82, 13);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#f4a261";
      ctx.fillRect(-hw * 0.84, -2, w * 0.84, 3.5);
      ctx.strokeStyle = "#e9c46a";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(hw * 0.05, -5);
      ctx.lineTo(hw * 0.18, -22);
      ctx.lineTo(hw * 0.52, -22);
      ctx.lineTo(hw * 0.62, -5);
      ctx.stroke();
    }
  },
  coastal_dory_4: {
    w: 122,
    anglerX: 0.1,
    draw(ctx, w) {
      const hw = w * 0.5;
      ctx.fillStyle = "#1d3557";
      ctx.strokeStyle = "#48cae4";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-hw * 0.92, -7);
      ctx.lineTo(hw * 0.58, -7);
      ctx.quadraticCurveTo(hw * 0.95, -8, hw, -19);
      ctx.quadraticCurveTo(hw * 0.85, 13, hw * 0.35, 14);
      ctx.lineTo(-hw * 0.75, 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#f1faee";
      ctx.beginPath();
      ctx.moveTo(hw * 0.14, -7);
      ctx.lineTo(hw * 0.26, -19);
      ctx.lineTo(hw * 0.68, -19);
      ctx.lineTo(hw * 0.82, -7);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = "#f6bd60";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(hw * 0.38, -19);
      ctx.lineTo(hw * 0.38, -36);
      ctx.stroke();
    }
  },
  deep_trawler_5: {
    w: 134,
    anglerX: 0.09,
    draw(ctx, w) {
      const hw = w * 0.5;
      ctx.fillStyle = "#132a4a";
      ctx.strokeStyle = "#80ed99";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-hw * 0.95, -8);
      ctx.lineTo(hw * 0.62, -8);
      ctx.quadraticCurveTo(hw * 0.96, -9, hw, -21);
      ctx.quadraticCurveTo(hw * 0.86, 14, hw * 0.3, 15);
      ctx.lineTo(-hw * 0.8, 15);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#e2ece9";
      ctx.fillRect(hw * 0.12, -24, 34, 16);
      ctx.fillStyle = "#48cae4";
      ctx.fillRect(hw * 0.18, -21, 9, 6);
      ctx.fillRect(hw * 0.31, -21, 9, 6);

      ctx.strokeStyle = "#ffd166";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(hw * 0.28, -24);
      ctx.lineTo(hw * 0.28, -40);
      ctx.moveTo(hw * 0.2, -35);
      ctx.lineTo(hw * 0.36, -35);
      ctx.stroke();
    }
  }
};

const WATERLINE = 0.50;

const ROD = {
  REST: -0.78,
  BACK: -2.55,
  FWD: -0.12,
  LEN: 52,
  PX: 3,
  PY: -12
};

function clamp01(x) { return Math.max(0, Math.min(1, x)); }
function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }

class WaterScene {
  constructor(glCanvas, overlayCanvas, quality = "full") {
    this.glCanvas = glCanvas;
    this.overlayCanvas = overlayCanvas;
    this.overlayCtx = overlayCanvas.getContext("2d");
    this.gl = null;
    this.program = null;
    this.uniforms = {};
    this.useWebGL = false;
    this.quality = (quality === "off" || quality === "low" || quality === "full") ? quality : "full";
    this.lastRenderMs = 0;
    this.forceRedraw = true;
    this._lastZoneId = null;
    this._bgCache = null;

    this.dpr = 1;
    this.unit = 1;

    this.bobberState = { active: false, biting: false, xRatio: 0.55 };
    this.bobPos = { x: 0, y: 0 };
    this.boatPos = { x: 0, y: 0, ox: 0 };
    this.tip = { x: 0, y: 0 };

    this.rod = { a: ROD.REST, v: 0, mode: "idle", t: 0 };
    this.boatRock = { a: 0, v: 0 };
    this.charge = { on: false, t: 0, q: 0, color: "#ffffff" };
    this.pendingLaunch = null;
    this.flight = null;
    this.retract = null;
    this.leap = null;
    this.dangle = { x: 0, y: 0, vx: 0, vy: 0, ready: false };

    this.splashes = [];
    this.particles = [];
    this.texts = [];
    this.lastNow = 0;

    if (this.quality !== "off") {
      this.initWebGL();
    }
    this.applyCanvasVisibility();
    this.resize();
    window.addEventListener("resize", () => this.resize());
  }

  applyCanvasVisibility() {
    const showGl = this.quality !== "off" && this.useWebGL && Boolean(this.gl);
    this.glCanvas.style.display = showGl ? "block" : "none";
  }

  setQuality(mode) {
    const next = (mode === "off" || mode === "low" || mode === "full") ? mode : "full";
    if (this.quality === next) return;
    this.quality = next;
    this.lastRenderMs = 0;
    this.forceRedraw = true;
    if (next === "off") {
      this.particles.length = 0;
      this.splashes.length = 0;
      this.glCanvas.width = 1;
      this.glCanvas.height = 1;
    } else if (!this.useWebGL) {
      this.initWebGL();
    }
    this.applyCanvasVisibility();
    this.resize();
  }

  initWebGL() {
    const gl = this.glCanvas.getContext("webgl", { antialias: true, alpha: false });
    if (!gl) return;

    const compile = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) return null;
      return sh;
    };

    const vs = compile(gl.VERTEX_SHADER, WATER_VERT_SRC);
    const fs = compile(gl.FRAGMENT_SHADER, WATER_FRAG_SRC);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    const loc = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    this.gl = gl;
    this.program = prog;
    this.uniforms = {
      time: gl.getUniformLocation(prog, "u_time"),
      res: gl.getUniformLocation(prog, "u_res"),
      topColor: gl.getUniformLocation(prog, "u_topColor"),
      deepColor: gl.getUniformLocation(prog, "u_deepColor"),
      foamColor: gl.getUniformLocation(prog, "u_foamColor")
    };
    this.useWebGL = true;
  }

  resize() {
    const rect = this.glCanvas.parentElement.getBoundingClientRect();
    const maxDpr = this.quality === "off" ? 1 : (this.quality === "low" ? 1.25 : 2);
    this.dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    const w = Math.max(1, Math.floor(rect.width * this.dpr));
    const h = Math.max(1, Math.floor(rect.height * this.dpr));

    this.overlayCanvas.width = w;
    this.overlayCanvas.height = h;
    this.unit = Math.max(0.95, Math.min(1.9, rect.height / 190)) * this.dpr;
    this._bgCache = null;
    this.forceRedraw = true;

    if (this.quality !== "off" && this.useWebGL && this.gl) {
      this.glCanvas.width = w;
      this.glCanvas.height = h;
      this.gl.viewport(0, 0, w, h);
    } else {
      this.glCanvas.width = 1;
      this.glCanvas.height = 1;
    }
    this.applyCanvasVisibility();
  }

  sampleWaveOffset(xNorm, timeSec) {
    const w1 = Math.sin(xNorm * 16.0 + timeSec * 2.1) * 0.018;
    const w2 = Math.cos(xNorm * 29.0 - timeSec * 1.55) * 0.010;
    return w1 + w2;
  }

  setBobber(active, biting = false) {
    this.bobberState.active = active;
    this.bobberState.biting = biting;
  }

  setCharge(on, color, quality) {
    if (on && !this.charge.on) this.charge.t = 0;
    this.charge.on = on;
    if (color) this.charge.color = color;
    this.charge.q = quality || 0;
  }

  startCast(quality, band, onLand) {
    this.charge.on = false;
    this.rod.mode = "launch";
    this.rod.t = 0;
    this.boatRock.v += 0.5;
    this.retract = null;
    this.bobberState.active = false;
    this.pendingLaunch = { q: quality, band, onLand, wait: 0 };
  }

  kickRod(strength = 0.5) {
    this.rod.v -= strength * 6;
  }

  retractLine() {
    if (this.bobberState.active) {
      this.retract = { t: 0, dur: 0.3, sx: this.bobPos.x, sy: this.bobPos.y };
    }
    this.bobberState.active = false;
    this.bobberState.biting = false;
  }

  launchFish(species, isShiny, color, onDone) {
    const u = this.unit;
    const sx = this.bobPos.x || this.overlayCanvas.width * 0.5;
    const sy = this.bobPos.y || this.overlayCanvas.height * 0.4;
    this.leap = {
      t: 0,
      dur: 0.78,
      sx, sy,
      ex: this.boatPos.x + (this.boatPos.ox || 0) - 2 * u,
      ey: this.boatPos.y - 30 * u,
      H: 62 * u,
      species,
      isShiny,
      color: color || "#ffffff",
      spin: (Math.random() < 0.5 ? -1 : 1) * Math.PI * 1.6,
      onDone
    };
    this.ringSplash(sx, sy, 0.6, "#ffffff");
    this.dropletBurst(sx, sy, 0.7, isShiny ? "#f6bd60" : "#ffffff", 12);
    this.bobberState.active = false;
    this.bobberState.biting = false;
  }

  spawnSplash(x, y, color = "#fff3b0") {
    this.ringSplash(x, y, 0.5, color);
  }

  landRatio(q) {
    return 0.36 + 0.50 * clamp01(q);
  }

  ringSplash(x, y, power, color) {
    if (this.quality === "off") return;
    const u = this.unit;
    const maxR = (20 + 34 * power) * u;
    this.splashes.push({ x, y, r: 3 * u, maxR, alpha: 0.95, color, delay: 0 });
    if (this.quality === "low") return;
    this.splashes.push({ x, y, r: 2 * u, maxR: maxR * 0.7, alpha: 0.8, color: "#ffffff", delay: 0.07 });
    this.splashes.push({ x, y, r: 2 * u, maxR: maxR * 0.45, alpha: 0.7, color: "#ffffff", delay: 0.15 });
  }

  dropletBurst(x, y, power, color, count) {
    if (this.quality === "off") return;
    const actualCount = this.quality === "low" ? Math.max(2, Math.round(count * 0.45)) : count;
    const u = this.unit;
    for (let i = 0; i < actualCount; i++) {
      const ang = -Math.PI * (0.12 + Math.random() * 0.76);
      const spd = (70 + Math.random() * 170) * (0.55 + 0.7 * power) * u;
      this.particles.push({
        x: x + (Math.random() - 0.5) * 6 * u,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        g: 560 * u,
        life: 0.55 + Math.random() * 0.4,
        max: 0.95,
        r: (1.4 + Math.random() * 1.6) * u,
        color: Math.random() < 0.7 ? "#ffffff" : color
      });
    }
  }

  popText(x, y, text, color, size = 14) {
    const u = this.unit;
    this.texts.push({ x, y, vy: -34 * u, life: 1.0, max: 1.0, text, color, size });
  }

  landEffects(x, y, q, band) {
    const perfect = band && band.id === "green";
    const ft = Math.round(20 + q * 60);
    this.ringSplash(x, y, q, perfect ? "#f6e08a" : "#cfeeff");
    this.dropletBurst(x, y, q, perfect ? "#f6bd60" : "#cfeeff", Math.round(9 + 16 * q));
    const u = this.unit;
    if (perfect) {
      this.popText(x, y - 30 * u, "PERFECT!", band.color, 17);
    }
    this.popText(x, y - 14 * u, `${ft} ft`, "#f2f7fb", 12);
    return ft;
  }

  render(nowMs, zoneId = "pier") {
    const activeAnim = Boolean(
      this.charge.on || this.pendingLaunch || this.flight || this.retract ||
      this.leap || this.bobberState.biting || this.rod.mode !== "idle" ||
      this.texts.length > 0 || Math.abs(this.boatRock.a) > 0.002 ||
      Math.abs(this.boatRock.v) > 0.002 || Math.abs(this.rod.v) > 0.01 ||
      Math.abs(this.rod.a - ROD.REST) > 0.01
    );
    const minInterval = this.quality === "off"
      ? (activeAnim ? 33 : 100)
      : (this.quality === "low" ? 33 : 0);
    const zoneChanged = this._lastZoneId !== zoneId;
    if (!this.forceRedraw && !zoneChanged && minInterval > 0 && this.lastRenderMs && (nowMs - this.lastRenderMs) < minInterval) {
      return;
    }
    this.forceRedraw = false;
    this._lastZoneId = zoneId;
    this.lastRenderMs = nowMs;

    const timeSec = nowMs * 0.001;
    const dt = this.lastNow ? Math.min(0.04, Math.max(0.001, (nowMs - this.lastNow) / 1000)) : 0.016;
    this.lastNow = nowMs;

    const w = this.overlayCanvas.width;
    const h = this.overlayCanvas.height;
    const pal = ZONE_PALETTES[zoneId] || ZONE_PALETTES.pier;
    const useShader = this.quality !== "off" && this.useWebGL && Boolean(this.gl);

    if (useShader) {
      const gl = this.gl;
      gl.useProgram(this.program);
      gl.uniform1f(this.uniforms.time, timeSec);
      gl.uniform2f(this.uniforms.res, w, h);
      gl.uniform3fv(this.uniforms.topColor, pal.top);
      gl.uniform3fv(this.uniforms.deepColor, pal.deep);
      gl.uniform3fv(this.uniforms.foamColor, pal.foam);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    this.renderForeground(w, h, timeSec, dt, zoneId, useShader, pal);
  }

  render2DWaterBackdrop(ctx, w, h, pal, zoneId) {
    const waterTopY = Math.round(h * WATERLINE);
    if (!this._bgCache || this._bgCache.w !== w || this._bgCache.h !== h || this._bgCache.zoneId !== zoneId) {
      const skyGrad = ctx.createLinearGradient(0, 0, 0, waterTopY);
      skyGrad.addColorStop(0, "#23395d");
      skyGrad.addColorStop(1, "#f4a261");

      const waterGrad = ctx.createLinearGradient(0, waterTopY, 0, h);
      waterGrad.addColorStop(0, `rgb(${Math.round(pal.top[0] * 255)}, ${Math.round(pal.top[1] * 255)}, ${Math.round(pal.top[2] * 255)})`);
      waterGrad.addColorStop(1, `rgb(${Math.round(pal.deep[0] * 255)}, ${Math.round(pal.deep[1] * 255)}, ${Math.round(pal.deep[2] * 255)})`);
      const foam = `rgba(${Math.round(pal.foam[0] * 255)}, ${Math.round(pal.foam[1] * 255)}, ${Math.round(pal.foam[2] * 255)}, 0.45)`;
      this._bgCache = { w, h, zoneId, skyGrad, waterGrad, foam };
    }
    ctx.fillStyle = this._bgCache.skyGrad;
    ctx.fillRect(0, 0, w, waterTopY);
    ctx.fillStyle = this._bgCache.waterGrad;
    ctx.fillRect(0, waterTopY, w, h - waterTopY);
    ctx.fillStyle = this._bgCache.foam;
    ctx.fillRect(0, waterTopY, w, Math.max(1, Math.round(2 * this.dpr)));
  }

  drawZoneScenery(ctx, w, h, waterY, u, zoneId) {
    const shoreY = waterY(0.08);
    ctx.save();

    if (zoneId === "pier") {
      const staticWaterY = h * WATERLINE;
      const dockEndX = Math.min(w * 0.18, Math.max(w * 0.155, 58 * u));
      const deckTopY = staticWaterY - 11 * u;
      const deckH = 4.5 * u;
      const beamH = 2.8 * u;
      const pilingW = 5.4 * u;
      const pilingBottomY = Math.min(h - 4 * u, staticWaterY + 38 * u);

      const pilingCount = dockEndX > 110 * u ? 4 : 3;
      const firstX = Math.max(4 * u, dockEndX * 0.1);
      const lastX = dockEndX - pilingW - 2.5 * u;
      const pilings = [];
      for (let i = 0; i < pilingCount; i++) {
        const t = pilingCount === 1 ? 1 : i / (pilingCount - 1);
        const px = firstX + (lastX - firstX) * t;
        const isEnd = i === pilingCount - 1;
        pilings.push({
          x: px,
          cx: px + pilingW * 0.5,
          topY: deckTopY - (isEnd ? 9.5 : 8) * u,
          isEnd
        });
      }

      // 1. Under-deck timber stringer beam
      ctx.fillStyle = "#4d2d17";
      ctx.fillRect(0, deckTopY + deckH, Math.max(0, dockEndX - 1.5 * u), beamH);
      ctx.fillStyle = "#371f0f";
      ctx.fillRect(0, deckTopY + deckH + beamH - 0.9 * u, Math.max(0, dockEndX - 1.5 * u), 0.9 * u);

      // 2. Piling shafts below deck (dry above waterline, submerged gradient below)
      for (const p of pilings) {
        const localWaterY = waterY(clamp01(p.cx / w));
        const splitY = Math.max(deckTopY + deckH, Math.min(pilingBottomY, localWaterY));

        if (splitY < pilingBottomY) {
          const subGrad = ctx.createLinearGradient(0, splitY, 0, pilingBottomY);
          subGrad.addColorStop(0, "rgba(38, 28, 22, 0.58)");
          subGrad.addColorStop(1, "rgba(14, 28, 36, 0.06)");
          ctx.fillStyle = subGrad;
          ctx.fillRect(p.x, splitY, pilingW, pilingBottomY - splitY);
        }

        const dryTop = deckTopY + deckH;
        if (splitY > dryTop) {
          const dryH = splitY - dryTop;
          ctx.fillStyle = "#5c381f";
          ctx.fillRect(p.x, dryTop, pilingW, dryH);
          ctx.fillStyle = "#7a4d2c";
          ctx.fillRect(p.x, dryTop, 1.5 * u, dryH);
          ctx.fillStyle = "#3e2311";
          ctx.fillRect(p.x + pilingW - 1.3 * u, dryTop, 1.3 * u, dryH);

          const wetBandH = Math.min(dryH, 3 * u);
          ctx.fillStyle = "rgba(22, 14, 9, 0.34)";
          ctx.fillRect(p.x, splitY - wetBandH, pilingW, wetBandH);
        }

        // Subtle foam lap where waves meet the stationary piling
        ctx.fillStyle = "rgba(232, 250, 242, 0.58)";
        ctx.beginPath();
        ctx.ellipse(p.cx, splitY, pilingW * 0.78, 1.35 * u, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Static wooden deck planks
      ctx.fillStyle = "#8c5832";
      ctx.fillRect(0, deckTopY, dockEndX, deckH);
      ctx.fillStyle = "#b57a4c";
      ctx.fillRect(0, deckTopY, dockEndX, 1.3 * u);
      ctx.fillStyle = "#5c361d";
      ctx.fillRect(0, deckTopY + deckH - 1 * u, dockEndX, 1 * u);

      ctx.strokeStyle = "rgba(62, 35, 17, 0.55)";
      ctx.lineWidth = Math.max(1, 1 * u);
      const plankStep = 9 * u;
      for (let x = plankStep; x < dockEndX - 2 * u; x += plankStep) {
        ctx.beginPath();
        ctx.moveTo(x, deckTopY + 0.5 * u);
        ctx.lineTo(x, deckTopY + deckH - 0.5 * u);
        ctx.stroke();
      }

      ctx.fillStyle = "#5c361d";
      ctx.fillRect(dockEndX - 1.5 * u, deckTopY, 1.5 * u, deckH);

      // 4. Mooring rope swags between bollard posts
      if (pilings.length > 1) {
        ctx.strokeStyle = "#d8be8f";
        ctx.lineWidth = Math.max(1, 1.5 * u);
        ctx.lineCap = "round";
        for (let i = 0; i < pilings.length - 1; i++) {
          const a = pilings[i];
          const b = pilings[i + 1];
          const yA = a.topY + 3 * u;
          const yB = b.topY + 3 * u;
          ctx.beginPath();
          ctx.moveTo(a.cx, yA);
          ctx.quadraticCurveTo((a.cx + b.cx) * 0.5, Math.max(yA, yB) + 4.2 * u, b.cx, yB);
          ctx.stroke();
        }
      }

      // 5. Bollard posts rising above the deck
      for (const p of pilings) {
        const postH = deckTopY - p.topY + 1 * u;
        ctx.fillStyle = "#6b4225";
        ctx.fillRect(p.x, p.topY, pilingW, postH);
        ctx.fillStyle = "#8d5b36";
        ctx.fillRect(p.x, p.topY, 1.5 * u, postH);
        ctx.fillStyle = "#452814";
        ctx.fillRect(p.x + pilingW - 1.3 * u, p.topY, 1.3 * u, postH);
        ctx.fillStyle = "#4a2c16";
        ctx.fillRect(p.x - 0.5 * u, p.topY, pilingW + 1 * u, 1.5 * u);

        if (p.isEnd) {
          ctx.fillStyle = "#d8be8f";
          ctx.fillRect(p.x - 0.4 * u, p.topY + 2.6 * u, pilingW + 0.8 * u, 1.3 * u);
          ctx.fillRect(p.x - 0.4 * u, p.topY + 4.4 * u, pilingW + 0.8 * u, 1.3 * u);
        }
      }
    } else if (zoneId === "lake") {
      ctx.fillStyle = "rgba(18, 44, 62, 0.55)";
      for (let i = 0; i < 6; i++) {
        const tx = w * (0.68 + i * 0.055);
        const ty = shoreY;
        const th = (18 + (i % 3) * 7) * u;
        ctx.beginPath();
        ctx.moveTo(tx - 11 * u, ty);
        ctx.lineTo(tx, ty - th);
        ctx.lineTo(tx + 11 * u, ty);
        ctx.closePath();
        ctx.fill();
      }
    } else if (zoneId === "river") {
      ctx.fillStyle = "rgba(92, 64, 38, 0.5)";
      for (let i = 0; i < 4; i++) {
        const rx = w * (0.72 + i * 0.07);
        const ry = shoreY + 2 * u;
        ctx.beginPath();
        ctx.ellipse(rx, ry, (12 + i * 3) * u, (6 + (i % 2) * 2) * u, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (zoneId === "coast") {
      const lx = w * 0.84;
      const ly = shoreY;
      ctx.fillStyle = "rgba(255, 241, 214, 0.35)";
      ctx.fillRect(lx - 4 * u, ly - 24 * u, 8 * u, 24 * u);
      ctx.fillStyle = "#ffd166";
      ctx.fillRect(lx - 5 * u, ly - 28 * u, 10 * u, 4 * u);
    }

    ctx.restore();
  }

  updateRod(dt) {
    const r = this.rod;
    r.t += dt;
    if (this.charge.on) this.charge.t += dt;

    let target = ROD.REST;
    let k = 60;
    let c = 9;

    if (r.mode === "launch") {
      target = ROD.FWD;
      k = 540;
      c = 27;
      if (r.t > 0.17) { r.mode = "follow"; r.t = 0; }
    } else if (r.mode === "follow") {
      target = ROD.REST;
      k = 70;
      c = 8.5;
      if (r.t > 0.9) r.mode = "idle";
    } else if (this.charge.on) {
      const pull = easeOutCubic(clamp01(this.charge.t / 0.4));
      target = ROD.REST + (ROD.BACK - ROD.REST) * pull;
      if (pull >= 1) target += Math.sin(this.charge.t * 38) * 0.012;
      k = 110;
      c = 15;
    }

    const steps = Math.max(1, Math.ceil(dt / 0.004));
    const hStep = dt / steps;
    for (let i = 0; i < steps; i++) {
      r.v += (k * (target - r.a) - c * r.v) * hStep;
      r.a += r.v * hStep;
    }
  }

  renderForeground(w, h, timeSec, dt, zoneId = "pier", useShader = true, pal = ZONE_PALETTES.pier) {
    const ctx = this.overlayCtx;
    if (useShader) {
      ctx.clearRect(0, 0, w, h);
    } else {
      this.render2DWaterBackdrop(ctx, w, h, pal, zoneId);
    }
    const u = this.unit;
    const waveAmp = useShader ? 1 : 0;
    const waterY = (xr) => h * WATERLINE - (waveAmp ? this.sampleWaveOffset(xr, timeSec) * h : 0);

    this.drawZoneScenery(ctx, w, h, waterY, u, zoneId);
    this.updateRod(dt);

    const br = this.boatRock;
    br.v += (-60 * br.a - 5 * br.v) * dt;
    br.a += br.v * dt;

    const boatXRatio = 0.24;
    const tilt = (waveAmp ? Math.cos(boatXRatio * 16.0 + timeSec * 2.1) * 0.045 : 0) + br.a * 0.12;
    const boatX = w * boatXRatio;
    const boatY = waterY(boatXRatio) - h * 0.03;
    this.boatPos.x = boatX;
    this.boatPos.y = boatY;

    const currentBoat = typeof getBoatByTier === "function"
      ? getBoatByTier(typeof getCurrentBoatTier === "function" ? getCurrentBoatTier() : 1)
      : { id: "boat_pier_skiff" };
    const vecBoat = VECTOR_BOATS[currentBoat.id] || VECTOR_BOATS.jon_boat_1;
    const boatW = vecBoat.w;
    const offX = boatW * vecBoat.anglerX;
    this.boatPos.ox = offX * u;

    const rod = this.rod;
    const n = Math.max(-0.6, Math.min(1.1, (ROD.REST - rod.a) / (ROD.REST - ROD.BACK)));
    const lean = -0.2 * n;
    const hip = { x: -3, y: -4 };
    const cosL = Math.cos(lean);
    const sinL = Math.sin(lean);
    const pdx = ROD.PX - hip.x;
    const pdy = ROD.PY - hip.y;
    const pivot = {
      x: hip.x + pdx * cosL - pdy * sinL,
      y: hip.y + pdx * sinL + pdy * cosL
    };

    const dir = { x: Math.cos(rod.a), y: Math.sin(rod.a) };
    const perp = { x: -dir.y, y: dir.x };
    const tipL = { x: pivot.x + ROD.LEN * dir.x, y: pivot.y + ROD.LEN * dir.y };
    const bend = Math.max(-16, Math.min(16, rod.v * 0.9)) + 2;
    const ctrl = {
      x: pivot.x + 0.5 * ROD.LEN * dir.x + perp.x * bend,
      y: pivot.y + 0.5 * ROD.LEN * dir.y + perp.y * bend
    };

    ctx.save();
    ctx.translate(boatX, boatY);
    ctx.rotate(tilt);
    ctx.scale(u, u);

    vecBoat.draw(ctx, boatW);

    ctx.translate(offX, 0);

    ctx.save();
    ctx.translate(hip.x, hip.y);
    ctx.rotate(lean);
    ctx.translate(-hip.x, -hip.y);
    ctx.fillStyle = "#b4533a";
    ctx.fillRect(-9, -20, 12, 16);
    ctx.fillStyle = "#f0c8a0";
    ctx.beginPath();
    ctx.arc(-3, -25.5, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#4ecdc4";
    ctx.beginPath();
    ctx.arc(-3, -26.5, 5.6, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(-8.6, -27.2, 11.2, 2.2);
    ctx.restore();

    ctx.strokeStyle = "#8f3f2a";
    ctx.lineWidth = 3.4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-1, -17);
    ctx.lineTo(pivot.x, pivot.y);
    ctx.stroke();

    ctx.strokeStyle = "#f6bd60";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(pivot.x, pivot.y);
    ctx.quadraticCurveTo(ctrl.x, ctrl.y, tipL.x, tipL.y);
    ctx.stroke();
    ctx.strokeStyle = "#5b3a1c";
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.moveTo(pivot.x - dir.x * 4, pivot.y - dir.y * 4);
    ctx.lineTo(pivot.x + dir.x * 9, pivot.y + dir.y * 9);
    ctx.stroke();

    if (this.charge.on && this.quality !== "off") {
      const pulse = 0.6 + 0.4 * Math.sin(timeSec * 14);
      ctx.fillStyle = this.charge.color;
      ctx.globalAlpha = 0.35 + 0.45 * pulse;
      ctx.beginPath();
      ctx.arc(tipL.x, tipL.y, 4 + 3 * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    ctx.restore();

    const cosT = Math.cos(tilt);
    const sinT = Math.sin(tilt);
    const tipLx = tipL.x + offX;
    const tipX = boatX + (tipLx * cosT - tipL.y * sinT) * u;
    const tipY = boatY + (tipLx * sinT + tipL.y * cosT) * u;
    this.tip.x = tipX;
    this.tip.y = tipY;

    if (this.pendingLaunch) {
      const pl = this.pendingLaunch;
      pl.wait += dt;
      if ((rod.a > -0.95 && pl.wait > 0.04) || pl.wait > 0.14) {
        this.flight = {
          t: 0,
          dur: 0.38 + 0.5 * pl.q,
          sx: tipX,
          sy: tipY,
          ratio: this.landRatio(pl.q),
          q: pl.q,
          band: pl.band,
          onLand: pl.onLand,
          H: (10 + 30 * pl.q) * u
        };
        this.pendingLaunch = null;
      }
    }

    if (this.charge.on && !this.flight) {
      const pr = this.landRatio(this.charge.q);
      const px = w * pr;
      const py = waterY(pr) + 2 * u;
      ctx.save();
      ctx.strokeStyle = this.charge.color;
      ctx.globalAlpha = 0.55 + 0.25 * Math.sin(timeSec * 10);
      ctx.lineWidth = 1.6 * u;
      ctx.setLineDash([4 * u, 3 * u]);
      ctx.beginPath();
      ctx.ellipse(px, py, 15 * u, 5 * u, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    const drawLine = (x0, y0, x1, y1, sag) => {
      ctx.strokeStyle = "rgba(242, 247, 251, 0.78)";
      ctx.lineWidth = Math.max(1, 1.3 * u);
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo((x0 + x1) * 0.5, (y0 + y1) * 0.5 + sag, x1, y1);
      ctx.stroke();
    };

    const drawBobber = (x, y, biting) => {
      const r = 5.5 * u;
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = biting ? "#ff595e" : "#f6bd60";
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(0, 0, r, Math.PI, 0);
      ctx.fill();
      ctx.strokeStyle = "rgba(0,0,0,0.25)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
      if (biting) {
        ctx.strokeStyle = "rgba(255, 89, 94, 0.7)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, r + 4 * u + Math.sin(timeSec * 20) * 2 * u, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    };

    if (this.flight) {
      const f = this.flight;
      f.t += dt;
      const p = clamp01(f.t / f.dur);
      const ex = w * f.ratio;
      const ey = waterY(f.ratio);
      const xp = 1 - Math.pow(1 - p, 1.35);
      const x = f.sx + (ex - f.sx) * xp;
      const y = f.sy + (ey - f.sy) * p - 4 * f.H * p * (1 - p);
      this.bobPos.x = x;
      this.bobPos.y = y;

      drawLine(tipX, tipY, x, y, 14 * u * (1 - p) + 2 * u);
      drawBobber(x, y, false);

      const perfect = f.band && f.band.id === "green";
      if (this.quality === "full" && Math.random() < 0.7) {
        this.particles.push({
          x, y, vx: -20 * u, vy: -10 * u, g: 0,
          life: 0.28, max: 0.28, r: (perfect ? 2.2 : 1.4) * u,
          color: perfect ? "#f6e08a" : "#ffffff"
        });
      }

      if (p >= 1) {
        this.flight = null;
        this.bobberState.xRatio = f.ratio;
        this.bobberState.active = true;
        this.bobberState.biting = false;
        const ft = this.landEffects(ex, ey, f.q, f.band);
        if (typeof f.onLand === "function") f.onLand(f.q, ft);
      }
    } else if (this.bobberState.active) {
      const xr = this.bobberState.xRatio;
      const bx = w * xr;
      const bite = this.bobberState.biting;
      const jitter = bite ? Math.sin(timeSec * 38) * 6 * u : 0;
      const dip = bite ? Math.abs(Math.sin(timeSec * 9)) * 4 * u : 0;
      const by = waterY(xr) + 1.5 * u + jitter + dip;
      this.bobPos.x = bx;
      this.bobPos.y = by;
      drawLine(tipX, tipY, bx, by, 16 * u + Math.sin(timeSec * 2) * 2 * u);
      drawBobber(bx, by, bite);
    } else if (this.retract) {
      const rt = this.retract;
      rt.t += dt;
      const p = clamp01(rt.t / rt.dur);
      const e = p * p;
      const x = rt.sx + (tipX - rt.sx) * e;
      const y = rt.sy + (tipY - rt.sy) * e - Math.sin(p * Math.PI) * 14 * u;
      drawLine(tipX, tipY, x, y, 6 * u);
      drawBobber(x, y, false);
      if (p >= 1) this.retract = null;
    }

    if (!this.flight && !this.bobberState.active && !this.retract) {
      const d = this.dangle;
      const tx = tipX;
      const ty = tipY + 30 * u;
      if (!d.ready) { d.x = tx; d.y = ty; d.vx = 0; d.vy = 0; d.ready = true; }
      d.vx += (140 * (tx - d.x) - 9 * d.vx) * dt;
      d.vy += (140 * (ty - d.y) - 9 * d.vy) * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      drawLine(tipX, tipY, d.x, d.y, 3 * u);
      ctx.fillStyle = "#e76f51";
      ctx.beginPath();
      ctx.arc(d.x, d.y, 2.6 * u, 0, Math.PI * 2);
      ctx.fill();
    } else {
      this.dangle.ready = false;
    }

    if (this.leap) {
      const L = this.leap;
      L.t += dt;
      const p = clamp01(L.t / L.dur);
      const x = L.sx + (L.ex - L.sx) * p;
      const y = L.sy + (L.ey - L.sy) * p - 4 * L.H * p * (1 - p);
      const rot = L.spin * p;
      const sc = 0.55 + 0.45 * Math.sin(Math.min(1, p * 1.6) * Math.PI * 0.5);

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.scale(sc, sc);
      if (this.quality === "full") {
        ctx.shadowColor = L.isShiny ? "rgba(246,189,96,0.95)" : L.color;
        ctx.shadowBlur = (L.isShiny ? 18 : 8) * u;
      }
      const img = getFishImageSync(L.species);
      if (img && img.complete && img.naturalWidth > 0) {
        const maxDim = 96 * u;
        const ar = img.naturalWidth / Math.max(1, img.naturalHeight);
        const fw = ar >= 1 ? maxDim : maxDim * ar;
        const fh = ar >= 1 ? maxDim / ar : maxDim;
        ctx.drawImage(img, -fw / 2, -fh / 2, fw, fh);
      }
      ctx.restore();

      if (this.quality === "full" ? (L.isShiny || Math.random() < 0.35) : (this.quality === "low" && L.isShiny)) {
        this.particles.push({
          x, y, vx: (Math.random() - 0.5) * 30 * u, vy: (Math.random() - 0.5) * 30 * u, g: 0,
          life: 0.45, max: 0.45, r: (L.isShiny ? 2.4 : 1.5) * u,
          color: L.isShiny ? "#f6e08a" : "#ffffff"
        });
      }

      if (p >= 1) {
        this.leap = null;
        this.dropletBurst(L.ex, L.ey + 10 * u, 0.4, "#ffffff", 6);
        this.boatRock.v += 0.35;
        if (typeof L.onDone === "function") L.onDone();
      }
    }

    for (let i = this.splashes.length - 1; i >= 0; i--) {
      const s = this.splashes[i];
      if (s.delay > 0) { s.delay -= dt; continue; }
      s.r += (s.maxR - s.r) * Math.min(1, dt * 4.5) + 8 * u * dt;
      s.alpha -= dt * 1.35;
      if (s.alpha <= 0) { this.splashes.splice(i, 1); continue; }
      ctx.save();
      ctx.strokeStyle = s.color;
      ctx.globalAlpha = Math.max(0, s.alpha);
      ctx.lineWidth = 2 * u;
      ctx.beginPath();
      ctx.ellipse(s.x, s.y, s.r, s.r * 0.32, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const q = this.particles[i];
      q.life -= dt;
      if (q.life <= 0) { this.particles.splice(i, 1); continue; }
      q.vy += q.g * dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      ctx.globalAlpha = Math.max(0, q.life / q.max);
      ctx.fillStyle = q.color;
      ctx.beginPath();
      ctx.arc(q.x, q.y, q.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    for (let i = this.texts.length - 1; i >= 0; i--) {
      const t = this.texts[i];
      t.life -= dt;
      if (t.life <= 0) { this.texts.splice(i, 1); continue; }
      t.y += t.vy * dt;
      t.vy *= 0.96;
      ctx.save();
      ctx.globalAlpha = Math.min(1, t.life / 0.4);
      ctx.font = `800 ${t.size * u}px Inter, "Segoe UI", sans-serif`;
      ctx.textAlign = "center";
      ctx.lineWidth = 3 * u;
      ctx.strokeStyle = "rgba(0,0,0,0.5)";
      ctx.strokeText(t.text, t.x, t.y);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.x, t.y);
      ctx.restore();
    }
  }
}