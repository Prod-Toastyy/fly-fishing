/* fish-data.js — Species Catalog, Catch Roll Logic & Art Helper */

const RARITY_CONFIG = {
  common:    { label: "Common",    color: "#cbd5e1", rarityBonus: 0.00 },
  uncommon:  { label: "Uncommon",  color: "#7bd389", rarityBonus: 0.12 },
  rare:      { label: "Rare",      color: "#63b3ed", rarityBonus: 0.28 },
  legendary: { label: "Legendary", color: "#f6bd60", rarityBonus: 0.50 }
};

const FISH_SPECIES = [
  // Calm Pond
  { id: "pond_bluegill",    name: "Sunlit Bluegill",    zone: "pond",  rarity: "common",    baseValue: 8,   minLen: 6,  maxLen: 12, weight: 42, emoji: "🐟" },
  { id: "pond_crappie",     name: "Speckled Crappie",   zone: "pond",  rarity: "common",    baseValue: 12,  minLen: 8,  maxLen: 15, weight: 30, emoji: "🐠" },
  { id: "pond_bullfrog",    name: "Lilypad Bullfrog",   zone: "pond",  rarity: "uncommon",  baseValue: 24,  minLen: 5,  maxLen: 10, weight: 16, emoji: "🐸" },
  { id: "pond_koi",         name: "Dusk Lantern Koi",   zone: "pond",  rarity: "rare",      baseValue: 65,  minLen: 14, maxLen: 26, weight: 9,  emoji: "🎏" },
  { id: "pond_golden_carp", name: "Mirror Golden Carp", zone: "pond",  rarity: "legendary", baseValue: 180, minLen: 22, maxLen: 38, weight: 3,  emoji: "👑" },

  // Misty Lake
  { id: "lake_perch",       name: "Mist Yellow Perch",  zone: "lake",  rarity: "common",    baseValue: 18,  minLen: 7,  maxLen: 14, weight: 40, emoji: "🐡" },
  { id: "lake_trout",       name: "Rainbow Trout",      zone: "lake",  rarity: "common",    baseValue: 28,  minLen: 12, maxLen: 24, weight: 28, emoji: "🐟" },
  { id: "lake_largemouth",  name: "Moss Largemouth",    zone: "lake",  rarity: "uncommon",  baseValue: 52,  minLen: 15, maxLen: 28, weight: 18, emoji: "🎣" },
  { id: "lake_walleye",     name: "Glass Walleye",      zone: "lake",  rarity: "rare",      baseValue: 125, minLen: 18, maxLen: 34, weight: 10, emoji: "🦈" },
  { id: "lake_muskie",      name: "Phantom Muskie",     zone: "lake",  rarity: "legendary", baseValue: 340, minLen: 30, maxLen: 52, weight: 4,  emoji: "🐉" },

  // Amber River
  { id: "river_dace",       name: "Current Dace",       zone: "river", rarity: "common",    baseValue: 36,  minLen: 6,  maxLen: 13, weight: 38, emoji: "🐟" },
  { id: "river_smallmouth", name: "Amber Smallmouth",   zone: "river", rarity: "common",    baseValue: 54,  minLen: 12, maxLen: 22, weight: 28, emoji: "🐠" },
  { id: "river_catfish",    name: "Channel Whisker",    zone: "river", rarity: "uncommon",  baseValue: 95,  minLen: 18, maxLen: 36, weight: 19, emoji: "🐡" },
  { id: "river_salmon",     name: "Copper Chinook",     zone: "river", rarity: "rare",      baseValue: 220, minLen: 24, maxLen: 42, weight: 11, emoji: "🍣" },
  { id: "river_sturgeon",   name: "Ancient Sturgeon",   zone: "river", rarity: "legendary", baseValue: 620, minLen: 42, maxLen: 78, weight: 4,  emoji: "🐋" },

  // Sunset Coast
  { id: "coast_mackerel",   name: "Tidal Mackerel",     zone: "coast", rarity: "common",    baseValue: 75,  minLen: 12, maxLen: 22, weight: 38, emoji: "🐟" },
  { id: "coast_flounder",   name: "Sandbar Flounder",   zone: "coast", rarity: "common",    baseValue: 110, minLen: 14, maxLen: 26, weight: 28, emoji: "🐠" },
  { id: "coast_snapper",    name: "Coral Red Snapper",  zone: "coast", rarity: "uncommon",  baseValue: 190, minLen: 16, maxLen: 30, weight: 19, emoji: "🐡" },
  { id: "coast_barracuda",  name: "Silver Barracuda",   zone: "coast", rarity: "rare",      baseValue: 430, minLen: 28, maxLen: 50, weight: 11, emoji: "🦈" },
  { id: "coast_manta",      name: "Sunset Manta Ray",   zone: "coast", rarity: "legendary", baseValue: 1150,minLen: 48, maxLen: 90, weight: 4,  emoji: "🪸" },

  // Deep Horizon
  { id: "ocean_tuna",       name: "Bluefin Runner",     zone: "ocean", rarity: "common",    baseValue: 150, minLen: 24, maxLen: 48, weight: 36, emoji: "🐟" },
  { id: "ocean_swordfish",  name: "Horizon Swordfish",  zone: "ocean", rarity: "uncommon",  baseValue: 320, minLen: 40, maxLen: 75, weight: 26, emoji: "🗡️" },
  { id: "ocean_angler",     name: "Abyssal Lantern",    zone: "ocean", rarity: "rare",      baseValue: 760, minLen: 14, maxLen: 28, weight: 18, emoji: "🏮" },
  { id: "ocean_marlin",     name: "Cobalt Blue Marlin",zone: "ocean", rarity: "rare",      baseValue: 980, minLen: 55, maxLen: 105,weight: 13, emoji: "🐬" },
  { id: "ocean_leviathan",  name: "Leviathan Eel",     zone: "ocean", rarity: "legendary", baseValue: 2600,minLen: 80, maxLen: 140,weight: 7,  emoji: "🌊" }
];

function getFishById(id) {
  return FISH_SPECIES.find((f) => f.id === id) || FISH_SPECIES[0];
}

function getFishByZone(zoneId) {
  return FISH_SPECIES.filter((f) => f.zone === zoneId);
}

/**
 * Rolls a fish for the active zone.
 * castQualityMult boosts higher rarities slightly (e.g. green band > yellow > orange > red).
 */
function rollFishCatch(zoneId, castQualityMult = 1.0, rareBoostMult = 1.0, shinyBoostMult = 1.0) {
  const pool = getFishByZone(zoneId);
  const weighted = pool.map((fish) => {
    const rarityObj = RARITY_CONFIG[fish.rarity] || RARITY_CONFIG.common;
    const isHigherRarity = fish.rarity !== "common";
    const qualityFactor = isHigherRarity ? (1 + (castQualityMult - 1) * 0.65) * rareBoostMult : 1.0;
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

  const lengthIn = Number((chosen.minLen + Math.random() * (chosen.maxLen - chosen.minLen)).toFixed(1));
  const sizeRatio = (lengthIn - chosen.minLen) / Math.max(1, chosen.maxLen - chosen.minLen);
  const isShiny = Math.random() < Math.min(0.45, 0.04 * shinyBoostMult);

  const zoneObj = getZoneById(zoneId);
  const rarityBonus = (RARITY_CONFIG[chosen.rarity] && RARITY_CONFIG[chosen.rarity].rarityBonus) || 0;
  const rawValue =
    chosen.baseValue *
    zoneObj.valueMult *
    (0.85 + sizeRatio * 0.55) *
    (1 + rarityBonus) *
    castQualityMult *
    (isShiny ? 2.25 : 1.0);

  return {
    species: chosen,
    lengthIn,
    isShiny,
    value: Math.max(1, Math.round(rawValue * 100) / 100)
  };
}

/* ------------------------------------------------------------------
 * Fish art loader
 * Looks in img/fish/ for <species_id>.png (and a few alternate names/extensions).
 * If your files are named differently, map them here:
 *   const FISH_IMAGE_OVERRIDES = { pond_bluegill: "bluegill.png", lake_trout: "trout.webp" };
 * Open the browser console (F12) once: it logs exactly which species had no image.
 * ------------------------------------------------------------------ */
const FISH_IMAGE_OVERRIDES = {};

const FISH_IMG_CACHE = {};   // species id -> HTMLImageElement | null (null = none found)
const FISH_IMG_PENDING = {}; // species id -> Promise

function fishImageCandidates(species) {
  const id = species.id;
  const short = id.replace(/^[a-z]+_/, "");
  const slug = species.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
  const names = [];
  const add = (n) => { if (n && !names.includes(n)) names.push(n); };
  add(id);
  add(short);
  add(id.replace(/_/g, "-"));
  add(slug);
  const exts = ["png", "webp", "jpg", "jpeg"];
  const list = [];
  if (FISH_IMAGE_OVERRIDES[id]) list.push(`img/fish/${FISH_IMAGE_OVERRIDES[id]}`);
  for (const n of names) for (const e of exts) list.push(`img/fish/${n}.${e}`);
  return list;
}

function loadFishImage(species) {
  if (Object.prototype.hasOwnProperty.call(FISH_IMG_CACHE, species.id)) {
    return Promise.resolve(FISH_IMG_CACHE[species.id]);
  }
  if (FISH_IMG_PENDING[species.id]) return FISH_IMG_PENDING[species.id];

  const candidates = fishImageCandidates(species);
  FISH_IMG_PENDING[species.id] = new Promise((resolve) => {
    const tryAt = (i) => {
      if (i >= candidates.length) {
        FISH_IMG_CACHE[species.id] = null;
        console.warn(`[fish art] No image found for "${species.id}". Tried e.g. ${candidates[0]}`);
        resolve(null);
        return;
      }
      const img = new Image();
      img.onload = () => { FISH_IMG_CACHE[species.id] = img; resolve(img); };
      img.onerror = () => tryAt(i + 1);
      img.src = candidates[i];
    };
    tryAt(0);
  });
  return FISH_IMG_PENDING[species.id];
}

function getFishImageSync(species) {
  return FISH_IMG_CACHE[species.id] || null;
}

function preloadAllFishImages() {
  return Promise.all(FISH_SPECIES.map((f) => loadFishImage(f)));
}

/**
 * Renders the fish PNG when available, automatically falling back to emoji.
 * options: { silhouette, shiny, size (px) }
 */
function createFishArtElement(species, options = {}) {
  const { silhouette = false, shiny = false, size = 0 } = options;
  const wrap = document.createElement("div");
  wrap.className = "fish-art-slot" + (silhouette ? " is-silhouette" : "");
  if (size) {
    wrap.style.width = `${size}px`;
    wrap.style.height = `${size}px`;
    wrap.style.fontSize = `${Math.round(size * 0.6)}px`;
    wrap.style.margin = "0";
  }

  const glow = "hue-rotate(55deg) drop-shadow(0 0 8px rgba(246,189,96,0.85))";

  const emojiFallback = document.createElement("span");
  emojiFallback.textContent = species.emoji;
  if (shiny && !silhouette) emojiFallback.style.filter = glow;
  wrap.appendChild(emojiFallback);

  loadFishImage(species).then((loaded) => {
    if (!loaded) return;
    const img = document.createElement("img");
    img.src = loaded.src;
    img.alt = species.name;
    if (shiny && !silhouette) img.style.filter = glow;
    emojiFallback.remove();
    wrap.appendChild(img);
  });

  return wrap;
}
