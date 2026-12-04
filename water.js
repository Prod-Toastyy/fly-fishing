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
uniform vec3 u_skyTop;
uniform vec3 u_skyBot;

void main() {
  vec2 uv = v_uv;
  float wave1 = sin(uv.x * 16.0 + u_time * 2.1) * 0.018;
  float wave2 = cos(uv.x * 29.0 - u_time * 1.55) * 0.010;
  float surfaceY = 0.50 + wave1 + wave2;

  if (uv.y > surfaceY) {
    float skyT = clamp((uv.y - surfaceY) / 0.5, 0.0, 1.0);
    vec3 skyCol = mix(u_skyBot, u_skyTop, pow(skyT, 0.85));
    float sunGlow = exp(-length((uv - vec2(0.76, 0.72)) * vec2(2.2, 3.8)));
    skyCol += vec3(1.0, 0.84, 0.52) * sunGlow * 0.42;
    gl_FragColor = vec4(skyCol, 1.0);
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
  pier: {
    top: [0.22, 0.56, 0.52],
    deep: [0.06, 0.22, 0.28],
    foam: [0.88, 0.98, 0.90],
    skyTop: [0.14, 0.25, 0.42],
    skyBot: [0.96, 0.63, 0.36]
  },
  lake: {
    top: [0.20, 0.50, 0.74],
    deep: [0.05, 0.17, 0.34],
    foam: [0.86, 0.95, 1.00],
    skyTop: [0.11, 0.21, 0.36],
    skyBot: [0.64, 0.78, 0.86]
  },
  river: {
    top: [0.68, 0.43, 0.24],
    deep: [0.18, 0.14, 0.22],
    foam: [1.00, 0.88, 0.72],
    skyTop: [0.22, 0.17, 0.31],
    skyBot: [0.96, 0.59, 0.30]
  },
  coast: {
    top: [0.18, 0.64, 0.76],
    deep: [0.06, 0.22, 0.36],
    foam: [0.90, 0.99, 1.00],
    skyTop: [0.17, 0.18, 0.38],
    skyBot: [0.98, 0.54, 0.42]
  },
  ocean: {
    top: [0.12, 0.38, 0.64],
    deep: [0.03, 0.10, 0.24],
    foam: [0.82, 0.96, 0.95],
    skyTop: [0.06, 0.13, 0.27],
    skyBot: [0.36, 0.54, 0.70]
  }
};

function shadeHexColor(hex, delta) {
  if (typeof hex !== "string" || !/^#[0-9a-fA-F]{6}$/.test(hex)) return hex || "#888888";
  const r = Math.max(0, Math.min(255, parseInt(hex.slice(1, 3), 16) + delta));
  const g = Math.max(0, Math.min(255, parseInt(hex.slice(3, 5), 16) + delta));
  const b = Math.max(0, Math.min(255, parseInt(hex.slice(5, 7), 16) + delta));
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
}

const VECTOR_BOATS = {
  jon_boat_1: {
    w: 94,
    anglerX: 0,
    anglerY: 0,
    draw(ctx, w) {
      const hw = w * 0.5;
      // Small outboard motor at stern
      ctx.fillStyle = "#2b3947";
      ctx.fillRect(-hw - 5, -11, 7, 13);
      ctx.fillStyle = "#4ecdc4";
      ctx.fillRect(-hw - 4, -10, 5, 3);
      ctx.fillStyle = "#1d2731";
      ctx.fillRect(-hw - 3, 2, 3, 6);

      // Interior cockpit & benches behind the fisher
      ctx.fillStyle = "#4b2c15";
      ctx.beginPath();
      ctx.moveTo(-hw * 0.96, -6);
      ctx.lineTo(hw * 0.76, -6);
      ctx.lineTo(hw * 0.95, -11);
      ctx.lineTo(hw * 0.74, 4);
      ctx.lineTo(-hw * 0.84, 4);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#9c6234";
      ctx.fillRect(-hw * 0.70, -8, 12, 3.5);
      ctx.fillRect(hw * 0.34, -8, 12, 3.5);
    },
    drawFront(ctx, w) {
      const hw = w * 0.5;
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

      ctx.strokeStyle = "rgba(44, 24, 10, 0.45)";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-hw * 0.86, 3);
      ctx.lineTo(hw * 0.82, 3);
      ctx.stroke();
    }
  },
  skiff_2: {
    w: 104,
    anglerX: 0,
    anglerY: -1,
    draw(ctx, w) {
      const hw = w * 0.5;
      // Stern outboard
      ctx.fillStyle = "#243447";
      ctx.fillRect(-hw * 0.92 - 5, -12, 7, 14);
      ctx.fillStyle = "#ffd166";
      ctx.fillRect(-hw * 0.92 - 4, -10.5, 5, 2.5);

      // Interior recess
      ctx.fillStyle = "#5c2f16";
      ctx.fillRect(-hw * 0.82, -7, w * 0.76, 10);

      // Aft steering console (placed cleanly behind centered fisher)
      ctx.fillStyle = "#c97a42";
      ctx.fillRect(-hw * 0.60, -15, 16, 10);
      ctx.fillStyle = "#203347";
      ctx.beginPath();
      ctx.moveTo(-hw * 0.56, -15);
      ctx.lineTo(-hw * 0.50, -19.5);
      ctx.lineTo(-hw * 0.34, -19.5);
      ctx.lineTo(-hw * 0.30, -15);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#8ecae6";
      ctx.fillRect(-hw * 0.49, -18.3, 6.5, 2.6);
    },
    drawFront(ctx, w) {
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

      ctx.strokeStyle = "rgba(255, 224, 150, 0.35)";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-hw * 0.82, 2);
      ctx.lineTo(hw * 0.72, 2);
      ctx.stroke();
    }
  },
  river_cat_3: {
    w: 114,
    anglerX: 0,
    anglerY: -1,
    draw(ctx, w) {
      const hw = w * 0.5;
      // Interior deck
      ctx.fillStyle = "#18303a";
      ctx.fillRect(-hw * 0.86, -6, w * 0.78, 10);

      // Sleek aft sportfishing arch / rod-holder frame (leaves center wide open)
      ctx.strokeStyle = "#e9c46a";
      ctx.lineWidth = 2;
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(-hw * 0.74, -5);
      ctx.lineTo(-hw * 0.62, -23);
      ctx.lineTo(-hw * 0.28, -23);
      ctx.lineTo(-hw * 0.22, -5);
      ctx.stroke();

      // Rear angled rocket-launcher rod holders
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-hw * 0.64, -22);
      ctx.lineTo(-hw * 0.74, -28);
      ctx.moveTo(-hw * 0.54, -23);
      ctx.lineTo(-hw * 0.63, -29);
      ctx.stroke();

      // Forward bow casting cleat & rail
      ctx.strokeStyle = "#e9c46a";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(hw * 0.44, -6);
      ctx.lineTo(hw * 0.48, -10);
      ctx.lineTo(hw * 0.86, -14);
      ctx.lineTo(hw * 0.92, -11);
      ctx.stroke();
    },
    drawFront(ctx, w) {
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
      ctx.fillRect(-hw * 0.84, -1.5, w * 0.82, 3.2);
    }
  },
  coastal_dory_4: {
    w: 124,
    anglerX: 0,
    anglerY: -2,
    draw(ctx, w) {
      const hw = w * 0.5;
      // Interior cockpit
      ctx.fillStyle = "#12243c";
      ctx.fillRect(-hw * 0.84, -8, w * 0.8, 12);

      // Tidy aft white coastal cabin behind the centered fisher
      ctx.fillStyle = "#f1faee";
      ctx.beginPath();
      ctx.moveTo(-hw * 0.78, -7);
      ctx.lineTo(-hw * 0.74, -21);
      ctx.lineTo(-hw * 0.30, -21);
      ctx.lineTo(-hw * 0.22, -7);
      ctx.closePath();
      ctx.fill();

      // Cabin roof trim & tinted blue side/front windows
      ctx.fillStyle = "#48cae4";
      ctx.fillRect(-hw * 0.67, -18, 12, 6);
      ctx.fillRect(-hw * 0.43, -18, 9, 6);
      ctx.fillStyle = "#1d3557";
      ctx.fillRect(-hw * 0.77, -22, hw * 0.50, 2.2);

      // Swept-back short whip antenna
      ctx.strokeStyle = "#f6bd60";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-hw * 0.56, -22);
      ctx.lineTo(-hw * 0.68, -33);
      ctx.stroke();

      // Bow safety rail
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(hw * 0.44, -7);
      ctx.lineTo(hw * 0.48, -12);
      ctx.lineTo(hw * 0.86, -18);
      ctx.lineTo(hw * 0.94, -15);
      ctx.stroke();
    },
    drawFront(ctx, w) {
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

      ctx.fillStyle = "rgba(241, 250, 238, 0.82)";
      ctx.fillRect(-hw * 0.78, 5, w * 0.72, 2.2);
    }
  },
  deep_trawler_5: {
    w: 142,
    anglerX: 0,
    anglerY: -2,
    draw(ctx, w) {
      const hw = w * 0.5;
      // Open midship sportfishing cockpit interior
      ctx.fillStyle = "#0b1a2e";
      ctx.fillRect(-hw * 0.86, -9, w * 0.84, 14);

      // Swept-back offshore outrigger fishing poles from aft flybridge
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-hw * 0.44, -25);
      ctx.lineTo(-hw * 0.92, -39);
      ctx.moveTo(-hw * 0.34, -25);
      ctx.lineTo(-hw * 0.76, -37);
      ctx.stroke();

      // Sleek aft offshore wheelhouse / sportfisher cabin (raked forward, zero cross/chapel shape)
      ctx.fillStyle = "#eef6f9";
      ctx.beginPath();
      ctx.moveTo(-hw * 0.80, -8);
      ctx.lineTo(-hw * 0.74, -24);
      ctx.lineTo(-hw * 0.25, -24);
      ctx.lineTo(-hw * 0.16, -8);
      ctx.closePath();
      ctx.fill();

      // Lower cabin navy accent stripe
      ctx.fillStyle = "#1d4e6f";
      ctx.fillRect(-hw * 0.79, -12, hw * 0.62, 3.2);

      // Panoramic tinted bridge windows (angled forward)
      ctx.fillStyle = "#133c55";
      ctx.beginPath();
      ctx.moveTo(-hw * 0.69, -21);
      ctx.lineTo(-hw * 0.27, -21);
      ctx.lineTo(-hw * 0.21, -14);
      ctx.lineTo(-hw * 0.69, -14);
      ctx.closePath();
      ctx.fill();

      // Cyan glass reflection panes
      ctx.fillStyle = "#48cae4";
      ctx.fillRect(-hw * 0.66, -20, 11, 5);
      ctx.beginPath();
      ctx.moveTo(-hw * 0.46, -20);
      ctx.lineTo(-hw * 0.29, -20);
      ctx.lineTo(-hw * 0.24, -15);
      ctx.lineTo(-hw * 0.46, -15);
      ctx.closePath();
      ctx.fill();

      // Aerodynamic flybridge visor overhang
      ctx.fillStyle = "#132a4a";
      ctx.beginPath();
      ctx.moveTo(-hw * 0.78, -24);
      ctx.lineTo(-hw * 0.18, -24);
      ctx.lineTo(-hw * 0.22, -26.8);
      ctx.lineTo(-hw * 0.74, -26.8);
      ctx.closePath();
      ctx.fill();

      // Sleek swept-back marine radar arch + smooth white radome capsule
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-hw * 0.60, -26);
      ctx.quadraticCurveTo(-hw * 0.66, -33, -hw * 0.50, -34);
      ctx.lineTo(-hw * 0.36, -34);
      ctx.quadraticCurveTo(-hw * 0.30, -33, -hw * 0.32, -26);
      ctx.stroke();

      // Marine radar dome (smooth white capsule)
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#64748b";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(-hw * 0.44, -35.8, 7.5, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Navigation beacon LED on radar dome
      ctx.fillStyle = "#80ed99";
      ctx.beginPath();
      ctx.arc(-hw * 0.44, -39.2, 1.5, 0, Math.PI * 2);
      ctx.fill();

      // Stainless bow pulpit rail framing the forward casting deck
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(hw * 0.34, -8);
      ctx.lineTo(hw * 0.38, -14);
      ctx.lineTo(hw * 0.88, -22);
      ctx.lineTo(hw * 0.96, -18);
      ctx.moveTo(hw * 0.62, -10);
      ctx.lineTo(hw * 0.64, -18);
      ctx.stroke();
    },
    drawFront(ctx, w) {
      const hw = w * 0.5;
      // Muscular deep-sea flared hull
      ctx.fillStyle = "#0f2540";
      ctx.strokeStyle = "#80ed99";
      ctx.lineWidth = 2.3;
      ctx.beginPath();
      ctx.moveTo(-hw * 0.95, -8);
      ctx.lineTo(hw * 0.58, -8);
      ctx.quadraticCurveTo(hw * 0.94, -10, hw, -21);
      ctx.quadraticCurveTo(hw * 0.86, 14, hw * 0.32, 15.5);
      ctx.lineTo(-hw * 0.82, 15.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Lower keel shadow band
      ctx.fillStyle = "rgba(6, 16, 30, 0.52)";
      ctx.beginPath();
      ctx.moveTo(-hw * 0.87, 5);
      ctx.lineTo(hw * 0.78, 5);
      ctx.quadraticCurveTo(hw * 0.62, 14, hw * 0.32, 14.5);
      ctx.lineTo(-hw * 0.81, 14.5);
      ctx.closePath();
      ctx.fill();

      // Bright cyan waterline boot stripe
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-hw * 0.88, 3.5);
      ctx.lineTo(hw * 0.80, 3.5);
      ctx.stroke();

      // Hull portholes (brass rim + sea-blue glass)
      for (const px of [-hw * 0.52, -hw * 0.32, -hw * 0.12]) {
        ctx.fillStyle = "#38bdf8";
        ctx.strokeStyle = "#ffd166";
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.arc(px, -2, 2.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Life preserver ring on aft hull
      ctx.strokeStyle = "#f97316";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(-hw * 0.76, -1.5, 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2.2;
      ctx.setLineDash([2.2, 4.1]);
      ctx.beginPath();
      ctx.arc(-hw * 0.76, -1.5, 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
};
VECTOR_BOATS.boat_pier_skiff = VECTOR_BOATS.jon_boat_1;

const WATERLINE = 0.50;

const ROD = {
  REST: -0.78,
  BACK: -2.55,
  FWD: -0.12,
  LEN: 52,
  PX: 6,
  PY: -12
};

function drawAnglerCharacter(ctx, rawAngler, opts = {}) {
  const angler = (typeof sanitizeAngler === "function")
    ? sanitizeAngler(rawAngler)
    : {
        body: "guy",
        skin: "#f0c8a0",
        hairStyle: "short",
        hairColor: "#2c1d15",
        hat: "cap",
        hatColor: "#4ecdc4",
        outfitColor: "#b4533a"
      };

  const lean = opts.lean || 0;
  const hip = opts.hip || { x: 0, y: -4 };
  const isGirl = angler.body === "girl";
  const outfitMain = angler.outfitColor;
  const outfitDark = shadeHexColor(outfitMain, -28);
  const outfitLight = shadeHexColor(outfitMain, 26);
  const skinShadow = shadeHexColor(angler.skin, -22);
  const hairDark = shadeHexColor(angler.hairColor, -22);
  const hatDark = shadeHexColor(angler.hatColor, -28);

  ctx.save();
  ctx.translate(hip.x, hip.y);
  ctx.rotate(lean);
  ctx.translate(-hip.x, -hip.y);

  // 1. Back hair layer (behind shoulders & head)
  ctx.fillStyle = angler.hairColor;
  if (angler.hairStyle === "ponytail") {
    ctx.beginPath();
    ctx.moveTo(-4.6, -26.5);
    ctx.quadraticCurveTo(-11.5, -26.5, -11.2, -18.8);
    ctx.quadraticCurveTo(-8.4, -17.8, -7.2, -21.5);
    ctx.quadraticCurveTo(-6.8, -24.2, -4.4, -24.2);
    ctx.closePath();
    ctx.fill();
    // Hair tie accent
    ctx.fillStyle = angler.hatColor;
    ctx.fillRect(-6.0, -26.6, 2.0, 2.6);
  } else if (angler.hairStyle === "long") {
    ctx.beginPath();
    ctx.moveTo(-5.2, -27.5);
    ctx.quadraticCurveTo(-8.2, -21.5, -7.6, -13.2);
    ctx.quadraticCurveTo(-3.2, -11.8, 0.8, -14.2);
    ctx.lineTo(1.2, -25.5);
    ctx.closePath();
    ctx.fill();
  } else if (angler.hairStyle === "bun") {
    ctx.beginPath();
    ctx.arc(-6.2, -28.4, 3.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = angler.hatColor;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(-5.4, -27.8, 2.1, 0.5, 2.6);
    ctx.stroke();
  }

  // 2. Torso / fishing jacket (centered around x = 0)
  ctx.fillStyle = outfitMain;
  if (isGirl) {
    ctx.beginPath();
    ctx.moveTo(-5.4, -19.8);
    ctx.quadraticCurveTo(0, -21.0, 5.4, -19.8);
    ctx.lineTo(4.7, -11.5);
    ctx.lineTo(6.1, -2.0);
    ctx.lineTo(-6.1, -2.0);
    ctx.lineTo(-4.7, -11.5);
    ctx.closePath();
    ctx.fill();

    // Subtle jacket lapel / collar scarf accent
    ctx.fillStyle = outfitLight;
    ctx.beginPath();
    ctx.moveTo(-3.6, -20.2);
    ctx.lineTo(0, -16.8);
    ctx.lineTo(3.6, -20.2);
    ctx.closePath();
    ctx.fill();

    // Waist cinch / pocket detail
    ctx.strokeStyle = outfitDark;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-4.5, -11.5);
    ctx.lineTo(4.5, -11.5);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(-6.4, -17.0);
    ctx.quadraticCurveTo(-6.4, -20.2, -3.2, -20.2);
    ctx.lineTo(3.2, -20.2);
    ctx.quadraticCurveTo(6.4, -20.2, 6.4, -17.0);
    ctx.lineTo(6.4, -2.0);
    ctx.lineTo(-6.4, -2.0);
    ctx.closePath();
    ctx.fill();

    // Fishing vest front panel & collar detail
    ctx.fillStyle = outfitDark;
    ctx.fillRect(-5.0, -18.4, 3.8, 12.5);
    ctx.fillRect(1.2, -18.4, 3.8, 12.5);
    ctx.fillStyle = outfitLight;
    ctx.fillRect(-2.6, -20.4, 5.2, 2.4);
  }

  // 3. Neck & Head (centered at x = 0)
  ctx.fillStyle = skinShadow;
  ctx.fillRect(-1.8, -22.2, 3.6, 2.8);

  ctx.fillStyle = angler.skin;
  ctx.beginPath();
  ctx.arc(0, -25.8, 5.3, 0, Math.PI * 2);
  ctx.fill();

  // Warm cheek tint
  ctx.fillStyle = isGirl ? "rgba(235, 118, 128, 0.34)" : "rgba(220, 125, 110, 0.20)";
  ctx.beginPath();
  ctx.arc(2.2, -24.5, 1.25, 0, Math.PI * 2);
  ctx.fill();

  // Eye & friendly smile (facing right toward water)
  ctx.fillStyle = "#1b1918";
  ctx.beginPath();
  ctx.arc(2.5, -26.2, 0.85, 0, Math.PI * 2);
  ctx.fill();
  if (isGirl) {
    ctx.strokeStyle = "#1b1918";
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.moveTo(3.0, -26.7);
    ctx.lineTo(3.9, -27.2);
    ctx.stroke();
  }
  ctx.strokeStyle = shadeHexColor(angler.skin, -55);
  ctx.lineWidth = 0.85;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(2.2, -24.3, 1.4, 0.15, 1.25);
  ctx.stroke();

  // 4. Top / Front hair
  ctx.fillStyle = angler.hairColor;
  if (angler.hairStyle === "short") {
    ctx.beginPath();
    ctx.arc(-0.4, -26.4, 5.5, Math.PI * 0.82, Math.PI * 1.98);
    ctx.quadraticCurveTo(2.4, -28.4, -2.5, -27.5);
    ctx.quadraticCurveTo(-4.8, -25.8, -4.4, -23.4);
    ctx.closePath();
    ctx.fill();
  } else if (angler.hairStyle === "spiky") {
    ctx.beginPath();
    ctx.arc(-0.4, -26.4, 5.4, Math.PI * 0.85, Math.PI * 1.95);
    ctx.lineTo(4.2, -31.0);
    ctx.lineTo(2.0, -29.8);
    ctx.lineTo(0.8, -32.8);
    ctx.lineTo(-1.2, -30.5);
    ctx.lineTo(-3.4, -32.4);
    ctx.lineTo(-4.4, -29.5);
    ctx.lineTo(-6.6, -29.6);
    ctx.lineTo(-5.0, -24.0);
    ctx.closePath();
    ctx.fill();
  } else if (angler.hairStyle === "ponytail" || angler.hairStyle === "bun") {
    ctx.beginPath();
    ctx.arc(-0.4, -26.3, 5.5, Math.PI * 0.82, Math.PI * 1.98);
    ctx.quadraticCurveTo(3.2, -28.2, 0.2, -27.6);
    ctx.quadraticCurveTo(-3.8, -27.2, -4.6, -23.6);
    ctx.closePath();
    ctx.fill();
    // Soft side bangs
    ctx.beginPath();
    ctx.moveTo(1.2, -30.6);
    ctx.quadraticCurveTo(4.6, -29.8, 4.4, -27.6);
    ctx.quadraticCurveTo(2.5, -28.6, 0.6, -28.6);
    ctx.closePath();
    ctx.fill();
  } else if (angler.hairStyle === "long") {
    ctx.beginPath();
    ctx.arc(-0.4, -26.3, 5.5, Math.PI * 0.78, Math.PI * 2.02);
    ctx.quadraticCurveTo(3.5, -28.2, 0.5, -27.8);
    ctx.lineTo(-2.6, -24.0);
    ctx.lineTo(-5.4, -23.2);
    ctx.closePath();
    ctx.fill();
    // Side framing strand
    ctx.fillStyle = hairDark;
    ctx.beginPath();
    ctx.moveTo(-4.2, -26.8);
    ctx.quadraticCurveTo(-5.4, -22.2, -4.0, -17.8);
    ctx.quadraticCurveTo(-2.2, -19.2, -2.8, -24.6);
    ctx.closePath();
    ctx.fill();
  }

  // 5. Hat
  if (angler.hat === "cap") {
    ctx.fillStyle = angler.hatColor;
    ctx.beginPath();
    ctx.arc(-0.2, -27.4, 5.6, Math.PI * 1.02, Math.PI * 1.98);
    ctx.closePath();
    ctx.fill();
    // Forward cap visor brim
    ctx.fillStyle = hatDark;
    ctx.beginPath();
    ctx.moveTo(-5.6, -27.5);
    ctx.lineTo(8.8, -27.5);
    ctx.quadraticCurveTo(9.2, -25.8, 6.2, -25.8);
    ctx.lineTo(-5.4, -25.8);
    ctx.closePath();
    ctx.fill();
    // Top button
    ctx.fillStyle = hatDark;
    ctx.beginPath();
    ctx.arc(-0.2, -33.1, 1.0, 0, Math.PI * 2);
    ctx.fill();
  } else if (angler.hat === "bucket") {
    ctx.fillStyle = angler.hatColor;
    ctx.beginPath();
    ctx.moveTo(-5.2, -27.6);
    ctx.lineTo(-4.1, -32.4);
    ctx.quadraticCurveTo(0, -33.2, 4.1, -32.4);
    ctx.lineTo(5.2, -27.6);
    ctx.closePath();
    ctx.fill();
    // Band
    ctx.fillStyle = hatDark;
    ctx.fillRect(-5.0, -29.1, 10.0, 1.5);
    // Angled floppy brim
    ctx.fillStyle = angler.hatColor;
    ctx.beginPath();
    ctx.moveTo(-8.4, -26.1);
    ctx.quadraticCurveTo(0, -29.0, 8.4, -26.1);
    ctx.lineTo(7.4, -25.0);
    ctx.quadraticCurveTo(0, -27.2, -7.4, -25.0);
    ctx.closePath();
    ctx.fill();
  } else if (angler.hat === "straw") {
    // Wide breezy sun/straw hat with custom-colored ribbon band
    ctx.fillStyle = "#ebd294";
    ctx.beginPath();
    ctx.ellipse(0, -27.6, 9.6, 2.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-4.8, -27.8);
    ctx.quadraticCurveTo(-4.5, -33.2, 0, -33.2);
    ctx.quadraticCurveTo(4.5, -33.2, 4.8, -27.8);
    ctx.closePath();
    ctx.fill();
    // Ribbon band in hatColor
    ctx.fillStyle = angler.hatColor;
    ctx.fillRect(-4.9, -29.2, 9.8, 1.7);
    ctx.strokeStyle = "#c9a85d";
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.ellipse(0, -27.6, 9.6, 2.3, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (angler.hat === "beanie") {
    ctx.fillStyle = angler.hatColor;
    ctx.beginPath();
    ctx.arc(-0.2, -27.5, 5.7, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    // Ribbed folded cuff
    ctx.fillStyle = hatDark;
    ctx.beginPath();
    ctx.moveTo(-4.8, -28.6);
    ctx.lineTo(4.6, -28.6);
    ctx.quadraticCurveTo(5.8, -28.6, 5.8, -27.25);
    ctx.quadraticCurveTo(5.8, -25.9, 4.6, -25.9);
    ctx.lineTo(-4.8, -25.9);
    ctx.quadraticCurveTo(-6.0, -25.9, -6.0, -27.25);
    ctx.quadraticCurveTo(-6.0, -28.6, -4.8, -28.6);
    ctx.closePath();
    ctx.fill();
    // Top pom-pom
    ctx.fillStyle = angler.hatColor;
    ctx.beginPath();
    ctx.arc(-0.2, -34.0, 1.9, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  // 6. Front Arm + Hand + Rod
  if (opts.showRod !== false && opts.pivot && opts.tipL && opts.ctrl && opts.dir) {
    const { pivot, tipL, ctrl, dir } = opts;
    ctx.strokeStyle = outfitDark;
    ctx.lineWidth = 3.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(1.2, -16.5);
    ctx.lineTo(pivot.x, pivot.y);
    ctx.stroke();

    // Hand gripping cork handle
    ctx.fillStyle = angler.skin;
    ctx.beginPath();
    ctx.arc(pivot.x, pivot.y, 2.1, 0, Math.PI * 2);
    ctx.fill();

    // Rod blank
    ctx.strokeStyle = "#f6bd60";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(pivot.x, pivot.y);
    ctx.quadraticCurveTo(ctrl.x, ctrl.y, tipL.x, tipL.y);
    ctx.stroke();

    // Cork grip
    ctx.strokeStyle = "#5b3a1c";
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(pivot.x - dir.x * 4, pivot.y - dir.y * 4);
    ctx.lineTo(pivot.x + dir.x * 8.5, pivot.y + dir.y * 8.5);
    ctx.stroke();
  }
}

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
    this._lastVisualSig = "";
    this._bgCache = null;
    this._sceneryCache = null;
    this._dangleSettled = false;
    this._sizedKey = "";
    this._resizeTimer = 0;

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
    this.remotePlayers = [];
    this.remoteCatchFx = new Map(); // memberId -> { startedMs, untilMs, holdUntilMs, fishName, color, badge, isSpecial }
    this.remoteActions = new Map(); // memberId -> "idle" | "cast_back" | "in_water" | "biting"
    this.lastNow = 0;

    if (this.quality !== "off") {
      this.initWebGL();
    }
    this.applyCanvasVisibility();
    this.resize();
    const scheduleResize = () => {
      clearTimeout(this._resizeTimer);
      this._resizeTimer = setTimeout(() => this.resize(), 120);
    };
    window.addEventListener("resize", scheduleResize);
    window.addEventListener("orientationchange", scheduleResize);
    if (typeof ResizeObserver === "function" && this.glCanvas.parentElement) {
      this._ro = new ResizeObserver(scheduleResize);
      this._ro.observe(this.glCanvas.parentElement);
    }
  }

  markDirty() {
    this.forceRedraw = true;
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
    this._sceneryCache = null;
    this._dangleSettled = false;
    this._sizedKey = "";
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
    const mob = Boolean(window.ToastyyFX && typeof window.ToastyyFX.isMobile === "function" && window.ToastyyFX.isMobile());
    const gl = this.glCanvas.getContext("webgl", {
      antialias: !mob,
      alpha: false,
      powerPreference: mob ? "low-power" : "default"
    });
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
      foamColor: gl.getUniformLocation(prog, "u_foamColor"),
      skyTop: gl.getUniformLocation(prog, "u_skyTop"),
      skyBot: gl.getUniformLocation(prog, "u_skyBot")
    };
    this.useWebGL = true;
  }

  resize() {
    const rect = this.glCanvas.parentElement.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return;
    const mob = Boolean(window.ToastyyFX && typeof window.ToastyyFX.isMobile === "function" && window.ToastyyFX.isMobile());
    const maxDpr = this.quality === "off" ? 1 : (this.quality === "low" ? (mob ? 1 : 1.25) : (mob ? 1.5 : 2));
    const nextDpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    const w = Math.max(1, Math.floor(rect.width * nextDpr));
    const h = Math.max(1, Math.floor(rect.height * nextDpr));
    const sizedKey = `${w}x${h}@${nextDpr}:${this.quality}:${this.useWebGL ? 1 : 0}`;
    if (sizedKey === this._sizedKey) return;
    this._sizedKey = sizedKey;

    this.dpr = nextDpr;
    this.overlayCanvas.width = w;
    this.overlayCanvas.height = h;
    this.unit = Math.max(0.95, Math.min(1.9, rect.height / 190)) * this.dpr;
    this._bgCache = null;
    this._sceneryCache = null;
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
    if (this.bobberState.active !== active || this.bobberState.biting !== biting) {
      this.forceRedraw = true;
    }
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

  launchFish(species, isShiny, color, onDone, modifier = null) {
    const u = this.unit;
    const sx = this.bobPos.x || this.overlayCanvas.width * 0.5;
    const sy = this.bobPos.y || this.overlayCanvas.height * 0.4;
    const modInfo = typeof getFishModifierInfo === "function" ? getFishModifierInfo(modifier) : null;
    this.leap = {
      t: 0,
      dur: modInfo ? 0.92 : 0.78,
      sx, sy,
      ex: this.boatPos.x + (this.boatPos.ox || 0) - 2 * u,
      ey: this.boatPos.y - 30 * u,
      H: (modInfo ? 74 : 62) * u,
      species,
      isShiny,
      modifier: modInfo ? modInfo.id : null,
      modColor: modInfo ? modInfo.color : null,
      color: (modInfo && modInfo.color) || color || "#ffffff",
      spin: (Math.random() < 0.5 ? -1 : 1) * Math.PI * 1.6,
      onDone
    };
    this.ringSplash(sx, sy, modInfo ? 0.9 : 0.6, modInfo ? modInfo.color : "#ffffff");
    this.dropletBurst(sx, sy, modInfo ? 0.95 : 0.7, modInfo ? modInfo.color : (isShiny ? "#f6bd60" : "#ffffff"), modInfo ? 22 : 12);
    if (modInfo) {
      this.popText(sx, sy - 26 * u, modInfo.badgeText, modInfo.color, 15);
    }
    this.bobberState.active = false;
    this.bobberState.biting = false;
  }

  setRemotePlayers(players) {
    const next = Array.isArray(players) ? players.slice(0, 3) : [];
    const activeIds = new Set();
    for (let i = 0; i < next.length; i++) {
      const p = next[i];
      if (!p || !p.id) continue;
      activeIds.add(p.id);
      if (p.action && !this.remoteActions.has(p.id)) {
        this.remoteActions.set(p.id, p.action);
      }
    }
    for (const id of Array.from(this.remoteActions.keys())) {
      if (!activeIds.has(id)) this.remoteActions.delete(id);
    }
    this.remotePlayers = next;
    this.forceRedraw = true;
  }

  setRemoteAction(memberId, action) {
    if (!memberId) return;
    const valid = action === "cast_back" || action === "in_water" || action === "biting" ? action : "idle";
    const prev = this.remoteActions.get(memberId) || "idle";
    this.remoteActions.set(memberId, valid);

    // If a peer just cut from cast_back/idle -> in_water, pop a subtle splash where their bobber lands
    if (valid === "in_water" && prev !== "in_water" && prev !== "biting" && this.quality !== "off" && this.width > 0) {
      const idx = this.remotePlayers.findIndex((p) => p && p.id === memberId);
      if (idx >= 0 && idx < 3) {
        const slotXrs = [0.45, 0.64, 0.80];
        const bobXr = Math.min(0.95, slotXrs[idx] + 0.062);
        const bx = this.width * bobXr;
        const by = this.height * this.waterLineRatio;
        this.ringSplash(bx, by, 0.34, "#cfeeff");
      }
    }
    // If peer starts a new cast while still in catch-celebration hold, let them cut straight into cast_back
    if (valid === "cast_back") {
      const fx = this.remoteCatchFx.get(memberId);
      if (fx) fx.holdUntilMs = 0;
    }
    this.forceRedraw = true;
  }

  triggerRemoteCatch(memberId, payload) {
    if (!memberId || !payload) return;
    const now = performance.now();
    const modInfo = typeof getFishModifierInfo === "function" ? getFishModifierInfo(payload.modifier) : null;
    const rarInfo = (typeof RARITY_CONFIG === "object" && RARITY_CONFIG[payload.rarity]) || { color: "#f2f7fb" };
    const isSpecial = Boolean(modInfo || payload.isShiny || payload.rarity === "legendary");
    const badge = modInfo
      ? modInfo.badgeText
      : (payload.isShiny ? "✨ SHINY" : (payload.rarity === "legendary" ? "👑 LEGENDARY" : ""));
    this.remoteActions.set(memberId, "idle");
    this.remoteCatchFx.set(memberId, {
      startedMs: now,
      untilMs: now + (isSpecial ? 4200 : 2800),
      holdUntilMs: now + (isSpecial ? 2800 : 2200),
      fishName: String(payload.fishName || "Fish"),
      badge,
      color: (modInfo && modInfo.color) || (payload.isShiny ? "#ffd166" : rarInfo.color),
      isSpecial
    });
    this.forceRedraw = true;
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
    const boatTier = typeof getCurrentBoatTier === "function" ? getCurrentBoatTier() : 1;
    const ang = (typeof GameState !== "undefined" && GameState && GameState.angler) ? GameState.angler : null;
    const peerSig = this.remotePlayers.length
      ? this.remotePlayers.map((p) => {
          const act = this.remoteActions.get(p.id) || p.action || "idle";
          const fx = this.remoteCatchFx.get(p.id);
          const holding = fx && nowMs < fx.holdUntilMs ? "1" : "0";
          return `${p.id}:${p.boatTier}:${p.level}:${p.name}:${act}:${holding}`;
        }).join(",")
      : "";
    const visualSig = ang
      ? `${zoneId}|${boatTier}|${ang.body || ""}|${ang.skin || ""}|${ang.hairStyle || ""}|${ang.hairColor || ""}|${ang.hat || ""}|${ang.hatColor || ""}|${ang.outfitColor || ""}|${peerSig}`
      : `${zoneId}|${boatTier}|${peerSig}`;
    if (visualSig !== this._lastVisualSig) {
      this._lastVisualSig = visualSig;
      this.forceRedraw = true;
    }

    let hasActiveRemoteFx = false;
    if (this.remoteCatchFx.size > 0) {
      for (const [id, fx] of this.remoteCatchFx.entries()) {
        if (nowMs >= fx.untilMs) {
          this.remoteCatchFx.delete(id);
          this.forceRedraw = true;
        } else {
          hasActiveRemoteFx = true;
        }
      }
    }

    const activeAnim = Boolean(
      this.charge.on || this.pendingLaunch || this.flight || this.retract ||
      this.leap || this.bobberState.biting || this.rod.mode !== "idle" ||
      this.texts.length > 0 || this.splashes.length > 0 || this.particles.length > 0 ||
      hasActiveRemoteFx ||
      Math.abs(this.boatRock.a) > 0.002 || Math.abs(this.boatRock.v) > 0.002 ||
      Math.abs(this.rod.v) > 0.01 || Math.abs(this.rod.a - ROD.REST) > 0.01
    );
    const zoneChanged = this._lastZoneId !== zoneId;

    // On Graphics = Off (mobile default, flat water), skip redrawing completely once settled & idle
    if (this.quality === "off" && !this.forceRedraw && !zoneChanged && !activeAnim && !this.bobberState.active && this._dangleSettled) {
      this.lastNow = nowMs;
      return;
    }

    const minInterval = this.quality === "off"
      ? (activeAnim ? 33 : 125)
      : (this.quality === "low" ? 33 : 0);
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
      gl.uniform3fv(this.uniforms.skyTop, pal.skyTop || [0.14, 0.25, 0.42]);
      gl.uniform3fv(this.uniforms.skyBot, pal.skyBot || [0.96, 0.63, 0.36]);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    this.renderForeground(w, h, timeSec, dt, zoneId, useShader, pal);
  }

  render2DWaterBackdrop(ctx, w, h, pal, zoneId) {
    const waterTopY = Math.round(h * WATERLINE);
    if (!this._bgCache || this._bgCache.w !== w || this._bgCache.h !== h || this._bgCache.zoneId !== zoneId) {
      const skyTop = pal.skyTop || [0.14, 0.25, 0.42];
      const skyBot = pal.skyBot || [0.96, 0.63, 0.36];
      const skyGrad = ctx.createLinearGradient(0, 0, 0, waterTopY);
      skyGrad.addColorStop(0, `rgb(${Math.round(skyTop[0] * 255)}, ${Math.round(skyTop[1] * 255)}, ${Math.round(skyTop[2] * 255)})`);
      skyGrad.addColorStop(1, `rgb(${Math.round(skyBot[0] * 255)}, ${Math.round(skyBot[1] * 255)}, ${Math.round(skyBot[2] * 255)})`);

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

  clipAboveWaterline(ctx, w, h, waterY, waveAmp) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(w, 0);
    if (!waveAmp) {
      const y = h * WATERLINE;
      ctx.lineTo(w, y);
      ctx.lineTo(0, y);
    } else {
      const steps = 36;
      for (let i = steps; i >= 0; i--) {
        const xr = i / steps;
        ctx.lineTo(xr * w, waterY(xr) + 1);
      }
    }
    ctx.closePath();
    ctx.clip();
  }

  drawRidgeLayer(ctx, w, baseY, maxH, points, topColor, bottomColor, smooth = false) {
    const grad = ctx.createLinearGradient(0, baseY - maxH, 0, baseY);
    grad.addColorStop(0, topColor);
    grad.addColorStop(1, bottomColor);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(-2, baseY + 12);
    const first = points[0];
    ctx.lineTo(first[0] * w, baseY - first[1] * maxH);
    if (smooth) {
      for (let i = 1; i < points.length; i++) {
        const prev = points[i - 1];
        const curr = points[i];
        const mx = ((prev[0] + curr[0]) * 0.5) * w;
        const my = baseY - ((prev[1] + curr[1]) * 0.5) * maxH;
        ctx.quadraticCurveTo(prev[0] * w, baseY - prev[1] * maxH, mx, my);
      }
      const last = points[points.length - 1];
      ctx.lineTo(last[0] * w, baseY - last[1] * maxH);
    } else {
      for (let i = 1; i < points.length; i++) {
        ctx.lineTo(points[i][0] * w, baseY - points[i][1] * maxH);
      }
    }
    ctx.lineTo(w + 2, baseY + 12);
    ctx.closePath();
    ctx.fill();
  }

  drawHorizonFog(ctx, w, baseY, fogH, rgb, alpha, timeSec = 0, driftSpeed = 0) {
    const grad = ctx.createLinearGradient(0, baseY - fogH, 0, baseY + 6);
    grad.addColorStop(0, `rgba(${rgb}, 0)`);
    grad.addColorStop(0.58, `rgba(${rgb}, ${(alpha * 0.58).toFixed(3)})`);
    grad.addColorStop(1, `rgba(${rgb}, ${alpha.toFixed(3)})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, baseY - fogH, w, fogH + 8);

    if (this.quality === "full" && driftSpeed !== 0) {
      const banks = 5;
      for (let i = 0; i < banks; i++) {
        const phase = (i / banks + (timeSec * driftSpeed) * (0.7 + (i % 3) * 0.22)) % 1.3;
        const cx = (phase - 0.15) * w;
        const cy = baseY - fogH * (0.18 + (i % 3) * 0.14);
        const rx = w * (0.15 + (i % 2) * 0.07);
        const ry = fogH * (0.28 + (i % 3) * 0.08);
        const bg = ctx.createRadialGradient(cx, cy, ry * 0.1, cx, cy, rx);
        bg.addColorStop(0, `rgba(${rgb}, ${(alpha * 0.52).toFixed(3)})`);
        bg.addColorStop(1, `rgba(${rgb}, 0)`);
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  drawZoneScenery(ctx, w, h, waterY, u, zoneId, timeSec = 0, waveAmp = 1) {
    const baseY = h * WATERLINE + 6 * u;
    const skyH = h * WATERLINE;

    // 1. Area-specific stationary mountains, cliffs & atmospheric fog (clipped cleanly above the waves)
    ctx.save();
    this.clipAboveWaterline(ctx, w, h, waterY, waveAmp);

    if (zoneId === "pier") {
      // Soft rolling lakeside hills & warm dusk mist across the distant shore
      this.drawRidgeLayer(
        ctx, w, baseY, skyH * 0.34,
        [[0, 0.34], [0.14, 0.44], [0.28, 0.30], [0.45, 0.50], [0.62, 0.38], [0.78, 0.56], [0.92, 0.42], [1, 0.48]],
        "rgba(42, 62, 86, 0.56)", "rgba(120, 128, 134, 0.20)", true
      );
      this.drawHorizonFog(ctx, w, baseY, skyH * 0.24, "248, 206, 156", 0.20, timeSec, 0.004);
      this.drawRidgeLayer(
        ctx, w, baseY, skyH * 0.22,
        [[0, 0.22], [0.18, 0.30], [0.36, 0.18], [0.54, 0.34], [0.72, 0.44], [0.88, 0.32], [1, 0.38]],
        "rgba(24, 52, 62, 0.72)", "rgba(38, 72, 74, 0.34)", true
      );
      this.drawHorizonFog(ctx, w, baseY, skyH * 0.16, "250, 212, 166", 0.22, timeSec, 0.006);
    } else if (zoneId === "lake") {
      // Tall misty alpine mountain peaks + drifting mountain fog + evergreen foothill ridge
      this.drawRidgeLayer(
        ctx, w, baseY, skyH * 0.56,
        [
          [0, 0.36], [0.09, 0.62], [0.18, 0.44], [0.29, 0.82], [0.39, 0.50],
          [0.52, 0.74], [0.63, 0.46], [0.76, 0.92], [0.87, 0.58], [0.95, 0.72], [1, 0.52]
        ],
        "rgba(36, 60, 88, 0.78)", "rgba(116, 152, 178, 0.28)", false
      );
      // Mid-altitude alpine mist separating peaks from pine hills
      this.drawHorizonFog(ctx, w, baseY - skyH * 0.06, skyH * 0.30, "204, 228, 242", 0.34, timeSec, 0.009);

      // Pine-forested foothill ridge with grounded conifer contour
      this.drawRidgeLayer(
        ctx, w, baseY, skyH * 0.30,
        [
          [0, 0.34], [0.12, 0.46], [0.25, 0.36], [0.40, 0.48], [0.56, 0.32],
          [0.68, 0.52], [0.82, 0.44], [0.93, 0.56], [1, 0.46]
        ],
        "rgba(18, 46, 64, 0.88)", "rgba(38, 74, 94, 0.52)", true
      );

      // Subtle grounded pine canopy silhouettes along the right-hand foothill
      ctx.fillStyle = "rgba(15, 39, 54, 0.85)";
      const ridgePts = [0.64, 0.68, 0.72, 0.75, 0.79, 0.83, 0.87, 0.91, 0.95];
      for (let i = 0; i < ridgePts.length; i++) {
        const px = ridgePts[i] * w;
        const treeBase = baseY - skyH * (0.08 + (i % 3) * 0.025);
        const treeH = (11 + (i % 3) * 4.5) * u;
        const tw = (4.2 + (i % 2) * 1.4) * u;
        ctx.beginPath();
        ctx.moveTo(px - tw, treeBase + 8 * u);
        ctx.lineTo(px, treeBase - treeH);
        ctx.lineTo(px + tw, treeBase + 8 * u);
        ctx.closePath();
        ctx.fill();
      }

      // Low lake-surface mist hugging the distant shoreline
      this.drawHorizonFog(ctx, w, baseY, skyH * 0.24, "218, 238, 248", 0.40, timeSec, 0.013);
    } else if (zoneId === "river") {
      // Far amber canyon mesas & layered valley ridges
      this.drawRidgeLayer(
        ctx, w, baseY, skyH * 0.52,
        [
          [0, 0.50], [0.10, 0.52], [0.15, 0.72], [0.30, 0.72], [0.36, 0.46],
          [0.48, 0.44], [0.56, 0.66], [0.71, 0.66], [0.78, 0.52], [0.86, 0.78], [0.96, 0.78], [1, 0.62]
        ],
        "rgba(92, 52, 56, 0.72)", "rgba(182, 112, 74, 0.26)", false
      );
      this.drawHorizonFog(ctx, w, baseY - skyH * 0.04, skyH * 0.28, "255, 198, 132", 0.28, timeSec, 0.007);

      // Closer canyon walls framing left & right bends of the river valley
      this.drawRidgeLayer(
        ctx, w, baseY, skyH * 0.34,
        [
          [0, 0.62], [0.12, 0.56], [0.24, 0.34], [0.42, 0.20], [0.58, 0.24],
          [0.72, 0.44], [0.85, 0.60], [1, 0.68]
        ],
        "rgba(66, 36, 26, 0.86)", "rgba(122, 70, 42, 0.48)", true
      );
      this.drawHorizonFog(ctx, w, baseY, skyH * 0.22, "255, 208, 152", 0.30, timeSec, 0.010);
    } else if (zoneId === "coast") {
      // Far coastal mountain headland fading into sunset horizon
      this.drawRidgeLayer(
        ctx, w, baseY, skyH * 0.40,
        [[0, 0.14], [0.18, 0.20], [0.36, 0.10], [0.54, 0.26], [0.72, 0.48], [0.88, 0.58], [1, 0.52]],
        "rgba(58, 48, 86, 0.68)", "rgba(162, 98, 110, 0.26)", true
      );
      this.drawHorizonFog(ctx, w, baseY - skyH * 0.03, skyH * 0.24, "255, 196, 176", 0.26, timeSec, 0.008);

      // Rocky sea-stack silhouette off the headland
      const stackX = w * 0.56;
      ctx.fillStyle = "rgba(38, 46, 72, 0.78)";
      ctx.beginPath();
      ctx.moveTo(stackX - 11 * u, baseY + 6);
      ctx.lineTo(stackX - 6 * u, baseY - 14 * u);
      ctx.lineTo(stackX + 2 * u, baseY - 17 * u);
      ctx.lineTo(stackX + 9 * u, baseY - 8 * u);
      ctx.lineTo(stackX + 13 * u, baseY + 6);
      ctx.closePath();
      ctx.fill();

      // Grounded coastal cliff promontory on the right
      const cliffTopY = baseY - skyH * 0.24;
      this.drawRidgeLayer(
        ctx, w, baseY, skyH * 0.30,
        [[0.58, 0.0], [0.66, 0.26], [0.75, 0.62], [0.84, 0.80], [0.94, 0.76], [1, 0.84]],
        "rgba(32, 42, 66, 0.90)", "rgba(64, 72, 96, 0.62)", false
      );

      // Grounded striped coastal lighthouse perched solidly on the cliff
      const lx = w * 0.84;
      const ly = cliffTopY + 3 * u;
      const lh = 22 * u;

      if (this.quality !== "off") {
        // Gentle sweeping golden lighthouse beam
        const sweep = Math.sin(timeSec * 0.9) * 0.14;
        const beamGrad = ctx.createLinearGradient(lx, ly - lh, lx - 90 * u, ly - lh - 12 * u);
        beamGrad.addColorStop(0, "rgba(255, 232, 148, 0.38)");
        beamGrad.addColorStop(1, "rgba(255, 232, 148, 0)");
        ctx.fillStyle = beamGrad;
        ctx.beginPath();
        ctx.moveTo(lx, ly - lh - 1.5 * u);
        ctx.lineTo(lx - 96 * u, ly - lh - (18 + sweep * 45) * u);
        ctx.lineTo(lx - 96 * u, ly - lh + (6 - sweep * 45) * u);
        ctx.closePath();
        ctx.fill();
      }

      // Tapered lighthouse tower
      ctx.fillStyle = "#f4efe6";
      ctx.beginPath();
      ctx.moveTo(lx - 4.4 * u, ly + 2 * u);
      ctx.lineTo(lx - 2.6 * u, ly - lh);
      ctx.lineTo(lx + 2.6 * u, ly - lh);
      ctx.lineTo(lx + 4.4 * u, ly + 2 * u);
      ctx.closePath();
      ctx.fill();

      // Coral-red lighthouse bands
      ctx.fillStyle = "#d9534f";
      ctx.fillRect(lx - 3.6 * u, ly - lh * 0.36, 7.2 * u, lh * 0.18);
      ctx.fillRect(lx - 3.0 * u, ly - lh * 0.76, 6.0 * u, lh * 0.18);

      // Lantern room & cap
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(lx - 3.4 * u, ly - lh - 1.2 * u, 6.8 * u, 1.5 * u);
      ctx.fillStyle = "#ffe082";
      ctx.fillRect(lx - 2.1 * u, ly - lh - 4.4 * u, 4.2 * u, 3.2 * u);
      ctx.fillStyle = "#d9534f";
      ctx.beginPath();
      ctx.moveTo(lx - 3.0 * u, ly - lh - 4.4 * u);
      ctx.lineTo(lx, ly - lh - 7.4 * u);
      ctx.lineTo(lx + 3.0 * u, ly - lh - 4.4 * u);
      ctx.closePath();
      ctx.fill();

      // Coastal sea-spray haze along cliff base
      this.drawHorizonFog(ctx, w, baseY, skyH * 0.18, "255, 214, 194", 0.24, timeSec, 0.011);
    } else if (zoneId === "ocean") {
      // Open-ocean atmospheric depth: low marine cloud banks, distant misty volcanic island & sea fog
      const cloudColor = "132, 174, 210";
      ctx.fillStyle = `rgba(${cloudColor}, 0.14)`;
      const cloudDefs = [
        [0.14, 0.32, 0.16, 0.08],
        [0.44, 0.26, 0.20, 0.07],
        [0.78, 0.34, 0.18, 0.08]
      ];
      for (const [cxr, cyr, rxr, ryr] of cloudDefs) {
        const drift = this.quality !== "off" ? ((timeSec * 0.004) % 1.2) : 0;
        const cx = ((cxr + drift) % 1.2 - 0.1) * w;
        ctx.beginPath();
        ctx.ellipse(cx, baseY - skyH * cyr, w * rxr, skyH * ryr, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Faint far-horizon pelagic volcanic island barely emerging through sea haze
      this.drawRidgeLayer(
        ctx, w, baseY, skyH * 0.22,
        [[0.62, 0.0], [0.68, 0.18], [0.76, 0.52], [0.83, 0.36], [0.90, 0.16], [0.95, 0.0]],
        "rgba(24, 52, 82, 0.44)", "rgba(68, 112, 146, 0.14)", true
      );

      // Deep ocean horizon mist blending water and sky
      this.drawHorizonFog(ctx, w, baseY, skyH * 0.28, "156, 200, 224", 0.30, timeSec, 0.008);
    }
    ctx.restore();

    // 2. Foreground stationary pier dock (Home Pier only, drawn in front of background hills)
    if (zoneId === "pier") {
      ctx.save();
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
      ctx.restore();
    }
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

  renderStaticBackdropCache(w, h, u, zoneId, pal) {
    if (
      this._sceneryCache &&
      this._sceneryCache.w === w &&
      this._sceneryCache.h === h &&
      this._sceneryCache.zoneId === zoneId &&
      this._sceneryCache.quality === this.quality
    ) {
      return this._sceneryCache.canvas;
    }
    const off = document.createElement("canvas");
    off.width = w;
    off.height = h;
    const octx = off.getContext("2d");
    this.render2DWaterBackdrop(octx, w, h, pal, zoneId);
    const flatWaterY = () => h * WATERLINE;
    this.drawZoneScenery(octx, w, h, flatWaterY, u, zoneId, 0, 0);
    this._sceneryCache = { w, h, zoneId, quality: this.quality, canvas: off };
    return off;
  }

  renderForeground(w, h, timeSec, dt, zoneId = "pier", useShader = true, pal = ZONE_PALETTES.pier) {
    const ctx = this.overlayCtx;
    const u = this.unit;
    const waveAmp = useShader ? 1 : 0;
    const waterY = (xr) => h * WATERLINE - (waveAmp ? this.sampleWaveOffset(xr, timeSec) * h : 0);

    if (useShader) {
      ctx.clearRect(0, 0, w, h);
      this.drawZoneScenery(ctx, w, h, waterY, u, zoneId, timeSec, waveAmp);
    } else {
      // Single cached bitmap blit for sky, water, mountains, fog, lighthouse & pier dock!
      const cached = this.renderStaticBackdropCache(w, h, u, zoneId, pal);
      ctx.drawImage(cached, 0, 0);
    }

    if (this.remotePlayers && this.remotePlayers.length > 0) {
      this.drawRemotePartyBoats(ctx, w, h, waterY, u, timeSec, waveAmp);
    }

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
    const offX = boatW * (vecBoat.anglerX || 0);
    const offY = vecBoat.anglerY || 0;
    this.boatPos.ox = offX * u;

    const rod = this.rod;
    const n = Math.max(-0.6, Math.min(1.1, (ROD.REST - rod.a) / (ROD.REST - ROD.BACK)));
    const lean = -0.2 * n;
    const hip = { x: 0, y: -4 };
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

    // 1. Back hull / cabin / interior behind the fisher
    vecBoat.draw(ctx, boatW);

    // 2. Centered customizable fisher & rod
    ctx.save();
    ctx.translate(offX, offY);
    const angler = (typeof GameState !== "undefined" && GameState && GameState.angler) ? GameState.angler : null;
    drawAnglerCharacter(ctx, angler, { lean, hip, pivot, tipL, ctrl, dir, showRod: true });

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

    // 3. Front hull gunwale drawn cleanly in front of the fisher's lower waist
    if (typeof vecBoat.drawFront === "function") {
      vecBoat.drawFront(ctx, boatW);
    }
    ctx.restore();

    const cosT = Math.cos(tilt);
    const sinT = Math.sin(tilt);
    const tipLx = tipL.x + offX;
    const tipLy = tipL.y + offY;
    const tipX = boatX + (tipLx * cosT - tipLy * sinT) * u;
    const tipY = boatY + (tipLx * sinT + tipLy * cosT) * u;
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
      if (
        Math.abs(d.vx) < 0.35 && Math.abs(d.vy) < 0.35 &&
        Math.abs(d.x - tx) < 0.45 && Math.abs(d.y - ty) < 0.45
      ) {
        d.x = tx;
        d.y = ty;
        d.vx = 0;
        d.vy = 0;
        this._dangleSettled = true;
      } else {
        this._dangleSettled = false;
      }
      drawLine(tipX, tipY, d.x, d.y, 3 * u);
      ctx.fillStyle = "#e76f51";
      ctx.beginPath();
      ctx.arc(d.x, d.y, 2.6 * u, 0, Math.PI * 2);
      ctx.fill();
    } else {
      this.dangle.ready = false;
      this._dangleSettled = false;
    }

    if (this.leap) {
      const L = this.leap;
      L.t += dt;
      const p = clamp01(L.t / L.dur);
      const x = L.sx + (L.ex - L.sx) * p;
      const y = L.sy + (L.ey - L.sy) * p - 4 * L.H * p * (1 - p);
      const rot = L.spin * p;
      const giantBoost = L.modifier === "giant" ? 1.28 : (L.modifier === "prismatic" ? 1.14 : 1.0);
      const sc = (0.55 + 0.45 * Math.sin(Math.min(1, p * 1.6) * Math.PI * 0.5)) * giantBoost;

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.scale(sc, sc);
      if (this.quality === "full") {
        ctx.shadowColor = L.modColor || (L.isShiny ? "rgba(246,189,96,0.95)" : L.color);
        ctx.shadowBlur = (L.modifier ? 22 : (L.isShiny ? 18 : 8)) * u;
      }
      const img = getFishImageSync(L.species, L.isShiny, L.modifier);
      if (img && img.complete && img.naturalWidth > 0) {
        const maxDim = 96 * u;
        const ar = img.naturalWidth / Math.max(1, img.naturalHeight);
        const fw = ar >= 1 ? maxDim : maxDim * ar;
        const fh = ar >= 1 ? maxDim / ar : maxDim;
        ctx.drawImage(img, -fw / 2, -fh / 2, fw, fh);
      }
      ctx.restore();

      if (this.quality === "full" ? (L.modifier || L.isShiny || Math.random() < 0.35) : (this.quality === "low" && (L.isShiny || L.modifier))) {
        const rainbowCols = ["#ff595e", "#ffca3a", "#8ac926", "#4cc9f0", "#c77dff"];
        const pColor = (L.modifier === "rainbow" || L.modifier === "prismatic")
          ? rainbowCols[Math.floor(Math.random() * rainbowCols.length)]
          : (L.modColor || (L.isShiny ? "#f6e08a" : "#ffffff"));
        this.particles.push({
          x, y, vx: (Math.random() - 0.5) * 42 * u, vy: (Math.random() - 0.5) * 42 * u, g: 0,
          life: L.modifier ? 0.62 : 0.45, max: L.modifier ? 0.62 : 0.45, r: (L.modifier ? 2.9 : (L.isShiny ? 2.4 : 1.5)) * u,
          color: pColor
        });
      }

      if (p >= 1) {
        this.leap = null;
        this.dropletBurst(L.ex, L.ey + 10 * u, L.modifier ? 0.85 : 0.4, L.modColor || "#ffffff", L.modifier ? 18 : 6);
        this.boatRock.v += L.modifier ? 0.55 : 0.35;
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

  drawRemotePartyBoats(ctx, w, h, waterY, u, timeSec, waveAmp) {
    // 3 spacious mid-water slots flanking the player's boat (x=0.24), never overlapping dock or cast dial
    const slots = [
      { xr: 0.45, yOff: -0.024, scale: 0.74 },
      { xr: 0.64, yOff: -0.032, scale: 0.68 },
      { xr: 0.80, yOff: -0.022, scale: 0.71 }
    ];
    const nowMs = performance.now();
    const isOff = this.quality === "off";

    for (let i = 0; i < Math.min(3, this.remotePlayers.length); i++) {
      const peer = this.remotePlayers[i];
      const slot = slots[i];
      const boatObj = typeof getBoatByTier === "function"
        ? getBoatByTier(peer.boatTier || 1)
        : { id: "boat_pier_skiff" };
      const vecBoat = VECTOR_BOATS[boatObj.id] || VECTOR_BOATS.jon_boat_1;
      const sc = u * slot.scale;
      const bx = w * slot.xr;
      const bob = (!isOff && waveAmp) ? Math.sin(timeSec * 1.9 + i * 2.1) * 1.8 * u : 0;
      const by = waterY(slot.xr) + h * slot.yOff + bob;
      const tilt = (!isOff && waveAmp) ? Math.cos(slot.xr * 16.0 + timeSec * 2.1 + i) * 0.036 : 0;

      // Discrete expressive 4-pose state machine:
      // 1) "cast_back" — leans slightly back, rod pulled back ready to cast
      // 2) "in_water" / "biting" — cuts to forward pose with curved line & red/white bobber in the water
      // 3) "caught" — holds rod up high in celebration with dangling caught fish
      // 4) "idle" — calm resting pose, no bobber in water
      const fx = this.remoteCatchFx.get(peer.id);
      const isHoldingCatch = Boolean(fx && nowMs < fx.holdUntilMs);
      const rawAction = this.remoteActions.get(peer.id) || peer.action || "idle";
      const pose = isHoldingCatch ? "caught" : rawAction;
      const isCastBack = pose === "cast_back";
      const isInWater = pose === "in_water" || pose === "biting";
      const isBiting = pose === "biting";
      const isCaught = pose === "caught";

      let lean = 0;
      let rodAngle = ROD.REST;
      let bend = 1.5;
      if (isCastBack) {
        lean = -0.18;
        rodAngle = -2.18;
        bend = -5.5;
      } else if (isInWater) {
        lean = 0.06;
        rodAngle = isBiting ? -0.46 : -0.34;
        bend = isBiting ? 8.5 : 3.5;
      } else if (isCaught) {
        lean = -0.14;
        rodAngle = -1.44;
        bend = 7.5;
      }

      // Rotate rod pivot around hip by lean (mirrors local angler geometry so hands stay locked on grip)
      const hip = { x: 0, y: -4 };
      const cosL = Math.cos(lean);
      const sinL = Math.sin(lean);
      const pdx = ROD.PX - hip.x;
      const pdy = ROD.PY - hip.y;
      const pivot = {
        x: hip.x + pdx * cosL - pdy * sinL,
        y: hip.y + pdx * sinL + pdy * cosL
      };

      const dir = { x: Math.cos(rodAngle), y: Math.sin(rodAngle) };
      const perp = { x: -dir.y, y: dir.x };
      const rodLen = 42;
      const tipL = { x: pivot.x + rodLen * dir.x, y: pivot.y + rodLen * dir.y };
      const ctrl = {
        x: pivot.x + 0.5 * rodLen * dir.x + perp.x * bend,
        y: pivot.y + 0.5 * rodLen * dir.y + perp.y * bend
      };
      const offX = vecBoat.w * (vecBoat.anglerX || 0);
      const offY = vecBoat.anglerY || 0;

      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(tilt);
      ctx.scale(sc, sc);
      ctx.globalAlpha = 0.94;

      vecBoat.draw(ctx, vecBoat.w);

      ctx.save();
      ctx.translate(offX, offY);
      drawAnglerCharacter(ctx, peer.angler, {
        lean,
        hip,
        pivot, tipL, ctrl, dir,
        showRod: true
      });
      ctx.restore();

      if (typeof vecBoat.drawFront === "function") {
        vecBoat.drawFront(ctx, vecBoat.w);
      }
      ctx.restore();

      // World-space rod tip coordinates
      const cosT = Math.cos(tilt);
      const sinT = Math.sin(tilt);
      const tipLx = tipL.x + offX;
      const tipLy = tipL.y + offY;
      const tipX = bx + (tipLx * cosT - tipLy * sinT) * sc;
      const tipY = by + (tipLx * sinT + tipLy * cosT) * sc;

      if (isCastBack && !isOff) {
        // Crisp wind-up motion flick behind the raised-back rod tip
        ctx.save();
        ctx.strokeStyle = "rgba(235, 248, 255, 0.55)";
        ctx.lineWidth = Math.max(1.2, 1.3 * u);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(bx, by - 14 * sc, 28 * sc, -2.55, -1.95);
        ctx.stroke();
        ctx.restore();
      } else if (isInWater) {
        // Frame 2: Cut straight to cast line + visible two-tone bobber floating in the water
        const bobXr = Math.min(0.95, slot.xr + 0.062);
        const bobX = w * bobXr;
        const bobFloat = isOff
          ? 0
          : (isBiting ? Math.sin(timeSec * 26 + i) * 3.0 * u : Math.sin(timeSec * 3.1 + i * 1.7) * 1.1 * u);
        const bobY = waterY(bobXr) + bobFloat;
        const bobR = 3.8 * u * slot.scale;

        ctx.save();
        // Curved fishing line from rod tip to bobber
        ctx.strokeStyle = isBiting ? "rgba(255, 245, 210, 0.78)" : "rgba(235, 245, 255, 0.55)";
        ctx.lineWidth = Math.max(1, 1.0 * u);
        ctx.beginPath();
        ctx.moveTo(tipX, tipY);
        const slack = isBiting ? 2 * u : 9 * u;
        ctx.quadraticCurveTo((tipX + bobX) * 0.5, (tipY + bobY) * 0.5 + slack, bobX, bobY - bobR * 0.6);
        ctx.stroke();

        // Water surface ripple ring around the bobber
        if (!isOff) {
          const ringPhase = isBiting ? ((timeSec * 2.4 + i * 0.3) % 1) : ((timeSec * 0.65 + i * 0.4) % 1);
          const ringR = (bobR * 1.35) + ringPhase * (isBiting ? 13 : 8) * u * slot.scale;
          ctx.strokeStyle = isBiting ? "rgba(255, 218, 128, 0.85)" : "rgba(215, 240, 255, 0.55)";
          ctx.globalAlpha = (1 - ringPhase) * (isBiting ? 0.85 : 0.55);
          ctx.lineWidth = Math.max(1, (isBiting ? 1.5 : 1.1) * u);
          ctx.beginPath();
          ctx.ellipse(bobX, bobY + bobR * 0.2, ringR, ringR * 0.34, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }

        // Classic two-tone red-top / white-bottom fishing bobber
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(bobX, bobY, bobR, 0, Math.PI);
        ctx.fill();

        ctx.fillStyle = isBiting ? "#ff3b4e" : "#e84a5f";
        ctx.beginPath();
        ctx.arc(bobX, bobY, bobR, Math.PI, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "rgba(10, 22, 36, 0.65)";
        ctx.lineWidth = Math.max(0.8, 0.9 * u * slot.scale);
        ctx.beginPath();
        ctx.arc(bobX, bobY, bobR, 0, Math.PI * 2);
        ctx.stroke();

        // Tiny bright "!" indicator above bobber when their fish is biting
        if (isBiting) {
          ctx.fillStyle = "#ffe066";
          ctx.font = `900 ${Math.max(10, 12 * u * slot.scale)}px Inter, "Segoe UI", sans-serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = "bottom";
          ctx.fillText("!", bobX, bobY - bobR - 3 * u);
        }
        ctx.restore();
      } else if (isCaught) {
        // Frame 3: Rod held high overhead with a freshly caught fish dangling off the line!
        const lineDrop = 14 * sc;
        const sway = isOff ? 0 : Math.sin(timeSec * 8 + i) * 2.2 * sc;
        const fishX = tipX + sway;
        const fishY = tipY + lineDrop;
        const fishColor = (fx && fx.color) ? fx.color : "#ffd166";

        ctx.save();
        ctx.strokeStyle = "rgba(240, 248, 255, 0.72)";
        ctx.lineWidth = Math.max(1, 1.0 * u);
        ctx.beginPath();
        ctx.moveTo(tipX, tipY);
        ctx.lineTo(fishX, fishY - 4 * sc);
        ctx.stroke();

        // Crisp little caught fish silhouette hanging vertically from the line
        ctx.translate(fishX, fishY);
        ctx.rotate(sway * 0.04);
        ctx.fillStyle = fishColor;
        ctx.strokeStyle = "rgba(10, 22, 36, 0.7)";
        ctx.lineWidth = Math.max(0.8, 1.0 * sc);

        // Tail fin at bottom
        ctx.beginPath();
        ctx.moveTo(0, 5.5 * sc);
        ctx.lineTo(-4.2 * sc, 10.5 * sc);
        ctx.lineTo(4.2 * sc, 10.5 * sc);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Body
        ctx.beginPath();
        ctx.ellipse(0, 1 * sc, 3.8 * sc, 6.2 * sc, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Eye
        ctx.fillStyle = "#0e1726";
        ctx.beginPath();
        ctx.arc(1.1 * sc, -2.2 * sc, 1.0 * sc, 0, Math.PI * 2);
        ctx.fill();

        // Celebratory sparkle star near the catch if shiny/rare/modifier
        if (fx && fx.isSpecial && !isOff) {
          const sp = 0.65 + 0.35 * Math.sin(timeSec * 14);
          ctx.fillStyle = "#ffffff";
          ctx.globalAlpha = sp;
          ctx.beginPath();
          ctx.arc(-6 * sc, -3 * sc, 1.8 * sc, 0, Math.PI * 2);
          ctx.arc(6.5 * sc, 2 * sc, 1.4 * sc, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Crisp Name + Level pill above remote boat
      const label = `${peer.name} · Lv.${peer.level || 1}`;
      const tagY = by - 40 * sc;
      ctx.save();
      const fontSize = Math.max(9.5, 10.5 * u * 0.85);
      ctx.font = `700 ${fontSize}px Inter, "Segoe UI", sans-serif`;
      const tw = ctx.measureText(label).width;
      const padX = 6 * u * 0.85;
      const pillW = tw + padX * 2;
      const pillH = fontSize + 6 * u * 0.85;
      const rx = bx - pillW * 0.5;
      const ry = tagY - pillH;
      const rad = pillH * 0.5;

      ctx.fillStyle = "rgba(9, 18, 30, 0.74)";
      ctx.strokeStyle = "rgba(186, 224, 255, 0.38)";
      ctx.lineWidth = Math.max(1, 1 * u * 0.7);
      ctx.beginPath();
      ctx.moveTo(rx + rad, ry);
      ctx.lineTo(rx + pillW - rad, ry);
      ctx.arcTo(rx + pillW, ry, rx + pillW, ry + rad, rad);
      ctx.arcTo(rx + pillW, ry + pillH, rx + pillW - rad, ry + pillH, rad);
      ctx.lineTo(rx + rad, ry + pillH);
      ctx.arcTo(rx, ry + pillH, rx, ry + rad, rad);
      ctx.arcTo(rx, ry, rx + rad, ry, rad);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#f2f7fb";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, bx, ry + pillH * 0.52);

      // Floating catch callout bubble above name tag
      if (fx && nowMs < fx.untilMs) {
        const rem = (fx.untilMs - nowMs) / 1000;
        const alpha = Math.min(1, rem / 0.5);
        const rise = isOff ? 0 : Math.min(10 * u, ((nowMs - fx.startedMs) / 1000) * 3 * u);
        const bubbleText = fx.badge ? `${fx.badge} ${fx.fishName}!` : `🐟 ${fx.fishName}`;
        ctx.globalAlpha = alpha;
        ctx.font = `800 ${Math.max(9.5, 10 * u * 0.85)}px Inter, "Segoe UI", sans-serif`;
        const bw = ctx.measureText(bubbleText).width + 12 * u * 0.85;
        const bh = fontSize + 7 * u * 0.85;
        const bLeft = bx - bw * 0.5;
        const bTop = ry - bh - 5 * u - rise;

        ctx.fillStyle = fx.isSpecial ? "rgba(24, 18, 42, 0.90)" : "rgba(12, 24, 38, 0.86)";
        ctx.strokeStyle = fx.color || "#f6bd60";
        ctx.lineWidth = Math.max(1.2, (fx.isSpecial ? 1.8 : 1.1) * u * 0.8);
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(bLeft, bTop, bw, bh, 6 * u) : ctx.rect(bLeft, bTop, bw, bh);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = fx.color || "#fff3b0";
        ctx.fillText(bubbleText, bx, bTop + bh * 0.52);
      }
      ctx.restore();
    }
  }
}