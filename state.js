const SAVE_KEY = "flyfishing_save_v2";
const MAX_ANGLER_LEVEL = 100;

const POLE_CATALOG = [
  {
    id: "pole_cane",
    category: "poles",
    name: "Cane Starter Pole",
    desc: "Simple bamboo cane rod for learning the cast arc.",
    cost: 0,
    reqLevel: 1,
    valueMult: 1.0,
    biteSpeedMult: 1.0,
    greenStart: 0.72,
    greenWidth: 0.14,
    sweepSpeed: 0.85,
    reqResearch: null
  },
  {
    id: "pole_fiberglass",
    category: "poles",
    name: "Fiberglass Caster",
    desc: "Livelier flex with a wider sweet spot and brisker sweep.",
    cost: 200,
    reqLevel: 6,
    valueMult: 1.25,
    biteSpeedMult: 1.12,
    greenStart: 0.69,
    greenWidth: 0.16,
    sweepSpeed: 0.94,
    reqResearch: null
  },
  {
    id: "pole_graphite",
    category: "poles",
    name: "Graphite Pro Rod",
    desc: "Crisp graphite blank with a generous green band and fast snap.",
    cost: 16000,
    reqLevel: 25,
    valueMult: 1.65,
    biteSpeedMult: 1.25,
    greenStart: 0.67,
    greenWidth: 0.19,
    sweepSpeed: 1.04,
    reqResearch: "res_carbon_tackle"
  },
  {
    id: "pole_riverborn",
    category: "poles",
    name: "Riverborn Carbon Rod",
    desc: "Balanced medium-heavy rod built for fast currents and big river fights.",
    cost: 140000,
    reqLevel: 45,
    valueMult: 2.15,
    biteSpeedMult: 1.4,
    greenStart: 0.65,
    greenWidth: 0.21,
    sweepSpeed: 1.12,
    reqResearch: "res_current_mastery"
  },
  {
    id: "pole_tidebreaker",
    category: "poles",
    name: "Tidebreaker Custom",
    desc: "High-end coastal & offshore rod built for big payouts and tight timing.",
    cost: 1100000,
    reqLevel: 65,
    valueMult: 2.85,
    biteSpeedMult: 1.55,
    greenStart: 0.63,
    greenWidth: 0.23,
    sweepSpeed: 1.2,
    reqResearch: "res_offshore_gear"
  },
  {
    id: "pole_abyssal",
    category: "poles",
    name: "Abyssal Sovereign Rod",
    desc: "Masterwork deep-sea rod engineered for leviathans and trophy hauls.",
    cost: 6800000,
    reqLevel: 82,
    valueMult: 3.9,
    biteSpeedMult: 1.75,
    greenStart: 0.61,
    greenWidth: 0.25,
    sweepSpeed: 1.26,
    reqResearch: "res_pelagic_fleet"
  }
];

const BAIT_CATALOG = [
  {
    id: "bait_tin_25",
    category: "baits",
    name: "Bait Tin (+25)",
    desc: "Adds 25 bait charges for active casts and net runs.",
    cost: 15,
    reqLevel: 1,
    baitGain: 25,
    valueBonus: 1.15,
    rareMult: 1.0,
    reqResearch: null
  },
  {
    id: "bait_bucket_100",
    category: "baits",
    name: "Livewell Bucket (+100)",
    desc: "Bulk bait restock for longer sessions and net hauling.",
    cost: 85,
    reqLevel: 15,
    baitGain: 100,
    valueBonus: 1.22,
    rareMult: 1.12,
    reqResearch: "res_bait_chum"
  },
  {
    id: "bait_lure_pack",
    category: "baits",
    name: "Sparkle Spoon Pack (+50)",
    desc: "50 flash lures that boost catch value and rare/shiny odds.",
    cost: 320,
    reqLevel: 15,
    baitGain: 50,
    valueBonus: 1.38,
    rareMult: 1.38,
    reqResearch: "res_bait_chum"
  },
  {
    id: "bait_prism_jig",
    category: "baits",
    name: "Prism Jig Kit (+75)",
    desc: "Deepwater holographic jigs with massive rare & shiny attraction.",
    cost: 2400,
    reqLevel: 55,
    baitGain: 75,
    valueBonus: 1.65,
    rareMult: 1.65,
    reqResearch: "res_sonar_telemetry"
  }
];

const DOCK_CATALOG = [
  {
    id: "dock_lantern",
    category: "docks",
    name: "Pier Lantern & Stringers",
    desc: "Adds +10 cooler space and keeps catches fresh longer.",
    cost: 260,
    reqLevel: 8,
    coolerBonus: 10,
    sellMult: 1.0,
    reqResearch: null
  },
  {
    id: "dock_fish_house",
    category: "docks",
    name: "Dockside Ice Chest",
    desc: "Adds +20 cooler capacity and +10% cooler sale value.",
    cost: 26000,
    reqLevel: 35,
    coolerBonus: 20,
    sellMult: 1.1,
    reqResearch: "res_dock_expansion"
  },
  {
    id: "dock_marina_cold",
    category: "docks",
    name: "Marina Cold Storage",
    desc: "Adds +30 cooler capacity and +12% cooler sale value.",
    cost: 280000,
    reqLevel: 55,
    coolerBonus: 30,
    sellMult: 1.12,
    reqResearch: "res_sonar_telemetry"
  },
  {
    id: "dock_market_slip",
    category: "docks",
    name: "Angler's Market Slip",
    desc: "Adds +40 cooler capacity and +15% cooler sale value.",
    cost: 1600000,
    reqLevel: 68,
    coolerBonus: 40,
    sellMult: 1.15,
    reqResearch: "res_offshore_gear"
  },
  {
    id: "dock_cannery",
    category: "docks",
    name: "Deepwater Export Cannery",
    desc: "Adds +60 cooler capacity and +20% cooler sale value.",
    cost: 9500000,
    reqLevel: 84,
    coolerBonus: 60,
    sellMult: 1.2,
    reqResearch: "res_pelagic_fleet"
  }
];

const NET_CATALOG = [
  {
    id: "net_hand_dip",
    category: "nets",
    name: "Hand Dip Net",
    desc: "Passive drift net that hauls 0.06 fish/sec while you play or idle.",
    cost: 240,
    reqLevel: 5,
    passiveRate: 0.06,
    reqResearch: "res_drift_nets"
  },
  {
    id: "net_fyke_trap",
    category: "nets",
    name: "Fyke Hoop Net",
    desc: "Anchored hoop net hauling +0.10 fish/sec automatically.",
    cost: 18000,
    reqLevel: 26,
    passiveRate: 0.10,
    reqResearch: "res_carbon_tackle"
  },
  {
    id: "net_estuary_drift",
    category: "nets",
    name: "Estuary Drift Net",
    desc: "Wide river-mouth drift net hauling +0.15 fish/sec automatically.",
    cost: 175000,
    reqLevel: 46,
    passiveRate: 0.15,
    reqResearch: "res_current_mastery"
  },
  {
    id: "net_trawl_rig",
    category: "nets",
    name: "Twin Trawl Net",
    desc: "Heavy coastal rig hauling +0.22 fish/sec for serious AFK hauls.",
    cost: 1200000,
    reqLevel: 66,
    passiveRate: 0.22,
    reqResearch: "res_offshore_gear"
  },
  {
    id: "net_deepsea_seiner",
    category: "nets",
    name: "Deepsea Seiner Net",
    desc: "Industrial offshore net hauling +0.32 fish/sec in deep waters.",
    cost: 7500000,
    reqLevel: 83,
    passiveRate: 0.32,
    reqResearch: "res_pelagic_fleet"
  }
];

/* Rare Modifier Luck Charms (Tackle Store -> Luck tab). Scales Modifier Luck from 1.00x up to 3.50x via cash,
 * plus up to +1.00x permanent via Pearl Blessing (4.50x max so modifiers always stay rare & exciting). */
const LUCK_CATALOG = [
  {
    id: "luck_clover",
    category: "luck",
    name: "Lucky Clover Hook",
    desc: "Hand-stamped four-leaf swivel that boosts Rare Fish Modifier odds by +0.35×.",
    cost: 180,
    reqLevel: 1,
    modifierLuckBonus: 0.35,
    reqResearch: null
  },
  {
    id: "luck_feather",
    category: "luck",
    name: "Gilded Feather Charm",
    desc: "Iridescent fly dressing that increases Rare Fish Modifier odds by +0.45×.",
    cost: 3200,
    reqLevel: 15,
    modifierLuckBonus: 0.45,
    reqResearch: null
  },
  {
    id: "luck_jade",
    category: "luck",
    name: "Jade Drift Sinker",
    desc: "Carved river-jade weight that raises Rare Fish Modifier odds by +0.50×.",
    cost: 28000,
    reqLevel: 32,
    modifierLuckBonus: 0.50,
    reqResearch: "res_carbon_tackle"
  },
  {
    id: "luck_moonstone",
    category: "luck",
    name: "Moonstone Swivel",
    desc: "Shimmering lunar swivel that lifts Rare Fish Modifier odds by +0.60×.",
    cost: 220000,
    reqLevel: 52,
    modifierLuckBonus: 0.60,
    reqResearch: "res_current_mastery"
  },
  {
    id: "luck_prism",
    category: "luck",
    name: "Aurora Prism Lure",
    desc: "Refracting deepwater prism that boosts Rare Fish Modifier odds by +0.60×.",
    cost: 1650000,
    reqLevel: 72,
    modifierLuckBonus: 0.60,
    reqResearch: "res_offshore_gear"
  }
];

const PEARL_LUCK_CONFIG = {
  maxLevel: 4,
  bonusPerLevel: 0.25,
  costs: [1, 2, 3, 4] // Mastery Pearls per rank (permanent across Prestige)
};

const RESEARCH_CATALOG = [
  {
    id: "res_drift_nets",
    name: "Drift Net Rigging",
    desc: "Unlocks Hand Dip Net in the Store for passive catching & XP.",
    cost: 140,
    reqLevel: 5,
    prereq: null
  },
  {
    id: "res_angler_journal",
    name: "Angler Field Journal",
    desc: "+15% Angler XP from all catches and unlocks Cedar Skiff blueprints.",
    cost: 720,
    reqLevel: 10,
    prereq: null,
    xpMult: 1.15
  },
  {
    id: "res_bait_chum",
    name: "Chum & Lure Lab",
    desc: "Unlocks Livewell Buckets and Sparkle Spoon lures in the Store.",
    cost: 1500,
    reqLevel: 15,
    prereq: "res_drift_nets"
  },
  {
    id: "res_carbon_tackle",
    name: "Composite Rod Craft",
    desc: "Unlocks Graphite Pro Rod, Fyke Hoop Net, and River Cat Runner.",
    cost: 9500,
    reqLevel: 25,
    prereq: "res_bait_chum"
  },
  {
    id: "res_dock_expansion",
    name: "Pier & Icehouse Permits",
    desc: "Unlocks Dockside Ice Chest for larger hauls and sell bonuses.",
    cost: 24000,
    reqLevel: 35,
    prereq: "res_carbon_tackle"
  },
  {
    id: "res_current_mastery",
    name: "River Current Mastery",
    desc: "+15% catch value and unlocks Riverborn Carbon Rod & Estuary Drift Net.",
    cost: 110000,
    reqLevel: 45,
    prereq: "res_dock_expansion",
    valueMult: 1.15
  },
  {
    id: "res_sonar_telemetry",
    name: "Sonar Fishfinder",
    desc: "+20% Angler XP, +20% Rare/Shiny luck, and unlocks Coastal Dory & Prism Jigs.",
    cost: 340000,
    reqLevel: 55,
    prereq: "res_current_mastery",
    xpMult: 1.2,
    luckMult: 1.2
  },
  {
    id: "res_offshore_gear",
    name: "Deepwater Rigging",
    desc: "Unlocks Tidebreaker Custom rod, Twin Trawl Net & Angler's Market Slip.",
    cost: 1050000,
    reqLevel: 65,
    prereq: "res_sonar_telemetry"
  },
  {
    id: "res_pelagic_fleet",
    name: "Pelagic Fleet Charter",
    desc: "Unlocks Deepwater Trawler, Abyssal Sovereign Rod, Deepsea Seiner & Cannery.",
    cost: 3200000,
    reqLevel: 80,
    prereq: "res_offshore_gear"
  },
  {
    id: "res_master_charter",
    name: "Grand Master's License",
    desc: "+25% Angler XP, +25% sell value & +25% Rare/Shiny luck for Lv. 90-100 mastery.",
    cost: 11000000,
    reqLevel: 90,
    prereq: "res_pelagic_fleet",
    xpMult: 1.25,
    sellMult: 1.25,
    luckMult: 1.25
  }
];

function getShopCatalog() {
  const boatResearchMap = {
    1: null,
    2: "res_angler_journal",
    3: "res_carbon_tackle",
    4: "res_sonar_telemetry",
    5: "res_pelagic_fleet"
  };
  const boats = BOAT_TIERS.map((b) => ({
    id: b.id,
    category: "boats",
    boatTier: b.tier,
    reqLevel: b.reqLevel || 1,
    name: b.name,
    desc: b.desc,
    cost: b.baseCost,
    reqResearch: boatResearchMap[b.tier] || null
  }));
  return [...POLE_CATALOG, ...BAIT_CATALOG, ...boats, ...DOCK_CATALOG, ...NET_CATALOG, ...LUCK_CATALOG];
}

const SHOP_CATALOG = getShopCatalog();

function getXpForNextLevel(level) {
  const lv = Math.max(1, Math.floor(Number(level) || 1));
  if (lv >= MAX_ANGLER_LEVEL) return 0;
  return Math.round(32 + 14 * lv + 0.90 * lv * lv + 0.010 * lv * lv * lv);
}

function getAnglerLevel() {
  return Math.max(1, Math.min(MAX_ANGLER_LEVEL, Math.floor(Number(GameState.level) || 1)));
}

function getPearlCashMultiplier() {
  return 1 + (Math.max(0, Number(GameState.pearls) || 0) * 0.10);
}

function getPearlXpMultiplier() {
  return 1 + (Math.max(0, Number(GameState.pearls) || 0) * 0.20);
}

function getLevelValueMultiplier() {
  const lv = getAnglerLevel();
  let mult = 1 + (lv - 1) * 0.015;
  for (const r of RESEARCH_CATALOG) {
    if (r.valueMult && isResearched(r.id)) mult *= r.valueMult;
  }
  return mult;
}

function getLevelLuckMultiplier() {
  const lv = getAnglerLevel();
  let mult = 1 + Math.floor(lv / 10) * 0.05;
  for (const r of RESEARCH_CATALOG) {
    if (r.luckMult && isResearched(r.id)) mult *= r.luckMult;
  }
  return mult;
}

function getModifierLuckMultiplier() {
  let bonus = 0;
  for (const l of LUCK_CATALOG) {
    if (Array.isArray(GameState.ownedItems) && GameState.ownedItems.includes(l.id)) {
      bonus += l.modifierLuckBonus || 0;
    }
  }
  const pearlLv = Math.max(0, Math.min(PEARL_LUCK_CONFIG.maxLevel, Math.floor(Number(GameState.pearlLuckLevel) || 0)));
  bonus += pearlLv * PEARL_LUCK_CONFIG.bonusPerLevel;
  return Math.round((1.0 + bonus) * 100) / 100;
}

function getNextPearlLuckCost() {
  const lv = Math.max(0, Math.floor(Number(GameState.pearlLuckLevel) || 0));
  if (lv >= PEARL_LUCK_CONFIG.maxLevel) return null;
  return PEARL_LUCK_CONFIG.costs[lv] || (lv + 1);
}

function getPartyXpMultiplier() {
  if (window.FishingMultiplayer && typeof window.FishingMultiplayer.getXpMultiplier === "function") {
    const m = Number(window.FishingMultiplayer.getXpMultiplier());
    if (Number.isFinite(m) && m >= 1) return m;
  }
  return 1.0;
}

function getXpMultiplier() {
  let mult = getPearlXpMultiplier();
  for (const r of RESEARCH_CATALOG) {
    if (r.xpMult && isResearched(r.id)) mult *= r.xpMult;
  }
  mult *= getPartyXpMultiplier();
  return mult;
}

function getCoolerCapacity() {
  let cap = 15;
  for (const d of DOCK_CATALOG) {
    if (GameState.ownedItems.includes(d.id)) {
      cap += d.coolerBonus || 0;
    }
  }
  return cap;
}

function getSellMultiplier() {
  let mult = 1.0;
  for (const d of DOCK_CATALOG) {
    if (GameState.ownedItems.includes(d.id) && d.sellMult) {
      mult *= d.sellMult;
    }
  }
  for (const r of RESEARCH_CATALOG) {
    if (r.sellMult && isResearched(r.id)) {
      mult *= r.sellMult;
    }
  }
  return mult;
}

function getPendingPrestigePearls() {
  const caughtPearls = Math.floor((Number(GameState.totalCaughtRun) || 0) / 900);
  const levelPearls = Math.floor(Math.max(0, getAnglerLevel() - 1) / 14);
  return caughtPearls + levelPearls;
}

function isZoneUnlocked(zoneOrId) {
  const z = typeof zoneOrId === "string" ? getZoneById(zoneOrId) : zoneOrId;
  if (!z) return false;
  if (z.id === "pier") return true;
  if (Array.isArray(GameState.unlockedZones) && GameState.unlockedZones.includes(z.id)) return true;
  const boatTier = getCurrentBoatTier();
  const level = getAnglerLevel();
  return boatTier >= (z.requiredBoatTier || 1) && level >= (z.requiredLevel || 1);
}

function syncUnlockedZonesFromProgress() {
  const boatTier = getCurrentBoatTier();
  const level = getAnglerLevel();
  const newlyUnlocked = [];
  if (!Array.isArray(GameState.unlockedZones)) GameState.unlockedZones = ["pier"];
  if (!Array.isArray(GameState.discoveredZones)) GameState.discoveredZones = ["pier"];
  for (const z of FISHING_ZONES) {
    if (boatTier >= (z.requiredBoatTier || 1) && level >= (z.requiredLevel || 1)) {
      if (!GameState.unlockedZones.includes(z.id)) {
        GameState.unlockedZones.push(z.id);
        newlyUnlocked.push(z);
      }
      if (!GameState.discoveredZones.includes(z.id)) {
        GameState.discoveredZones.push(z.id);
      }
    }
  }
  return newlyUnlocked;
}

function computeCatchXp(roll, { active = true, castBandId = "yellow" } = {}) {
  if (!roll || !roll.species) return 0;
  const zoneObj = getZoneById(roll.species.zone || GameState.currentZone);
  const baseXp = zoneObj && zoneObj.baseXp ? zoneObj.baseXp : 12;
  const rarityMultMap = { common: 1.0, uncommon: 1.4, rare: 2.0, legendary: 3.5 };
  const rarityMult = rarityMultMap[roll.species.rarity] || 1.0;
  const shinyMult = roll.isShiny ? 2.5 : 1.0;
  const modInfo = typeof getFishModifierInfo === "function" ? getFishModifierInfo(roll.modifier) : null;
  const modifierXpMult = modInfo && modInfo.xpMult ? modInfo.xpMult : 1.0;
  let sourceMult = 0.22; // passive net / offline haul
  if (active) {
    const bandMultMap = { green: 1.5, yellow: 1.15, orange: 1.0, red: 0.85 };
    sourceMult = bandMultMap[castBandId] || 1.0;
  }
  return Math.max(1, Math.round(baseXp * rarityMult * shinyMult * modifierXpMult * sourceMult * getXpMultiplier()));
}

function awardAnglerXp(amount) {
  const gained = Math.max(0, Math.round(Number(amount) || 0));
  const oldLevel = getAnglerLevel();
  if (gained <= 0) {
    return { gained: 0, leveledUp: false, oldLevel, newLevel: oldLevel, newlyUnlockedZones: [] };
  }
  GameState.totalXpRun = (Number(GameState.totalXpRun) || 0) + gained;
  if (oldLevel >= MAX_ANGLER_LEVEL) {
    GameState.level = MAX_ANGLER_LEVEL;
    GameState.xp = 0;
    return { gained, leveledUp: false, oldLevel, newLevel: MAX_ANGLER_LEVEL, newlyUnlockedZones: [] };
  }

  let lv = oldLevel;
  let xp = (Number(GameState.xp) || 0) + gained;
  while (lv < MAX_ANGLER_LEVEL) {
    const need = getXpForNextLevel(lv);
    if (xp < need) break;
    xp -= need;
    lv += 1;
  }
  if (lv >= MAX_ANGLER_LEVEL) {
    lv = MAX_ANGLER_LEVEL;
    xp = 0;
  }
  GameState.level = lv;
  GameState.xp = xp;
  if (lv > (Number(GameState.highestLevelAllTime) || 1)) {
    GameState.highestLevelAllTime = lv;
  }
  const newlyUnlockedZones = lv > oldLevel ? syncUnlockedZonesFromProgress() : [];
  return {
    gained,
    leveledUp: lv > oldLevel,
    oldLevel,
    newLevel: lv,
    newlyUnlockedZones
  };
}

const ANGLER_OPTIONS = {
  bodies: [
    { id: "guy", label: "Guy" },
    { id: "girl", label: "Girl" }
  ],
  skins: [
    { id: "fair", label: "Fair", color: "#f7d8ba" },
    { id: "light", label: "Light", color: "#f0c8a0" },
    { id: "warm", label: "Warm Tan", color: "#d9a06c" },
    { id: "golden", label: "Golden", color: "#b67848" },
    { id: "deep", label: "Deep", color: "#854e2b" },
    { id: "rich", label: "Rich", color: "#52301b" }
  ],
  hairStyles: [
    { id: "short", label: "Short" },
    { id: "spiky", label: "Spiky" },
    { id: "ponytail", label: "Ponytail" },
    { id: "long", label: "Long" },
    { id: "bun", label: "Bun" }
  ],
  hairColors: [
    { id: "espresso", label: "Dark Brown", color: "#2c1d15" },
    { id: "chestnut", label: "Chestnut", color: "#6a4028" },
    { id: "auburn", label: "Auburn", color: "#9e4324" },
    { id: "blonde", label: "Blonde", color: "#e5c168" },
    { id: "black", label: "Jet Black", color: "#171a21" },
    { id: "silver", label: "Silver", color: "#cad3de" },
    { id: "teal", label: "Teal", color: "#2ec4b6" },
    { id: "rose", label: "Rose", color: "#e26d9b" }
  ],
  hats: [
    { id: "cap", label: "Cap" },
    { id: "bucket", label: "Bucket" },
    { id: "straw", label: "Sun Hat" },
    { id: "beanie", label: "Beanie" },
    { id: "none", label: "No Hat" }
  ],
  hatColors: [
    { id: "teal", label: "Teal", color: "#4ecdc4" },
    { id: "coral", label: "Coral", color: "#e76f51" },
    { id: "gold", label: "Gold", color: "#f6bd60" },
    { id: "forest", label: "Forest", color: "#2a9d8f" },
    { id: "cobalt", label: "Cobalt", color: "#3a86ff" },
    { id: "plum", label: "Plum", color: "#8338ec" },
    { id: "crimson", label: "Crimson", color: "#d64550" },
    { id: "slate", label: "Slate", color: "#2b3947" }
  ],
  outfitColors: [
    { id: "rust", label: "Rust", color: "#b4533a" },
    { id: "seafoam", label: "Seafoam", color: "#2a9d8f" },
    { id: "navy", label: "Navy", color: "#355070" },
    { id: "ochre", label: "Ochre", color: "#d99b38" },
    { id: "violet", label: "Violet", color: "#6d597a" },
    { id: "crimson", label: "Crimson", color: "#c13b46" },
    { id: "denim", label: "Denim", color: "#457b9d" },
    { id: "pine", label: "Pine", color: "#2d6a4f" }
  ]
};

const DEFAULT_ANGLER = {
  body: "guy",
  skin: "#f0c8a0",
  hairStyle: "short",
  hairColor: "#2c1d15",
  hat: "cap",
  hatColor: "#4ecdc4",
  outfitColor: "#b4533a"
};

function sanitizeAngler(raw) {
  const src = raw && typeof raw === "object" ? raw : {};
  const isHex = (v) => typeof v === "string" && /^#[0-9a-fA-F]{6}$/.test(v);
  const validBody = ANGLER_OPTIONS.bodies.some((b) => b.id === src.body) ? src.body : DEFAULT_ANGLER.body;
  const validHair = ANGLER_OPTIONS.hairStyles.some((h) => h.id === src.hairStyle) ? src.hairStyle : DEFAULT_ANGLER.hairStyle;
  const validHat = ANGLER_OPTIONS.hats.some((h) => h.id === src.hat) ? src.hat : DEFAULT_ANGLER.hat;
  return {
    body: validBody,
    skin: isHex(src.skin) ? src.skin : DEFAULT_ANGLER.skin,
    hairStyle: validHair,
    hairColor: isHex(src.hairColor) ? src.hairColor : DEFAULT_ANGLER.hairColor,
    hat: validHat,
    hatColor: isHex(src.hatColor) ? src.hatColor : DEFAULT_ANGLER.hatColor,
    outfitColor: isHex(src.outfitColor) ? src.outfitColor : DEFAULT_ANGLER.outfitColor
  };
}

function createDefaultState() {
  const book = {};
  for (const f of FISH_SPECIES) {
    book[f.id] = {
      caughtCount: 0,
      bestLen: 0,
      shinyCount: 0,
      modifiers: {},
      firstCaughtAt: null
    };
  }

  return {
    version: 3,
    level: 1,
    xp: 0,
    totalXpRun: 0,
    highestLevelAllTime: 1,
    cash: 15,
    bait: 25,
    pearls: 0,
    pearlLuckLevel: 0,
    totalCaughtRun: 0,
    totalCaughtAllTime: 0,
    lifetimeEarnings: 0,
    bestCatchValue: 0,
    perfectCasts: 0,
    achievements: [],
    unlockedZones: ["pier"],
    discoveredZones: ["pier"],
    currentZone: "pier",
    equippedPole: "pole_cane",
    ownedItems: ["pole_cane", "boat_pier_skiff"],
    researched: [],
    activeBaitBonus: { valueBonus: 1.15, rareMult: 1.0 },
    cooler: [],
    book,
    company: { name: "", emblem: null },
    angler: { ...DEFAULT_ANGLER },
    options: {
      theme: "auto",
      musicVol: 0.35,
      sfxVol: 0.65,
      autoSellWhenFull: false,
      muted: false
    },
    lastSavedAt: Date.now()
  };
}

let GameState = createDefaultState();

function getEquippedPole() {
  return POLE_CATALOG.find((p) => p.id === GameState.equippedPole) || POLE_CATALOG[0];
}

function getCurrentBoatTier() {
  let highest = 1;
  for (const b of BOAT_TIERS) {
    if (GameState.ownedItems.includes(b.id) && b.tier > highest) {
      highest = b.tier;
    }
  }
  return highest;
}

function isResearched(researchId) {
  return !researchId || GameState.researched.includes(researchId);
}

function isResearchLevelMet(res) {
  return getAnglerLevel() >= (res && res.reqLevel ? res.reqLevel : 1);
}

function isShopItemUnlocked(item) {
  return isResearched(item.reqResearch);
}

function isShopItemLevelMet(item) {
  return getAnglerLevel() >= (item && item.reqLevel ? item.reqLevel : 1);
}

function isShopItemOwned(item) {
  if (item.category === "baits") return false;
  if (item.category === "boats") {
    return GameState.ownedItems.includes(item.id) || (item.boatTier || 1) <= getCurrentBoatTier();
  }
  return GameState.ownedItems.includes(item.id);
}

function getPassiveFishPerSec() {
  let rate = 0;
  for (const n of NET_CATALOG) {
    if (GameState.ownedItems.includes(n.id)) {
      rate += n.passiveRate || 0;
    }
  }
  return rate;
}

function getGameSnapshot() {
  GameState.lastSavedAt = Date.now();
  return JSON.parse(JSON.stringify(GameState));
}

function saveGameToLocal(syncCloud = false, immediate = false) {
  const snapshot = getGameSnapshot();
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(snapshot));
  } catch (err) {
    console.warn("Local save skipped:", err);
  }
  if (syncCloud && typeof CloudSave !== "undefined" && CloudSave.canPush()) {
    if (immediate) CloudSave.pushToCloud(snapshot);
    else CloudSave.queuePush(snapshot);
  }
  return snapshot;
}

function saveGameOnExit() {
  const snapshot = getGameSnapshot();
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(snapshot));
  } catch (err) {
    console.warn("Exit local save skipped:", err);
  }
  if (typeof CloudSave !== "undefined" && CloudSave.canPush() && typeof CloudSave.flushOnExit === "function") {
    CloudSave.flushOnExit(snapshot);
  }
}

/* Pearls ever earned: spending them on luck is progress too, not a step back */
function getPearlsEarned(save) {
  const luck = Math.max(0, Math.min(PEARL_LUCK_CONFIG.maxLevel, Math.floor(Number(save && save.pearlLuckLevel) || 0)));
  return Math.max(0, Number(save && save.pearls) || 0) + PEARL_LUCK_CONFIG.costs.slice(0, luck).reduce((a, b) => a + b, 0);
}

/* What a player keeps forever, taken from two saves of the same account. Choosing one save as a whole used to
 * throw away the other's catches: modified fish, achievements, records. Merging twice changes nothing. */
function mergeLastingProgress(a, b) {
  const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);
  const obj = (v) => (v && typeof v === "object" ? v : {});
  const most = (k) => Math.max(num(a[k]), num(b[k]));
  const union = (k) => Array.from(new Set([...(Array.isArray(a[k]) ? a[k] : []), ...(Array.isArray(b[k]) ? b[k] : [])]));

  const book = {};
  for (const id of new Set([...Object.keys(obj(a.book)), ...Object.keys(obj(b.book))])) {
    const x = obj(obj(a.book)[id]);
    const y = obj(obj(b.book)[id]);
    const modifiers = {};
    for (const k of new Set([...Object.keys(obj(x.modifiers)), ...Object.keys(obj(y.modifiers))])) {
      modifiers[k] = Math.max(num(obj(x.modifiers)[k]), num(obj(y.modifiers)[k]));
    }
    book[id] = {
      caughtCount: Math.max(num(x.caughtCount), num(y.caughtCount)),
      bestLen: Math.max(num(x.bestLen), num(y.bestLen)),
      shinyCount: Math.max(num(x.shinyCount), num(y.shinyCount)),
      modifiers,
      firstCaughtAt: [x.firstCaughtAt, y.firstCaughtAt].filter(Boolean).sort()[0] || null
    };
  }

  const pearlLuckLevel = Math.min(PEARL_LUCK_CONFIG.maxLevel, most("pearlLuckLevel"));
  const earned = Math.max(getPearlsEarned(a), getPearlsEarned(b));
  return {
    book,
    pearlLuckLevel,
    pearls: Math.max(0, earned - getPearlsEarned({ pearlLuckLevel })),
    achievements: union("achievements"),
    discoveredZones: union("discoveredZones"),
    totalCaughtAllTime: most("totalCaughtAllTime"),
    lifetimeEarnings: most("lifetimeEarnings"),
    bestCatchValue: most("bestCatchValue"),
    perfectCasts: most("perfectCasts"),
    highestLevelAllTime: most("highestLevelAllTime")
  };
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
  const finiteOr = (val, fallback) => (typeof val === "number" && Number.isFinite(val) ? val : fallback);
  const positiveFiniteOr = (val, fallback) =>
    (typeof val === "number" && Number.isFinite(val) && val > 0 ? val : fallback);

  const ownedItems = Array.isArray(parsed.ownedItems) && parsed.ownedItems.length
    ? Array.from(new Set([...fresh.ownedItems, ...parsed.ownedItems.filter((id) => typeof id === "string")]))
    : fresh.ownedItems;

  const equippedPole = POLE_CATALOG.some((p) => p.id === parsed.equippedPole && ownedItems.includes(p.id))
    ? parsed.equippedPole
    : fresh.equippedPole;

  const rawBaitBonus = parsed.activeBaitBonus && typeof parsed.activeBaitBonus === "object"
    ? parsed.activeBaitBonus
    : {};
  const activeBaitBonus = {
    valueBonus: positiveFiniteOr(rawBaitBonus.valueBonus, fresh.activeBaitBonus.valueBonus),
    rareMult: positiveFiniteOr(rawBaitBonus.rareMult, fresh.activeBaitBonus.rareMult)
  };

  const rawOptions = parsed.options && typeof parsed.options === "object" ? parsed.options : {};
  const options = {
    ...fresh.options,
    ...rawOptions,
    musicVol: Math.max(0, Math.min(1, finiteOr(rawOptions.musicVol, fresh.options.musicVol))),
    sfxVol: Math.max(0, Math.min(1, finiteOr(rawOptions.sfxVol, fresh.options.sfxVol))),
    autoSellWhenFull: Boolean(rawOptions.autoSellWhenFull),
    muted: Boolean(rawOptions.muted)
  };

  const cooler = Array.isArray(parsed.cooler)
    ? parsed.cooler
        .filter((it) => it && typeof it === "object")
        .map((it) => {
          const matchedSpecies = FISH_SPECIES.find((f) => f.id === it.id)
            || (typeof it.id === "string" && it.id.startsWith("pond_")
              ? FISH_SPECIES.find((f) => f.id === "pier_" + it.id.slice(5))
              : null);
          const validMod = (typeof it.modifier === "string" && typeof FISH_MODIFIERS === "object" && FISH_MODIFIERS[it.modifier])
            ? it.modifier
            : null;
          return {
            ...it,
            id: matchedSpecies ? matchedSpecies.id : (it.id || FISH_SPECIES[0].id),
            name: it.name || (matchedSpecies ? matchedSpecies.name : FISH_SPECIES[0].name),
            value: finiteOr(it.value, matchedSpecies ? matchedSpecies.baseValue : 1),
            lengthIn: finiteOr(it.lengthIn, matchedSpecies ? matchedSpecies.minLen : 6),
            isShiny: Boolean(it.isShiny),
            modifier: validMod,
            rarity: it.rarity || (matchedSpecies ? matchedSpecies.rarity : "common")
          };
        })
    : [];

  const sanitizeModifiers = (rawModsA, rawModsB) => {
    const out = {};
    for (const src of [rawModsA, rawModsB]) {
      if (!src || typeof src !== "object") continue;
      for (const [k, v] of Object.entries(src)) {
        if (typeof FISH_MODIFIERS === "object" && !FISH_MODIFIERS[k]) continue;
        const n = Math.max(0, Math.floor(finiteOr(v, 0)));
        if (n > 0) out[k] = (out[k] || 0) + n;
      }
    }
    return out;
  };

  const rawBook = parsed.book && typeof parsed.book === "object" ? parsed.book : {};
  const book = { ...fresh.book };
  for (const f of FISH_SPECIES) {
    const direct = rawBook[f.id] && typeof rawBook[f.id] === "object" ? rawBook[f.id] : null;
    const legacyKey = f.id.startsWith("pier_") ? "pond_" + f.id.slice(5) : null;
    const legacy = legacyKey && rawBook[legacyKey] && typeof rawBook[legacyKey] === "object"
      ? rawBook[legacyKey]
      : null;

    if (direct && legacy) {
      book[f.id] = {
        caughtCount: finiteOr(direct.caughtCount, 0) + finiteOr(legacy.caughtCount, 0),
        bestLen: Math.max(finiteOr(direct.bestLen, 0), finiteOr(legacy.bestLen, 0)),
        shinyCount: finiteOr(direct.shinyCount, 0) + finiteOr(legacy.shinyCount, 0),
        modifiers: sanitizeModifiers(direct.modifiers, legacy.modifiers),
        firstCaughtAt: direct.firstCaughtAt || legacy.firstCaughtAt || null
      };
    } else {
      const src = direct || legacy || {};
      book[f.id] = {
        ...fresh.book[f.id],
        caughtCount: finiteOr(src.caughtCount, 0),
        bestLen: finiteOr(src.bestLen, 0),
        shinyCount: finiteOr(src.shinyCount, 0),
        modifiers: sanitizeModifiers(src.modifiers, null),
        firstCaughtAt: src.firstCaughtAt || null
      };
    }
  }

  const validZoneIds = new Set(FISHING_ZONES.map((z) => z.id));
  const unlockedSet = new Set([FISHING_ZONES[0].id]);
  if (Array.isArray(parsed.unlockedZones)) {
    for (const zId of parsed.unlockedZones) {
      if (typeof zId !== "string") continue;
      const mapped = (typeof LEGACY_ZONE_MAP === "object" && LEGACY_ZONE_MAP[zId]) || zId;
      if (validZoneIds.has(mapped)) unlockedSet.add(mapped);
    }
  }
  const currentZone = normalizeZoneId(parsed.currentZone);
  unlockedSet.add(currentZone);

  const discoveredSet = new Set(unlockedSet);
  if (Array.isArray(parsed.discoveredZones)) {
    for (const zId of parsed.discoveredZones) {
      if (typeof zId !== "string") continue;
      const mapped = (typeof LEGACY_ZONE_MAP === "object" && LEGACY_ZONE_MAP[zId]) || zId;
      if (validZoneIds.has(mapped)) discoveredSet.add(mapped);
    }
  }

  const researched = Array.isArray(parsed.researched) ? parsed.researched.filter((id) => typeof id === "string") : [];
  const cashVal = Math.max(0, finiteOr(parsed.cash, fresh.cash));
  const caughtAllTime = Math.max(0, Math.floor(finiteOr(parsed.totalCaughtAllTime, fresh.totalCaughtAllTime)));

  let lifetimeEarningsVal;
  if (typeof parsed.lifetimeEarnings === "number" && Number.isFinite(parsed.lifetimeEarnings)) {
    lifetimeEarningsVal = Math.max(0, Math.round(parsed.lifetimeEarnings * 100) / 100);
  } else {
    // Backfill pre-leaderboard saves with a conservative floor (current cash + owned gear + research)
    let spent = 0;
    for (const item of SHOP_CATALOG) {
      if (item.category !== "baits" && ownedItems.includes(item.id) && item.cost > 0) spent += item.cost;
    }
    for (const res of RESEARCH_CATALOG) {
      if (researched.includes(res.id) && res.cost > 0) spent += res.cost;
    }
    const baseCash = caughtAllTime > 0 || spent > 0 ? cashVal : 0;
    lifetimeEarningsVal = Math.max(0, Math.round((baseCash + spent) * 100) / 100);
  }

  let bestCatchVal;
  if (typeof parsed.bestCatchValue === "number" && Number.isFinite(parsed.bestCatchValue)) {
    bestCatchVal = Math.max(0, Math.round(parsed.bestCatchValue * 100) / 100);
  } else {
    bestCatchVal = cooler.reduce((mx, it) => Math.max(mx, Number(it.value) || 0), 0);
    bestCatchVal = Math.max(0, Math.round(bestCatchVal * 100) / 100);
  }

  // Safe migration for pre-leveling saves: derive a fair starting level from unlocked zones/boats & catches
  let migratedLevel = 1;
  let migratedXp = 0;
  if (typeof parsed.level === "number" && Number.isFinite(parsed.level)) {
    migratedLevel = Math.max(1, Math.min(MAX_ANGLER_LEVEL, Math.floor(parsed.level)));
    const capXp = getXpForNextLevel(migratedLevel);
    migratedXp = migratedLevel >= MAX_ANGLER_LEVEL
      ? 0
      : Math.max(0, Math.min(capXp > 0 ? capXp - 1 : 0, Math.floor(finiteOr(parsed.xp, 0))));
  } else {
    let zoneFloor = 1;
    for (const z of FISHING_ZONES) {
      if (unlockedSet.has(z.id)) {
        zoneFloor = Math.max(zoneFloor, z.requiredLevel || 1);
      }
    }
    for (const b of BOAT_TIERS) {
      if (ownedItems.includes(b.id)) {
        zoneFloor = Math.max(zoneFloor, b.reqLevel || 1);
      }
    }
    const catchEst = Math.floor(Math.sqrt(Math.max(0, finiteOr(parsed.totalCaughtRun, 0))) * 2.2) + 1;
    migratedLevel = Math.max(1, Math.min(MAX_ANGLER_LEVEL, Math.max(zoneFloor, catchEst)));
    migratedXp = 0;
  }
  const highestLevelAllTime = Math.max(
    migratedLevel,
    Math.min(MAX_ANGLER_LEVEL, Math.floor(finiteOr(parsed.highestLevelAllTime, migratedLevel)))
  );

  GameState = {
    ...fresh,
    ...parsed,
    version: 3,
    level: migratedLevel,
    xp: migratedXp,
    totalXpRun: Math.max(0, Math.floor(finiteOr(parsed.totalXpRun, 0))),
    highestLevelAllTime,
    cash: cashVal,
    bait: Math.max(0, Math.floor(finiteOr(parsed.bait, fresh.bait))),
    pearls: Math.max(0, Math.floor(finiteOr(parsed.pearls, fresh.pearls))),
    pearlLuckLevel: Math.max(0, Math.min(PEARL_LUCK_CONFIG.maxLevel, Math.floor(finiteOr(parsed.pearlLuckLevel, 0)))),
    totalCaughtRun: Math.max(0, Math.floor(finiteOr(parsed.totalCaughtRun, fresh.totalCaughtRun))),
    totalCaughtAllTime: caughtAllTime,
    lifetimeEarnings: lifetimeEarningsVal,
    bestCatchValue: bestCatchVal,
    perfectCasts: Math.max(0, Math.floor(finiteOr(parsed.perfectCasts, fresh.perfectCasts))),
    achievements: Array.isArray(parsed.achievements)
      ? Array.from(new Set(parsed.achievements.filter((id) => typeof id === "string")))
      : [],
    lastSavedAt: finiteOr(parsed.lastSavedAt, fresh.lastSavedAt),
    currentZone,
    unlockedZones: Array.from(unlockedSet),
    discoveredZones: Array.from(discoveredSet),
    ownedItems,
    equippedPole,
    researched,
    activeBaitBonus,
    options,
    company: { ...fresh.company, ...(parsed.company || {}) },
    angler: sanitizeAngler(parsed.angler),
    cooler,
    book
  };

  syncUnlockedZonesFromProgress();

  return true;
}

function computeOfflineProgress() {
  const now = Date.now();
  const elapsedSec = Math.max(0, Math.min(28800, (now - (GameState.lastSavedAt || now)) / 1000));
  const rate = getPassiveFishPerSec();
  if (elapsedSec < 5 || rate <= 0) return { caught: 0, xpGained: 0, leveledUp: false, newLevel: getAnglerLevel() };

  const cap = getCoolerCapacity();
  const freeSpace = Math.max(0, cap - GameState.cooler.length);
  const potential = Math.min(freeSpace, Math.floor(elapsedSec * rate * 0.65));
  const baitRare = GameState.activeBaitBonus && Number.isFinite(GameState.activeBaitBonus.rareMult)
    ? GameState.activeBaitBonus.rareMult
    : 1.0;

  let added = 0;
  let totalXp = 0;
  const startLevel = getAnglerLevel();
  const pearlMult = getPearlCashMultiplier();
  const sellMult = getSellMultiplier();
  for (let i = 0; i < potential; i++) {
    const luckMult = baitRare * getLevelLuckMultiplier();
    const modLuck = getModifierLuckMultiplier() * 0.5;
    const roll = rollFishCatch(GameState.currentZone, 0.95, luckMult, luckMult, modLuck, { consumeForced: false });
    if (!roll) continue;
    const baitBonus = GameState.bait > 0 && GameState.activeBaitBonus
      ? GameState.activeBaitBonus.valueBonus
      : 1.0;
    if (GameState.bait > 0) {
      GameState.bait -= 1;
    }
    const baseVal = Math.max(1, Math.round(roll.value * pearlMult * getLevelValueMultiplier() * baitBonus * 100) / 100);
    GameState.cooler.push({
      id: roll.species.id,
      name: roll.species.name,
      value: baseVal,
      lengthIn: roll.lengthIn,
      isShiny: roll.isShiny,
      modifier: roll.modifier || null,
      rarity: roll.species.rarity
    });
    GameState.totalCaughtRun += 1;
    GameState.totalCaughtAllTime += 1;
    const offlineSoldVal = Math.max(1, Math.round(baseVal * sellMult * 100) / 100);
    if (offlineSoldVal > (GameState.bestCatchValue || 0)) {
      GameState.bestCatchValue = offlineSoldVal;
    }
    recordFishInBook(roll);
    const xpGain = computeCatchXp(roll, { active: false });
    totalXp += xpGain;
    awardAnglerXp(xpGain);
    added += 1;
  }

  return {
    caught: added,
    xpGained: totalXp,
    leveledUp: getAnglerLevel() > startLevel,
    newLevel: getAnglerLevel()
  };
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
  if (roll.modifier && typeof FISH_MODIFIERS === "object" && FISH_MODIFIERS[roll.modifier]) {
    if (!entry.modifiers || typeof entry.modifiers !== "object") {
      entry.modifiers = {};
    }
    entry.modifiers[roll.modifier] = (Number(entry.modifiers[roll.modifier]) || 0) + 1;
  }
}