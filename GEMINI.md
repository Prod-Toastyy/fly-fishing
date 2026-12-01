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
- `company.js` uses a grouped **Theme dropdown** (`#company-theme-select`) matching Pete's Pretzels with 28 themes across 4 groups (`THEME_UNLOCK_RULES`): 4 starters, 11 island/zone unlocks (`lake`, `river`, `coast`, `ocean` including `lantern`, `aurora`, `biolum`, `volcanic`), 4 Fly Fishing trophies (`firework`, `opal`, `trippy`, and `starlight` Celestial Tide for all 18 achievements), and 9 cross-game Pete's Pretzels unlocks synced via `CloudSave.loadPretzelsSave()` (`player_saves` on shared project `eefwqgonvdcvtghnaacr`), plus refreshes the embedded Top 10 leaderboard on open/sync/logout.
- `achievements.js` tracks 18 Angler Achievements (`FISHING_ACHIEVEMENTS`), renders `#modal-achievements` + HUD/Company pills, and rewards the **Celestial Tide** (`starlight`) theme upon 18/18 completion.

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
├── fish-svg.js         # Species-accurate SVG silhouettes/markings for all 25 fish + gilded/platinum shiny variants
├── fish-data.js        # RARITY_CONFIG, FISH_SPECIES (25), catch RNG/value calc
├── supabase.js         # CloudSave: Supabase Auth + cloud sync (`fishing_saves`) + cross-game Pete's Pretzels unlock fetch (`player_saves`) on shared project `eefwqgonvdcvtghnaacr`
├── state.js            # GameState, catalogs, localStorage save/load, offline progress, lifetimeEarnings & bestCatchValue
├── audio.js            # SoundManager: SFX (file probe + Web Audio synth fallbacks) & bridge to `window.ToastyyMusicDeck`
├── water.js            # WaterScene: WebGL water/sky (+2D fallback), vector boats, static dock, area-specific mountains/fog, angler in boat
├── cast.js             # CastDial timing meter & CAST_BANDS
├── emblem.js           # Emblem shapes, sanitizer/renderer, EmblemEditor (starts blank, no shape pre-selected)
├── company.js          # CompanyUI (name/emblem setup, company menu, 27-theme gated dropdown + cross-game unlocks, account UI via CloudSave)
├── leaderboard.js      # Embedded Top 10 leaderboard inside Company menu + throttled upsert to `fishing_profiles` / read from `fishing_leaderboard`
├── book.js             # Collection Book UI
├── main.js             # FlyFishingGame main loop, phase state machine, shop/research/travel/prestige/autosave
├── icon-192.png / icon-512.png / favicon.svg
├── audio/sfx/README.txt
├── img/ (bait PNGs, gear JPGs; not actively loaded)
└── music/              # 27 MP3s (10 zone ambient + 17 Toastyy Beats), downsampled
```

---

## 2. Script Load Order (`index.html`)

`toastyy-fx.js` → `zones.js` → `art.js` → `fish-svg.js` → `fish-data.js` → `supabase.js` → `state.js` → `audio.js` → `music-deck.js` → `water.js` → `cast.js` → `emblem.js` → `company.js` → `leaderboard.js` → `book.js` → `main.js`.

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
- **Progression:** 5 store tabs (poles, baits, boats, docks, nets) gated by 5 research unlocks; higher boats unlock zones. Prestige gives `floor(totalCaughtRun / 25)` Mastery Pearls (+5% value each); preserves `pearls`, `book`, `options`, `totalCaughtAllTime`, `lifetimeEarnings`, `bestCatchValue`, `discoveredZones`, `company`, `angler`.
- **Offline progress:** capped at 8h at 65% net rate.
- **Storage keys:** `localStorage["flyfishing_save_v2"]` (full state; import/export in Settings), `flyfishing_collapsed_sections_v1`, `flyfishing_crossgame_themes_v1` (cached Pete's Pretzels account theme unlocks, cleared on logout), cookie+localStorage `toastyy_theme`/`toastyy_fx`, deck prefs `toastyy_music_deck_v2` (legacy `toastyy_fish_deck_vol_v1`).
- **Accounts / cloud (`supabase.js`):** Shares Supabase project **`eefwqgonvdcvtghnaacr`** with Pete's Pretzels so one login works across both games. Cloud saves live in `fishing_saves` (`user_id`, `company_name`, `save_data`, `updated_at`); leaderboard profiles live in `fishing_profiles` / `fishing_leaderboard`; cross-game unlocks read Pete's Pretzels' `player_saves`. Sync-save and logout buttons live in the Company menu and Settings.

**Known issues / design notes:**
- Game is currently beatable in ~30 minutes (see rebalance idea in TODO).
