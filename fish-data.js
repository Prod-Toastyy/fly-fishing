const RARITY_CONFIG = {
  common:    { label: "Common",    color: "#cbd5e1", rarityBonus: 0.00 },
  uncommon:  { label: "Uncommon",  color: "#7bd389", rarityBonus: 0.12 },
  rare:      { label: "Rare",      color: "#63b3ed", rarityBonus: 0.28 },
  legendary: { label: "Legendary", color: "#f6bd60", rarityBonus: 0.50 }
};

/* Rare Fish Modifiers (independent roll from Shiny; shiny-Pokemon rare at base ~1 in 407 combined) */
const FISH_MODIFIERS = {
  giant: {
    id: "giant",
    label: "Giant",
    shortLabel: "Giant",
    icon: "▲",
    valueMult: 2,
    xpMult: 1.5,
    lengthMult: 1.45,
    baseOdds: 800,
    baseProb: 1 / 800,
    color: "#ff9f43",
    accent: "#ffd8a8",
    glow: "rgba(255, 159, 67, 0.80)",
    badgeText: "✦ GIANT · 2×"
  },
  golden: {
    id: "golden",
    label: "Golden",
    shortLabel: "Gold",
    icon: "★",
    valueMult: 3,
    xpMult: 2.0,
    lengthMult: 1.0,
    baseOdds: 1500,
    baseProb: 1 / 1500,
    color: "#ffd166",
    accent: "#fff3bf",
    glow: "rgba(255, 209, 102, 0.88)",
    badgeText: "✦ GOLDEN · 3×"
  },
  ghost: {
    id: "ghost",
    label: "Ghost",
    shortLabel: "Ghost",
    icon: "◈",
    valueMult: 4,
    xpMult: 2.5,
    lengthMult: 1.0,
    baseOdds: 3000,
    baseProb: 1 / 3000,
    color: "#a5f3fc",
    accent: "#ddd6fe",
    glow: "rgba(165, 243, 252, 0.85)",
    badgeText: "✦ GHOST · 4×"
  },
  rainbow: {
    id: "rainbow",
    label: "Rainbow",
    shortLabel: "Rainbow",
    icon: "🌈",
    valueMult: 5,
    xpMult: 3.0,
    lengthMult: 1.0,
    baseOdds: 6000,
    baseProb: 1 / 6000,
    color: "#f472b6",
    accent: "#67e8f9",
    glow: "rgba(244, 114, 182, 0.88)",
    badgeText: "✦ RAINBOW · 5×"
  },
  prismatic: {
    id: "prismatic",
    label: "Prismatic",
    shortLabel: "Prism",
    icon: "❖",
    valueMult: 10,
    xpMult: 5.0,
    lengthMult: 1.15,
    baseOdds: 25000,
    baseProb: 1 / 25000,
    color: "#e0e7ff",
    accent: "#f0abfc",
    glow: "rgba(196, 181, 253, 0.96)",
    badgeText: "✦ PRISMATIC · 10×"
  }
};

const FISH_MODIFIER_ORDER = ["giant", "golden", "ghost", "rainbow", "prismatic"];
const FISH_MODIFIER_ROLL_ORDER = ["prismatic", "rainbow", "ghost", "golden", "giant"];
const BASE_ANY_MODIFIER_PROB = FISH_MODIFIER_ORDER.reduce((sum, id) => sum + FISH_MODIFIERS[id].baseProb, 0);

let _forcedNextModifier = null;

function setForcedNextModifier(modKey) {
  if (!modKey) {
    _forcedNextModifier = null;
    return null;
  }
  const normalized = String(modKey).toLowerCase().trim();
  if (!FISH_MODIFIERS[normalized]) return null;
  _forcedNextModifier = normalized;
  return normalized;
}

function getFishModifierInfo(modKey) {
  if (!modKey || typeof modKey !== "string") return null;
  return FISH_MODIFIERS[modKey] || null;
}

function rollFishModifier(modifierLuckMult = 1.0, { consumeForced = true } = {}) {
  if (consumeForced && _forcedNextModifier && FISH_MODIFIERS[_forcedNextModifier]) {
    const forced = _forcedNextModifier;
    _forcedNextModifier = null;
    return forced;
  }
  const safeLuck = Number.isFinite(modifierLuckMult) && modifierLuckMult > 0
    ? Math.min(5.0, Math.max(0.1, modifierLuckMult))
    : 1.0;

  // Non-overlapping cumulative probability roll from rarest to most common.
  // Sum of base probabilities is ~0.002457 (1 in 407); even at 5x max it is ~0.01228 (< 1).
  const r = Math.random();
  let acc = 0;
  for (const id of FISH_MODIFIER_ROLL_ORDER) {
    acc += FISH_MODIFIERS[id].baseProb * safeLuck;
    if (r < acc) return id;
  }
  return null;
}

const FISH_SPECIES = [
  // Home Pier
  { id: "pier_bluegill",    name: "Dockside Bluegill",  zone: "pier",  rarity: "common",    baseValue: 8,   minLen: 6,  maxLen: 12, weight: 42, bodyColor: "#4f8fc0", finColor: "#f2b84b", accentColor: "#24506e", shape: "round" },
  { id: "pier_crappie",     name: "Piling Crappie",     zone: "pier",  rarity: "common",    baseValue: 12,  minLen: 8,  maxLen: 15, weight: 30, bodyColor: "#b9c6a0", finColor: "#8fae6a", accentColor: "#4a5a3a", shape: "spotted" },
  { id: "pier_bullfrog",    name: "Cottage Bullfrog",   zone: "pier",  rarity: "uncommon",  baseValue: 24,  minLen: 5,  maxLen: 10, weight: 16, bodyColor: "#6fae4a", finColor: "#a6d36f", accentColor: "#2f5a22", shape: "round" },
  { id: "pier_koi",         name: "Lantern Pier Koi",   zone: "pier",  rarity: "rare",      baseValue: 65,  minLen: 14, maxLen: 26, weight: 9,  bodyColor: "#f28c38", finColor: "#fff1d6", accentColor: "#b4471f", shape: "spotted" },
  { id: "pier_golden_carp", name: "Golden Dock Carp",   zone: "pier",  rarity: "legendary", baseValue: 180, minLen: 22, maxLen: 38, weight: 3,  bodyColor: "#f6c445", finColor: "#ffe9a0", accentColor: "#a8741a", shape: "round" },

  // Misty Lake
  { id: "lake_perch",       name: "Mist Yellow Perch",  zone: "lake",  rarity: "common",    baseValue: 18,  minLen: 7,  maxLen: 14, weight: 40, bodyColor: "#d9b64a", finColor: "#e8742f", accentColor: "#5a4a1a", shape: "striped" },
  { id: "lake_trout",       name: "Rainbow Trout",      zone: "lake",  rarity: "common",    baseValue: 28,  minLen: 12, maxLen: 24, weight: 28, bodyColor: "#c9a0a0", finColor: "#e8c7a0", accentColor: "#5a3a4a", shape: "spotted" },
  { id: "lake_largemouth",  name: "Moss Largemouth",    zone: "lake",  rarity: "uncommon",  baseValue: 52,  minLen: 15, maxLen: 28, weight: 18, bodyColor: "#6a9a52", finColor: "#a3c47a", accentColor: "#2f4a28", shape: "sleek" },
  { id: "lake_walleye",     name: "Glass Walleye",      zone: "lake",  rarity: "rare",      baseValue: 125, minLen: 18, maxLen: 34, weight: 10, bodyColor: "#c8b45e", finColor: "#e7d98f", accentColor: "#5a4f22", shape: "sleek" },
  { id: "lake_muskie",      name: "Phantom Muskie",     zone: "lake",  rarity: "legendary", baseValue: 340, minLen: 30, maxLen: 52, weight: 4,  bodyColor: "#7aa08a", finColor: "#b5d0be", accentColor: "#2f4a3c", shape: "striped" },

  // Amber River
  { id: "river_dace",       name: "Current Dace",       zone: "river", rarity: "common",    baseValue: 36,  minLen: 6,  maxLen: 13, weight: 38, bodyColor: "#9fb8c8", finColor: "#d7e4ec", accentColor: "#4a6070", shape: "sleek" },
  { id: "river_smallmouth", name: "Amber Smallmouth",   zone: "river", rarity: "common",    baseValue: 54,  minLen: 12, maxLen: 22, weight: 28, bodyColor: "#a8864a", finColor: "#d0b070", accentColor: "#4a3a1a", shape: "striped" },
  { id: "river_catfish",    name: "Channel Whisker",    zone: "river", rarity: "uncommon",  baseValue: 95,  minLen: 18, maxLen: 36, weight: 19, bodyColor: "#7a7068", finColor: "#a89c90", accentColor: "#3a342f", shape: "whisker" },
  { id: "river_salmon",     name: "Copper Chinook",     zone: "river", rarity: "rare",      baseValue: 220, minLen: 24, maxLen: 42, weight: 11, bodyColor: "#e0775a", finColor: "#f2a58c", accentColor: "#7a2f22", shape: "sleek" },
  { id: "river_sturgeon",   name: "Ancient Sturgeon",   zone: "river", rarity: "legendary", baseValue: 620, minLen: 42, maxLen: 78, weight: 4,  bodyColor: "#6a7480", finColor: "#9aa6b2", accentColor: "#2f3640", shape: "sleek" },

  // Sunset Coast
  { id: "coast_mackerel",   name: "Tidal Mackerel",     zone: "coast", rarity: "common",    baseValue: 75,  minLen: 12, maxLen: 22, weight: 38, bodyColor: "#4a8aa8", finColor: "#9fd0e0", accentColor: "#1f4458", shape: "striped" },
  { id: "coast_flounder",   name: "Sandbar Flounder",   zone: "coast", rarity: "common",    baseValue: 110, minLen: 14, maxLen: 26, weight: 28, bodyColor: "#b89a6a", finColor: "#d8bf90", accentColor: "#5a4426", shape: "round" },
  { id: "coast_snapper",    name: "Coral Red Snapper",  zone: "coast", rarity: "uncommon",  baseValue: 190, minLen: 16, maxLen: 30, weight: 19, bodyColor: "#e0524a", finColor: "#f08a80", accentColor: "#7a1f1a", shape: "sleek" },
  { id: "coast_barracuda",  name: "Silver Barracuda",   zone: "coast", rarity: "rare",      baseValue: 430, minLen: 28, maxLen: 50, weight: 11, bodyColor: "#a8b8c4", finColor: "#d7e2ea", accentColor: "#44566a", shape: "sleek" },
  { id: "coast_manta",      name: "Sunset Manta Ray",   zone: "coast", rarity: "legendary", baseValue: 1150,minLen: 48, maxLen: 90, weight: 4,  bodyColor: "#d9763c", finColor: "#f6b27a", accentColor: "#7a3412", shape: "round" },

  // Deep Horizon
  { id: "ocean_tuna",       name: "Bluefin Runner",     zone: "ocean", rarity: "common",    baseValue: 150, minLen: 24, maxLen: 48, weight: 36, bodyColor: "#3a68b0", finColor: "#8fb4e8", accentColor: "#16305a", shape: "sleek" },
  { id: "ocean_swordfish",  name: "Horizon Swordfish",  zone: "ocean", rarity: "uncommon",  baseValue: 320, minLen: 40, maxLen: 75, weight: 26, bodyColor: "#5a7aa0", finColor: "#a8c0dc", accentColor: "#223a58", shape: "sleek" },
  { id: "ocean_angler",     name: "Abyssal Lantern",    zone: "ocean", rarity: "rare",      baseValue: 760, minLen: 14, maxLen: 28, weight: 18, bodyColor: "#4a3a68", finColor: "#c8a0f0", accentColor: "#1c1430", shape: "round" },
  { id: "ocean_marlin",     name: "Cobalt Blue Marlin",zone: "ocean", rarity: "rare",      baseValue: 980, minLen: 55, maxLen: 105,weight: 13, bodyColor: "#2f7fd0", finColor: "#8fd0f6", accentColor: "#123e72", shape: "striped" },
  { id: "ocean_leviathan",  name: "Leviathan Eel",     zone: "ocean", rarity: "legendary", baseValue: 2600,minLen: 80, maxLen: 140,weight: 7,  bodyColor: "#3a8a74", finColor: "#7fd0b4", accentColor: "#124a3a", shape: "eel" }
];

function getFishById(id) {
  return FISH_SPECIES.find((f) => f.id === id) || FISH_SPECIES[0];
}

function getFishByZone(zoneId) {
  return FISH_SPECIES.filter((f) => f.zone === zoneId);
}

function rollFishCatch(
  zoneId,
  castQualityMult = 1.0,
  rareBoostMult = 1.0,
  shinyBoostMult = 1.0,
  modifierLuckMult = 1.0,
  rollOpts = {}
) {
  const resolvedZoneId = typeof normalizeZoneId === "function" ? normalizeZoneId(zoneId) : zoneId;
  let pool = getFishByZone(resolvedZoneId);
  if (!pool || pool.length === 0) {
    pool = getFishByZone(FISHING_ZONES[0].id);
  }
  if (!pool || pool.length === 0) return null;

  const safeCastMult = Number.isFinite(castQualityMult) && castQualityMult > 0 ? castQualityMult : 1.0;
  const safeRareMult = Number.isFinite(rareBoostMult) && rareBoostMult > 0 ? rareBoostMult : 1.0;
  const safeShinyMult = Number.isFinite(shinyBoostMult) && shinyBoostMult > 0 ? shinyBoostMult : 1.0;
  const safeModLuck = Number.isFinite(modifierLuckMult) && modifierLuckMult > 0 ? modifierLuckMult : 1.0;

  const weighted = pool.map((fish) => {
    const isHigherRarity = fish.rarity !== "common";
    const qualityFactor = isHigherRarity ? (1 + (safeCastMult - 1) * 0.65) * safeRareMult : 1.0;
    return {
      fish,
      w: Math.max(0.25, fish.weight * qualityFactor)
    };
  });

  const totalWeight = weighted.reduce((acc, item) => acc + item.w, 0);
  let pick = Math.random() * totalWeight;
  let chosen = weighted[weighted.length - 1].fish;

  for (const item of weighted) {
    pick -= item.w;
    if (pick <= 0) {
      chosen = item.fish;
      break;
    }
  }

  const baseLengthIn = chosen.minLen + Math.random() * (chosen.maxLen - chosen.minLen);
  const sizeRatio = (baseLengthIn - chosen.minLen) / Math.max(1, chosen.maxLen - chosen.minLen);
  const isShiny = typeof rollOpts.forceShiny === "boolean"
    ? rollOpts.forceShiny
    : Math.random() < Math.min(0.45, 0.04 * safeShinyMult);

  const modifier = rollOpts.forceModifier !== undefined
    ? (FISH_MODIFIERS[rollOpts.forceModifier] ? rollOpts.forceModifier : null)
    : rollFishModifier(safeModLuck, { consumeForced: rollOpts.consumeForced !== false });
  const modInfo = getFishModifierInfo(modifier);
  const lengthIn = Number((baseLengthIn * (modInfo ? modInfo.lengthMult : 1.0)).toFixed(1));

  const zoneObj = getZoneById(resolvedZoneId);
  const rarityBonus = (RARITY_CONFIG[chosen.rarity] && RARITY_CONFIG[chosen.rarity].rarityBonus) || 0;
  const rawValue =
    chosen.baseValue *
    zoneObj.valueMult *
    (0.85 + sizeRatio * 0.55) *
    (1 + rarityBonus) *
    safeCastMult *
    (isShiny ? 2.25 : 1.0) *
    (modInfo ? modInfo.valueMult : 1.0);

  return {
    species: chosen,
    lengthIn,
    isShiny,
    modifier,
    value: Math.max(1, Math.round(rawValue * 100) / 100)
  };
}

function buildVectorFishSvg(species, { shiny = false, modifier = null, size = 64, silhouette = false } = {}) {
  const cleanMod = !silhouette && modifier && FISH_MODIFIERS[modifier] ? modifier : null;
  if (typeof buildSpeciesFishSvg === "function") {
    const custom = buildSpeciesFishSvg(species, { shiny, modifier: cleanMod, size, silhouette });
    if (custom) return custom;
  }

  const body = shiny ? "#ffd166" : (species.bodyColor || "#4ea8de");
  const fin = shiny ? "#fff3b0" : (species.finColor || "#ffd166");
  const accent = shiny ? "#ff9f1c" : (species.accentColor || "#2b5876");
  const shape = species.shape || "sleek";

  let stripes = "";
  if (shape === "striped") {
    stripes = `<path d="M44 21 L40 43 M55 20 L52 44 M66 22 L64 42" stroke="${accent}" stroke-width="3.2" stroke-linecap="round"/>`;
  } else if (shape === "spotted") {
    stripes = `<circle cx="45" cy="28" r="2.6" fill="${accent}"/><circle cx="55" cy="35" r="2.8" fill="${accent}"/><circle cx="64" cy="27" r="2.4" fill="${accent}"/><circle cx="68" cy="36" r="2.2" fill="${accent}"/>`;
  } else if (shape === "whisker") {
    stripes = `<path d="M25 34 Q14 31 10 35 M25 37 Q15 39 11 43" stroke="${fin}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  } else if (shape === "eel") {
    stripes = `<path d="M24 32 Q46 22 68 32 T106 32" stroke="${accent}" stroke-width="2.5" fill="none"/>`;
  }

  const bodyPath = shape === "round"
    ? "M24 32 Q42 15 74 22 Q88 26 92 32 Q88 38 74 42 Q42 49 24 32 Z"
    : shape === "eel"
      ? "M22 32 Q38 24 58 30 T96 32 Q104 33 108 32 Q102 38 92 36 T54 34 Q36 39 22 32 Z"
      : "M22 32 Q40 18 76 23 Q89 26 94 32 Q89 38 76 41 Q40 46 22 32 Z";

  const tailPath = shape === "round"
    ? "M90 32 L106 21 L102 32 L106 43 Z"
    : "M92 32 L109 20 L104 32 L109 44 Z";

  const dorsalPath = shape === "eel"
    ? "M36 27 Q56 18 82 28"
    : "M46 21 Q58 10 70 22";

  const modInfo = getFishModifierInfo(cleanMod);
  const glowColor = modInfo ? modInfo.color : "#ffd166";
  const glowFilter = (shiny || modInfo)
    ? `<defs><filter id="g-${species.id}-${cleanMod || "s"}" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="0" stdDeviation="3" flood-color="${glowColor}" flood-opacity="0.9"/></filter></defs>`
    : "";

  const filterAttr = (shiny || modInfo) ? ` filter="url(#g-${species.id}-${cleanMod || "s"})"` : "";

  return `<svg viewBox="0 0 120 68" width="${size}" height="${Math.round((size * 68) / 120)}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${glowFilter}<g${filterAttr}><path d="${tailPath}" fill="${fin}" stroke="${accent}" stroke-width="1.8" stroke-linejoin="round"/><path d="${dorsalPath}" fill="${fin}" stroke="${accent}" stroke-width="1.6" stroke-linejoin="round"/><path d="${bodyPath}" fill="${body}" stroke="${accent}" stroke-width="2" stroke-linejoin="round"/>${stripes}<path d="M52 35 Q60 44 68 35" fill="${fin}" stroke="${accent}" stroke-width="1.5"/><circle cx="34" cy="29" r="3.4" fill="#ffffff"/><circle cx="33.3" cy="29" r="1.8" fill="#101820"/></g></svg>`;
}

const _vectorFishCanvasCache = {};

function getFishImageSync(species, isShiny = false, modifier = null) {
  if (!species) return null;
  const cleanMod = modifier && FISH_MODIFIERS[modifier] ? modifier : "";
  const key = `${species.id}:${isShiny ? 1 : 0}:${cleanMod}`;
  if (_vectorFishCanvasCache[key]) return _vectorFishCanvasCache[key];

  const svgStr = buildVectorFishSvg(species, { shiny: Boolean(isShiny), modifier: cleanMod || null, size: 160 });
  const img = new Image();
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgStr);
  _vectorFishCanvasCache[key] = img;
  return img;
}

function preloadAllFishImages() {
  for (const sp of FISH_SPECIES) {
    getFishImageSync(sp, false);
  }
}

const _vectorFishDataUrlCache = {};

function getFishArtDataUrl(species, { shiny = false, modifier = null, silhouette = false } = {}) {
  const sp = species || FISH_SPECIES[0];
  const isShiny = Boolean(shiny && !silhouette);
  const cleanMod = !silhouette && modifier && FISH_MODIFIERS[modifier] ? modifier : "";
  const key = `${sp.id}:${isShiny ? 1 : 0}:${cleanMod}:${silhouette ? 1 : 0}`;
  if (_vectorFishDataUrlCache[key]) return _vectorFishDataUrlCache[key];
  const svgStr = buildVectorFishSvg(sp, { shiny: isShiny, modifier: cleanMod || null, size: 120, silhouette: Boolean(silhouette) });
  const url = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgStr);
  _vectorFishDataUrlCache[key] = url;
  return url;
}

function createFishArtElement(species, { shiny = false, modifier = null, size = 64, silhouette = false, useImg = false } = {}) {
  const cleanMod = !silhouette && modifier && FISH_MODIFIERS[modifier] ? modifier : null;
  const wrap = document.createElement("div");
  wrap.className =
    "fish-art-slot" +
    (shiny && !silhouette ? " is-shiny" : "") +
    (cleanMod ? ` is-modified mod-${cleanMod}` : "") +
    (silhouette ? " is-silhouette" : "");
  const sp = species || FISH_SPECIES[0];
  if (useImg) {
    const img = document.createElement("img");
    img.src = getFishArtDataUrl(sp, { shiny, modifier: cleanMod, silhouette });
    img.alt = "";
    img.decoding = "async";
    img.draggable = false;
    img.width = Math.round(size);
    img.height = Math.round((size * 68) / 120);
    img.style.display = "block";
    wrap.appendChild(img);
    return wrap;
  }
  wrap.innerHTML = buildVectorFishSvg(sp, { shiny: shiny && !silhouette, modifier: cleanMod, size, silhouette });
  return wrap;
}
