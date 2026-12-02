const BOAT_TIERS = [
  {
    id: "boat_pier_skiff",
    tier: 1,
    reqLevel: 1,
    name: "Pier Skiff",
    baseCost: 0,
    costScale: 1.0,
    biteSpeedMult: 1.0,
    desc: "Simple starter skiff tied right off the Home Pier."
  },
  {
    id: "skiff_2",
    tier: 2,
    reqLevel: 20,
    name: "Cedar Skiff",
    baseCost: 3200,
    costScale: 1.25,
    biteSpeedMult: 1.14,
    desc: "Sturdier hull built for open lakes and windier chop."
  },
  {
    id: "river_cat_3",
    tier: 3,
    reqLevel: 40,
    name: "River Cat Runner",
    baseCost: 52000,
    costScale: 1.5,
    biteSpeedMult: 1.28,
    desc: "Shallow-draft runner that holds steady in moving currents."
  },
  {
    id: "coastal_dory_4",
    tier: 4,
    reqLevel: 60,
    name: "Coastal Dory",
    baseCost: 420000,
    costScale: 1.85,
    biteSpeedMult: 1.46,
    desc: "High-sided coastal boat made for swells and estuaries."
  },
  {
    id: "deep_trawler_5",
    tier: 5,
    reqLevel: 80,
    name: "Deepwater Trawler",
    baseCost: 2900000,
    costScale: 2.25,
    biteSpeedMult: 1.68,
    desc: "Heavy-duty vessel engineered for deep offshore waters."
  }
];

const FISHING_ZONES = [
  {
    id: "pier",
    name: "Home Pier",
    requiredBoatTier: 1,
    requiredLevel: 1,
    baseXp: 15,
    valueMult: 1.0,
    biteIntervalSec: 3.45,
    themeClass: "theme-pier",
    tracks: ["music/painted_sky.mp3", "music/chill.mp3"],
    desc: "Cozy wooden pier out over calm waters with easy dockside bites to start your run."
  },
  {
    id: "lake",
    name: "Misty Lake",
    requiredBoatTier: 2,
    requiredLevel: 20,
    baseXp: 30,
    valueMult: 1.8,
    biteIntervalSec: 3.15,
    themeClass: "theme-lake",
    tracks: ["music/luminous_canopy.mp3", "music/midnight_pines.mp3"],
    desc: "Wide glassy water where trout and bass cruise deeper shelves."
  },
  {
    id: "river",
    name: "Amber River",
    requiredBoatTier: 3,
    requiredLevel: 40,
    baseXp: 58,
    valueMult: 3.2,
    biteIntervalSec: 2.9,
    themeClass: "theme-river",
    tracks: ["music/patterns_on_the_pane.mp3", "music/jazzy.mp3"],
    desc: "Fast currents, mossy boulders, and lively river species."
  },
  {
    id: "coast",
    name: "Sunset Coast",
    requiredBoatTier: 4,
    requiredLevel: 60,
    baseXp: 104,
    valueMult: 6.0,
    biteIntervalSec: 2.65,
    themeClass: "theme-coast",
    tracks: ["music/vibes.mp3", "music/the_only_creed.mp3"],
    desc: "Salt spray, tidal flats, and prized coastal catches."
  },
  {
    id: "ocean",
    name: "Deep Horizon",
    requiredBoatTier: 5,
    requiredLevel: 80,
    baseXp: 165,
    valueMult: 11.5,
    biteIntervalSec: 2.4,
    themeClass: "theme-ocean",
    tracks: ["music/binaural-deep-space.mp3", "music/crafting_music.mp3"],
    desc: "Open blue water with rare deep-dwellers and big payouts."
  }
];

const LEGACY_ZONE_MAP = {
  pond: "pier"
};

function normalizeZoneId(zoneId) {
  const mapped = (typeof zoneId === "string" && LEGACY_ZONE_MAP[zoneId]) || zoneId;
  const found = FISHING_ZONES.find((z) => z.id === mapped);
  return found ? found.id : FISHING_ZONES[0].id;
}

function getZoneById(zoneId) {
  const normalized = normalizeZoneId(zoneId);
  return FISHING_ZONES.find((z) => z.id === normalized) || FISHING_ZONES[0];
}

function getBoatByTier(tier) {
  return BOAT_TIERS.find((b) => b.tier === tier) || BOAT_TIERS[0];
}