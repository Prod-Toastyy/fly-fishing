# GEMINI.md — Fly Fishing (`fly-fishing-main`)

Static vanilla HTML/CSS/JS idle & cast fishing game ("Fly Fishing — Cozy Idle & Cast", part of `toastyy.art`). No bundler, package manager, or build step; all scripts run in global browser scope.

---

## 1. File Structure

```text
fly-fishing-main/
├── index.html                 # App shell, HUD, canvases, modals, inline deck CSS & Toastyy Beats player script
├── style.css                  # Base layout, 6 zone theme classes, HUD/scene/store/modal/emblem styles, CRT accents
├── toastyy-fx.js              # Global ToastyyFX theme engine (11 themes), animated FX canvas, CRT overlay, top nav bar
├── zones.js                   # BOAT_TIERS (5 tiers) & FISHING_ZONES (5 zones + ambient track lists)
├── art.js                     # Image prober (findArtUrl/getArtUrlSync) for img/<folder>/<id>.<ext> (currently uncalled)
├── fish-data.js               # RARITY_CONFIG (4), FISH_SPECIES (25), catch RNG/value calc, procedural SVG fish renderer
├── state.js                   # GameState, catalogs (poles/baits/docks/nets/research), localStorage save/load, offline progress
├── audio.js                   # SoundManager (global `sound`): zone BGM player, SFX file prober, Web Audio synth fallbacks
├── water.js                   # WaterScene: WebGL water/sky shader (+2D fallback), vector boats/scenery, rod/line/fish animations
├── cast.js                    # CastDial: half-circle timing meter & CAST_BANDS evaluation
├── emblem.js                  # 20 Path2D shapes, emblem JSON sanitizer/renderer, interactive EmblemEditor canvas
├── company.js                 # CompanyUI (name/emblem setup, company menu, theme picker) & AccountManager (Supabase auth)
├── book.js                    # CollectionBookUI: #modal-book species grid, zone tabs, silhouettes, HUD % pill
├── main.js                    # FlyFishingGame: main RAF loop, fishing phase state machine, shop/research/travel/prestige/autosave
├── toastyy-deck.js            # Unloaded alternate/legacy Toastyy Beats player script (not included in index.html)
├── icon-192.png               # App icon (not linked in index.html)
├── icon-512.png               # App icon (not linked in index.html)
├── audio/
│   └── sfx/
│       └── README.txt         # Documents optional drop-in SFX overrides (no audio files present)
├── img/
│   ├── README.txt             # Documents drop-in PNG specs for fish/bait/boats
│   ├── bait/                  # 5 PNGs: bait_bread.png, bait_cheese.png, bait_cricket.png, bait_minnow.png, bait_worm.png
│   └── gear/                  # 5 JPGs: deckhand_crew.jpg, green_band_tune.jpg, lure_craft.jpg, needle_tempo.jpg, wire_trap.jpg
└── music/                     # 27 MP3 files (10 zone ambient tracks + 17 Toastyy Beats tracks)
```

---

## 2. Script Load Order & Responsibilities

Loaded via `<script defer>` in `index.html` (top-to-bottom dependency order):

1. **`toastyy-fx.js`** — Exposes `window.ToastyyFX`. Injects `#toastyy-bar` top nav, `#toastyy-fx` background canvas, `.toastyy-crt` scanlines, and theme CSS.
2. **`zones.js`** — `BOAT_TIERS` (tiers 1–5: `boat_pier_skiff`, `skiff_2`, `river_cat_3`, `coastal_dory_4`, `deep_trawler_5`), `FISHING_ZONES` (`pier`, `lake`, `river`, `coast`, `ocean`), `getZoneById()`, `getBoatByTier()`.
3. **`art.js`** — `ART_ALIASES`, `ART_EXTS`, `getArtUrlSync()`, `findArtUrl()`. Loaded but not invoked by other scripts.
4. **`fish-data.js`** — `RARITY_CONFIG`, `FISH_SPECIES` (5 species per zone), `rollFishCatch()`, `buildVectorFishSvg()`, `getFishImageSync()`, `preloadAllFishImages()`, `createFishArtElement()`.
5. **`state.js`** — `SAVE_KEY` (`"flyfishing_save_v2"`), `POLE_CATALOG` (4), `BAIT_CATALOG` (3), `DOCK_CATALOG` (3), `NET_CATALOG` (3), `RESEARCH_CATALOG` (5), `SHOP_CATALOG`, global `GameState`, `saveGameToLocal()`, `loadGameFromLocal()`, `applyLoadedState()`, `computeOfflineProgress()` (capped at 8h / 28,800s at 65% net rate), `recordFishInBook()`.
6. **`audio.js`** — `SoundManager` class and global `sound` instance.
7. **`water.js`** — `WATER_VERT_SRC`, `WATER_FRAG_SRC`, `ZONE_PALETTES`, `VECTOR_BOATS`, `WaterScene` class.
8. **`cast.js`** — `CAST_BANDS` (`green`, `yellow`, `orange`, `red`) and `CastDial` class.
9. **`emblem.js`** — `EMBLEM_SHAPES` (20), `EMBLEM_BACKDROPS` (6), `EMBLEM_SWATCHES` (16), `sanitizeEmblem()`, `drawEmblem()`, `renderEmblemToCanvas()`, `EmblemEditor` class.
10. **`company.js`** — `validateCompanyName()`, `AccountManager` (dynamically loads `@supabase/supabase-js@2.45.4` from jsDelivr for email/password auth shared with Pete's Pretzels), `CompanyUI` class.
11. **`book.js`** — `CollectionBookUI` class.
12. **`main.js`** — `FISHING_PHASE`, `FlyFishingGame` class; boots on `DOMContentLoaded` as `window.flyFishingApp`.
13. **Inline `<script>` in `index.html`** — Runs immediately at end of `<body>` to power the Toastyy Beats deck (`#top-music-bar`, `#toast-audio`).

**Not loaded:** `toastyy-deck.js` is not referenced by `index.html`; its DOM IDs (`toast-xy-drawer`, `toast-fx-drawer`, `toast-music-drawer`, `.ipod-lcd-screen`) differ from the current `index.html` markup (`toast-fx-xy-dropdown`, `toast-music-dropdown`).

---

## 3. Audio System & Music Files

### A. Game Audio (`audio.js` — `SoundManager` / `sound`)
- **Zone BGM:** Off-DOM `new Audio()` (`sound.bgm`, `loop = true`). Selects randomly from the active zone's `tracks` array in `zones.js`; pauses/resumes on `visibilitychange`.
- **SFX:** Probes `audio/sfx/<slot>.{mp3,wav,ogg}` on startup for slots `swoosh`, `plop`, `charge`, `cast`, `splash`, `perfect`, `bite`, `catch`, `sell`, `upgrade` (aliases: `swoosh -> [swoosh, cast]`, `plop -> [plop, splash]`). Falls back to Web Audio API synthesis (`synthSwoosh`, `synthPlop`, `synthCharge`, oscillator tones) since `audio/sfx/` currently has no audio files.
- **Controls:** HUD mute button (`#btn-toggle-mute`) and Options modal sliders (`#opt-music-vol`, `#opt-sfx-vol`), saved in `GameState.options`.

### B. Toastyy Beats Player (`index.html` inline script)
- **Element:** `<audio id="toast-audio">` inside `#top-music-bar`, toggled via HUD mode pills (`#mode-ambient-btn` / `#mode-beats-btn`).
- **Web Audio FX Graph** (disabled on `file:` protocol): `MediaElementSource -> HighPass (20Hz–2.5kHz) -> LowPass (200Hz–20kHz) -> LowShelf Bass (115Hz, 0–+14dB) -> Dry/Wet Convolver Reverb (1.8s procedural IR) -> AnalyserNode (fftSize 256) -> Destination`.
- **Controls:** Play/Pause, Prev/Next, Seek, Volume (`localStorage["toastyy_fish_deck_vol_v1"]`), XY Pad (X = `playbackRate` `0.65x–1.35x` with `preservesPitch = false`; Y = tone readout), 4 rotary FX knobs, shuffled playlist drawer, 8-FPS marquee & 12-bar `#toast-eq-canvas`.
- **Mode interaction:** `pauseGameAmbientIfAny()` pauses other DOM `<audio>` elements (note: `sound.bgm` is created via `new Audio()` and not attached to the DOM). Switching to Ambient pauses `#toast-audio` and clicks `#btn-toggle-mute` if muted.

### C. `music/` Track Mapping (27 MP3s)

**Zone Ambient Tracks (10 — `zones.js`):**
| Zone ID | Zone Name | Tracks (`music/...`) |
|---|---|---|
| `pier` | Home Pier | `painted_sky.mp3`, `chill.mp3` |
| `lake` | Misty Lake | `luminous_canopy.mp3`, `midnight_pines.mp3` |
| `river` | Amber River | `patterns_on_the_pane.mp3`, `jazzy.mp3` |
| `coast` | Sunset Coast | `vibes.mp3`, `the_only_creed.mp3` |
| `ocean` | Deep Horizon | `binaural-deep-space.mp3`, `crafting_music.mp3` |

**Toastyy Beats Tracks (17 — `index.html` `TRACK_FILES` & `toastyy-deck.js`):**
- `chop - toastyy (instrumetnal).mp3`
- `depleted - toastyy (instrumetal).mp3`
- `drugrich - otis (p. toastyy).mp3`
- `extraterrestrial - toastyy (instrumetal).mp3`
- `highlight reel - toastyy x LC.mp3`
- `keef 2016 - toastyy (instrumental).mp3`
- `keoshi warrior - fettinyl x tez (p.toastyy).mp3`
- `make it work - toastyy x chronic b (instrumental).mp3`
- `my kitchen - fettinyl x toastyy.mp3`
- `PHANTOM - TAGGR (instrumental).mp3`
- `save her - fettinyl (p. toastyy).mp3`
- `so fried - toastyy.mp3`
- `space feds on me - toastyy (instrumental).mp3`
- `superman - toastyy.mp3`
- `too lame - toastyy.mp3`
- `wockyocky - fettinyl (p.toastyy).mp3`
- `yessir - toastyy (instrumental).mp3`

---

## 4. Theme & Visual Architecture

1. **Zone CSS Themes (`style.css` + `zones.js` + `main.js`):**
   - `body.theme-pond`, `theme-pier`, `theme-lake`, `theme-river`, `theme-coast`, `theme-ocean` set `--bg-page`, `--bg-surface`, `--bg-card`, `--bg-card-hover`, `--accent`, `--accent-strong`, `--accent-ink`.
   - `index.html` initializes `<body class="theme-pond">`; `FlyFishingGame.applyZoneTheme()` replaces it with the active zone's `themeClass` (`pier`/`lake`/`river`/`coast`/`ocean`).
2. **Global ToastyyFX Themes (`toastyy-fx.js` + `company.js`):**
   - 11 options in `ToastyyFX.THEMES`: `amber` (default), `meteors`, `tide`, `cloud`, `phosphor`, `synth`, `frost`, `abyss`, `velvet`, `storm`, and `zone` (clears `data-ui-theme` to use `style.css` zone colors).
   - Sets `data-ui-theme="<id>"` on `<html>` and `<body>` to override CSS variables.
   - Renders `#toastyy-fx` background canvas (`stars`, `meteors`, `waves`, `clouds`) and `.toastyy-crt` scanlines at `full`, `low`, or `off` (respects `prefers-reduced-motion`).
   - Persists in cookies (`toastyy_theme`, `toastyy_fx`, scoped to `.toastyy.art` when hosted there) + `localStorage` fallback.
3. **Scene Water Palettes (`water.js`):**
   - `ZONE_PALETTES` (`pier`, `lake`, `river`, `coast`, `ocean`) drives WebGL shader uniforms (`u_topColor`, `u_deepColor`, `u_foamColor`) and 2D fallback gradients independently of UI themes.
4. **Deck Color Sync (`index.html`):**
   - `syncThemeColors()` reads `--bg`, `--fg`/`--ink`, `--accent`, `--border` into `--deck-*` variables on `#top-music-bar`, re-syncing via `MutationObserver` on `body` and window clicks.

---

## 5. Runtime Architecture & Core Loops

```text
DOMContentLoaded -> window.flyFishingApp = new FlyFishingGame()
  ├── ToastyyFX.init({ current: "fishing" })
  ├── WaterScene (#water-canvas WebGL/2D + #scene-overlay 2D)
  ├── CastDial (#cast-dial 2D timing arc)
  ├── CollectionBookUI (#modal-book)
  ├── CompanyUI (#modal-setup, #modal-company, EmblemEditor, AccountManager)
  └── requestAnimationFrame loop:
        ├── stepSimulation(dtSec)   # Bite countdown, bite window timeout, passive net catching
        ├── castDial.update()       # Sweep oscillation while holding Cast / Space
        ├── waterScene.render()     # Shader water, scenery, boat, rod physics, bobber, fish leap, particles
        └── Auto-save every 10s     # Also saves on visibilitychange (hidden) & beforeunload
```

### Core Gameplay State Machine (`main.js` — `FISHING_PHASE`)
- `idle` → hold Cast button / `Space` → `charging` (sweeps `CastDial`, bends rod back, draws landing ring)
- Release → `casting` (`WaterScene.startCast` flies bobber to landing ratio `0.36 + 0.50 * quality`)
- Landing (`onCastLanded`) → `waiting_bite` (timer = `zone.biteIntervalSec / (boat.biteSpeedMult * pole.biteSpeedMult) * band.biteWaitMult`, min `0.45s`)
- Timer expires (`triggerBite`) → `biting` (`rollFishCatch()`, 3.0s window to click Reel / press `Space`; missing retracts line to `idle`)
- Reel in (`reelInHookedFish`) → applies `pole.valueMult * getSellMultiplier() * (1 + pearls * 0.05) * baitBonus`, consumes 1 bait if available, adds to `GameState.cooler` (or auto-sells if full & enabled), records in `GameState.book`, launches fish leap animation, returns to `idle`.

### Progression & Persistence
- **Store & Research (`state.js` / `main.js`):** 5 store tabs (`poles`, `baits`, `boats`, `docks`, `nets`) gated by 5 `RESEARCH_CATALOG` unlocks (`res_drift_nets`, `res_bait_chum`, `res_carbon_tackle`, `res_dock_expansion`, `res_offshore_gear`). Buying higher boat tiers unlocks corresponding zones in `FISHING_ZONES`.
- **Prestige (`#btn-prestige-reset`):** Awards `Math.floor(totalCaughtRun / 25)` Mastery Pearls (+5% catch value per Pearl); preserves `pearls`, `book`, `options`, `totalCaughtAllTime`, and `company`.
- **Storage Keys:**
  - `localStorage["flyfishing_save_v2"]` — Full `GameState` JSON (also exportable/importable in Options modal).
  - `localStorage["toastyy_fish_deck_vol_v1"]` — Beats deck volume (`0–100`).
  - Cookie + `localStorage`: `toastyy_theme`, `toastyy_fx`.
  - Supabase auth session (`company.js`, `persistSession: true`); cloud save/leaderboard are not yet implemented.

### Notable Codebase Details
- **Vector rendering vs. image assets:** Fish (`fish-data.js`) and boats (`water.js`) are rendered as procedural SVG/Canvas vectors. `img/bait/*.png` and `img/gear/*.jpg` exist on disk but are not currently loaded by any active script.
- **Starter boat ID fallback:** `zones.js` defines tier 1 boat as `boat_pier_skiff`, while `water.js` `VECTOR_BOATS` defines `jon_boat_1` and falls back to it (`VECTOR_BOATS[currentBoat.id] || VECTOR_BOATS.jon_boat_1`).
- **Sell multiplier application:** `getSellMultiplier()` (from owned dock upgrades) is applied both in `reelInHookedFish()` when computing catch value and again in `sellCooler()` when selling the cooler.
