/* book.js — Collection Book Modal with Silhouettes, Rare Modifier Tracking, Stats & Zone Completion */

class CollectionBookUI {
  constructor() {
    this.activeZoneFilter = "all";
    this.modifiedOnly = false;
    this.modalEl = document.getElementById("modal-book");
    this.tabsEl = document.getElementById("book-zone-tabs");
    this.gridEl = document.getElementById("book-grid");
    this.summaryEl = document.getElementById("book-summary");
    this.pillEl = document.getElementById("book-progress-pill");
  }

  getCompletionStats(zoneFilter = "all") {
    const list = zoneFilter === "all" ? FISH_SPECIES : getFishByZone(zoneFilter);
    const caughtCount = list.filter((f) => (GameState.book[f.id]?.caughtCount || 0) > 0).length;
    const totalCount = list.length;
    const pct = totalCount > 0 ? Math.round((caughtCount / totalCount) * 100) : 0;
    return { caughtCount, totalCount, pct };
  }

  getModifierSummary() {
    let totalModified = 0;
    const distinctFound = new Set();
    let speciesWithMod = 0;
    for (const sp of FISH_SPECIES) {
      const mods = GameState.book[sp.id]?.modifiers;
      if (!mods || typeof mods !== "object") continue;
      let any = false;
      for (const [k, cnt] of Object.entries(mods)) {
        const n = Math.max(0, Number(cnt) || 0);
        if (n > 0 && typeof FISH_MODIFIERS === "object" && FISH_MODIFIERS[k]) {
          totalModified += n;
          distinctFound.add(k);
          any = true;
        }
      }
      if (any) speciesWithMod += 1;
    }
    return {
      totalModified,
      distinctCount: distinctFound.size,
      totalTypes: typeof FISH_MODIFIER_ORDER !== "undefined" ? FISH_MODIFIER_ORDER.length : 5,
      speciesWithMod
    };
  }

  getBestModifierForEntry(entry) {
    if (!entry || !entry.modifiers || typeof entry.modifiers !== "object") return null;
    const order = typeof FISH_MODIFIER_ROLL_ORDER !== "undefined"
      ? FISH_MODIFIER_ROLL_ORDER
      : ["prismatic", "rainbow", "ghost", "golden", "giant"];
    for (const id of order) {
      if ((Number(entry.modifiers[id]) || 0) > 0) return id;
    }
    return null;
  }

  updateHudPill() {
    const { pct } = this.getCompletionStats("all");
    if (this.pillEl) {
      this.pillEl.textContent = `${pct}%`;
    }
  }

  open() {
    this.renderTabs();
    this.renderGrid();
    this.modalEl.classList.remove("hidden");
  }

  close() {
    this.modalEl.classList.add("hidden");
  }

  renderTabs() {
    const filterDefs = [{ id: "all", name: "All Waters" }, ...FISHING_ZONES];
    this.tabsEl.innerHTML = "";

    for (const tab of filterDefs) {
      const stats = this.getCompletionStats(tab.id);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn " + (this.activeZoneFilter === tab.id ? "btn-accent" : "btn-ghost");
      btn.textContent = `${tab.name} (${stats.caughtCount}/${stats.totalCount} • ${stats.pct}%)`;
      btn.addEventListener("click", () => {
        this.activeZoneFilter = tab.id;
        this.renderTabs();
        this.renderGrid();
      });
      this.tabsEl.appendChild(btn);
    }

    const modSummary = this.getModifierSummary();
    const modBtn = document.createElement("button");
    modBtn.type = "button";
    modBtn.className = "btn book-mod-filter " + (this.modifiedOnly ? "btn-accent" : "btn-ghost");
    modBtn.textContent = `✦ Modified (${modSummary.speciesWithMod})`;
    modBtn.title = "Filter to species caught with a Rare Modifier";
    modBtn.addEventListener("click", () => {
      this.modifiedOnly = !this.modifiedOnly;
      this.renderTabs();
      this.renderGrid();
    });
    this.tabsEl.appendChild(modBtn);
  }

  renderGrid() {
    const allStats = this.getCompletionStats("all");
    const modSummary = this.getModifierSummary();
    this.summaryEl.textContent =
      `${allStats.caughtCount} / ${allStats.totalCount} Species (${allStats.pct}%) • ` +
      `Rare Modifiers: ${modSummary.totalModified} caught (${modSummary.distinctCount}/${modSummary.totalTypes} types)`;

    let speciesList =
      this.activeZoneFilter === "all" ? FISH_SPECIES : getFishByZone(this.activeZoneFilter);

    if (this.modifiedOnly) {
      speciesList = speciesList.filter((sp) => Boolean(this.getBestModifierForEntry(GameState.book[sp.id])));
    }

    this.gridEl.innerHTML = "";

    if (speciesList.length === 0) {
      const empty = document.createElement("div");
      empty.className = "empty-panel-note";
      empty.textContent = "No rare modified fish caught in this filter yet — upgrade your Luck in the Store and keep casting!";
      this.gridEl.appendChild(empty);
      return;
    }

    const modOrder = typeof FISH_MODIFIER_ORDER !== "undefined"
      ? FISH_MODIFIER_ORDER
      : ["giant", "golden", "ghost", "rainbow", "prismatic"];

    for (const species of speciesList) {
      const entry = GameState.book[species.id] || {
        caughtCount: 0,
        bestLen: 0,
        shinyCount: 0,
        modifiers: {},
        firstCaughtAt: null
      };
      const discovered = entry.caughtCount > 0;
      const rarityInfo = RARITY_CONFIG[species.rarity] || RARITY_CONFIG.common;
      const bestMod = discovered ? this.getBestModifierForEntry(entry) : null;

      const tile = document.createElement("div");
      tile.className = "fish-tile" + (bestMod ? ` has-modifier mod-${bestMod}` : "");
      tile.style.borderColor = discovered ? rarityInfo.color : "rgba(186, 224, 255, 0.12)";

      const art = createFishArtElement(species, {
        silhouette: !discovered,
        shiny: discovered && entry.shinyCount > 0,
        modifier: bestMod,
        size: 112
      });

      const nameEl = document.createElement("div");
      nameEl.className = "fish-name";
      nameEl.style.color = discovered ? rarityInfo.color : "#8ea5ba";
      nameEl.textContent = discovered ? species.name : "??? (Undiscovered)";

      const statsEl = document.createElement("div");
      statsEl.className = "fish-stats";
      if (discovered) {
        statsEl.innerHTML =
          `<div>${rarityInfo.label} • Caught: <b>${entry.caughtCount}</b></div>` +
          `<div>Best: <b>${entry.bestLen.toFixed(1)}"</b> • Shiny: <b>${entry.shinyCount}</b></div>` +
          `<div>First: ${entry.firstCaughtAt || "—"}</div>`;
      } else {
        statsEl.innerHTML =
          `<div>${rarityInfo.label} • ${getZoneById(species.zone).name}</div>` +
          `<div>Catch to reveal stats</div>`;
      }

      tile.appendChild(art);
      tile.appendChild(nameEl);
      tile.appendChild(statsEl);

      if (discovered && typeof FISH_MODIFIERS === "object") {
        const pipsRow = document.createElement("div");
        pipsRow.className = "book-mod-pips";
        const mods = entry.modifiers && typeof entry.modifiers === "object" ? entry.modifiers : {};
        for (const modId of modOrder) {
          const info = FISH_MODIFIERS[modId];
          if (!info) continue;
          const cnt = Math.max(0, Number(mods[modId]) || 0);
          const pip = document.createElement("span");
          pip.className = `book-mod-pip mod-${modId}` + (cnt > 0 ? " is-found" : "");
          pip.title = cnt > 0
            ? `${info.label} (${info.valueMult}×) — Caught ${cnt}`
            : `${info.label} (${info.valueMult}×) — Not yet caught`;
          pip.textContent = cnt > 1 ? `${info.icon}${cnt}` : info.icon;
          pipsRow.appendChild(pip);
        }
        tile.appendChild(pipsRow);
      }

      this.gridEl.appendChild(tile);
    }
  }
}