/* zones.js — Fishing Zones, Boat Tiers & Zone Soundtrack Mapping */

const BOAT_TIERS = [
  {
    id: "boat_pier_skiff",
    tier: 1,
    name: "Pier Skiff",
    baseCost: 0,
    costScale: 1.0,
    biteSpeedMult: 1.0,
    desc: "Simple starter skiff tied right off the Home Pier."
  },
  {
    id: "skiff_2",
    tier: 2,
    name: "Cedar Skiff",
    baseCost: 120,
    costScale: 1.25,
    biteSpeedMult: 1.15,
    desc: "Sturdier hull built for open lakes and windier chop."
  },
  {
    id: "river_cat_3",
    tier: 3,
    name: "River Cat Runner",
    baseCost: 650,
    costScale: 1.5,
    biteSpeedMult: 1.32,
    desc: "Shallow-draft runner that holds steady in moving currents."
  },
  {
    id: "coastal_dory_4",
    tier: 4,
    name: "Coastal Dory",
    baseCost: 3200,
    costScale: 1.85,
    biteSpeedMult: 1.55,
    desc: "High-sided coastal boat made for swells and estuaries."
  },
  {
    id: "deep_trawler_5",
    tier: 5,
    name: "Deepwater Trawler",
    baseCost: 15000,
    costScale: 2.25,
    biteSpeedMult: 1.85,
    desc: "Heavy-duty vessel engineered for deep offshore waters."
  }
];

const FISHING_ZONES = [
  {
    id: "pier",
    name: "Home Pier",
    requiredBoatTier: 1,
    valueMult: 1.0,
    biteIntervalSec: 3.5,
    themeClass: "theme-pier",
    tracks: ["music/painted_sky.mp3", "music/chill.mp3"],
    desc: "Cozy wooden pier pilings with calm dockside bites to start your run."
  },
  {
    id: "pond",
    name: "Calm Pond",
    requiredBoatTier: 1,
    valueMult: 1.25,
    biteIntervalSec: 3.4,
    themeClass: "theme-pond",
    tracks: ["music/painted_sky.mp3", "music/chill.mp3"],
    desc: "Quiet lily pads, warm dusk light, and easy panfish."
  },
  {
    id: "lake",
    name: "Misty Lake",
    requiredBoatTier: 2,
    valueMult: 1.8,
    biteIntervalSec: 3.1,
    themeClass: "theme-lake",
    tracks: ["music/luminous_canopy.mp3", "music/midnight_pines.mp3"],
    desc: "Wide glassy water where trout and bass cruise deeper shelves."
  },
  {
    id: "river",
    name: "Amber River",
    requiredBoatTier: 3,
    valueMult: 3.2,
    biteIntervalSec: 2.85,
    themeClass: "theme-river",
    tracks: ["music/patterns_on_the_pane.mp3", "music/jazzy.mp3"],
    desc: "Fast currents, mossy boulders, and lively river species."
  },
  {
    id: "coast",
    name: "Sunset Coast",
    requiredBoatTier: 4,
    valueMult: 6.0,
    biteIntervalSec: 2.6,
    themeClass: "theme-coast",
    tracks: ["music/vibes.mp3", "music/the_only_creed.mp3"],
    desc: "Salt spray, tidal flats, and prized coastal catches."
  },
  {
    id: "ocean",
    name: "Deep Horizon",
    requiredBoatTier: 5,
    valueMult: 11.5,
    biteIntervalSec: 2.35,
    themeClass: "theme-ocean",
    tracks: ["music/binaural-deep-space.mp3", "music/crafting_music.mp3"],
    desc: "Open blue water with rare deep-dwellers and big payouts."
  }
];

function getZoneById(zoneId) {
  return FISHING_ZONES.find((z) => z.id === zoneId) || FISHING_ZONES[0];
}

function getBoatByTier(tier) {
  return BOAT_TIERS.find((b) => b.tier === tier) || BOAT_TIERS[0];
}

