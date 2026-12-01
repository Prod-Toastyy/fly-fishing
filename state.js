const SAVE_KEY = "flyfishing_save_v2";

const POLE_CATALOG = [
  {
    id: "pole_cane",
    category: "poles",
    name: "Cane Starter Pole",
    desc: "Simple bamboo cane rod for learning the cast arc.",
    cost: 0,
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
    cost: 45,
    valueMult: 1.25,
    biteSpeedMult: 1.12,
    greenStart: 0.69,
    greenWidth: 0.17,
    sweepSpeed: 0.96,
    reqResearch: null
  },
  {
    id: "pole_graphite",
    category: "poles",
    name: "Graphite Pro Rod",
    desc: "Crisp graphite blank with a generous green band and fast snap.",
    cost: 220,
    valueMult: 1.65,
    biteSpeedMult: 1.28,
    greenStart: 0.66,
    greenWidth: 0.20,
    sweepSpeed: 1.1,
    reqResearch: "res_carbon_tackle"
  },
  {
    id: "pole_tidebreaker",
    category: "poles",
    name: "Tidebreaker Custom",
    desc: "High-end coastal & offshore rod built for big payouts and tight timing.",
    cost: 950,
    valueMult: 2.35,
    biteSpeedMult: 1.5,
    greenStart: 0.63,
    greenWidth: 0.23,
    sweepSpeed: 1.24,
    reqResearch: "res_offshore_gear"
  }
];

const BAIT_CATALOG = [
  {
    id: "bait_tin_25",
    category: "baits",
    name: "Bait Tin (+25)",
    desc: "Adds 25 bait charges for active casts and net runs.",
    cost: 10,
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
    cost: 36,
    baitGain: 100,
    valueBonus: 1.2,
    rareMult: 1.1,
    reqResearch: "res_bait_chum"
  },
  {
    id: "bait_lure_pack",
    category: "baits",
    name: "Sparkle Spoon Pack (+50)",
    desc: "50 flash lures that boost catch value and rare/shiny odds.",
    cost: 95,
    baitGain: 50,
    valueBonus: 1.35,
    rareMult: 1.35,
    reqResearch: "res_bait_chum"
  }
];

const DOCK_CATALOG = [
  {
    id: "dock_lantern",
    category: "docks",
    name: "Pier Lantern & Stringers",
    desc: "Adds +10 cooler space and keeps catches fresh longer.",
    cost: 55,
    coolerBonus: 10,
    sellMult: 1.0,
    reqResearch: null
  },
  {
    id: "dock_fish_house",
    category: "docks",
    name: "Dockside Ice Chest",
    desc: "Adds +20 cooler capacity and +10% cooler sale value.",
    cost: 260,
    coolerBonus: 20,
    sellMult: 1.1,
    reqResearch: "res_dock_expansion"
  },
  {
    id: "dock_market_slip",
    category: "docks",
    name: "Angler's Market Slip",
    desc: "Adds +35 cooler capacity and +20% cooler sale value.",
    cost: 1100,
    coolerBonus: 35,
    sellMult: 1.2,
    reqResearch: "res_dock_expansion"
  }
];

const NET_CATALOG = [
  {
    id: "net_hand_dip",
    category: "nets",
    name: "Hand Dip Net",
    desc: "Passive drift net that hauls 0.25 fish/sec while you play or idle.",
    cost: 75,
    passiveRate: 0.25,
    reqResearch: "res_drift_nets"
  },
  {
    id: "net_fyke_trap",
    category: "nets",
    name: "Fyke Hoop Net",
    desc: "Anchored hoop net hauling 0.60 fish/sec automatically.",
    cost: 340,
    passiveRate: 0.6,
    reqResearch: "res_drift_nets"
  },
  {
    id: "net_trawl_rig",
    category: "nets",
    name: "Twin Trawl Net",
    desc: "Heavy net rig hauling 1.35 fish/sec for serious AFK hauls.",
    cost: 1450,
    passiveRate: 1.35,
    reqResearch: "res_offshore_gear"
  }
];

const RESEARCH_CATALOG = [
  {
    id: "res_drift_nets",
    name: "Drift Net Rigging",
    desc: "Unlocks passive fishing nets in the Store for AFK catching.",
    cost: 50,
    prereq: null
  },
  {
    id: "res_bait_chum",
    name: "Chum & Lure Lab",
    desc: "Unlocks bulk bait buckets and rare-boosting sparkle lures.",
    cost: 85,
    prereq: null
  },
  {
    id: "res_carbon_tackle",
    name: "Composite Rod Craft",
    desc: "Unlocks Graphite Pro Rod and mid-tier boat hulls in the Store.",
    cost: 180,
    prereq: "res_drift_nets"
  },
  {
    id: "res_dock_expansion",
    name: "Pier & Icehouse Permits",
    desc: "Unlocks larger dock ice chests and market sell bonuses.",
    cost: 240,
    prereq: "res_bait_chum"
  },
  {
    id: "res_offshore_gear",
    name: "Deepwater Rigging",
    desc: "Unlocks Tidebreaker Custom pole, Twin Trawl Net, and high-tier boats.",
    cost: 750,
    prereq: "res_carbon_tackle"
  }
];

function getShopCatalog() {
  const boats = BOAT_TIERS.map((b) => ({
    id: b.id,
    category: "boats",
    boatTier: b.tier,
    name: b.name,
    desc: b.desc,
    cost: b.baseCost,
    reqResearch: b.tier >= 5 ? "res_offshore_gear" : b.tier >= 3 ? "res_carbon_tackle" : null
  }));
  return [...POLE_CATALOG, ...BAIT_CATALOG, ...boats, ...DOCK_CATALOG, ...NET_CATALOG];
}

const SHOP_CATALOG = getShopCatalog();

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
  return mult;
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
      firstCaughtAt: null
    };
  }

  return {
    version: 2,
    cash: 15,
    bait: 25,
    pearls: 0,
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

function isShopItemUnlocked(item) {
  return isResearched(item.reqResearch);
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
  if (syncCloud && typeof CloudSave !== "undefined" && CloudSave.user) {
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
  if (typeof CloudSave !== "undefined" && CloudSave.user && typeof CloudSave.flushOnExit === "function") {
    CloudSave.flushOnExit(snapshot);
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
          return {
            ...it,
            id: matchedSpecies ? matchedSpecies.id : (it.id || FISH_SPECIES[0].id),
            name: it.name || (matchedSpecies ? matchedSpecies.name : FISH_SPECIES[0].name),
            value: finiteOr(it.value, matchedSpecies ? matchedSpecies.baseValue : 1),
            lengthIn: finiteOr(it.lengthIn, matchedSpecies ? matchedSpecies.minLen : 6),
            isShiny: Boolean(it.isShiny),
            rarity: it.rarity || (matchedSpecies ? matchedSpecies.rarity : "common")
          };
        })
    : [];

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
        firstCaughtAt: direct.firstCaughtAt || legacy.firstCaughtAt || null
      };
    } else {
      const src = direct || legacy || {};
      book[f.id] = {
        ...fresh.book[f.id],
        caughtCount: finiteOr(src.caughtCount, 0),
        bestLen: finiteOr(src.bestLen, 0),
        shinyCount: finiteOr(src.shinyCount, 0),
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

  GameState = {
    ...fresh,
    ...parsed,
    version: 2,
    cash: cashVal,
    bait: Math.max(0, Math.floor(finiteOr(parsed.bait, fresh.bait))),
    pearls: Math.max(0, Math.floor(finiteOr(parsed.pearls, fresh.pearls))),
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

  const boatTier = getCurrentBoatTier();
  for (const z of FISHING_ZONES) {
    if (z.requiredBoatTier <= boatTier) {
      if (!GameState.unlockedZones.includes(z.id)) GameState.unlockedZones.push(z.id);
      if (!GameState.discoveredZones.includes(z.id)) GameState.discoveredZones.push(z.id);
    }
  }

  return true;
}

function computeOfflineProgress() {
  const now = Date.now();
  const elapsedSec = Math.max(0, Math.min(28800, (now - (GameState.lastSavedAt || now)) / 1000));
  const rate = getPassiveFishPerSec();
  if (elapsedSec < 5 || rate <= 0) return 0;

  const cap = getCoolerCapacity();
  const freeSpace = Math.max(0, cap - GameState.cooler.length);
  const potential = Math.min(freeSpace, Math.floor(elapsedSec * rate * 0.65));
  const rareBoost = GameState.activeBaitBonus && Number.isFinite(GameState.activeBaitBonus.rareMult)
    ? GameState.activeBaitBonus.rareMult
    : 1.0;

  let added = 0;
  const pearlMult = 1 + GameState.pearls * 0.05;
  const sellMult = getSellMultiplier();
  for (let i = 0; i < potential; i++) {
    const roll = rollFishCatch(GameState.currentZone, 0.95, rareBoost, rareBoost);
    if (!roll) continue;
    const baitBonus = GameState.bait > 0 && GameState.activeBaitBonus
      ? GameState.activeBaitBonus.valueBonus
      : 1.0;
    if (GameState.bait > 0) {
      GameState.bait -= 1;
    }
    const baseVal = Math.max(1, Math.round(roll.value * pearlMult * baitBonus * 100) / 100);
    GameState.cooler.push({
      id: roll.species.id,
      name: roll.species.name,
      value: baseVal,
      lengthIn: roll.lengthIn,
      isShiny: roll.isShiny,
      rarity: roll.species.rarity
    });
    GameState.totalCaughtRun += 1;
    GameState.totalCaughtAllTime += 1;
    const offlineSoldVal = Math.max(1, Math.round(baseVal * sellMult * 100) / 100);
    if (offlineSoldVal > (GameState.bestCatchValue || 0)) {
      GameState.bestCatchValue = offlineSoldVal;
    }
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