(() => {
  "use strict";

  const FEATURED_SLOT = {
    id: "slot-00",
    code: "Featured Slot // 00",
    number: "00",
    title: "Featured Concept Slot 00",
    category: "Hardware",
    stage: "Concept Template",
    stageClass: "stage-concept",
    price: 0,
    priceLabel: "$—",
    materials: "Placeholder BOM · Enclosure + Core Module",
    description:
      "Flagship hero slot reserved for your headline invention. Replace this copy, price, and schematic SVG when your primary product is ready to showcase.",
    schematicType: "featured"
  };

  /**
   * Edit PRODUCT_SLOTS below to populate the storefront with real inventions.
   * Keep prices numeric (0 renders as "$00.00" placeholder).
   */
  const PRODUCT_SLOTS = [
    {
      id: "slot-01",
      code: "Slot // 01",
      number: "01",
      title: "Invention Slot 01",
      category: "Hardware",
      stage: "Concept",
      stageClass: "stage-concept",
      price: 0,
      priceLabel: "$00.00",
      materials: "Anodized Aluminum · Custom PCB (TBD)",
      description:
        "Add your product pitch, target use case, or key feature here.",
      schematicType: "module"
    },
    {
      id: "slot-02",
      code: "Slot // 02",
      number: "02",
      title: "Invention Slot 02",
      category: "Everyday Carry",
      stage: "Prototype",
      stageClass: "stage-prototype",
      price: 0,
      priceLabel: "$00.00",
      materials: "Machined Titanium · Silicone Seal (TBD)",
      description:
        "Add your product pitch, target use case, or key feature here.",
      schematicType: "pocket"
    },
    {
      id: "slot-03",
      code: "Slot // 03",
      number: "03",
      title: "Invention Slot 03",
      category: "Desk & Studio",
      stage: "Concept",
      stageClass: "stage-concept",
      price: 0,
      priceLabel: "$00.00",
      materials: "Bead-Blasted Steel · Rotary Encoder (TBD)",
      description:
        "Add your product pitch, target use case, or key feature here.",
      schematicType: "dial"
    },
    {
      id: "slot-04",
      code: "Slot // 04",
      number: "04",
      title: "Invention Slot 04",
      category: "Software",
      stage: "In Queue",
      stageClass: "stage-queue",
      price: 0,
      priceLabel: "$00.00",
      materials: "Local-First App · Cross-Platform (TBD)",
      description:
        "Add your product pitch, target use case, or key feature here.",
      schematicType: "grid"
    },
    {
      id: "slot-05",
      code: "Slot // 05",
      number: "05",
      title: "Invention Slot 05",
      category: "Hardware",
      stage: "Prototype",
      stageClass: "stage-prototype",
      price: 0,
      priceLabel: "$00.00",
      materials: "CNC Polycarbonate · USB-C Interface (TBD)",
      description:
        "Add your product pitch, target use case, or key feature here.",
      schematicType: "sensor"
    },
    {
      id: "slot-06",
      code: "Slot // 06",
      number: "06",
      title: "Invention Slot 06",
      category: "Desk & Studio",
      stage: "In Queue",
      stageClass: "stage-queue",
      price: 0,
      priceLabel: "$00.00",
      materials: "Modular Rail · Magnetic Dock (TBD)",
      description:
        "Add your product pitch, target use case, or key feature here.",
      schematicType: "dock"
    }
  ];

  const ALL_SLOTS_BY_ID = new Map(
    [FEATURED_SLOT, ...PRODUCT_SLOTS].map((slot) => [slot.id, slot])
  );

  const state = {
    category: "All",
    search: "",
    bag: [],
    activeModalSlotId: null,
    lastFocusedElement: null
  };

  // DOM References
  const catalogGrid = document.getElementById("catalog-grid");
  const catalogEmpty = document.getElementById("catalog-empty");
  const catalogCount = document.getElementById("catalog-count");
  const categoryFilters = document.getElementById("category-filters");
  const searchInput = document.getElementById("catalog-search");
  const resetFiltersBtn = document.getElementById("reset-filters-btn");

  const viewFeaturedBtn = document.getElementById("view-featured-btn");
  const featuredInspectTrigger = document.getElementById("featured-inspect-trigger");

  const modalBackdrop = document.getElementById("concept-modal-backdrop");
  const closeModalBtn = document.getElementById("close-modal-btn");
  const modalCloseSecondaryBtn = document.getElementById("modal-close-secondary-btn");
  const modalSlotCode = document.getElementById("modal-slot-code");
  const modalTitle = document.getElementById("modal-title");
  const modalSchematic = document.getElementById("modal-schematic");
  const modalBadges = document.getElementById("modal-badges");
  const modalDescription = document.getElementById("modal-description");
  const specStage = document.getElementById("spec-stage");
  const specCategory = document.getElementById("spec-category");
  const specMaterials = document.getElementById("spec-materials");
  const specPrice = document.getElementById("spec-price");
  const modalAddBagBtn = document.getElementById("modal-add-bag-btn");

  const openBagBtn = document.getElementById("open-bag-btn");
  const bagCount = document.getElementById("bag-count");
  const bagBackdrop = document.getElementById("bag-backdrop");
  const closeBagBtn = document.getElementById("close-bag-btn");
  const bagItemsEl = document.getElementById("bag-items");
  const bagSubtotalEl = document.getElementById("bag-subtotal");
  const clearBagBtn = document.getElementById("clear-bag-btn");

  const mobileMenuBtn = document.getElementById("mobile-menu-btn");
  const mobileNav = document.getElementById("mobile-nav");

  function formatMoney(amount) {
    if (!Number.isFinite(amount) || amount <= 0) {
      return "$00.00";
    }
    return `$${amount.toFixed(2)}`;
  }

  function buildSchematicSvg(slot) {
    const num = slot.number;
    const shapes = {
      featured: `
        <rect x="64" y="42" width="232" height="136" rx="14" stroke="rgba(255,255,255,0.2)" stroke-dasharray="4 4" />
        <rect x="86" y="60" width="188" height="100" rx="10" stroke="#38bdf8" stroke-width="1.5" fill="rgba(56,189,248,0.05)" />
        <circle cx="136" cy="110" r="28" stroke="#38bdf8" stroke-width="1.4" />
        <circle cx="136" cy="110" r="12" stroke="rgba(255,255,255,0.45)" stroke-dasharray="3 3" />
        <rect x="182" y="82" width="72" height="24" rx="4" stroke="rgba(255,255,255,0.35)" />
        <path d="M192 94h52" stroke="#f59e0b" stroke-width="1.5" stroke-linecap="round" />
        <rect x="182" y="116" width="72" height="24" rx="4" stroke="rgba(255,255,255,0.28)" />
      `,
      module: `
        <rect x="74" y="44" width="172" height="104" rx="12" stroke="rgba(255,255,255,0.3)" stroke-width="1.4" fill="rgba(56,189,248,0.04)" />
        <rect x="92" y="62" width="68" height="68" rx="8" stroke="#38bdf8" stroke-width="1.4" />
        <circle cx="126" cy="96" r="18" stroke="rgba(255,255,255,0.45)" stroke-dasharray="3 3" />
        <circle cx="126" cy="96" r="4" fill="#38bdf8" />
        <path d="M178 72h50M178 88h50M178 104h34M178 120h44" stroke="rgba(255,255,255,0.38)" stroke-width="1.4" stroke-linecap="round" />
      `,
      pocket: `
        <rect x="92" y="34" width="136" height="124" rx="22" stroke="rgba(255,255,255,0.3)" stroke-width="1.4" fill="rgba(245,158,11,0.04)" />
        <rect x="110" y="52" width="100" height="88" rx="14" stroke="#f59e0b" stroke-width="1.3" stroke-dasharray="4 3" />
        <circle cx="160" cy="80" r="16" stroke="rgba(255,255,255,0.5)" stroke-width="1.4" />
        <path d="M128 118h64" stroke="#f59e0b" stroke-width="1.6" stroke-linecap="round" />
      `,
      dial: `
        <rect x="68" y="42" width="184" height="108" rx="12" stroke="rgba(255,255,255,0.28)" stroke-width="1.4" fill="rgba(56,189,248,0.04)" />
        <circle cx="132" cy="96" r="34" stroke="#38bdf8" stroke-width="1.5" />
        <circle cx="132" cy="96" r="20" stroke="rgba(255,255,255,0.35)" stroke-dasharray="3 3" />
        <path d="M132 96l18-14" stroke="#38bdf8" stroke-width="1.8" stroke-linecap="round" />
        <rect x="184" y="64" width="48" height="14" rx="4" stroke="rgba(255,255,255,0.35)" />
        <rect x="184" y="88" width="48" height="14" rx="4" stroke="rgba(255,255,255,0.35)" />
        <rect x="184" y="112" width="48" height="14" rx="4" stroke="#a78bfa" />
      `,
      grid: `
        <rect x="66" y="40" width="188" height="112" rx="10" stroke="rgba(255,255,255,0.28)" stroke-width="1.4" fill="rgba(167,139,250,0.04)" />
        <path d="M66 64h188" stroke="rgba(255,255,255,0.2)" />
        <circle cx="82" cy="52" r="3" fill="rgba(255,255,255,0.4)" />
        <circle cx="94" cy="52" r="3" fill="rgba(255,255,255,0.4)" />
        <rect x="84" y="78" width="64" height="56" rx="6" stroke="#a78bfa" stroke-width="1.4" />
        <rect x="160" y="78" width="76" height="24" rx="5" stroke="rgba(255,255,255,0.35)" />
        <rect x="160" y="110" width="76" height="24" rx="5" stroke="rgba(56,189,248,0.5)" />
      `,
      sensor: `
        <polygon points="160,34 228,72 228,124 160,158 92,124 92,72" stroke="rgba(255,255,255,0.3)" stroke-width="1.4" fill="rgba(245,158,11,0.04)" />
        <circle cx="160" cy="96" r="28" stroke="#f59e0b" stroke-width="1.4" />
        <path d="M122 96h76M160 58v76" stroke="rgba(255,255,255,0.25)" stroke-dasharray="3 3" />
        <circle cx="160" cy="96" r="6" fill="#f59e0b" />
      `,
      dock: `
        <rect x="58" y="68" width="204" height="66" rx="10" stroke="rgba(255,255,255,0.3)" stroke-width="1.4" fill="rgba(167,139,250,0.04)" />
        <rect x="76" y="50" width="44" height="54" rx="6" stroke="#a78bfa" stroke-width="1.4" />
        <rect x="138" y="42" width="44" height="62" rx="6" stroke="#38bdf8" stroke-width="1.4" />
        <rect x="200" y="56" width="44" height="48" rx="6" stroke="rgba(255,255,255,0.4)" stroke-width="1.4" />
        <path d="M76 118h168" stroke="rgba(255,255,255,0.24)" stroke-dasharray="4 4" />
      `
    };

    const viewBox = slot.schematicType === "featured" ? "0 0 360 220" : "0 0 320 192";
    const cornerX = slot.schematicType === "featured" ? 344 : 304;
    const cornerY = slot.schematicType === "featured" ? 196 : 172;
    const labelX = slot.schematicType === "featured" ? 180 : 160;
    const labelY = slot.schematicType === "featured" ? 202 : 178;

    return `
      <svg viewBox="${viewBox}" width="100%" height="100%" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M16 20h12M16 20v12M${cornerX} 20h-12M${cornerX} 20v12M16 ${cornerY}h12M16 ${cornerY}v-12M${cornerX} ${cornerY}h-12M${cornerX} ${cornerY}v-12" stroke="rgba(255,255,255,0.2)" stroke-width="1.2" />
        ${shapes[slot.schematicType] || shapes.module}
        <text x="${labelX}" y="${labelY}" text-anchor="middle" fill="rgba(255,255,255,0.45)" font-family="JetBrains Mono, monospace" font-size="10">
          SCHEMATIC // ${num}
        </text>
      </svg>
    `;
  }

  function getFilteredSlots() {
    const query = state.search.trim().toLowerCase();
    return PRODUCT_SLOTS.filter((slot) => {
      const matchesCategory = state.category === "All" || slot.category === state.category;
      if (!matchesCategory) {
        return false;
      }
      if (!query) {
        return true;
      }
      const haystack = `${slot.title} ${slot.category} ${slot.stage} ${slot.description} ${slot.code}`.toLowerCase();
      return haystack.includes(query);
    });
  }

  function renderCatalog() {
    const filtered = getFilteredSlots();
    catalogCount.textContent = `Showing ${filtered.length} of ${PRODUCT_SLOTS.length} slots`;

    if (filtered.length === 0) {
      catalogGrid.innerHTML = "";
      catalogEmpty.hidden = false;
      return;
    }

    catalogEmpty.hidden = true;
    catalogGrid.innerHTML = filtered
      .map(
        (slot) => `
          <article class="product-card" data-slot-id="${slot.id}">
            <button
              type="button"
              class="card-schematic-btn"
              data-action="inspect"
              data-slot-id="${slot.id}"
              aria-label="Inspect ${slot.title}"
            >
              <div class="card-schematic" aria-hidden="true">
                ${buildSchematicSvg(slot)}
              </div>
            </button>

            <div class="card-body">
              <div class="card-meta-row">
                <span class="category-tag">${slot.category}</span>
                <span class="stage-pill ${slot.stageClass}">${slot.stage}</span>
              </div>

              <h3 class="card-title">${slot.title}</h3>
              <p class="card-desc">${slot.description}</p>

              <div class="card-footer">
                <span class="card-price">${slot.priceLabel}</span>
                <div class="card-actions">
                  <button
                    type="button"
                    class="btn btn-secondary btn-sm"
                    data-action="inspect"
                    data-slot-id="${slot.id}"
                  >
                    Inspect
                  </button>
                  <button
                    type="button"
                    class="btn btn-primary btn-sm"
                    data-action="add-to-bag"
                    data-slot-id="${slot.id}"
                  >
                    + Bag
                  </button>
                </div>
              </div>
            </div>
          </article>
        `
      )
      .join("");
  }

  function renderBag() {
    const totalCount = state.bag.reduce((sum, entry) => sum + entry.qty, 0);
    const totalAmount = state.bag.reduce((sum, entry) => {
      const slot = ALL_SLOTS_BY_ID.get(entry.id);
      return sum + (slot ? slot.price * entry.qty : 0);
    }, 0);

    bagCount.textContent = String(totalCount);
    bagSubtotalEl.textContent = formatMoney(totalAmount);
    clearBagBtn.disabled = state.bag.length === 0;

    if (state.bag.length === 0) {
      bagItemsEl.innerHTML = `
        <div class="bag-empty">
          <p>Your bag preview is empty.</p>
          <span>Use "+ Bag" on any invention slot to test the drawer interaction.</span>
        </div>
      `;
      return;
    }

    bagItemsEl.innerHTML = state.bag
      .map((entry) => {
        const slot = ALL_SLOTS_BY_ID.get(entry.id);
        if (!slot) {
          return "";
        }
        return `
          <div class="bag-item" data-slot-id="${slot.id}">
            <div class="bag-item-info">
              <h3 class="bag-item-title">${slot.title}</h3>
              <p class="bag-item-meta">${slot.category} · ${slot.priceLabel}</p>
            </div>
            <div class="bag-item-controls">
              <button
                type="button"
                class="qty-btn"
                data-bag-action="decrement"
                data-slot-id="${slot.id}"
                aria-label="Decrease quantity of ${slot.title}"
              >
                -
              </button>
              <span class="qty-value" aria-label="Quantity">${entry.qty}</span>
              <button
                type="button"
                class="qty-btn"
                data-bag-action="increment"
                data-slot-id="${slot.id}"
                aria-label="Increase quantity of ${slot.title}"
              >
                +
              </button>
              <button
                type="button"
                class="remove-item-btn"
                data-bag-action="remove"
                data-slot-id="${slot.id}"
                aria-label="Remove ${slot.title} from bag"
              >
                ×
              </button>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function addToBag(slotId) {
    if (!ALL_SLOTS_BY_ID.has(slotId)) {
      return;
    }
    const existing = state.bag.find((item) => item.id === slotId);
    if (existing) {
      existing.qty += 1;
    } else {
      state.bag.push({ id: slotId, qty: 1 });
    }
    renderBag();
  }

  function updateBagItem(slotId, action) {
    const index = state.bag.findIndex((item) => item.id === slotId);
    if (index === -1) {
      return;
    }

    if (action === "increment") {
      state.bag[index].qty += 1;
    } else if (action === "decrement") {
      state.bag[index].qty -= 1;
      if (state.bag[index].qty <= 0) {
        state.bag.splice(index, 1);
      }
    } else if (action === "remove") {
      state.bag.splice(index, 1);
    }

    renderBag();
  }

  function syncScrollLock() {
    const modalOpen = !modalBackdrop.hidden;
    const bagOpen = !bagBackdrop.hidden;
    document.body.classList.toggle("no-scroll", modalOpen || bagOpen);
  }

  function openModal(slotId, triggerEl) {
    const slot = ALL_SLOTS_BY_ID.get(slotId);
    if (!slot) {
      return;
    }

    state.lastFocusedElement = triggerEl || document.activeElement;
    state.activeModalSlotId = slotId;

    modalSlotCode.textContent = slot.code;
    modalTitle.textContent = slot.title;
    modalSchematic.innerHTML = buildSchematicSvg(slot);
    modalBadges.innerHTML = `
      <span class="stage-pill ${slot.stageClass}">${slot.stage}</span>
      <span class="stage-pill">${slot.category}</span>
    `;
    modalDescription.textContent = slot.description;

    specStage.textContent = slot.stage;
    specCategory.textContent = slot.category;
    specMaterials.textContent = slot.materials;
    specPrice.textContent = slot.priceLabel;

    modalBackdrop.hidden = false;
    syncScrollLock();
    closeModalBtn.focus();
  }

  function closeModal() {
    if (modalBackdrop.hidden) {
      return;
    }
    modalBackdrop.hidden = true;
    state.activeModalSlotId = null;
    syncScrollLock();

    if (state.lastFocusedElement && typeof state.lastFocusedElement.focus === "function") {
      state.lastFocusedElement.focus();
    }
  }

  function openBag(triggerEl) {
    state.lastFocusedElement = triggerEl || document.activeElement;
    bagBackdrop.hidden = false;
    openBagBtn.setAttribute("aria-expanded", "true");
    syncScrollLock();
    closeBagBtn.focus();
  }

  function closeBag() {
    if (bagBackdrop.hidden) {
      return;
    }
    bagBackdrop.hidden = true;
    openBagBtn.setAttribute("aria-expanded", "false");
    syncScrollLock();

    if (state.lastFocusedElement && typeof state.lastFocusedElement.focus === "function") {
      state.lastFocusedElement.focus();
    }
  }

  function closeMobileNav() {
    if (mobileNav.hidden) {
      return;
    }
    mobileNav.hidden = true;
    mobileMenuBtn.setAttribute("aria-expanded", "false");
  }

  // Event Listeners
  categoryFilters.addEventListener("click", (event) => {
    const pill = event.target.closest(".filter-pill");
    if (!pill) {
      return;
    }
    state.category = pill.dataset.category || "All";
    categoryFilters.querySelectorAll(".filter-pill").forEach((btn) => {
      btn.classList.toggle("is-active", btn === pill);
    });
    renderCatalog();
  });

  searchInput.addEventListener("input", (event) => {
    state.search = event.target.value;
    renderCatalog();
  });

  resetFiltersBtn.addEventListener("click", () => {
    state.category = "All";
    state.search = "";
    searchInput.value = "";
    categoryFilters.querySelectorAll(".filter-pill").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.category === "All");
    });
    renderCatalog();
  });

  catalogGrid.addEventListener("click", (event) => {
    const actionBtn = event.target.closest("[data-action]");
    if (!actionBtn) {
      return;
    }
    const { action, slotId } = actionBtn.dataset;
    if (action === "inspect") {
      openModal(slotId, actionBtn);
    } else if (action === "add-to-bag") {
      addToBag(slotId);
      const originalText = actionBtn.textContent;
      actionBtn.textContent = "Added";
      window.setTimeout(() => {
        actionBtn.textContent = originalText;
      }, 900);
    }
  });

  viewFeaturedBtn.addEventListener("click", () => {
    openModal(FEATURED_SLOT.id, viewFeaturedBtn);
  });

  featuredInspectTrigger.addEventListener("click", () => {
    openModal(FEATURED_SLOT.id, featuredInspectTrigger);
  });

  modalAddBagBtn.addEventListener("click", () => {
    if (!state.activeModalSlotId) {
      return;
    }
    const targetId = state.activeModalSlotId;
    addToBag(targetId);
    closeModal();
    openBag(openBagBtn);
  });

  closeModalBtn.addEventListener("click", closeModal);
  modalCloseSecondaryBtn.addEventListener("click", closeModal);
  modalBackdrop.addEventListener("click", (event) => {
    if (event.target === modalBackdrop) {
      closeModal();
    }
  });

  openBagBtn.addEventListener("click", () => openBag(openBagBtn));
  closeBagBtn.addEventListener("click", closeBag);
  bagBackdrop.addEventListener("click", (event) => {
    if (event.target === bagBackdrop) {
      closeBag();
    }
  });

  bagItemsEl.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-bag-action]");
    if (!btn) {
      return;
    }
    updateBagItem(btn.dataset.slotId, btn.dataset.bagAction);
  });

  clearBagBtn.addEventListener("click", () => {
    state.bag = [];
    renderBag();
  });

  mobileMenuBtn.addEventListener("click", () => {
    const isExpanded = mobileMenuBtn.getAttribute("aria-expanded") === "true";
    mobileNav.hidden = isExpanded;
    mobileMenuBtn.setAttribute("aria-expanded", String(!isExpanded));
  });

  mobileNav.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      closeMobileNav();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") {
      return;
    }
    if (!modalBackdrop.hidden) {
      closeModal();
      return;
    }
    if (!bagBackdrop.hidden) {
      closeBag();
      return;
    }
    closeMobileNav();
  });

  // Initial Render
  renderCatalog();
  renderBag();
})();
