/* achievements.js — Fly Fishing Achievements & Celestial Tide Reward Theme */

const FISHING_ACHIEVEMENTS = [
  {
    id: "first_catch",
    icon: "🎣",
    title: "First Bite",
    desc: "Reel in your very first fish.",
    check: (s) => (Number(s.totalCaughtAllTime) || 0) >= 1
  },
  {
    id: "perfect_cast",
    icon: "🎯",
    title: "Bullseye Caster",
    desc: "Land a Perfect cast in the green band.",
    check: (s) => (Number(s.perfectCasts) || 0) >= 1
  },
  {
    id: "perfect_10",
    icon: "⚡",
    title: "Rhythm Angler",
    desc: "Land 10 Perfect casts.",
    check: (s) => (Number(s.perfectCasts) || 0) >= 10
  },
  {
    id: "catch_50",
    icon: "🐟",
    title: "Seasoned Line",
    desc: "Catch 50 fish all-time.",
    check: (s) => (Number(s.totalCaughtAllTime) || 0) >= 50
  },
  {
    id: "catch_250",
    icon: "⚓",
    title: "Dock Legend",
    desc: "Catch 250 fish all-time.",
    check: (s) => (Number(s.totalCaughtAllTime) || 0) >= 250
  },
  {
    id: "catch_1000",
    icon: "🌊",
    title: "Master of the Tides",
    desc: "Catch 1,000 fish all-time.",
    check: (s) => (Number(s.totalCaughtAllTime) || 0) >= 1000
  },
  {
    id: "first_shiny",
    icon: "✨",
    title: "Gilded Glint",
    desc: "Catch your first Shiny fish.",
    check: (s) => countBookShinies(s) >= 1
  },
  {
    id: "shiny_3",
    icon: "💎",
    title: "Chasing Sparkles",
    desc: "Catch 3 Shiny fish.",
    check: (s) => countBookShinies(s) >= 3
  },
  {
    id: "legendary_catch",
    icon: "👑",
    title: "Mythic Hook",
    desc: "Catch any Legendary species.",
    check: (s) => countBookByRarity(s, "legendary") >= 1
  },
  {
    id: "big_haul",
    icon: "💵",
    title: "Trophy Catch",
    desc: "Land a single catch worth $100 or more.",
    check: (s) => (Number(s.bestCatchValue) || 0) >= 100
  },
  {
    id: "zone_lake",
    icon: "🌲",
    title: "Into the Mist",
    desc: "Unlock Misty Lake.",
    check: (s) => hasDiscoveredZone(s, "lake")
  },
  {
    id: "zone_river",
    icon: "🏞️",
    title: "Current Chaser",
    desc: "Unlock Amber River.",
    check: (s) => hasDiscoveredZone(s, "river")
  },
  {
    id: "zone_coast",
    icon: "🌅",
    title: "Salt Air",
    desc: "Unlock Sunset Coast.",
    check: (s) => hasDiscoveredZone(s, "coast")
  },
  {
    id: "zone_ocean",
    icon: "🚢",
    title: "Deep Horizon",
    desc: "Unlock Deep Horizon & the Deepwater Trawler.",
    check: (s) => hasDiscoveredZone(s, "ocean")
  },
  {
    id: "all_research",
    icon: "🔬",
    title: "Tackle Engineer",
    desc: "Complete all Research Workshop projects.",
    check: (s) => Array.isArray(s.researched) && s.researched.length >= (typeof RESEARCH_CATALOG !== "undefined" ? RESEARCH_CATALOG.length : 10)
  },
  {
    id: "earn_10k",
    icon: "🏦",
    title: "Harbor Tycoon",
    desc: "Earn $10,000 in lifetime fishing sales.",
    check: (s) => (Number(s.lifetimeEarnings) || 0) >= 10000
  },
  {
    id: "prestige_1",
    icon: "🫧",
    title: "Pearl Diver",
    desc: "Prestige at least once for Mastery Pearls.",
    check: (s) => ((Number(s.pearls) || 0) + (Number(s.pearlLuckLevel) || 0)) >= 1
  },
  {
    id: "book_100",
    icon: "📖",
    title: "Complete Angler",
    desc: "Discover all 25 species in the Collection Book.",
    check: (s) => countDiscoveredSpecies(s) >= (typeof FISH_SPECIES !== "undefined" ? FISH_SPECIES.length : 25)
  },
  {
    id: "first_modifier",
    icon: "🍀",
    title: "Touched by Luck",
    desc: "Catch your first Rare Modified fish (Giant, Golden, Ghost, Rainbow, or Prismatic).",
    check: (s) => countBookModifiers(s).total >= 1
  },
  {
    id: "modifier_collector",
    icon: "🌈",
    title: "Collector of Wonders",
    desc: "Discover 3 distinct Rare Modifiers or land a Rainbow / Prismatic fish.",
    check: (s) => {
      const m = countBookModifiers(s);
      return m.distinct.size >= 3 || m.distinct.has("rainbow") || m.distinct.has("prismatic");
    }
  }
];

function countBookModifiers(state) {
  const distinct = new Set();
  let total = 0;
  if (!state || !state.book) return { total, distinct };
  for (const entry of Object.values(state.book)) {
    const mods = entry && entry.modifiers;
    if (!mods || typeof mods !== "object") continue;
    for (const [k, cnt] of Object.entries(mods)) {
      const n = Math.max(0, Number(cnt) || 0);
      if (n > 0) {
        total += n;
        distinct.add(k);
      }
    }
  }
  return { total, distinct };
}

function countBookShinies(state) {
  if (!state || !state.book) return 0;
  let total = 0;
  for (const entry of Object.values(state.book)) {
    total += Math.max(0, Number(entry && entry.shinyCount) || 0);
  }
  return total;
}

function countDiscoveredSpecies(state) {
  if (!state || !state.book || typeof FISH_SPECIES === "undefined") return 0;
  let count = 0;
  for (const sp of FISH_SPECIES) {
    if (state.book[sp.id] && state.book[sp.id].caughtCount > 0) count += 1;
  }
  return count;
}

function countBookByRarity(state, rarity) {
  if (!state || !state.book || typeof FISH_SPECIES === "undefined") return 0;
  let count = 0;
  for (const sp of FISH_SPECIES) {
    if (sp.rarity === rarity && state.book[sp.id] && state.book[sp.id].caughtCount > 0) count += 1;
  }
  return count;
}

function hasDiscoveredZone(state, zoneId) {
  if (!state) return false;
  const unlocked = Array.isArray(state.unlockedZones) ? state.unlockedZones : [];
  const discovered = Array.isArray(state.discoveredZones) ? state.discoveredZones : [];
  return unlocked.includes(zoneId) || discovered.includes(zoneId);
}

const FishingAchievements = {
  game: null,

  init(game) {
    this.game = game;
    this.check(true);
    this.updateHudPill();
  },

  getUnlockedIds(state = GameState) {
    if (!state || !Array.isArray(state.achievements)) return [];
    const valid = new Set(FISHING_ACHIEVEMENTS.map((a) => a.id));
    return Array.from(new Set(state.achievements.filter((id) => valid.has(id))));
  },

  getStats(state = GameState) {
    const unlocked = this.getUnlockedIds(state);
    const total = FISHING_ACHIEVEMENTS.length;
    return {
      unlocked: unlocked.length,
      total,
      allUnlocked: unlocked.length >= total,
      ids: unlocked
    };
  },

  hasAll(state = GameState) {
    return this.getStats(state).allUnlocked;
  },

  check(silent = false) {
    if (typeof GameState === "undefined" || !GameState) return [];
    if (!Array.isArray(GameState.achievements)) GameState.achievements = [];
    const owned = new Set(GameState.achievements);
    const newlyUnlocked = [];

    for (const ach of FISHING_ACHIEVEMENTS) {
      if (owned.has(ach.id)) continue;
      let passed = false;
      try { passed = Boolean(ach.check(GameState)); } catch (_) { passed = false; }
      if (passed) {
        owned.add(ach.id);
        GameState.achievements.push(ach.id);
        newlyUnlocked.push(ach);
      }
    }

    if (newlyUnlocked.length > 0) {
      this.updateHudPill();
      if (!silent) {
        if (typeof sound !== "undefined" && typeof sound.playSfx === "function") {
          sound.playSfx("achievement");
        }
        const shown = newlyUnlocked.slice(0, 3);
        for (const ach of shown) {
          if (this.game && typeof this.game.showToast === "function") {
            this.game.showToast(`🏆 Achievement: ${ach.title}`);
          }
        }
        if (newlyUnlocked.length > 3 && this.game && typeof this.game.showToast === "function") {
          this.game.showToast(`🏆 +${newlyUnlocked.length - 3} more achievements unlocked!`);
        }
        if (this.game && this.game.company && typeof this.game.company.checkNewTrophyThemes === "function") {
          this.game.company.checkNewTrophyThemes();
        }
      }
      const modal = document.getElementById("modal-achievements");
      if (modal && !modal.classList.contains("hidden")) {
        this.renderModal();
      }
    }
    return newlyUnlocked;
  },

  updateHudPill() {
    const { unlocked, total } = this.getStats();
    const pill = document.getElementById("ach-progress-pill");
    if (pill) pill.textContent = `${unlocked}/${total}`;
    const companyPill = document.getElementById("company-ach-pill");
    if (companyPill) companyPill.textContent = `${unlocked} / ${total}`;
  },

  openModal() {
    this.check(false);
    this.renderModal();
    const modal = document.getElementById("modal-achievements");
    if (modal) modal.classList.remove("hidden");
  },

  renderModal() {
    const { unlocked, total, allUnlocked, ids } = this.getStats();
    const owned = new Set(ids);

    const summaryEl = document.getElementById("achievements-summary");
    if (summaryEl) {
      summaryEl.textContent = `${unlocked} / ${total} Achievements Unlocked`;
    }

    const bannerEl = document.getElementById("achievements-reward-banner");
    if (bannerEl) {
      bannerEl.classList.toggle("is-unlocked", allUnlocked);
      bannerEl.innerHTML = allUnlocked
        ? `<span>🌟 <strong>Reward Unlocked:</strong> <strong>Celestial Tide</strong> theme is now available in your Company Theme picker (and across toastyy.art)!</span>` +
          `<button type="button" id="btn-equip-celestial" class="btn btn-accent">Equip Celestial Tide</button>`
        : `<span>🌟 <strong>Completion Reward:</strong> Unlock all ${total} achievements to earn the exclusive <strong>Celestial Tide</strong> theme (${total - unlocked} remaining).</span>`;

      const equipBtn = document.getElementById("btn-equip-celestial");
      if (equipBtn) {
        equipBtn.addEventListener("click", () => {
          if (window.ToastyyFX) {
            ToastyyFX.setTheme("starlight");
            if (this.game && this.game.company) this.game.company.renderThemeDropdown();
            if (this.game) this.game.showToast("Equipped Celestial Tide theme!");
          }
        });
      }
    }

    const grid = document.getElementById("achievements-grid");
    if (!grid) return;
    grid.innerHTML = "";

    for (const ach of FISHING_ACHIEVEMENTS) {
      const done = owned.has(ach.id);
      const card = document.createElement("div");
      card.className = "ach-card" + (done ? " is-done" : " is-locked");
      card.innerHTML =
        `<div class="ach-icon" aria-hidden="true">${done ? ach.icon : "🔒"}</div>` +
        `<div class="ach-body">` +
          `<div class="ach-title">${ach.title}</div>` +
          `<div class="ach-desc">${ach.desc}</div>` +
        `</div>` +
        `<span class="ach-status">${done ? "DONE" : "LOCKED"}</span>`;
      grid.appendChild(card);
    }
  }
};

window.FISHING_ACHIEVEMENTS = FISHING_ACHIEVEMENTS;
window.FishingAchievements = FishingAchievements;
