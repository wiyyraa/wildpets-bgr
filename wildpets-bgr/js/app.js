// Public storefront renderer and interactive controller for wildpets.bgr.
(function () {
  const store = window.WildpetsStore;
  const loaded = store.load();
  let appData = loaded.data;

  const state = {
    category: "Semua",
    status: "Semua",
    search: "",
    activeCaresheetId: appData.caresheets[0] ? appData.caresheets[0].id : null,
    activeCsTab: "setup",
    chatHistory: [],
    chatOpen: false,
    lastFocusEl: null
  };

  function el(id) {
    return document.getElementById(id);
  }

  function scrollToTarget(target) {
    if (!target) return;
    if (window.WildpetsMotion && typeof window.WildpetsMotion.scrollTo === "function") {
      window.WildpetsMotion.scrollTo(target);
    } else {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function setMotionLock(locked) {
    if (window.WildpetsMotion && typeof window.WildpetsMotion.setScrollLock === "function") {
      window.WildpetsMotion.setScrollLock(locked);
    }
  }

  function refreshRevealAnimations() {
    if (window.WildpetsMotion && typeof window.WildpetsMotion.refreshAOS === "function") {
      window.WildpetsMotion.refreshAOS();
    }
  }

  function escapeHtml(text) {
    return String(text == null ? "" : text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  const HIGHLIGHT_ICON_SVGS = {
    leaf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3c4.5 2.2 7.5 6.3 7.5 11.2 0 3.7-3 6.8-7.5 6.8S4.5 17.9 4.5 14.2C4.5 9.3 7.5 5.2 12 3z"/><path d="M12 8v10M12 13c2-2 4-2.5 5.5-2.5"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M8 7h8M8 11h6"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>'
  };

  function normalizeHighlightVariant(variant) {
    const value = String(variant || "").toLowerCase();
    return (value === "gold" || value === "featured" || value === "emas" || value === "kuning") ? "gold" : "light";
  }

  function resolveImageSrc(item, collectionKey) {
    const raw = String((item && item.image) || "").trim();
    if (raw && !/^blob:/i.test(raw)) return raw;
    const defaults = window.WILDPETS_DEFAULT_DATA && window.WILDPETS_DEFAULT_DATA[collectionKey];
    const match = Array.isArray(defaults)
      ? defaults.find(function (entry) { return entry.id && entry.id === item.id; })
      : null;
    return (match && match.image) || "assets/images/sugar-glider.jpg";
  }

  function statusClass(status) {
    const s = String(status || "").toLowerCase();
    if (s === "tersedia") return "status-badge status-badge--tersedia";
    if (s === "booked") return "status-badge status-badge--booked";
    return "status-badge status-badge--terjual";
  }

  function renderProfile() {
    const p = appData.profile;
    const generalWa = store.buildWhatsappUrl(p.whatsappNumber, "Halo admin " + p.brandName + ", saya ingin bertanya seputar hewan eksotis.");

    document.title = p.brandName + " | Hewan Eksotis Captive-Bred Bogor & Panduan Caresheet";
    el("navBrandName").textContent = p.brandName;
    el("footerBrandName").textContent = p.brandName;
    el("footerTagline").textContent = p.tagline;
    el("heroHeadline").textContent = p.heroHeadline;
    el("heroSubheadline").textContent = p.heroSubheadline;

    el("topWaText").textContent = p.whatsappDisplay;
    el("topWaLink").href = generalWa;
    el("topHoursText").textContent = p.operationalHours;
    el("topAnnouncementText").textContent = p.announcement;

    el("aboutTitle").textContent = p.aboutTitle;
    el("aboutParagraph1").textContent = p.aboutParagraph1;
    el("aboutParagraph2").textContent = p.aboutParagraph2;
    el("shippingInfo").textContent = p.shippingInfo;

    el("aboutWaLink").textContent = p.whatsappDisplay;
    el("aboutWaLink").href = generalWa;
    el("aboutIgLink").textContent = p.instagramHandle;
    el("aboutIgLink").href = p.instagramUrl || "#kontak";
    el("aboutAddress").textContent = p.address;
    el("aboutHours").textContent = p.operationalHours;

    el("footerAddress").textContent = p.address;
    el("footerHours").textContent = p.operationalHours;
    el("footerWaText").textContent = "WhatsApp: " + p.whatsappDisplay;
    el("footerIgText").textContent = "Instagram: " + p.instagramHandle;
    el("footerWaSocial").href = generalWa;
    el("footerIgSocial").href = p.instagramUrl || "#kontak";
    el("footerYear").textContent = String(new Date().getFullYear());

    if (loaded.error) {
      const banner = el("storageAlert");
      banner.textContent = loaded.error;
      banner.hidden = false;
    }
  }

  function renderHighlights(withReveal) {
    const titleEl = el("pillars-title");
    const subtitleEl = el("pillars-subtitle");
    const grid = el("pillarsGrid");
    if (!titleEl || !subtitleEl || !grid) return;

    const fallback = (window.WILDPETS_DEFAULT_DATA && window.WILDPETS_DEFAULT_DATA.highlights) || {};
    const section = appData.highlights && typeof appData.highlights === "object" ? appData.highlights : fallback;
    const cards = Array.isArray(section.cards) ? section.cards : [];

    titleEl.textContent = section.title || fallback.title || "";
    subtitleEl.textContent = section.subtitle != null ? section.subtitle : (fallback.subtitle || "");
    grid.classList.toggle("pillars-grid--many", cards.length > 3);

    if (!cards.length) {
      grid.innerHTML = '<div class="state-box"><h3>Belum ada poin keunggulan</h3><p>Poin keunggulan akan tampil di sini setelah ditambahkan.</p></div>';
      if (withReveal) refreshRevealAnimations();
      return;
    }

    grid.innerHTML = cards.map(function (card, index) {
      const variant = normalizeHighlightVariant(card && card.variant);
      const variantClass = variant === "gold" ? "pillar-card--featured" : "pillar-card--light";
      const iconKey = String((card && card.icon) || "leaf");
      const iconSvg = HIGHLIGHT_ICON_SVGS[iconKey] || HIGHLIGHT_ICON_SVGS.leaf;
      const buttonLabel = String((card && card.buttonLabel) || "").trim();
      const buttonUrl = String((card && card.buttonUrl) || "").trim() || "#kontak";
      const buttonClass = "btn btn-sm " + (variant === "gold" ? "btn-forest" : "btn-outline-dark");
      let buttonHtml = "";
      if (buttonLabel) {
        if (buttonUrl === "#chat") {
          buttonHtml = '<button type="button" class="' + buttonClass + '" data-open-chat>' + escapeHtml(buttonLabel) + "</button>";
        } else {
          buttonHtml = '<a href="' + escapeHtml(buttonUrl) + '" class="' + buttonClass + '">' + escapeHtml(buttonLabel) + "</a>";
        }
      }
      return (
        '<article class="pillar-card ' + variantClass + '" data-aos="fade-up" data-aos-delay="' + Math.min(index * 100, 300) + '">' +
          "<div>" +
            '<span class="pillar-card__icon" aria-hidden="true">' + iconSvg + "</span>" +
            "<h3>" + escapeHtml((card && card.title) || "") + "</h3>" +
            "<p>" + escapeHtml((card && card.description) || "") + "</p>" +
          "</div>" +
          "<div>" + buttonHtml + "</div>" +
        "</article>"
      );
    }).join("");

    if (withReveal) refreshRevealAnimations();
  }

  function renderCategories() {
    store.syncCategories(appData);
    const bar = el("categoryBar");
    bar.innerHTML = appData.categories.map(function (cat) {
      const active = state.category === cat ? " is-active" : "";
      const pressed = state.category === cat ? "true" : "false";
      return '<button type="button" class="cat-chip' + active + '" data-cat="' + escapeHtml(cat) + '" aria-pressed="' + pressed + '">' + escapeHtml(cat) + "</button>";
    }).join("");
  }

  function getFilteredAnimals() {
    const q = state.search.trim().toLowerCase();
    return appData.animals.filter(function (a) {
      if (state.category !== "Semua" && a.category !== state.category) return false;
      if (state.status !== "Semua" && a.status !== state.status) return false;
      if (!q) return true;
      const hay = [a.name, a.scientificName, a.category, a.morph, a.description].join(" ").toLowerCase();
      return hay.indexOf(q) !== -1;
    });
  }

  function renderCatalog(withReveal) {
    const grid = el("catalogGrid");
    const countEl = el("catalogCount");
    const items = getFilteredAnimals();
    const total = appData.animals.length;
    const avail = appData.animals.filter(function (a) { return a.status === "Tersedia"; }).length;

    countEl.textContent = items.length === total
      ? total + " hewan (" + avail + " tersedia)"
      : "Menampilkan " + items.length + " dari " + total + " hewan";

    if (total === 0) {
      grid.innerHTML = '<div class="state-box"><h3>Belum ada data hewan di katalog</h3><p>Koleksi hewan akan tampil di sini setelah data ditambahkan.</p></div>';
      return;
    }

    if (items.length === 0) {
      grid.innerHTML = '<div class="state-box"><h3>Tidak ada hewan yang cocok</h3><p>Ubah kata kunci pencarian atau pilih kategori dan status stok lain.</p><button type="button" class="btn btn-forest btn-sm" id="resetFilterBtn">Reset Filter</button></div>';
      const resetBtn = el("resetFilterBtn");
      if (resetBtn) {
        resetBtn.addEventListener("click", function () {
          state.category = "Semua";
          state.status = "Semua";
          state.search = "";
          el("catalogSearch").value = "";
          el("statusFilter").value = "Semua";
          renderCategories();
          renderCatalog();
        });
      }
      return;
    }

    grid.innerHTML = items.map(function (animal, index) {
      const revealAttrs = withReveal
        ? ' data-aos="fade-up" data-aos-delay="' + Math.min(index * 60, 300) + '"'
        : "";
      return (
        '<div class="animal-card-reveal"' + revealAttrs + ">" +
          '<article class="animal-card">' +
            '<div class="animal-card__media">' +
              '<img src="' + escapeHtml(resolveImageSrc(animal, "animals")) + '" alt="' + escapeHtml(animal.name + " morph " + animal.morph) + '" width="800" height="600" loading="lazy">' +
              '<span class="' + statusClass(animal.status) + '">' + escapeHtml(animal.status) + "</span>" +
            "</div>" +
            '<div class="animal-card__body">' +
              '<span class="animal-card__cat">' + escapeHtml(animal.category) + "</span>" +
              '<h3 class="animal-card__title">' + escapeHtml(animal.name) + "</h3>" +
              '<p class="animal-card__morph">' + escapeHtml(animal.morph + " · " + animal.age + " · " + animal.gender) + "</p>" +
              '<div class="animal-card__footer">' +
                '<span class="animal-card__price">' + escapeHtml(store.formatRupiah(animal.price)) + "</span>" +
                '<button type="button" class="btn btn-forest btn-sm" data-detail-id="' + escapeHtml(animal.id) + '">Detail</button>' +
              "</div>" +
            "</div>" +
          "</article>" +
        "</div>"
      );
    }).join("");
    if (withReveal) refreshRevealAnimations();
  }

  function openAnimalModal(animalId) {
    const animal = appData.animals.find(function (a) { return a.id === animalId; });
    if (!animal) return;
    state.lastFocusEl = document.activeElement;

    const p = appData.profile;
    const waMsg = "Halo admin " + p.brandName + ", saya tertarik dengan " + animal.name +
      " (morph " + animal.morph + ", status: " + animal.status + ", harga " + store.formatRupiah(animal.price) +
      "). Apakah masih tersedia dan bisa lihat video terbarunya?";
    const waUrl = store.buildWhatsappUrl(p.whatsappNumber, waMsg);
    const hasCs = Boolean(appData.caresheets.find(function (c) { return c.id === animal.caresheetId; }));

    el("modalContent").innerHTML =
      '<div class="modal-media">' +
        '<img src="' + escapeHtml(resolveImageSrc(animal, "animals")) + '" alt="' + escapeHtml(animal.name + " morph " + animal.morph) + '" width="800" height="600">' +
      "</div>" +
      '<div class="modal-body">' +
        '<span class="' + statusClass(animal.status) + '">' + escapeHtml(animal.status) + "</span>" +
        '<h2 id="modalTitle">' + escapeHtml(animal.name) + "</h2>" +
        '<p class="modal-latin">' + escapeHtml(animal.scientificName || "") + "</p>" +
        '<p class="modal-price">' + escapeHtml(store.formatRupiah(animal.price)) + "</p>" +
        '<dl class="modal-specs">' +
          '<div class="modal-spec"><dt>Kategori</dt><dd>' + escapeHtml(animal.category) + "</dd></div>" +
          '<div class="modal-spec"><dt>Morph / Jenis</dt><dd>' + escapeHtml(animal.morph) + "</dd></div>" +
          '<div class="modal-spec"><dt>Umur</dt><dd>' + escapeHtml(animal.age) + "</dd></div>" +
          '<div class="modal-spec"><dt>Jenis Kelamin</dt><dd>' + escapeHtml(animal.gender) + "</dd></div>" +
        "</dl>" +
        '<p class="modal-desc">' + escapeHtml(animal.description) + "</p>" +
        '<div class="modal-actions">' +
          '<a class="btn btn-gold" href="' + escapeHtml(waUrl) + '" target="_blank" rel="noopener">Tanya via WhatsApp</a>' +
          (hasCs
            ? '<button type="button" class="btn btn-outline-dark" id="modalOpenCsBtn" data-cs-id="' + escapeHtml(animal.caresheetId) + '">Lihat Caresheet Terkait</button>'
            : '<button type="button" class="btn btn-outline-dark" id="modalAskBotBtn" data-bot-q="Panduan perawatan ' + escapeHtml(animal.name) + '">Tanya minPets</button>') +
        "</div>" +
      "</div>";

    const modal = el("animalModal");
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    setMotionLock(true);
    el("modalCloseBtn").focus();

    const csBtn = el("modalOpenCsBtn");
    if (csBtn) {
      csBtn.addEventListener("click", function () {
        const targetId = csBtn.getAttribute("data-cs-id");
        closeAnimalModal();
        state.activeCaresheetId = targetId;
        state.activeCsTab = "setup";
        renderCaresheets();
        scrollToTarget(el("caresheet"));
      });
    }

    const botBtn = el("modalAskBotBtn");
    if (botBtn) {
      botBtn.addEventListener("click", function () {
        const q = botBtn.getAttribute("data-bot-q");
        closeAnimalModal();
        openChat();
        sendChatMessage(q);
      });
    }
  }

  function closeAnimalModal() {
    const modal = el("animalModal");
    if (modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = "";
    setMotionLock(false);
    if (state.lastFocusEl && typeof state.lastFocusEl.focus === "function") {
      state.lastFocusEl.focus();
    }
  }

  function renderCaresheets() {
    const strip = el("speciesStrip");
    const reader = el("caresheetReader");

    if (!appData.caresheets.length) {
      strip.innerHTML = "";
      reader.innerHTML = '<div class="state-box"><h3>Belum ada caresheet</h3><p>Panduan perawatan hewan akan tampil di sini setelah data ditambahkan.</p></div>';
      return;
    }

    let current = appData.caresheets.find(function (c) { return c.id === state.activeCaresheetId; });
    if (!current) {
      current = appData.caresheets[0];
      state.activeCaresheetId = current.id;
    }

    strip.innerHTML = appData.caresheets.map(function (c) {
      const active = c.id === current.id ? " is-active" : "";
      return (
        '<button type="button" class="species-tile' + active + '" data-cs-select="' + escapeHtml(c.id) + '" aria-pressed="' + (c.id === current.id ? "true" : "false") + '">' +
          '<img src="' + escapeHtml(resolveImageSrc(c, "caresheets")) + '" alt="' + escapeHtml(c.speciesName) + '" width="400" height="300" loading="lazy">' +
          '<span class="species-tile__scrim">' +
            '<span class="species-tile__name">' + escapeHtml(c.speciesName) + "</span>" +
            '<span class="species-tile__cat">' + escapeHtml(c.category) + "</span>" +
          "</span>" +
        "</button>"
      );
    }).join("");

    const tipsItems = (current.tips || []).map(function (t) {
      return "<li>" + escapeHtml(t) + "</li>";
    }).join("");

    reader.innerHTML =
      '<div class="cs-header">' +
        '<img src="' + escapeHtml(resolveImageSrc(current, "caresheets")) + '" alt="' + escapeHtml("Panduan perawatan " + current.speciesName) + '" class="cs-header__img" width="480" height="360" loading="lazy">' +
        "<div>" +
          '<div class="cs-meta">' +
            '<span class="cs-tag">' + escapeHtml(current.category) + "</span>" +
            '<span class="cs-tag">Level: ' + escapeHtml(current.difficulty || "Pemula") + "</span>" +
          "</div>" +
          "<h3>" + escapeHtml(current.speciesName) + "</h3>" +
          '<p class="cs-latin">' + escapeHtml(current.scientificName || "") + "</p>" +
          '<p class="cs-summary">' + escapeHtml(current.summary) + "</p>" +
          '<button type="button" class="btn btn-gold btn-sm" id="csAskBotBtn">Tanya minPets soal ' + escapeHtml(current.speciesName) + "</button>" +
        "</div>" +
      "</div>" +
      '<div class="cs-tabs" role="tablist" aria-label="Bagian panduan caresheet">' +
        csTabBtn("setup", "Setup Kandang") +
        csTabBtn("makanan", "Makanan & Nutrisi") +
        csTabBtn("perawatan", "Perawatan & Kesehatan") +
        csTabBtn("tips", "Tips Pemula") +
      "</div>" +
      '<div class="cs-panel" role="tabpanel" id="panel-setup" aria-labelledby="tab-setup"' + (state.activeCsTab === "setup" ? "" : " hidden") + ">" +
        '<div class="cs-spec-grid">' +
          specCard("Ukuran Minimal Kandang", current.setup.minSize) +
          specCard("Substrat / Alas", current.setup.substrate) +
          specCard("Suhu Ideal", current.setup.temperature) +
          specCard("Kelembapan", current.setup.humidity) +
          specCard("Pencahayaan & Aksesoris", current.setup.lightingAndAccessories) +
        "</div>" +
      "</div>" +
      '<div class="cs-panel" role="tabpanel" id="panel-makanan" aria-labelledby="tab-makanan"' + (state.activeCsTab === "makanan" ? "" : " hidden") + ">" +
        '<div class="cs-spec-grid">' +
          specCard("Pakan Utama", current.makanan.mainDiet) +
          specCard("Pakan Selingan", current.makanan.treats) +
          specCard("Suplemen & Kalsium", current.makanan.supplements) +
          specCard("Jadwal Makan", current.makanan.schedule) +
          specCard("Pantangan Makanan", current.makanan.avoid) +
        "</div>" +
      "</div>" +
      '<div class="cs-panel" role="tabpanel" id="panel-perawatan" aria-labelledby="tab-perawatan"' + (state.activeCsTab === "perawatan" ? "" : " hidden") + ">" +
        '<div class="cs-spec-grid">' +
          specCard("Kebersihan Harian", current.perawatan.daily) +
          specCard("Perawatan Mingguan", current.perawatan.weekly) +
          specCard("Cara Handling Aman", current.perawatan.handling) +
          specCard("Tanda Hewan Sehat", current.perawatan.healthySigns) +
          specCard("Tanda Perlu Waspada / Sakit", current.perawatan.sickSigns) +
        "</div>" +
      "</div>" +
      '<div class="cs-panel" role="tabpanel" id="panel-tips" aria-labelledby="tab-tips"' + (state.activeCsTab === "tips" ? "" : " hidden") + ">" +
        (tipsItems ? '<ul class="cs-tips-list">' + tipsItems + "</ul>" : "<p>Belum ada tips tambahan.</p>") +
      "</div>";

    const askBtn = el("csAskBotBtn");
    if (askBtn) {
      askBtn.addEventListener("click", function () {
        openChat();
        sendChatMessage("Setup kandang " + current.speciesName);
      });
    }
  }

  function csTabBtn(key, label) {
    const active = state.activeCsTab === key;
    return '<button type="button" class="cs-tab' + (active ? " is-active" : "") + '" role="tab" id="tab-' + key + '" aria-controls="panel-' + key + '" aria-selected="' + (active ? "true" : "false") + '" data-cs-tab="' + key + '">' + escapeHtml(label) + "</button>";
  }

  function specCard(title, body) {
    return '<div class="cs-spec-item"><h4>' + escapeHtml(title) + "</h4><p>" + escapeHtml(body || "-") + "</p></div>";
  }

  // minPets live chat widget
  function appendBubble(role, text, waMessage) {
    const box = el("chatMessages");
    const div = document.createElement("div");
    div.className = "chat-bubble " + (role === "user" ? "chat-bubble--user" : "chat-bubble--bot");
    div.textContent = text;

    if (role === "assistant" && waMessage) {
      const a = document.createElement("a");
      a.className = "chat-wa-link";
      a.href = store.buildWhatsappUrl(appData.profile.whatsappNumber, waMessage);
      a.target = "_blank";
      a.rel = "noopener";
      a.textContent = "Lanjut via WhatsApp Admin";
      div.appendChild(document.createElement("br"));
      div.appendChild(a);
    }

    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
    return div;
  }

  function resetChat() {
    state.chatHistory = [];
    el("chatMessages").innerHTML = "";
    appendBubble(
      "assistant",
      "Halo, saya minPets dari wildpets.bgr. Ada yang ingin ditanyakan soal stok hewan, setup kandang, pakan, atau info COD Bogor?"
    );
  }

  function openChat() {
    const panel = el("chatPanel");
    const fab = el("chatFab");
    panel.hidden = false;
    fab.setAttribute("aria-expanded", "true");
    state.chatOpen = true;
    if (!el("chatMessages").children.length) {
      resetChat();
    }
    el("chatInput").focus();
  }

  function closeChat() {
    const panel = el("chatPanel");
    const fab = el("chatFab");
    panel.hidden = true;
    fab.setAttribute("aria-expanded", "false");
    state.chatOpen = false;
    fab.focus();
  }

  async function sendChatMessage(rawText) {
    const text = String(rawText || "").trim();
    if (!text) return;
    el("chatInput").value = "";
    appendBubble("user", text);
    state.chatHistory.push({ role: "user", text: text });

    const typing = document.createElement("div");
    typing.className = "chat-bubble chat-bubble--typing";
    typing.textContent = "minPets sedang mengetik...";
    el("chatMessages").appendChild(typing);
    el("chatMessages").scrollTop = el("chatMessages").scrollHeight;

    await new Promise(function (r) { setTimeout(r, 380); });
    const result = await window.MinPetsBot.ask(text, state.chatHistory.slice(-6), appData);
    typing.remove();

    appendBubble("assistant", result.text, result.waMessage);
    state.chatHistory.push({ role: "assistant", text: result.text });
    el("chatStatusSubtitle").textContent = result.source === "gemini"
      ? "Terhubung ke Gemini AI · 24 jam"
      : "Mode basis data lokal · 24 jam";
  }

  function bindEvents() {
    // Mobile menu
    const menuBtn = el("mobileMenuBtn");
    const drawer = el("mobileDrawer");
    menuBtn.addEventListener("click", function () {
      const nextOpen = drawer.hidden;
      drawer.hidden = !nextOpen;
      menuBtn.setAttribute("aria-expanded", nextOpen ? "true" : "false");
    });
    drawer.addEventListener("click", function (ev) {
      if (ev.target.tagName === "A" || ev.target.hasAttribute("data-open-chat")) {
        drawer.hidden = true;
        menuBtn.setAttribute("aria-expanded", "false");
      }
    });

    // Header search shortcut
    el("headerSearchBtn").addEventListener("click", function () {
      scrollToTarget(el("katalog"));
      setTimeout(function () {
        try {
          el("catalogSearch").focus({ preventScroll: true });
        } catch (e) {
          el("catalogSearch").focus();
        }
      }, 420);
    });

    // Category filter click delegation
    el("categoryBar").addEventListener("click", function (ev) {
      const btn = ev.target.closest("[data-cat]");
      if (!btn) return;
      state.category = btn.getAttribute("data-cat");
      renderCategories();
      renderCatalog();
    });

    el("statusFilter").addEventListener("change", function (ev) {
      state.status = ev.target.value;
      renderCatalog();
    });

    el("catalogSearch").addEventListener("input", function (ev) {
      state.search = ev.target.value;
      renderCatalog();
    });

    // Catalog detail modal trigger
    el("catalogGrid").addEventListener("click", function (ev) {
      const btn = ev.target.closest("[data-detail-id]");
      if (!btn) return;
      openAnimalModal(btn.getAttribute("data-detail-id"));
    });

    el("modalCloseBtn").addEventListener("click", closeAnimalModal);
    el("animalModal").addEventListener("click", function (ev) {
      if (ev.target === el("animalModal")) closeAnimalModal();
    });

    // Caresheet selector & tab switcher
    el("speciesStrip").addEventListener("click", function (ev) {
      const btn = ev.target.closest("[data-cs-select]");
      if (!btn) return;
      state.activeCaresheetId = btn.getAttribute("data-cs-select");
      renderCaresheets();
    });

    el("caresheetReader").addEventListener("click", function (ev) {
      const tab = ev.target.closest("[data-cs-tab]");
      if (!tab) return;
      state.activeCsTab = tab.getAttribute("data-cs-tab");
      renderCaresheets();
      const focused = el("tab-" + state.activeCsTab);
      if (focused) focused.focus();
    });

    // Arrow key navigation for caresheet tabs
    el("caresheetReader").addEventListener("keydown", function (ev) {
      if (!ev.target.hasAttribute("data-cs-tab")) return;
      const order = ["setup", "makanan", "perawatan", "tips"];
      const idx = order.indexOf(ev.target.getAttribute("data-cs-tab"));
      if (ev.key === "ArrowRight") {
        ev.preventDefault();
        state.activeCsTab = order[(idx + 1) % order.length];
        renderCaresheets();
        el("tab-" + state.activeCsTab).focus();
      } else if (ev.key === "ArrowLeft") {
        ev.preventDefault();
        state.activeCsTab = order[(idx - 1 + order.length) % order.length];
        renderCaresheets();
        el("tab-" + state.activeCsTab).focus();
      }
    });

    // Global open-chat triggers (delegated so kartu keunggulan dinamis tetap berfungsi)
    document.addEventListener("click", function (ev) {
      const trigger = ev.target && ev.target.closest ? ev.target.closest("[data-open-chat]") : null;
      if (trigger) openChat();
    });
    el("chatFab").addEventListener("click", function () {
      if (state.chatOpen) closeChat();
      else openChat();
    });
    el("chatCloseBtn").addEventListener("click", closeChat);
    el("chatResetBtn").addEventListener("click", resetChat);

    el("chatQuickReplies").addEventListener("click", function (ev) {
      const chip = ev.target.closest("[data-quick]");
      if (!chip) return;
      sendChatMessage(chip.getAttribute("data-quick"));
    });

    el("chatForm").addEventListener("submit", function (ev) {
      ev.preventDefault();
      sendChatMessage(el("chatInput").value);
    });

    // Close overlays on Escape
    document.addEventListener("keydown", function (ev) {
      if (ev.key !== "Escape") return;
      if (!el("animalModal").hidden) {
        closeAnimalModal();
      } else if (state.chatOpen) {
        closeChat();
      } else if (!drawer.hidden) {
        drawer.hidden = true;
        menuBtn.setAttribute("aria-expanded", "false");
        menuBtn.focus();
      }
    });

    // Live cross-tab sync when Admin saves changes in another tab
    window.addEventListener("storage", function (ev) {
      if (ev.key === store.STORAGE_KEY) {
        applySyncedData(store.load().data);
      }
    });
  }

  function applySyncedData(nextData) {
    if (!nextData) return;
    let prevJson = "";
    let nextJson = "";
    try {
      prevJson = JSON.stringify(appData);
      nextJson = JSON.stringify(nextData);
    } catch (e) {
      return;
    }
    if (prevJson === nextJson) return;

    appData = nextData;
    if (!appData.caresheets.some(function (c) { return c.id === state.activeCaresheetId; })) {
      state.activeCaresheetId = appData.caresheets[0] ? appData.caresheets[0].id : null;
      state.activeCsTab = "setup";
    }
    renderProfile();
    renderHighlights(true);
    renderCategories();
    renderCatalog(true);
    renderCaresheets();
  }

  renderProfile();
  renderHighlights(false);
  renderCategories();
  renderCatalog(true);
  renderCaresheets();
  bindEvents();

  // Muat data Supabase terbaru dan perbarui tampilan dengan mulus tanpa perlu refresh manual.
  store.syncFromCloud().then(function (cloudData) {
    if (!cloudData) return;
    applySyncedData(store.load().data);
  });
})();
