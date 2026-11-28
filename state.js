/* state.js — GameState, Upgrade Catalog, Save/Load & Offline Progress */

const SAVE_KEY = "flyfishing_save_v1";

const UPGRADE_CATALOG = [
  // Row 1: Tackle & Bait
  {
    id: "rod_tier",
    row: "tackle",
    name: "Fiberglass Rod",
    desc: "Increases catch value and improves base cast responsiveness.",
    baseCost: 15,
    costMult: 1.58,
    maxLevel: 50,
    effectLabel: (lvl) => `+${(lvl * 12).toFixed(0)}% catch value`
  },
  {
    id: "reel_tier",
    row: "tackle",
    name: "Smooth Drag Reel",
    desc: "Reels in catches faster and adds a small bonus to fish length.",
    baseCost: 25,
    costMult: 1.62,
    maxLevel: 50,
    effectLabel: (lvl) => `+${(lvl * 4).toFixed(0)}% size & reel speed`
  },
  {
    id: "bait_pack_25",
    row: "tackle",
    name: "Bait Tin (+25)",
    desc: "Adds 25 bait charges. Active casts & auto-anglers consume bait for bonus value.",
    baseCost: 10,
    costMult: 1.18,
    maxLevel: 9999,
    isConsumable: true,
    baitGain: 25,
    effectLabel: () => "+25 bait charges"
  },
  {
    id: "bait_bucket_100",
    row: "tackle",
    name: "Livewell Bucket (+100)",
    desc: "Bulk bait restock for longer idle stretches and multi-boat runs.",
    baseCost: 36,
    costMult: 1.24,
    maxLevel: 9999,
    isConsumable: true,
    baitGain: 100,
    effectLabel: () => "+100 bait charges"
  },

  // Row 2: Cooler & Vessel
  {
    id: "cooler_tier",
    row: "vessel",
    name: "Insulated Cooler",
    desc: "Expands cooler capacity so you can stack bigger hauls before selling.",
    baseCost: 30,
    costMult: 1.55,
    maxLevel: 60,
    effectLabel: (lvl) => `${getCoolerCapacity(lvl)} fish capacity`
  },
  {
    id: "boat_upgrade",
    row: "vessel",
    name: "Hull & Motor Upgrade",
    desc: "Advances your Boat Tier to unlock new zones and faster bite rates.",
    baseCost: 120,
    costMult: 3.4,
    maxLevel: BOAT_TIERS.length,
    isBoatTier: true,
    effectLabel: (lvl) => `Tier ${lvl}: ${getBoatByTier(lvl).name}`
  },

  // Row 3: Melvor-Style Auto-Anglers & Traps
  {
    id: "bobber_buddy",
    row: "idle",
    name: "Lazy Bobber Line",
    desc: "An extra rigged line that periodically lands fish on its own.",
    baseCost: 45,
    costMult: 1.52,
    maxLevel: 50,
    effectLabel: (lvl) => `${(lvl * 0.25).toFixed(2)} fish/sec`
  },
  {
    id: "wire_trap",
    row: "idle",
    name: "Woven Fish Trap",
    desc: "Sits near the hull collecting steady catches even while you step away.",
    baseCost: 140,
    costMult: 1.6,
    maxLevel: 50,
    effectLabel: (lvl) => `${(lvl * 0.45).toFixed(2)} fish/sec`
  },
  {
    id: "deckhand_crew",
    row: "idle",
    name: "Cozy Deckhand",
    desc: "Helps haul and prep catches, boosting passive yield and cooler sell value.",
    baseCost: 380,
    costMult: 1.68,
    maxLevel: 40,
    effectLabel: (lvl) => `+${(lvl * 8).toFixed(0)}% passive & sell value`
  },

  // Row 4: Cast Timing Dial Tuning & R&D
  {
    id: "green_band_tune",
    row: "tuning",
    name: "Balanced Fly Weight",
    desc: "Widens the sweet green sliver on the cast timing arc.",
    baseCost: 50,
    costMult: 1.65,
    maxLevel: 20,
    effectLabel: (lvl) => `+${(lvl * 1.4).toFixed(1)}° green arc`
  },
  {
    id: "needle_tempo",
    row: "tuning",
    name: "Crisp Wrist Snap",
    desc: "Increases needle sweep speed—start slow and friendly, then pick up tempo.",
    baseCost: 65,
    costMult: 1.55,
    maxLevel: 20,
    effectLabel: (lvl) => `${(1 + lvl * 0.08).toFixed(2)}x sweep speed`
  },
  {
    id: "lure_craft",
    row: "tuning",
    name: "Hand-Tied Sparkle Fly",
    desc: "Raises odds of Uncommon, Rare, Legendary, and Shiny catches.",
    baseCost: 110,
    costMult: 1.72,
    maxLevel: 25,
    effectLabel: (lvl) => `+${(lvl * 10).toFixed(0)}% rare & shiny odds`
  }
];

function getCoolerCapacity(coolerLevel = 0) {
  return 15 + coolerLevel * 10;
}

function createDefaultState() {
  const upgrades = {};
  for (const u of UPGRADE_CATALOG) {
    upgrades[u.id] = u.id === "boat_upgrade" ? 1 : 0;
  }

  const book = {};
  for (const f of FISH_SPECIES) {
    book[f.id] = {
      caughtCount: 0,
      bestLen: 0,
      shinyCount: 0,
      firstCaughtAt: null
    };
  }

  return {
    version: 1,
    cash: 0,
    bait: 25,
    pearls: 0,
    totalCaughtRun: 0,
    totalCaughtAllTime: 0,
    unlockedZones: ["pond"],
    currentZone: "pond",
    cooler: [], // Array of { id, name, value, lengthIn, isShiny, rarity, emoji }
    upgrades,
    book,
    options: {
      musicVol: 0.35,
      sfxVol: 0.65,
      autoSellWhenFull: false,
      muted: false
    },
    lastSavedAt: Date.now()
  };
}

let GameState = createDefaultState();

function getUpgradeLevel(id) {
  return Number(GameState.upgrades[id] || 0);
}

function getUpgradeCost(def) {
  const lvl = getUpgradeLevel(def.id);
  if (def.isBoatTier) {
    const nextBoat = getBoatByTier(lvl + 1);
    return nextBoat ? nextBoat.baseCost : Infinity;
  }
  return Math.max(1, Math.round(def.baseCost * Math.pow(def.costMult, lvl)));
}

function getSellPriceForUpgrade(def) {
  if (def.isConsumable || def.isBoatTier) return 0;
  const lvl = getUpgradeLevel(def.id);
  if (lvl <= 0) return 0;
  const prevDef = { ...def };
  GameState.upgrades[def.id] = lvl - 1;
  const prevCost = getUpgradeCost(prevDef);
  GameState.upgrades[def.id] = lvl;
  return Math.max(1, Math.round(prevCost * 0.5));
}

function getPassiveFishPerSec() {
  const bobbers = getUpgradeLevel("bobber_buddy") * 0.25;
  const traps = getUpgradeLevel("wire_trap") * 0.45;
  const crewMult = 1 + getUpgradeLevel("deckhand_crew") * 0.08;
  return (bobbers + traps) * crewMult;
}

function saveGameToLocal() {
  GameState.lastSavedAt = Date.now();
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(GameState));
  } catch (err) {
    console.warn("Local save skipped:", err);
  }
}

function loadGameFromLocal() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    return applyLoadedState(JSON.parse(raw));
  } catch (err) {
    console.warn("Failed to load save:", err);
    return false;
  }
}

function applyLoadedState(parsed) {
  if (!parsed || typeof parsed !== "object") return false;
  const fresh = createDefaultState();

  GameState = {
    ...fresh,
    ...parsed,
    upgrades: { ...fresh.upgrades, ...(parsed.upgrades || {}) },
    options: { ...fresh.options, ...(parsed.options || {}) },
    cooler: Array.isArray(parsed.cooler) ? parsed.cooler : []
  };

  for (const f of FISH_SPECIES) {
    const savedEntry = parsed.book && parsed.book[f.id];
    GameState.book[f.id] = {
      ...fresh.book[f.id],
      ...(savedEntry || {})
    };
  }

  if (!Array.isArray(GameState.unlockedZones) || GameState.unlockedZones.length === 0) {
    GameState.unlockedZones = ["pond"];
  }
  if (!getZoneById(GameState.currentZone)) {
    GameState.currentZone = "pond";
  }

  return true;
}

function computeOfflineProgress() {
  const now = Date.now();
  const elapsedSec = Math.max(0, Math.min(28800, (now - (GameState.lastSavedAt || now)) / 1000));
  const rate = getPassiveFishPerSec();
  if (elapsedSec < 5 || rate <= 0) return 0;

  const cap = getCoolerCapacity(getUpgradeLevel("cooler_tier"));
  const freeSpace = Math.max(0, cap - GameState.cooler.length);
  const potential = Math.min(freeSpace, Math.floor(elapsedSec * rate * 0.65));

  let added = 0;
  for (let i = 0; i < potential; i++) {
    if (GameState.bait > 0) {
      GameState.bait -= 1;
    }
    const roll = rollFishCatch(
      GameState.currentZone,
      0.95,
      1 + getUpgradeLevel("lure_craft") * 0.1,
      1 + getUpgradeLevel("lure_craft") * 0.1
    );
    GameState.cooler.push({
      id: roll.species.id,
      name: roll.species.name,
      value: roll.value,
      lengthIn: roll.lengthIn,
      isShiny: roll.isShiny,
      rarity: roll.species.rarity,
      emoji: roll.species.emoji
    });
    GameState.totalCaughtRun += 1;
    GameState.totalCaughtAllTime += 1;
    recordFishInBook(roll);
    added += 1;
  }

  return added;
}

function recordFishInBook(roll) {
  const entry = GameState.book[roll.species.id];
  if (!entry) return;
  if (!entry.firstCaughtAt) {
    entry.firstCaughtAt = new Date().toISOString().slice(0, 10);
  }
  entry.caughtCount += 1;
  if (roll.lengthIn > entry.bestLen) {
    entry.bestLen = roll.lengthIn;
  }
  if (roll.isShiny) {
    entry.shinyCount += 1;
  }
}