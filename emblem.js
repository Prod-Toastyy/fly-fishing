/* emblem.js — Company emblem maker (layered shapes, drag / resize / rotate, color picker)
 *
 * An emblem is plain JSON so it can be saved with the game and shown on a leaderboard later:
 *   { bg: { shape: "circle", color: "#12324a", border: "#f6bd60" },
 *     layers: [ { s: "fish", x: 200, y: 200, w: 180, h: 120, r: 0.3, c: "#ffffff", a: 1, fx: false } ] }
 * Coordinates live in a 400x400 design space.
 */

const EMBLEM_SIZE = 400;
const EMBLEM_MAX_LAYERS = 30;

/* All shapes are drawn in a 100x100 box. Subpaths wind clockwise; holes wind counter-clockwise (nonzero fill). */
function emblemStarPath(points, outer, inner) {
  let d = "";
  for (let i = 0; i < points * 2; i++) {
    const rad = i % 2 === 0 ? outer : inner;
    const ang = -Math.PI / 2 + (i * Math.PI) / points;
    d += (i === 0 ? "M" : "L") + (50 + Math.cos(ang) * rad).toFixed(2) + " " + (50 + Math.sin(ang) * rad).toFixed(2);
  }
  return d + "Z";
}

const EMBLEM_SHAPES = [
  { id: "circle",   name: "Circle",    d: "M4 50a46 46 0 1 1 92 0a46 46 0 1 1 -92 0z" },
  { id: "square",   name: "Square",    d: "M6 6h88v88h-88z" },
  { id: "rounded",  name: "Rounded",   d: "M26 6h48a20 20 0 0 1 20 20v48a20 20 0 0 1 -20 20h-48a20 20 0 0 1 -20 -20v-48a20 20 0 0 1 20 -20z" },
  { id: "triangle", name: "Triangle",  d: "M50 6L95 92H5z" },
  { id: "diamond",  name: "Diamond",   d: "M50 3L97 50L50 97L3 50z" },
  { id: "hexagon",  name: "Hexagon",   d: "M50 3L91 26.5V73.5L50 97L9 73.5V26.5z" },
  { id: "star5",    name: "Star",      d: emblemStarPath(5, 48, 20) },
  { id: "burst",    name: "Burst",     d: emblemStarPath(12, 48, 34) },
  { id: "ring",     name: "Ring",      d: "M4 50a46 46 0 1 1 92 0a46 46 0 1 1 -92 0z M20 50a30 30 0 1 0 60 0a30 30 0 1 0 -60 0z" },
  { id: "heart",    name: "Heart",     d: "M50 92C10 62 2 38 12 22C22 6 42 8 50 26C58 8 78 6 88 22C98 38 90 62 50 92z" },
  { id: "crescent", name: "Crescent",  d: "M62 5A46 46 0 1 0 62 95A36 36 0 1 1 62 5z" },
  { id: "cross",    name: "Cross",     d: "M37 5H63V37H95V63H63V95H37V63H5V37H37z" },
  { id: "drop",     name: "Droplet",   d: "M50 4C50 4 18 44 18 64a32 32 0 0 0 64 0C82 44 50 4 50 4z" },
  { id: "bolt",     name: "Bolt",      d: "M60 3L16 56H43L36 97L84 40H57z" },
  { id: "shield",   name: "Shield",    d: "M50 3L91 17V48C91 73 73 89 50 97C27 89 9 73 9 48V17z" },
  { id: "wave",     name: "Wave",      d: "M2 52C14 32 26 32 38 52S62 72 74 52S90 34 98 46V92H2z" },
  { id: "fish",     name: "Fish",      d: "M6 50C24 20 56 18 74 42L96 22L90 50L96 78L74 58C56 82 24 80 6 50z M24 44a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0 -9 0z" },
  { id: "hook",     name: "Hook",      d: "M52 4H66V58C66 82 52 96 34 96C16 96 6 84 6 66H20C20 77 26 84 35 84C46 84 52 75 52 60z" },
  { id: "anchor",   name: "Anchor",    d: "M39 13a11 11 0 1 1 22 0a11 11 0 1 1 -22 0z M45 13a5 5 0 1 0 10 0a5 5 0 1 0 -10 0z M45 22H55V88H45z M30 33H70V42H30z M8 56H22C22 74 34 82 50 84C66 82 78 74 78 56H92C92 82 72 97 50 97C28 97 8 82 8 56z" },
  { id: "sun",      name: "Sun",       d: emblemStarPath(16, 48, 36) + " M26 50a24 24 0 1 0 48 0a24 24 0 1 0 -48 0z" }
];

const EMBLEM_PATHS = {};
function emblemPath(id) {
  if (!EMBLEM_PATHS[id]) {
    const sh = EMBLEM_SHAPES.find((s) => s.id === id) || EMBLEM_SHAPES[0];
    EMBLEM_PATHS[id] = new Path2D(sh.d);
  }
  return EMBLEM_PATHS[id];
}

const EMBLEM_BACKDROPS = ["none", "circle", "rounded", "shield", "hexagon", "diamond"];

const EMBLEM_SWATCHES = [
  "#ffffff", "#cbd5e1", "#6b7280", "#111827",
  "#f6bd60", "#f4a261", "#e76f51", "#e56b6f",
  "#ff5d8f", "#b5179e", "#7b2cbf", "#4361ee",
  "#4cc9f0", "#4ecdc4", "#52b788", "#a7c957"
];

function cloneEmblem(e) {
  return JSON.parse(JSON.stringify(e));
}

function blankEmblem() {
  return {
    bg: { shape: "circle", color: "#12324a", border: "#f6bd60" },
    layers: []
  };
}

function defaultEmblem() {
  return {
    bg: { shape: "circle", color: "#12324a", border: "#f6bd60" },
    layers: [
      { s: "ring", x: 200, y: 200, w: 300, h: 300, r: 0, c: "#4ecdc4", a: 1, fx: false },
      { s: "fish", x: 200, y: 205, w: 190, h: 120, r: -0.25, c: "#f2f7fb", a: 1, fx: false },
      { s: "wave", x: 200, y: 292, w: 170, h: 54, r: 0, c: "#4361ee", a: 0.95, fx: false }
    ]
  };
}

function randomEmblem() {
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const palettes = [
    { bg: "#12324a", border: "#f6bd60", a: "#4ecdc4", b: "#f2f7fb", c: "#f6bd60" },
    { bg: "#2b1b3d", border: "#ff5d8f", a: "#ff5d8f", b: "#f2f7fb", c: "#4cc9f0" },
    { bg: "#1b3a2a", border: "#a7c957", a: "#a7c957", b: "#f2f7fb", c: "#f6bd60" },
    { bg: "#3a1f1a", border: "#f4a261", a: "#e76f51", b: "#f2f7fb", c: "#f4a261" },
    { bg: "#0b1020", border: "#4cc9f0", a: "#4361ee", b: "#f2f7fb", c: "#4cc9f0" }
  ];
  const p = pick(palettes);
  const hero = pick(["fish", "anchor", "hook", "wave", "drop"]);
  const frame = pick(["ring", "hexagon", "star5", "burst", "sun"]);
  const accent = pick(["star5", "drop", "bolt", "heart", "crescent"]);
  return {
    bg: { shape: pick(["circle", "rounded", "shield", "hexagon"]), color: p.bg, border: p.border },
    layers: [
      { s: frame, x: 200, y: 200, w: 310, h: 310, r: Math.random() * 0.4, c: p.a, a: 0.95, fx: false },
      { s: hero, x: 200, y: 205, w: hero === "fish" ? 200 : 150, h: hero === "fish" ? 125 : 170, r: (Math.random() - 0.5) * 0.6, c: p.b, a: 1, fx: Math.random() < 0.5 },
      { s: accent, x: 200, y: 84, w: 46, h: 46, r: 0, c: p.c, a: 1, fx: false }
    ]
  };
}

/** Make sure whatever came out of a save file is safe to draw. */
function sanitizeEmblem(e) {
  if (!e || typeof e !== "object" || !Array.isArray(e.layers)) return defaultEmblem();
  const hex = (v, fb) => (typeof v === "string" && /^#[0-9a-fA-F]{6}$/.test(v) ? v : fb);
  const num = (v, fb, lo, hi) => (Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : fb);
  const known = new Set(EMBLEM_SHAPES.map((s) => s.id));
  return {
    bg: {
      shape: EMBLEM_BACKDROPS.includes(e.bg && e.bg.shape) ? e.bg.shape : "circle",
      color: hex(e.bg && e.bg.color, "#12324a"),
      border: hex(e.bg && e.bg.border, "#f6bd60")
    },
    layers: e.layers.slice(0, EMBLEM_MAX_LAYERS).filter((l) => l && known.has(l.s)).map((l) => ({
      s: l.s,
      x: num(l.x, 200, -100, 500),
      y: num(l.y, 200, -100, 500),
      w: num(l.w, 100, 6, 700),
      h: num(l.h, 100, 6, 700),
      r: num(l.r, 0, -20, 20),
      c: hex(l.c, "#ffffff"),
      a: num(l.a, 1, 0.05, 1),
      fx: Boolean(l.fx)
    }))
  };
}

function drawEmblemLayer(ctx, L) {
  ctx.save();
  ctx.translate(L.x, L.y);
  ctx.rotate(L.r);
  ctx.scale(L.fx ? -1 : 1, 1);
  ctx.scale(L.w / 100, L.h / 100);
  ctx.translate(-50, -50);
  ctx.globalAlpha = L.a;
  ctx.fillStyle = L.c;
  ctx.fill(emblemPath(L.s));
  ctx.restore();
}

/** Draws the emblem (layers + backdrop) into any 2D context at design-space scale. */
function drawEmblem(ctx, emblem) {
  const bg = emblem.bg;
  if (bg && bg.shape !== "none") {
    ctx.save();
    ctx.translate(200, 200);
    ctx.scale(0.96, 0.96);
    ctx.translate(-200, -200);
    ctx.scale(4, 4);
    ctx.fillStyle = bg.color;
    const p = emblemPath(bg.shape);
    ctx.fill(p);
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = bg.border;
    ctx.stroke(p);
    ctx.restore();
  }
  for (const L of emblem.layers) drawEmblemLayer(ctx, L);
}

/** Render an emblem into a <canvas> of any size (keeps it crisp for badges / leaderboards). */
function renderEmblemToCanvas(canvas, emblem) {
  const ctx = canvas.getContext("2d");
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const s = canvas.width / EMBLEM_SIZE;
  ctx.scale(s, s);
  drawEmblem(ctx, emblem || defaultEmblem());
}

/* ------------------------------------------------------------------ */
/* Interactive editor                                                  */
/* ------------------------------------------------------------------ */

class EmblemEditor {
  constructor(root, emblem, onChange) {
    this.root = root;
    this.emblem = cloneEmblem(sanitizeEmblem(emblem));
    this.onChange = onChange || (() => {});
    this.selected = -1;
    this.drag = null;
    this.lockAspect = true;
    this.scratch = document.createElement("canvas").getContext("2d");
    this.build();
    this.refreshAll();
  }

  getEmblem() {
    return cloneEmblem(this.emblem);
  }

  setEmblem(e) {
    this.emblem = cloneEmblem(sanitizeEmblem(e));
    this.selected = -1;
    this.refreshAll();
    this.changed();
  }

  changed() {
    this.onChange(this.emblem);
  }

  /* ---------- DOM ---------- */

  build() {
    const r = this.root;
    r.innerHTML = "";
    r.classList.add("emblem-editor");

    // left: canvas
    const left = document.createElement("div");
    left.className = "ee-left";
    this.canvas = document.createElement("canvas");
    this.canvas.width = 800;
    this.canvas.height = 800;
    this.canvas.className = "ee-canvas";
    this.canvas.tabIndex = 0;
    left.appendChild(this.canvas);

    const hint = document.createElement("div");
    hint.className = "ee-hint";
    hint.textContent = "Drag to move • corner/edge squares resize • round handle rotates (Shift = snap) • Delete removes";
    left.appendChild(hint);

    const quick = document.createElement("div");
    quick.className = "ee-row";
    quick.append(
      this.mkBtn("🎲 Randomize", () => this.setEmblem(randomEmblem())),
      this.mkBtn("Clear", () => { this.emblem.layers = []; this.selected = -1; this.refreshAll(); this.changed(); })
    );
    left.appendChild(quick);

    // right: tools
    const right = document.createElement("div");
    right.className = "ee-right";

    right.appendChild(this.sectionTitle("Add a shape"));
    this.shapeGrid = document.createElement("div");
    this.shapeGrid.className = "ee-shapes";
    for (const sh of EMBLEM_SHAPES) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "ee-shape-btn";
      b.title = sh.name;
      const c = document.createElement("canvas");
      c.width = 44; c.height = 44;
      const cx = c.getContext("2d");
      cx.scale(0.44, 0.44);
      cx.fillStyle = "#e8f1f8";
      cx.fill(emblemPath(sh.id));
      b.appendChild(c);
      b.addEventListener("click", () => this.addLayer(sh.id));
      this.shapeGrid.appendChild(b);
    }
    right.appendChild(this.shapeGrid);

    right.appendChild(this.sectionTitle("Selected shape"));
    this.layerPanel = document.createElement("div");
    this.layerPanel.className = "ee-layer-panel";
    right.appendChild(this.layerPanel);

    right.appendChild(this.sectionTitle("Backdrop"));
    this.bgPanel = document.createElement("div");
    this.bgPanel.className = "ee-bg-panel";
    right.appendChild(this.bgPanel);

    right.appendChild(this.sectionTitle("Layers (top first)"));
    this.layerList = document.createElement("div");
    this.layerList.className = "ee-layer-list";
    right.appendChild(this.layerList);

    r.append(left, right);

    this.bindCanvas();
  }

  sectionTitle(t) {
    const h = document.createElement("div");
    h.className = "ee-title";
    h.textContent = t;
    return h;
  }

  mkBtn(label, fn, cls = "") {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "btn ee-btn " + (cls.includes("btn-accent") ? cls : "btn-ghost " + cls);
    b.textContent = label;
    b.addEventListener("click", fn);
    return b;
  }

  refreshAll() {
    this.renderLayerPanel();
    this.renderBgPanel();
    this.renderLayerList();
    this.draw();
  }

  renderLayerPanel() {
    const p = this.layerPanel;
    p.innerHTML = "";
    const L = this.emblem.layers[this.selected];
    if (!L) {
      const e = document.createElement("div");
      e.className = "ee-empty";
      e.textContent = this.emblem.layers.length
        ? "Click a shape on the canvas or in Layers below to edit it."
        : "Tap a shape above to add it, then click it on the canvas to edit.";
      p.appendChild(e);
      return;
    }

    // color row
    const colorRow = document.createElement("div");
    colorRow.className = "ee-row";
    const picker = document.createElement("input");
    picker.type = "color";
    picker.value = L.c;
    picker.className = "ee-color";
    picker.addEventListener("input", () => { L.c = picker.value; hex.value = L.c; this.draw(); this.changed(); this.renderLayerListSoft(); });
    const hex = document.createElement("input");
    hex.type = "text";
    hex.value = L.c;
    hex.maxLength = 7;
    hex.className = "ee-hex";
    hex.addEventListener("change", () => {
      if (/^#[0-9a-fA-F]{6}$/.test(hex.value)) { L.c = hex.value; picker.value = L.c; this.draw(); this.changed(); this.renderLayerListSoft(); }
      else hex.value = L.c;
    });
    colorRow.append(picker, hex);
    p.appendChild(colorRow);

    const sw = document.createElement("div");
    sw.className = "ee-swatches";
    for (const c of EMBLEM_SWATCHES) {
      const s = document.createElement("button");
      s.type = "button";
      s.className = "ee-swatch";
      s.style.background = c;
      s.title = c;
      s.addEventListener("click", () => { L.c = c; picker.value = c; hex.value = c; this.draw(); this.changed(); this.renderLayerListSoft(); });
      sw.appendChild(s);
    }
    p.appendChild(sw);

    const slider = (label, min, max, step, get, set) => {
      const row = document.createElement("label");
      row.className = "ee-slider";
      const span = document.createElement("span");
      span.textContent = label;
      const inp = document.createElement("input");
      inp.type = "range";
      inp.min = min; inp.max = max; inp.step = step;
      inp.value = get();
      inp.addEventListener("input", () => { set(+inp.value); this.draw(); this.changed(); });
      row.append(span, inp);
      return { row, inp };
    };

    this.sliders = {};
    const wS = slider("Width", 8, 500, 1, () => L.w, (v) => {
      if (this.lockAspect) { const k = v / L.w; L.h = Math.max(8, L.h * k); this.sliders.h.inp.value = L.h; }
      L.w = v;
    });
    const hS = slider("Height", 8, 500, 1, () => L.h, (v) => {
      if (this.lockAspect) { const k = v / L.h; L.w = Math.max(8, L.w * k); this.sliders.w.inp.value = L.w; }
      L.h = v;
    });
    const rS = slider("Rotate", -180, 180, 1, () => Math.round((L.r * 180) / Math.PI), (v) => { L.r = (v * Math.PI) / 180; });
    const aS = slider("Opacity", 10, 100, 1, () => Math.round(L.a * 100), (v) => { L.a = v / 100; });
    this.sliders = { w: wS, h: hS, r: rS, a: aS };
    p.append(wS.row, hS.row, rS.row, aS.row);

    const lock = document.createElement("label");
    lock.className = "ee-check";
    const cb = document.createElement("input");
    cb.type = "checkbox";
    cb.checked = this.lockAspect;
    cb.addEventListener("change", () => { this.lockAspect = cb.checked; });
    lock.append(cb, document.createTextNode(" Keep proportions"));
    p.appendChild(lock);

    const btns = document.createElement("div");
    btns.className = "ee-row ee-wrap";
    btns.append(
      this.mkBtn("↔ Flip", () => { L.fx = !L.fx; this.draw(); this.changed(); }),
      this.mkBtn("⧉ Duplicate", () => this.duplicate()),
      this.mkBtn("▲ Forward", () => this.moveLayer(1)),
      this.mkBtn("▼ Back", () => this.moveLayer(-1)),
      this.mkBtn("🗑 Delete", () => this.deleteSelected(), "btn-danger")
    );
    p.appendChild(btns);
  }

  syncSliders() {
    const L = this.emblem.layers[this.selected];
    if (!L || !this.sliders) return;
    this.sliders.w.inp.value = L.w;
    this.sliders.h.inp.value = L.h;
    this.sliders.r.inp.value = Math.round((L.r * 180) / Math.PI);
  }

  renderBgPanel() {
    const p = this.bgPanel;
    p.innerHTML = "";
    const bg = this.emblem.bg;
    const row = document.createElement("div");
    row.className = "ee-row ee-wrap";
    for (const shape of EMBLEM_BACKDROPS) {
      const b = this.mkBtn(shape === "none" ? "None" : shape[0].toUpperCase() + shape.slice(1), () => { bg.shape = shape; this.renderBgPanel(); this.draw(); this.changed(); }, bg.shape === shape ? "btn-accent" : "");
      row.appendChild(b);
    }
    p.appendChild(row);

    const colors = document.createElement("div");
    colors.className = "ee-row";
    const mk = (label, key) => {
      const l = document.createElement("label");
      l.className = "ee-colorlabel";
      l.textContent = label + " ";
      const i = document.createElement("input");
      i.type = "color";
      i.value = bg[key];
      i.className = "ee-color";
      i.addEventListener("input", () => { bg[key] = i.value; this.draw(); this.changed(); });
      l.appendChild(i);
      return l;
    };
    colors.append(mk("Fill", "color"), mk("Border", "border"));
    p.appendChild(colors);
  }

  layerLabel(L) {
    const sh = EMBLEM_SHAPES.find((s) => s.id === L.s);
    return sh ? sh.name : L.s;
  }

  renderLayerList() {
    const list = this.layerList;
    list.innerHTML = "";
    const ls = this.emblem.layers;
    if (!ls.length) {
      const e = document.createElement("div");
      e.className = "ee-empty";
      e.textContent = "No shapes yet.";
      list.appendChild(e);
      return;
    }
    for (let i = ls.length - 1; i >= 0; i--) {
      const L = ls[i];
      const row = document.createElement("button");
      row.type = "button";
      row.className = "ee-layer-row" + (i === this.selected ? " is-selected" : "");
      const dot = document.createElement("span");
      dot.className = "ee-dot";
      dot.style.background = L.c;
      const t = document.createElement("span");
      t.textContent = this.layerLabel(L);
      row.append(dot, t);
      row.addEventListener("click", () => { this.selected = i; this.refreshAll(); });
      list.appendChild(row);
    }
  }

  renderLayerListSoft() {
    // update the color dots without rebuilding the whole panel (keeps focus on color picker)
    const rows = this.layerList.querySelectorAll(".ee-layer-row");
    const ls = this.emblem.layers;
    rows.forEach((row, idx) => {
      const L = ls[ls.length - 1 - idx];
      const dot = row.querySelector(".ee-dot");
      if (L && dot) dot.style.background = L.c;
    });
  }

  /* ---------- layer ops ---------- */

  addLayer(shapeId) {
    if (this.emblem.layers.length >= EMBLEM_MAX_LAYERS) return;
    const base = shapeId === "fish" || shapeId === "wave" ? [150, 100] : [110, 110];
    this.emblem.layers.push({ s: shapeId, x: 200, y: 200, w: base[0], h: base[1], r: 0, c: EMBLEM_SWATCHES[4 + (this.emblem.layers.length % 8)], a: 1, fx: false });
    this.selected = this.emblem.layers.length - 1;
    this.refreshAll();
    this.changed();
  }

  duplicate() {
    const L = this.emblem.layers[this.selected];
    if (!L || this.emblem.layers.length >= EMBLEM_MAX_LAYERS) return;
    const copy = { ...L, x: L.x + 18, y: L.y + 18 };
    this.emblem.layers.splice(this.selected + 1, 0, copy);
    this.selected += 1;
    this.refreshAll();
    this.changed();
  }

  moveLayer(dir) {
    const ls = this.emblem.layers;
    const j = this.selected + dir;
    if (this.selected < 0 || j < 0 || j >= ls.length) return;
    [ls[this.selected], ls[j]] = [ls[j], ls[this.selected]];
    this.selected = j;
    this.refreshAll();
    this.changed();
  }

  deleteSelected() {
    if (this.selected < 0) return;
    this.emblem.layers.splice(this.selected, 1);
    this.selected = Math.min(this.selected, this.emblem.layers.length - 1);
    this.refreshAll();
    this.changed();
  }

  /* ---------- canvas drawing ---------- */

  draw() {
    const c = this.canvas;
    const ctx = c.getContext("2d");
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, c.width, c.height);
    const s = c.width / EMBLEM_SIZE;

    // checkerboard so transparency is obvious
    const cell = 20 * s;
    for (let y = 0; y < c.height; y += cell) {
      for (let x = 0; x < c.width; x += cell) {
        ctx.fillStyle = ((x / cell + y / cell) & 1) ? "#243649" : "#1c2b3b";
        ctx.fillRect(x, y, cell, cell);
      }
    }

    ctx.save();
    ctx.scale(s, s);
    drawEmblem(ctx, this.emblem);

    const L = this.emblem.layers[this.selected];
    if (L) this.drawHandles(ctx, L);
    ctx.restore();
  }

  pxScale() {
    const rect = this.canvas.getBoundingClientRect();
    return EMBLEM_SIZE / Math.max(1, rect.width);
  }

  drawHandles(ctx, L) {
    const k = this.pxScale();
    ctx.save();
    ctx.translate(L.x, L.y);
    ctx.rotate(L.r);
    const hw = L.w / 2, hh = L.h / 2;
    ctx.strokeStyle = "#4ecdc4";
    ctx.lineWidth = 1.5 * k;
    ctx.setLineDash([5 * k, 4 * k]);
    ctx.strokeRect(-hw, -hh, L.w, L.h);
    ctx.setLineDash([]);

    const sq = 5 * k;
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#4ecdc4";
    ctx.lineWidth = 1.6 * k;
    for (const [px, py] of [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh], [0, -hh], [0, hh], [-hw, 0], [hw, 0]]) {
      ctx.fillRect(px - sq, py - sq, sq * 2, sq * 2);
      ctx.strokeRect(px - sq, py - sq, sq * 2, sq * 2);
    }
    const ry = -hh - 26 * k;
    ctx.beginPath();
    ctx.moveTo(0, -hh);
    ctx.lineTo(0, ry);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, ry, 6.5 * k, 0, Math.PI * 2);
    ctx.fillStyle = "#f6bd60";
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  /* ---------- pointer interaction ---------- */

  toDesign(e) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * EMBLEM_SIZE,
      y: ((e.clientY - rect.top) / rect.height) * EMBLEM_SIZE
    };
  }

  toLocal(L, pt) {
    const dx = pt.x - L.x, dy = pt.y - L.y;
    const c = Math.cos(L.r), s = Math.sin(L.r);
    return { x: dx * c + dy * s, y: -dx * s + dy * c };
  }

  hitHandle(L, pt) {
    const k = this.pxScale();
    const p = this.toLocal(L, pt);
    const hw = L.w / 2, hh = L.h / 2;
    const r = 11 * k;
    const near = (x, y) => Math.abs(p.x - x) <= r && Math.abs(p.y - y) <= r;
    if (Math.hypot(p.x - 0, p.y - (-hh - 26 * k)) <= r) return "rotate";
    if (near(hw, hh) || near(-hw, hh) || near(hw, -hh) || near(-hw, -hh)) return "corner";
    if (near(hw, 0) || near(-hw, 0)) return "edge-x";
    if (near(0, hh) || near(0, -hh)) return "edge-y";
    return null;
  }

  hitLayer(pt) {
    const ls = this.emblem.layers;
    for (let i = ls.length - 1; i >= 0; i--) {
      const L = ls[i];
      const p = this.toLocal(L, pt);
      if (Math.abs(p.x) > L.w / 2 + 2 || Math.abs(p.y) > L.h / 2 + 2) continue;
      const ux = ((L.fx ? -p.x : p.x) / L.w + 0.5) * 100;
      const uy = (p.y / L.h + 0.5) * 100;
      if (this.scratch.isPointInPath(emblemPath(L.s), ux, uy)) return i;
    }
    // fall back to bounding boxes so thin shapes are still easy to grab
    for (let i = ls.length - 1; i >= 0; i--) {
      const L = ls[i];
      const p = this.toLocal(L, pt);
      if (Math.abs(p.x) <= L.w / 2 && Math.abs(p.y) <= L.h / 2) return i;
    }
    return -1;
  }

  bindCanvas() {
    const c = this.canvas;
    c.style.touchAction = "none";

    c.addEventListener("pointerdown", (e) => {
      c.focus();
      const pt = this.toDesign(e);
      const cur = this.emblem.layers[this.selected];
      if (cur) {
        const h = this.hitHandle(cur, pt);
        if (h) {
          this.drag = { mode: h, w0: cur.w, h0: cur.h };
          c.setPointerCapture(e.pointerId);
          return;
        }
      }
      const idx = this.hitLayer(pt);
      if (idx >= 0) {
        this.selected = idx;
        const L = this.emblem.layers[idx];
        this.drag = { mode: "move", ox: pt.x - L.x, oy: pt.y - L.y };
        c.setPointerCapture(e.pointerId);
        this.renderLayerPanel();
        this.renderLayerList();
      } else {
        this.selected = -1;
        this.renderLayerPanel();
        this.renderLayerList();
      }
      this.draw();
    });

    c.addEventListener("pointermove", (e) => {
      if (!this.drag) return;
      const L = this.emblem.layers[this.selected];
      if (!L) return;
      const pt = this.toDesign(e);
      const d = this.drag;
      if (d.mode === "move") {
        L.x = Math.max(-60, Math.min(460, pt.x - d.ox));
        L.y = Math.max(-60, Math.min(460, pt.y - d.oy));
      } else if (d.mode === "rotate") {
        let ang = Math.atan2(pt.y - L.y, pt.x - L.x) + Math.PI / 2;
        if (e.shiftKey) ang = Math.round(ang / (Math.PI / 12)) * (Math.PI / 12);
        L.r = ang;
      } else {
        const p = this.toLocal(L, pt);
        const clampSz = (v) => Math.max(8, Math.min(600, v));
        if (d.mode === "corner") {
          if (this.lockAspect) {
            const s = Math.max(Math.abs(p.x) / (d.w0 / 2), Math.abs(p.y) / (d.h0 / 2));
            L.w = clampSz(d.w0 * s);
            L.h = clampSz(d.h0 * s);
          } else {
            L.w = clampSz(Math.abs(p.x) * 2);
            L.h = clampSz(Math.abs(p.y) * 2);
          }
        } else if (d.mode === "edge-x") {
          L.w = clampSz(Math.abs(p.x) * 2);
        } else if (d.mode === "edge-y") {
          L.h = clampSz(Math.abs(p.y) * 2);
        }
      }
      this.syncSliders();
      this.draw();
      this.changed();
    });

    const end = () => { this.drag = null; };
    c.addEventListener("pointerup", end);
    c.addEventListener("pointercancel", end);

    c.addEventListener("keydown", (e) => {
      const L = this.emblem.layers[this.selected];
      if (!L) return;
      const step = e.shiftKey ? 10 : 2;
      let used = true;
      if (e.key === "Delete" || e.key === "Backspace") this.deleteSelected();
      else if (e.key === "ArrowLeft") L.x -= step;
      else if (e.key === "ArrowRight") L.x += step;
      else if (e.key === "ArrowUp") L.y -= step;
      else if (e.key === "ArrowDown") L.y += step;
      else used = false;
      if (used) { e.preventDefault(); this.draw(); this.changed(); }
    });
  }
}
