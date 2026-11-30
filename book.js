/* book.js — Collection Book Modal with Silhouettes, Stats & Zone Completion */

class CollectionBookUI {
  constructor() {
    this.activeZoneFilter = "all";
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
  }

  renderGrid() {
    const allStats = this.getCompletionStats("all");
    this.summaryEl.textContent = `${allStats.caughtCount} / ${allStats.totalCount} Species Discovered (${allStats.pct}% Total)`;

    const speciesList =
      this.activeZoneFilter === "all" ? FISH_SPECIES : getFishByZone(this.activeZoneFilter);

    this.gridEl.innerHTML = "";

    for (const species of speciesList) {
      const entry = GameState.book[species.id] || {
        caughtCount: 0,
        bestLen: 0,
        shinyCount: 0,
        firstCaughtAt: null
      };
      const discovered = entry.caughtCount > 0;
      const rarityInfo = RARITY_CONFIG[species.rarity] || RARITY_CONFIG.common;

      const tile = document.createElement("div");
      tile.className = "fish-tile";
      tile.style.borderColor = discovered ? rarityInfo.color : "rgba(186, 224, 255, 0.12)";

      const art = createFishArtElement(species, {
        silhouette: !discovered,
        shiny: discovered && entry.shinyCount > 0,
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
      this.gridEl.appendChild(tile);
    }
  }
}