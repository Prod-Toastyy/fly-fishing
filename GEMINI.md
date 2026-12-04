# GEMINI.md — Fly Fishing (`fly-fishing-main`)

Static vanilla HTML/CSS/JS idle & cast fishing game ("Fly Fishing — Cozy Idle & Cast"), a `toastyy.art` game. No bundler, package manager, or build step; all scripts run in global browser scope. Live at `fishing.toastyy.art`.

> **Doc status:** Verified against the codebase.

---

## 0. Leaderboard & Company Menu Status

Front-end wiring is **DONE**:
- `leaderboard.js` is embedded directly inside `#modal-company` (no floating button) and displays the **Top 10** anglers (`Earnings` / `Caught` tabs + manual refresh).
- Reuses `CloudSave.client` from `supabase.js` (no second client), reads top-level `GameState`, and computes `collection_pct` from `GameState.book` / `FISH_SPECIES`.
- `state.js` tracks `lifetimeEarnings`, `bestCatchValue`, and `discoveredZones` (all preserved across prestige).
- `main.js` adds sold cash in `sellCooler()` and both auto-sell paths (active catch + passive net), and pushes on sell/prestige.
- `company.js` uses a grouped **Theme dropdown** (`#company-theme-select`) matching Pete's Pretzels with 28 themes across 4 groups (`THEME_UNLOCK_RULES`): 4 starters, 11 island/zone unlocks (`lake`, `river`, `coast`, `ocean` including `lantern`, `aurora`, `biolum`, `volcanic`), 4 Fly Fishing trophies (`firework`, `opal`, `trippy`, and `starlight` Celestial Tide for all 20 achievements), and 9 cross-game Pete's Pretzels unlocks synced via `CloudSave.loadPretzelsSave()` (`player_saves` on shared project `eefwqgonvdcvtghnaacr`), plus refreshes the embedded Top 10 leaderboard on open/sync/logout.
- `achievements.js` tracks 20 Angler Achievements (`FISHING_ACHIEVEMENTS`), renders `#modal-achievements` + HUD/Company pills, and rewards the **Celestial Tide** (`starlight`) theme upon 20/20 completion.

**Database permissions check (`eefwqgonvdcvtghnaacr`):**
- `supabase.js` connects to the **shared** Pete's Pretzels + Fly Fishing Supabase project (`eefwqgonvdcvtghnaacr`), NOT `jeoqaajrwfhbnraeuvov`.
- Because `public.fishing_leaderboard` uses `security_invoker = true`, `anon` and `authenticated` MUST have table-level `GRANT SELECT` on `public.fishing_profiles` (plus `INSERT, UPDATE, DELETE` for `authenticated`), otherwise queries fail with `permission denied for table fishing_profiles`.

---

## 1. File Structure

```text
fly-fishing-main/
├── index.html          # App shell, HUD, canvases, modals
├── style.css           # Base layout, 6 zone theme classes, HUD/scene/store/modal/emblem styles
├── toastyy-fx.js       # Shared (identical across all 3 repos): theme engine, FX canvas, CRT overlay, unified top menu bar + music player mount
├── music-deck.js       # Shared, self-contained Toastyy Beats / Ambient deck (replaces old inline deck and legacy toastyy-deck.js)
├── zones.js            # BOAT_TIERS (5) & FISHING_ZONES (5 + ambient track lists)
├── art.js              # Image prober (loaded by index.html)
├── fish-svg.js         # Species-accurate SVG silhouettes/markings for all 25 fish + shiny & rare modifier treatments (Giant, Golden, Ghost, Rainbow, Prismatic)
├── fish-data.js        # RARITY_CONFIG, FISH_MODIFIERS (5), FISH_SPECIES (25), catch RNG/modifier roll/value calc
├── supabase.js         # CloudSave: Supabase Auth + cloud sync (`fishing_saves`) + cross-game Pete's Pretzels unlock fetch (`player_saves`) on shared project `eefwqgonvdcvtghnaacr`
├── state.js            # GameState, catalogs (incl. Luck Charms + Pearl Luck Blessing), localStorage save/load, offline progress, lifetimeEarnings & bestCatchValue
├── achievements.js     # 20 Angler Achievements + Celestial Tide reward theme
├── audio.js            # SoundManager: SFX (file probe + Web Audio synth fallbacks incl. modifier/prismatic fanfares) & bridge to `window.ToastyyMusicDeck`
├── water.js            # WaterScene: WebGL water/sky (+2D fallback), vector boats, static dock, area-specific mountains/fog, angler in boat, remote party boats
├── cast.js             # CastDial timing meter & CAST_BANDS
├── emblem.js           # Emblem shapes, sanitizer/renderer, EmblemEditor (starts blank, no shape pre-selected)
├── company.js          # CompanyUI (name/emblem setup, company menu, 28-theme gated dropdown + cross-game unlocks, account UI via CloudSave)
├── leaderboard.js      # Embedded Top 10 leaderboard inside Company menu + throttled upsert to `fishing_profiles` / read from `fishing_leaderboard`
├── book.js             # Collection Book UI with per-species rare modifier pips & Modified filter
├── multiplayer.js      # FishingMultiplayer: Supabase Realtime Presence + Broadcast party lobbies (6-char Room ID, max 4 players, Live Catch Feed, +10%–+30% Party XP Boost)
├── main.js             # FlyFishingGame main loop, phase state machine, shop/research/travel/prestige/autosave + `window.FishingDebug` helpers
├── icon-192.png / icon-512.png / favicon.svg
├── audio/sfx/README.txt
├── img/ (bait PNGs, gear JPGs; not actively loaded)
└── music/              # 27 MP3s (10 zone ambient + 17 Toastyy Beats), downsampled
```

---

## 2. Script Load Order (`index.html`)

`toastyy-fx.js` → `zones.js` → `art.js` → `fish-svg.js` → `fish-data.js` → `supabase.js` → `state.js` → `achievements.js` → `audio.js` → `music-deck.js` → `water.js` → `cast.js` → `emblem.js` → `company.js` → `leaderboard.js` → `book.js` → `multiplayer.js` → `main.js`.

---

## 3. Audio

- **Unified top-menu-bar player (`music-deck.js`):** one `#toast-audio` element handles both **Ambient** (per-zone tracks from `zones.js`) and **Toastyy Beats** (17 tracks). Web Audio graph: HighPass → LowPass → LowShelf bass → **Bitcrush** (`CRUSH` knob via `AudioWorklet` + `WaveShaper` fallback) → dry/wet convolver reverb → Analyser → Master Gain. iOS fix: GainNode volume + `audio.muted`. FX/List popovers are compact; track names scroll at 8 FPS. Not available on `file:` protocol.
- **Settings modal:** SFX volume slider only (music volume lives in the top bar), Cloud Save, Display, Save/Run controls. Graphics/FX controls live ONLY in Settings; Customize Angler lives ONLY in the Company menu.
- **SFX (`audio.js`):** probes `audio/sfx/<slot>.{mp3,wav,ogg}`, falls back to Web Audio synthesis (no files currently present).

**Zone ambient tracks:** pier `painted_sky`, `chill`; lake `luminous_canopy`, `midnight_pines`; river `patterns_on_the_pane`, `jazzy`; coast `vibes`, `the_only_creed`; ocean `binaural-deep-space`, `crafting_music`.

**Toastyy Beats (17):** chop, depleted, drugrich, extraterrestrial, highlight reel, keef 2016, keoshi warrior, make it work, my kitchen, PHANTOM, save her, so fried, space feds on me, superman, too lame, wockyocky, yessir (exact filenames in `music-deck.js` — they contain typos like `instrumetal`; do not "fix" them without renaming the files).

---

## 4. Themes & Visuals

- **Zone CSS themes:** `theme-pond/pier/lake/river/coast/ocean` set the CSS variables; `applyZoneTheme()` swaps by active zone.
- **ToastyyFX themes (27):** 4 starters (`amber` default, `zone`, `phosphor`, `cloud`), 11 island/zone unlocks (`frost`, `tide`, `lantern`, `velvet`, `storm`, `aurora`, `synth`, `biolum`, `meteors`, `abyss`, `volcanic`), 3 Fly Fishing trophies (`firework`, `opal`, `trippy`), and 9 cross-game Pete's Pretzels unlocks (`emerald`, `indigo`, `sahara`, `cyber`, `coral`, `glacial`, `gold-solid`, `diamond-sparkly`, `rgb-rainbow`). Set `data-ui-theme` on `<html>`/`<body>`; persisted via cookie + localStorage (`toastyy_theme`, `toastyy_fx`).
- **Water palettes:** `ZONE_PALETTES` in `water.js` drive shader colors independently of UI theme.
- **Graphics defaults:** PC = High, mobile = Low/off; effects are culled accordingly.
- **Scene:** static dock (no floating house), area-specific mountains/fog, fisher centered in boat with customization (guy/girl + options), redesigned final boat (Deepwater Trawler).
- **Browser tab:** fish favicon + throttled live cash readout in the title.

---

## 5. Gameplay & Persistence

State machine (`FISHING_PHASE`): `idle` → hold Cast/Space → `charging` → release → `casting` → `waiting_bite` → `biting` (3s window) → reel → `idle`. Spacebar default scroll is prevented (Firefox hold/repeat fix).

- **UI:** "Sell Cooler" button lives on the cooler bar with live value readout. Tackle/Boat Store and Research Workshop are collapsible dropdown panels; completed research is hidden.
- **Progression:** 6 store tabs (`poles`, `baits`, `boats`, `docks`, `nets`, `luck`) gated by research & angler levels; higher boats unlock zones. Prestige grants Mastery Pearls (+20% XP & +10% Cash per Pearl); preserves `pearls`, `pearlLuckLevel`, `book`, `options`, `totalCaughtAllTime`, `lifetimeEarnings`, `bestCatchValue`, `discoveredZones`, `company`, `angler`, `achievements`.
- **Rare Fish Modifiers & Luck:** Independent non-overlapping roll from Shiny (`FISH_MODIFIERS` in `fish-data.js`): **Giant** (`2×`, 1/800), **Golden** (`3×`, 1/1,500), **Ghost** (`4×`, 1/3,000), **Rainbow** (`5×`, 1/6,000), **Prismatic** (`10×`, 1/25,000) — combined base ~1 in 407. Scales via 5 cash Luck Charms in Store → **Luck** (`+2.50×`) + 4 permanent Pearl Luck Blessing ranks (`+1.00×`), capping at `4.50×` (~1 in 90 combined, ~1 in 5,556 Prismatic). Passive nets roll at `0.5×` modifier luck. Tracked per species in `GameState.book[id].modifiers` and Collection Book modifier pips/filter; distinct SVG/CSS visuals culled under `Graphics = Off`.
- **Multiplayer Party Lobbies (`multiplayer.js`):** Up to 4 players per 6-char unambiguous Room ID (`ABCDEFGHJKLMNPQRSTUVWXYZ23456789`) over Supabase Realtime Presence + Broadcast (`flyfishing_room_<CODE>`) reusing `CloudSave.client` (works for both signed-in users & guests). Grants `+10% XP` per extra party member (max `+30%`), displays a live HUD pill (`#hud-party-pill`) when in a room, shows Live Catch Feed in `#modal-party`, and renders up to 3 same-zone party members' boats (hull by `boatTier`, custom angler, bobber pulse, floating catch callouts & name/level pill) in `water.js`.
- **Dev/QA Helpers (`window.FishingDebug`):** `forceModifier(key)`, `triggerCatch(modKey, { shiny })`, `getModifierOdds()`, `mockParty(count)`, `clearMockParty()`.
- **Offline progress:** capped at 8h at 65% net rate.
- **Storage keys:** `localStorage["flyfishing_save_v2"]` (full state; import/export in Settings), `flyfishing_collapsed_sections_v1`, `flyfishing_crossgame_themes_v1` (cached Pete's Pretzels account theme unlocks, cleared on logout), cookie+localStorage `toastyy_theme`/`toastyy_fx`, deck prefs `toastyy_music_deck_v2` (legacy `toastyy_fish_deck_vol_v1`).
- **Accounts / cloud (`supabase.js`):** Shares Supabase project **`eefwqgonvdcvtghnaacr`** and `toastyy_auth_v1` session with Pete's Pretzels and `toastyy.art`. Cloud saves live in `fishing_saves` (`user_id`, `company_name`, `save_data`, `updated_at`); leaderboard profiles live in `fishing_profiles` / `fishing_leaderboard`; cross-game unlocks read Pete's Pretzels' `player_saves`; unique cross-site usernames live in `public.profiles` (`supabase-migrations/001_unique_usernames.sql`, gracefully degrading if not yet migrated). Create Account requires email + unique username with live availability checks; legacy accounts without a `profiles` row get a one-time-per-session username prompt (delegated to `ToastyyShell.openUsernamePrompt` inside the `toastyy.art` shell, or `#modal-username-prompt` standalone). Exposes `window.FishingCloud` (`CloudSave`) so Multiplayer lobbies display the signed-in username automatically. Sync-save and logout buttons live in the Company menu and Settings.

**Known issues / design notes:**
- Game is currently beatable in ~30 minutes (see rebalance idea in TODO).
