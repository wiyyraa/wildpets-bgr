// Admin dashboard controller for managing wildpets.bgr catalog, caresheets, profile, and minPets FAQs.
(function () {
  const store = window.WildpetsStore;
  let data = store.load().data;
  let uploadedImageDataUrl = null;
  let uploadedCsImageDataUrl = null;
  let csManualFields = new Set();
  let csAutoFilledFields = new Set();
  let profileDirty = false;
  let highlightsDirty = false;

  const CS_AUTO_FIELDS = [
    "csSci", "csCategory", "csDifficulty", "csSummary",
    "csMinSize", "csSubstrate", "csTemp", "csHumidity", "csLighting",
    "csMainDiet", "csTreats", "csSupplements", "csSchedule", "csAvoid",
    "csDaily", "csWeekly", "csHandling", "csHealthy", "csSick", "csTips"
  ];
  const CS_AUTOFILL_HINT_DEFAULT = "Ketik nama hewan untuk mengisi otomatis dari katalog atau template caresheet, atau isi manual.";

  function el(id) {
    return document.getElementById(id);
  }

  function escapeHtml(text) {
    return String(text == null ? "" : text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(msg, isError) {
    const t = el("adminToast");
    t.textContent = msg;
    t.className = "toast " + (isError ? "toast--err" : "toast--ok");
    t.hidden = false;
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(function () { t.hidden = true; }, 4000);
  }

  function setButtonBusy(btn, busy, busyText) {
    if (!btn) return;
    if (busy) {
      if (!btn.dataset.idleText) btn.dataset.idleText = btn.textContent;
      btn.textContent = busyText || "Menyimpan...";
      btn.disabled = true;
      btn.classList.add("is-busy");
    } else {
      if (btn.dataset.idleText) {
        btn.textContent = btn.dataset.idleText;
        delete btn.dataset.idleText;
      }
      btn.disabled = false;
      btn.classList.remove("is-busy");
    }
  }

  function submitButton(ev) {
    return ev.submitter || (ev.currentTarget && ev.currentTarget.querySelector && ev.currentTarget.querySelector('button[type="submit"]'));
  }

  async function persist(successMsg, btn) {
    store.syncCategories(data);
    const res = store.save(data);
    if (!res.ok) {
      showToast(res.error, true);
      return false;
    }
    if (btn) setButtonBusy(btn, true, "Menyimpan...");
    let cloudOk = true;
    if (res.cloudPromise) {
      cloudOk = await res.cloudPromise;
    }
    if (btn) setButtonBusy(btn, false);
    if (!cloudOk) {
      showToast("Perubahan tersimpan di perangkat, tetapi gagal sinkron ke database online.", true);
    } else if (successMsg) {
      showToast(successMsg, false);
    }
    return true;
  }

  function syncAuthView() {
    const authed = store.auth.isAuthenticated();
    el("loginView").hidden = authed;
    el("adminView").hidden = !authed;
    if (authed) {
      renderAll();
    }
  }

  function renderAll() {
    renderAnimals();
    renderCaresheets();
    renderCsSpeciesSuggestions();
    renderHighlights();
    renderProfileForm();
    renderFaqs();
  }

  function normalizeLookup(text) {
    return String(text || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function pickFuzzyMatch(query, list, nameGetter) {
    const q = normalizeLookup(query);
    if (q.length < 3) return null;
    let prefixMatch = null;
    let containsMatch = null;
    for (let i = 0; i < list.length; i += 1) {
      const name = normalizeLookup(nameGetter(list[i]));
      if (!name) continue;
      if (name === q) return list[i];
      if (!prefixMatch && (name.indexOf(q) === 0 || q.indexOf(name) === 0)) {
        prefixMatch = list[i];
      }
      if (!containsMatch && (name.indexOf(q) !== -1 || q.indexOf(name) !== -1)) {
        containsMatch = list[i];
      }
    }
    return prefixMatch || containsMatch;
  }

  function collectCaresheetTemplates() {
    const list = [];
    (data.caresheets || []).forEach(function (c) {
      list.push(c);
    });
    const defaults = (window.WILDPETS_DEFAULT_DATA && window.WILDPETS_DEFAULT_DATA.caresheets) || [];
    defaults.forEach(function (c) {
      const exists = list.some(function (item) {
        return normalizeLookup(item.speciesName) === normalizeLookup(c.speciesName);
      });
      if (!exists) list.push(c);
    });
    return list;
  }

  function findCaresheetTemplate(query) {
    const list = collectCaresheetTemplates();
    return pickFuzzyMatch(query, list, function (c) { return c.speciesName; }) ||
      pickFuzzyMatch(query, list, function (c) { return c.scientificName; });
  }

  function findCatalogAnimal(query) {
    const animals = data.animals || [];
    return pickFuzzyMatch(query, animals, function (a) { return a.name; }) ||
      pickFuzzyMatch(query, animals, function (a) { return a.scientificName; });
  }

  function renderCsSpeciesSuggestions() {
    const datalist = el("csSpeciesSuggestions");
    if (!datalist) return;
    const seen = {};
    const names = [];
    function addName(value) {
      const clean = String(value || "").trim();
      if (!clean) return;
      const key = normalizeLookup(clean);
      if (!key || seen[key]) return;
      seen[key] = true;
      names.push(clean);
    }
    (data.caresheets || []).forEach(function (c) { addName(c.speciesName); });
    (data.animals || []).forEach(function (a) { addName(a.name); });
    collectCaresheetTemplates().forEach(function (c) { addName(c.speciesName); });
    datalist.innerHTML = names.map(function (name) {
      return '<option value="' + escapeHtml(name) + '"></option>';
    }).join("");
  }

  function setAutoField(fieldId, value) {
    if (csManualFields.has(fieldId)) return;
    const input = el(fieldId);
    if (!input) return;
    input.value = value == null ? "" : String(value);
    csAutoFilledFields.add(fieldId);
  }

  function setCsImagePreview(src) {
    const hidden = el("csImage");
    const preview = el("csImagePreview");
    if (!hidden || !preview) return;
    if (uploadedCsImageDataUrl) return;
    hidden.value = src || "";
    if (src) {
      preview.src = src;
      preview.hidden = false;
    } else {
      preview.removeAttribute("src");
      preview.hidden = true;
    }
  }

  function setCsAutoFillHint(text, found) {
    const hint = el("csAutoFillHint");
    if (!hint) return;
    hint.textContent = text;
    hint.classList.toggle("is-found", Boolean(found));
  }

  function autoFillCaresheet(rawName) {
    if (el("csId").value) return;
    const query = String(rawName || "").trim();
    const template = findCaresheetTemplate(query);
    const animal = findCatalogAnimal(query);
    if (!template && !animal) {
      csAutoFilledFields.forEach(function (fieldId) {
        const input = el(fieldId);
        if (input) input.value = "";
      });
      csAutoFilledFields = new Set();
      if (!uploadedCsImageDataUrl) {
        const hidden = el("csImage");
        const preview = el("csImagePreview");
        if (hidden) hidden.value = "";
        if (preview) {
          preview.removeAttribute("src");
          preview.hidden = true;
        }
      }
      if (query.length >= 3) {
        setCsAutoFillHint("Nama belum ada di katalog atau template. Silakan lanjutkan isi manual.", false);
      } else {
        setCsAutoFillHint(CS_AUTOFILL_HINT_DEFAULT, false);
      }
      return;
    }

    if (template) {
      setAutoField("csSci", template.scientificName || "");
      setAutoField("csCategory", template.category || "");
      setAutoField("csDifficulty", template.difficulty || "");
      setAutoField("csSummary", template.summary || "");
      const setup = template.setup || {};
      setAutoField("csMinSize", setup.minSize || "");
      setAutoField("csSubstrate", setup.substrate || "");
      setAutoField("csTemp", setup.temperature || "");
      setAutoField("csHumidity", setup.humidity || "");
      setAutoField("csLighting", setup.lightingAndAccessories || "");
      const makanan = template.makanan || {};
      setAutoField("csMainDiet", makanan.mainDiet || "");
      setAutoField("csTreats", makanan.treats || "");
      setAutoField("csSupplements", makanan.supplements || "");
      setAutoField("csSchedule", makanan.schedule || "");
      setAutoField("csAvoid", makanan.avoid || "");
      const perawatan = template.perawatan || {};
      setAutoField("csDaily", perawatan.daily || "");
      setAutoField("csWeekly", perawatan.weekly || "");
      setAutoField("csHandling", perawatan.handling || "");
      setAutoField("csHealthy", perawatan.healthySigns || "");
      setAutoField("csSick", perawatan.sickSigns || "");
      setAutoField("csTips", (template.tips || []).join("\n"));
      const imageSrc = template.image || (animal && animal.image) || "";
      if (imageSrc) setCsImagePreview(imageSrc);
      setCsAutoFillHint("Terisi otomatis dari template caresheet. Kamu masih bisa mengubah isian secara manual.", true);
      return;
    }

    setAutoField("csSci", animal.scientificName || "");
    setAutoField("csCategory", animal.category || "");
    setAutoField("csSummary", animal.description || "");
    if (animal.image) setCsImagePreview(animal.image);
    setCsAutoFillHint("Data dasar terisi otomatis dari katalog hewan. Lengkapi detail perawatan atau ubah manual.", true);
  }

  function resetCsFormState() {
    uploadedCsImageDataUrl = null;
    csManualFields = new Set();
    csAutoFilledFields = new Set();
    const fileInput = el("csImageFile");
    if (fileInput) fileInput.value = "";
    const hidden = el("csImage");
    if (hidden) hidden.value = "";
    const preview = el("csImagePreview");
    if (preview) {
      preview.removeAttribute("src");
      preview.hidden = true;
    }
    setCsAutoFillHint(CS_AUTOFILL_HINT_DEFAULT, false);
  }

  function renderCaresheetOptions(selectedId) {
    const sel = el("animalCaresheet");
    sel.innerHTML = '<option value="">-- Tidak ditautkan --</option>' +
      data.caresheets.map(function (c) {
        return '<option value="' + escapeHtml(c.id) + '"' + (c.id === selectedId ? " selected" : "") + ">" +
          escapeHtml(c.speciesName) + " (" + escapeHtml(c.category) + ")</option>";
      }).join("");
  }

  function renderAnimals() {
    const total = data.animals.length;
    const avail = data.animals.filter(function (a) { return a.status === "Tersedia"; }).length;
    const booked = data.animals.filter(function (a) { return a.status === "Booked"; }).length;
    const sold = data.animals.filter(function (a) { return a.status === "Terjual"; }).length;

    el("animalSummary").innerHTML =
      '<div class="summary-box"><span>Total Katalog</span><strong>' + total + "</strong></div>" +
      '<div class="summary-box"><span>Tersedia</span><strong>' + avail + "</strong></div>" +
      '<div class="summary-box"><span>Booked</span><strong>' + booked + "</strong></div>" +
      '<div class="summary-box"><span>Terjual</span><strong>' + sold + "</strong></div>";

    const tbody = el("animalTableBody");
    if (!total) {
      tbody.innerHTML = '<tr><td colspan="6" class="empty-state">Belum ada hewan di katalog. Klik "Tambah Hewan Baru" untuk mulai mengisi.</td></tr>';
      return;
    }

    tbody.innerHTML = data.animals.map(function (a) {
      return (
        "<tr>" +
          '<td><div class="row-media">' +
            '<img src="' + escapeHtml(a.image) + '" alt="' + escapeHtml(a.name) + '" width="56" height="44">' +
            "<div><strong>" + escapeHtml(a.name) + "</strong><span>" + escapeHtml(a.morph) + "</span></div>" +
          "</div></td>" +
          "<td>" + escapeHtml(a.category) + "</td>" +
          "<td>" + escapeHtml(a.age + " / " + a.gender) + "</td>" +
          '<td style="font-variant-numeric: tabular-nums; font-weight: 600;">' + escapeHtml(store.formatRupiah(a.price)) + "</td>" +
          '<td><select class="inline-status" aria-label="Ubah status ' + escapeHtml(a.name) + '" data-status-id="' + escapeHtml(a.id) + '">' +
            '<option value="Tersedia"' + (a.status === "Tersedia" ? " selected" : "") + ">Tersedia</option>" +
            '<option value="Booked"' + (a.status === "Booked" ? " selected" : "") + ">Booked</option>" +
            '<option value="Terjual"' + (a.status === "Terjual" ? " selected" : "") + ">Terjual</option>" +
          "</select></td>" +
          '<td><div class="row-actions">' +
            '<button type="button" class="btn btn-outline" data-edit-animal="' + escapeHtml(a.id) + '">Edit</button>' +
            '<button type="button" class="btn btn-danger" data-del-animal="' + escapeHtml(a.id) + '">Hapus</button>' +
          "</div></td>" +
        "</tr>"
      );
    }).join("");
  }

  function openAnimalForm(animal) {
    uploadedImageDataUrl = null;
    el("animalImageFile").value = "";
    const preview = el("animalImagePreview");

    if (animal) {
      el("animalFormTitle").textContent = "Edit Hewan: " + animal.name;
      el("animalId").value = animal.id;
      el("animalName").value = animal.name || "";
      el("animalSci").value = animal.scientificName || "";
      el("animalCategory").value = animal.category || "Mamalia";
      el("animalMorph").value = animal.morph || "";
      el("animalAge").value = animal.age || "";
      el("animalGender").value = animal.gender || "Jantan";
      el("animalPrice").value = animal.price || 0;
      el("animalStatus").value = animal.status || "Tersedia";
      el("animalImageUrl").value = animal.image || "";
      el("animalDesc").value = animal.description || "";
      renderCaresheetOptions(animal.caresheetId || "");
      if (animal.image) {
        preview.src = animal.image;
        preview.hidden = false;
      } else {
        preview.hidden = true;
      }
    } else {
      el("animalFormTitle").textContent = "Tambah Hewan Baru";
      el("animalForm").reset();
      el("animalId").value = "";
      el("animalImageUrl").value = "assets/images/sugar-glider.jpg";
      renderCaresheetOptions("");
      preview.hidden = true;
    }

    el("animalFormCard").hidden = false;
    el("animalFormCard").scrollIntoView({ behavior: "smooth" });
  }

  function renderCaresheets() {
    const list = el("csList");
    if (!data.caresheets.length) {
      list.innerHTML = '<div class="card empty-state">Belum ada caresheet. Klik "Tambah Caresheet Baru" untuk membuat panduan.</div>';
      return;
    }
    list.innerHTML = data.caresheets.map(function (c) {
      return (
        '<div class="item-card">' +
          "<div><strong>" + escapeHtml(c.speciesName) + "</strong>" +
          "<p>" + escapeHtml(c.category + " · " + (c.scientificName || "-") + " · Level: " + (c.difficulty || "Pemula")) + "</p></div>" +
          '<div class="row-actions">' +
            '<button type="button" class="btn btn-outline" data-edit-cs="' + escapeHtml(c.id) + '">Edit</button>' +
            '<button type="button" class="btn btn-danger" data-del-cs="' + escapeHtml(c.id) + '">Hapus</button>' +
          "</div>" +
        "</div>"
      );
    }).join("");
  }

  function openCsForm(cs) {
    resetCsFormState();
    if (cs) {
      el("csFormTitle").textContent = "Edit Caresheet: " + cs.speciesName;
      el("csId").value = cs.id;
      el("csSpecies").value = cs.speciesName || "";
      el("csSci").value = cs.scientificName || "";
      el("csCategory").value = cs.category || "";
      el("csDifficulty").value = cs.difficulty || "";
      el("csSummary").value = cs.summary || "";
      el("csMinSize").value = (cs.setup && cs.setup.minSize) || "";
      el("csSubstrate").value = (cs.setup && cs.setup.substrate) || "";
      el("csTemp").value = (cs.setup && cs.setup.temperature) || "";
      el("csHumidity").value = (cs.setup && cs.setup.humidity) || "";
      el("csLighting").value = (cs.setup && cs.setup.lightingAndAccessories) || "";
      el("csMainDiet").value = (cs.makanan && cs.makanan.mainDiet) || "";
      el("csTreats").value = (cs.makanan && cs.makanan.treats) || "";
      el("csSupplements").value = (cs.makanan && cs.makanan.supplements) || "";
      el("csSchedule").value = (cs.makanan && cs.makanan.schedule) || "";
      el("csAvoid").value = (cs.makanan && cs.makanan.avoid) || "";
      el("csDaily").value = (cs.perawatan && cs.perawatan.daily) || "";
      el("csWeekly").value = (cs.perawatan && cs.perawatan.weekly) || "";
      el("csHandling").value = (cs.perawatan && cs.perawatan.handling) || "";
      el("csHealthy").value = (cs.perawatan && cs.perawatan.healthySigns) || "";
      el("csSick").value = (cs.perawatan && cs.perawatan.sickSigns) || "";
      el("csTips").value = (cs.tips || []).join("\n");
      setCsImagePreview(cs.image || "");
      setCsAutoFillHint("Mode edit: ubah isian secara manual atau unggah foto baru.", false);
    } else {
      el("csFormTitle").textContent = "Tambah Caresheet Baru";
      el("csForm").reset();
      el("csId").value = "";
      setCsImagePreview("");
    }
    el("csFormCard").hidden = false;
    el("csFormCard").scrollIntoView({ behavior: "smooth" });
  }

  function normalizeHighlightVariant(variant) {
    const value = String(variant || "").toLowerCase();
    return (value === "gold" || value === "featured" || value === "emas" || value === "kuning") ? "gold" : "light";
  }

  function getHighlightsData() {
    const defaults = (window.WILDPETS_DEFAULT_DATA && window.WILDPETS_DEFAULT_DATA.highlights) || {
      title: "",
      subtitle: "",
      cards: []
    };
    if (!data.highlights || typeof data.highlights !== "object") {
      data.highlights = {
        title: defaults.title || "",
        subtitle: defaults.subtitle || "",
        cards: (defaults.cards || []).map(function (card) { return Object.assign({}, card); })
      };
    }
    if (!Array.isArray(data.highlights.cards)) data.highlights.cards = [];
    return data.highlights;
  }

  function renderHighlights() {
    const highlights = getHighlightsData();
    highlightsDirty = false;
    el("highlightSectionTitle").value = highlights.title || "";
    el("highlightSectionSubtitle").value = highlights.subtitle || "";

    const list = el("highlightList");
    const cards = highlights.cards;
    if (!cards.length) {
      list.innerHTML = '<div class="card empty-state">Belum ada kartu keunggulan. Klik "+ Tambah Kartu" untuk mulai mengisi.</div>';
      return;
    }

    const iconLabels = { leaf: "Daun", book: "Buku", chat: "Chat" };
    list.innerHTML = cards.map(function (card) {
      const variantLabel = normalizeHighlightVariant(card.variant) === "gold" ? "Emas / Kuning" : "Putih Bersih";
      return (
        '<div class="item-card">' +
          '<div style="flex: 1; min-width: 220px;">' +
            "<strong>" + escapeHtml(card.title) + "</strong>" +
            "<p>" + escapeHtml(card.description) + "</p>" +
            '<p style="color: #1F4D3F; font-weight: 600;">Ikon: ' + escapeHtml(iconLabels[card.icon] || card.icon || "Daun") +
              " · Tema: " + variantLabel +
              " · Tombol: " + escapeHtml(card.buttonLabel || "-") +
              " (" + escapeHtml(card.buttonUrl || "-") + ")</p>" +
          "</div>" +
          '<div class="row-actions">' +
            '<button type="button" class="btn btn-outline" data-edit-highlight="' + escapeHtml(card.id) + '">Edit</button>' +
            '<button type="button" class="btn btn-danger" data-del-highlight="' + escapeHtml(card.id) + '">Hapus</button>' +
          "</div>" +
        "</div>"
      );
    }).join("");
  }

  function openHighlightForm(card) {
    if (card) {
      el("highlightFormTitle").textContent = "Edit Kartu: " + card.title;
      el("highlightId").value = card.id || "";
      el("highlightIcon").value = card.icon || "leaf";
      el("highlightVariant").value = normalizeHighlightVariant(card.variant);
      el("highlightTitle").value = card.title || "";
      el("highlightDescription").value = card.description || "";
      el("highlightButtonLabel").value = card.buttonLabel || "";
      el("highlightButtonUrl").value = card.buttonUrl || "";
    } else {
      el("highlightFormTitle").textContent = "Tambah Kartu Keunggulan";
      el("highlightForm").reset();
      el("highlightId").value = "";
      el("highlightIcon").value = "leaf";
      el("highlightVariant").value = "light";
    }
    el("highlightFormCard").hidden = false;
    el("highlightFormCard").scrollIntoView({ behavior: "smooth" });
  }

  function renderProfileForm() {
    profileDirty = false;
    const p = data.profile;
    el("profBrand").value = p.brandName || "";
    el("profTagline").value = p.tagline || "";
    el("profHeroTitle").value = p.heroHeadline || "";
    el("profHeroSub").value = p.heroSubheadline || "";
    el("profAnnouncement").value = p.announcement || "";
    el("profWaNumber").value = p.whatsappNumber || "";
    el("profWaDisplay").value = p.whatsappDisplay || "";
    el("profIgHandle").value = p.instagramHandle || "";
    el("profIgUrl").value = p.instagramUrl || "";
    el("profAddress").value = p.address || "";
    el("profHours").value = p.operationalHours || "";
    el("profAbout1").value = p.aboutParagraph1 || "";
    el("profAbout2").value = p.aboutParagraph2 || "";
    el("profShipping").value = p.shippingInfo || "";
  }

  function renderFaqs() {
    const list = el("faqList");
    if (!data.faqs.length) {
      list.innerHTML = '<div class="card empty-state">Belum ada FAQ untuk minPets.</div>';
      return;
    }
    list.innerHTML = data.faqs.map(function (f) {
      return (
        '<div class="item-card">' +
          '<div style="flex: 1; min-width: 220px;">' +
            "<strong>" + escapeHtml(f.question) + "</strong>" +
            "<p>" + escapeHtml(f.answer) + "</p>" +
            '<p style="color: #1F4D3F; font-weight: 600;">Kata kunci: ' + escapeHtml((f.keywords || []).join(", ")) + "</p>" +
          "</div>" +
          '<div class="row-actions">' +
            '<button type="button" class="btn btn-outline" data-edit-faq="' + escapeHtml(f.id) + '">Edit</button>' +
            '<button type="button" class="btn btn-danger" data-del-faq="' + escapeHtml(f.id) + '">Hapus</button>' +
          "</div>" +
        "</div>"
      );
    }).join("");
  }

  function openFaqForm(faq) {
    if (faq) {
      el("faqFormTitle").textContent = "Edit FAQ";
      el("faqId").value = faq.id;
      el("faqQuestion").value = faq.question || "";
      el("faqKeywords").value = (faq.keywords || []).join(", ");
      el("faqAnswer").value = faq.answer || "";
    } else {
      el("faqFormTitle").textContent = "Tambah FAQ Baru";
      el("faqForm").reset();
      el("faqId").value = "";
    }
    el("faqFormCard").hidden = false;
    el("faqFormCard").scrollIntoView({ behavior: "smooth" });
  }

  function bindEvents() {
    // Login
    el("loginForm").addEventListener("submit", async function (ev) {
      ev.preventDefault();
      el("loginError").hidden = true;
      const btn = submitButton(ev);
      setButtonBusy(btn, true, "Memeriksa...");
      let res;
      try {
        res = await store.auth.login(el("loginUsername").value, el("loginPassword").value);
      } catch (err) {
        res = { ok: false, error: "Gagal terhubung ke Supabase. Periksa koneksi internet." };
      } finally {
        setButtonBusy(btn, false);
      }
      if (!res.ok) {
        el("loginError").textContent = res.error;
        el("loginError").hidden = false;
        return;
      }
      // Tampilkan dashboard segera dari cache lokal, lalu segarkan dari Supabase di latar belakang.
      data = store.load().data;
      syncAuthView();
      store.syncFromCloud().then(applyLatestCloudData);
    });

    el("logoutBtn").addEventListener("click", function () {
      store.auth.logout();
      el("loginPassword").value = "";
      syncAuthView();
    });

    el("resetDataBtn").addEventListener("click", async function (ev) {
      if (!window.confirm("Kembalikan seluruh katalog, caresheet, keunggulan beranda, profil, dan FAQ ke data awal?")) return;
      const btn = ev.currentTarget;
      setButtonBusy(btn, true, "Mereset...");
      const res = store.reset();
      data = res.data;
      if (res.ok) {
        if (res.cloudPromise) await res.cloudPromise;
        renderAll();
        showToast("Seluruh data berhasil dikembalikan ke kondisi awal.", false);
      } else {
        showToast(res.error, true);
      }
      setButtonBusy(btn, false);
    });

    // Tab navigation
    document.querySelectorAll(".admin-tab").forEach(function (tab) {
      tab.addEventListener("click", function () {
        const target = tab.getAttribute("data-tab");
        document.querySelectorAll(".admin-tab").forEach(function (t) {
          const active = t === tab;
          t.classList.toggle("is-active", active);
          t.setAttribute("aria-selected", active ? "true" : "false");
        });
        document.querySelectorAll(".admin-panel").forEach(function (p) {
          p.hidden = p.id !== "panel-" + target;
        });
      });
    });

    // Animals CRUD
    el("newAnimalBtn").addEventListener("click", function () { openAnimalForm(null); });
    el("cancelAnimalBtn").addEventListener("click", function () { el("animalFormCard").hidden = true; });

    el("animalImageFile").addEventListener("change", async function (ev) {
      const file = ev.target.files && ev.target.files[0];
      if (!file) return;
      try {
        uploadedImageDataUrl = await store.resizeImageToDataUrl(file, 960, 0.78);
        el("animalImagePreview").src = uploadedImageDataUrl;
        el("animalImagePreview").hidden = false;
      } catch (err) {
        showToast(err.message, true);
      }
    });

    el("animalForm").addEventListener("submit", async function (ev) {
      ev.preventDefault();
      const btn = submitButton(ev);
      const id = el("animalId").value;
      const imgValue = uploadedImageDataUrl || el("animalImageUrl").value.trim() || "assets/images/sugar-glider.jpg";
      const record = {
        id: id || store.generateId("pet"),
        name: el("animalName").value.trim(),
        scientificName: el("animalSci").value.trim(),
        category: el("animalCategory").value,
        morph: el("animalMorph").value.trim(),
        age: el("animalAge").value.trim(),
        gender: el("animalGender").value,
        price: Number(el("animalPrice").value) || 0,
        status: el("animalStatus").value,
        caresheetId: el("animalCaresheet").value,
        image: imgValue,
        description: el("animalDesc").value.trim()
      };

      if (id) {
        data.animals = data.animals.map(function (a) { return a.id === id ? record : a; });
      } else {
        data.animals.unshift(record);
      }

      if (await persist(id ? "Data hewan diperbarui." : "Hewan baru ditambahkan ke katalog.", btn)) {
        el("animalFormCard").hidden = true;
        renderAnimals();
        renderCsSpeciesSuggestions();
      }
    });

    el("animalTableBody").addEventListener("change", async function (ev) {
      const sel = ev.target.closest("[data-status-id]");
      if (!sel) return;
      const id = sel.getAttribute("data-status-id");
      const item = data.animals.find(function (a) { return a.id === id; });
      if (!item) return;
      item.status = sel.value;
      if (await persist("Status " + item.name + " diubah ke " + item.status + ".")) {
        renderAnimals();
      }
    });

    el("animalTableBody").addEventListener("click", async function (ev) {
      const editBtn = ev.target.closest("[data-edit-animal]");
      if (editBtn) {
        const target = data.animals.find(function (a) { return a.id === editBtn.getAttribute("data-edit-animal"); });
        if (target) openAnimalForm(target);
        return;
      }
      const delBtn = ev.target.closest("[data-del-animal]");
      if (delBtn) {
        const target = data.animals.find(function (a) { return a.id === delBtn.getAttribute("data-del-animal"); });
        if (!target) return;
        if (!window.confirm("Hapus " + target.name + " (" + target.morph + ") dari katalog?")) return;
        data.animals = data.animals.filter(function (a) { return a.id !== target.id; });
        if (await persist(target.name + " dihapus dari katalog.")) {
          renderAnimals();
          renderCsSpeciesSuggestions();
        }
      }
    });

    // Caresheet CRUD
    el("newCsBtn").addEventListener("click", function () { openCsForm(null); });
    el("cancelCsBtn").addEventListener("click", function () { el("csFormCard").hidden = true; });

    el("csImageFile").addEventListener("change", async function (ev) {
      const file = ev.target.files && ev.target.files[0];
      if (!file) return;
      try {
        uploadedCsImageDataUrl = await store.resizeImageToDataUrl(file, 960, 0.78);
        el("csImagePreview").src = uploadedCsImageDataUrl;
        el("csImagePreview").hidden = false;
      } catch (err) {
        uploadedCsImageDataUrl = null;
        ev.target.value = "";
        showToast(err.message, true);
      }
    });

    el("csForm").addEventListener("input", function (ev) {
      const id = ev.target && ev.target.id;
      if (!id) return;
      if (id === "csSpecies") {
        autoFillCaresheet(ev.target.value);
        return;
      }
      if (CS_AUTO_FIELDS.indexOf(id) !== -1) {
        csManualFields.add(id);
        csAutoFilledFields.delete(id);
      }
    });

    el("csForm").addEventListener("change", function (ev) {
      const id = ev.target && ev.target.id;
      if (!id) return;
      if (id === "csSpecies") {
        const template = findCaresheetTemplate(ev.target.value);
        const animal = findCatalogAnimal(ev.target.value);
        const canonical = template ? template.speciesName : (animal ? animal.name : "");
        if (canonical) ev.target.value = canonical;
        autoFillCaresheet(ev.target.value);
        return;
      }
      if (id === "csImageFile") return;
      if (CS_AUTO_FIELDS.indexOf(id) !== -1) {
        csManualFields.add(id);
        csAutoFilledFields.delete(id);
      }
    });

    el("csForm").addEventListener("submit", async function (ev) {
      ev.preventDefault();
      const btn = submitButton(ev);
      const id = el("csId").value;
      const record = {
        id: id || store.generateId("cs"),
        speciesName: el("csSpecies").value.trim(),
        scientificName: el("csSci").value.trim(),
        category: el("csCategory").value.trim(),
        difficulty: el("csDifficulty").value.trim() || "Pemula",
        image: uploadedCsImageDataUrl || el("csImage").value.trim() || "assets/images/sugar-glider.jpg",
        summary: el("csSummary").value.trim(),
        setup: {
          minSize: el("csMinSize").value.trim(),
          substrate: el("csSubstrate").value.trim(),
          temperature: el("csTemp").value.trim(),
          humidity: el("csHumidity").value.trim(),
          lightingAndAccessories: el("csLighting").value.trim()
        },
        makanan: {
          mainDiet: el("csMainDiet").value.trim(),
          treats: el("csTreats").value.trim(),
          supplements: el("csSupplements").value.trim(),
          schedule: el("csSchedule").value.trim(),
          avoid: el("csAvoid").value.trim()
        },
        perawatan: {
          daily: el("csDaily").value.trim(),
          weekly: el("csWeekly").value.trim(),
          handling: el("csHandling").value.trim(),
          healthySigns: el("csHealthy").value.trim(),
          sickSigns: el("csSick").value.trim()
        },
        tips: el("csTips").value.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean)
      };

      if (id) {
        data.caresheets = data.caresheets.map(function (c) { return c.id === id ? record : c; });
      } else {
        data.caresheets.push(record);
      }

      if (await persist(id ? "Caresheet diperbarui." : "Caresheet baru ditambahkan.", btn)) {
        el("csFormCard").hidden = true;
        renderCaresheets();
        renderCsSpeciesSuggestions();
      }
    });

    el("csList").addEventListener("click", async function (ev) {
      const editBtn = ev.target.closest("[data-edit-cs]");
      if (editBtn) {
        const target = data.caresheets.find(function (c) { return c.id === editBtn.getAttribute("data-edit-cs"); });
        if (target) openCsForm(target);
        return;
      }
      const delBtn = ev.target.closest("[data-del-cs]");
      if (delBtn) {
        const target = data.caresheets.find(function (c) { return c.id === delBtn.getAttribute("data-del-cs"); });
        if (!target) return;
        if (!window.confirm("Hapus caresheet " + target.speciesName + "?")) return;
        data.caresheets = data.caresheets.filter(function (c) { return c.id !== target.id; });
        if (await persist("Caresheet " + target.speciesName + " dihapus.")) {
          renderCaresheets();
          renderCsSpeciesSuggestions();
        }
      }
    });

    // Highlights (Keunggulan Beranda) heading & cards CRUD
    el("highlightsHeadingForm").addEventListener("input", function () {
      highlightsDirty = true;
    });

    el("highlightsHeadingForm").addEventListener("submit", async function (ev) {
      ev.preventDefault();
      const btn = submitButton(ev);
      const highlights = getHighlightsData();
      highlights.title = el("highlightSectionTitle").value.trim();
      highlights.subtitle = el("highlightSectionSubtitle").value.trim();
      if (await persist("Judul dan subjudul section keunggulan disimpan.", btn)) {
        renderHighlights();
      }
    });

    el("newHighlightBtn").addEventListener("click", function () { openHighlightForm(null); });
    el("cancelHighlightBtn").addEventListener("click", function () { el("highlightFormCard").hidden = true; });

    el("highlightForm").addEventListener("submit", async function (ev) {
      ev.preventDefault();
      const btn = submitButton(ev);
      const id = el("highlightId").value;
      const highlights = getHighlightsData();
      const buttonLabel = el("highlightButtonLabel").value.trim();
      const buttonUrl = el("highlightButtonUrl").value.trim() || (buttonLabel ? "#kontak" : "");
      const record = {
        id: id || store.generateId("highlight"),
        icon: el("highlightIcon").value || "leaf",
        title: el("highlightTitle").value.trim(),
        description: el("highlightDescription").value.trim(),
        buttonLabel: buttonLabel,
        buttonUrl: buttonUrl,
        variant: normalizeHighlightVariant(el("highlightVariant").value)
      };

      if (id) {
        highlights.cards = highlights.cards.map(function (card) { return card.id === id ? record : card; });
      } else {
        highlights.cards.push(record);
      }

      if (await persist(id ? "Kartu keunggulan diperbarui." : "Kartu keunggulan baru ditambahkan.", btn)) {
        el("highlightFormCard").hidden = true;
        renderHighlights();
      }
    });

    el("highlightList").addEventListener("click", async function (ev) {
      const editBtn = ev.target.closest("[data-edit-highlight]");
      if (editBtn) {
        const target = getHighlightsData().cards.find(function (card) {
          return card.id === editBtn.getAttribute("data-edit-highlight");
        });
        if (target) openHighlightForm(target);
        return;
      }
      const delBtn = ev.target.closest("[data-del-highlight]");
      if (!delBtn) return;
      const target = getHighlightsData().cards.find(function (card) {
        return card.id === delBtn.getAttribute("data-del-highlight");
      });
      if (!target) return;
      if (!window.confirm("Hapus kartu keunggulan \"" + target.title + "\"?")) return;
      const highlights = getHighlightsData();
      highlights.cards = highlights.cards.filter(function (card) { return card.id !== target.id; });
      if (await persist("Kartu keunggulan dihapus.")) {
        renderHighlights();
      }
    });

    // Profile form
    el("profileForm").addEventListener("input", function () {
      profileDirty = true;
    });

    el("profileForm").addEventListener("submit", async function (ev) {
      ev.preventDefault();
      const btn = submitButton(ev);
      data.profile = {
        brandName: el("profBrand").value.trim(),
        tagline: el("profTagline").value.trim(),
        heroHeadline: el("profHeroTitle").value.trim(),
        heroSubheadline: el("profHeroSub").value.trim(),
        announcement: el("profAnnouncement").value.trim(),
        whatsappNumber: el("profWaNumber").value.replace(/\D/g, ""),
        whatsappDisplay: el("profWaDisplay").value.trim(),
        instagramHandle: el("profIgHandle").value.trim(),
        instagramUrl: el("profIgUrl").value.trim(),
        address: el("profAddress").value.trim(),
        operationalHours: el("profHours").value.trim(),
        aboutParagraph1: el("profAbout1").value.trim(),
        aboutParagraph2: el("profAbout2").value.trim(),
        shippingInfo: el("profShipping").value.trim()
      };
      if (await persist("Profil dan kontak usaha berhasil disimpan.", btn)) {
        renderProfileForm();
      }
    });

    // Password form
    el("passwordForm").addEventListener("submit", async function (ev) {
      ev.preventDefault();
      const btn = submitButton(ev);
      setButtonBusy(btn, true, "Memperbarui...");
      const res = await store.auth.updatePassword(el("curPass").value, el("newPass").value);
      setButtonBusy(btn, false);
      if (!res.ok) {
        showToast(res.error, true);
        return;
      }
      el("passwordForm").reset();
      showToast("Kata sandi admin berhasil diperbarui.", false);
    });

    // FAQ CRUD
    el("newFaqBtn").addEventListener("click", function () { openFaqForm(null); });
    el("cancelFaqBtn").addEventListener("click", function () { el("faqFormCard").hidden = true; });

    el("faqForm").addEventListener("submit", async function (ev) {
      ev.preventDefault();
      const btn = submitButton(ev);
      const id = el("faqId").value;
      const record = {
        id: id || store.generateId("faq"),
        question: el("faqQuestion").value.trim(),
        keywords: el("faqKeywords").value.split(",").map(function (k) { return k.trim(); }).filter(Boolean),
        answer: el("faqAnswer").value.trim()
      };
      if (id) {
        data.faqs = data.faqs.map(function (f) { return f.id === id ? record : f; });
      } else {
        data.faqs.push(record);
      }
      if (await persist(id ? "FAQ minPets diperbarui." : "FAQ minPets ditambahkan.", btn)) {
        el("faqFormCard").hidden = true;
        renderFaqs();
      }
    });

    el("faqList").addEventListener("click", async function (ev) {
      const editBtn = ev.target.closest("[data-edit-faq]");
      if (editBtn) {
        const target = data.faqs.find(function (f) { return f.id === editBtn.getAttribute("data-edit-faq"); });
        if (target) openFaqForm(target);
        return;
      }
      const delBtn = ev.target.closest("[data-del-faq]");
      if (delBtn) {
        const target = data.faqs.find(function (f) { return f.id === delBtn.getAttribute("data-del-faq"); });
        if (!target) return;
        if (!window.confirm("Hapus FAQ ini?")) return;
        data.faqs = data.faqs.filter(function (f) { return f.id !== target.id; });
        if (await persist("FAQ dihapus.")) {
          renderFaqs();
        }
      }
    });
  }

  function hasOpenEditor() {
    return !el("animalFormCard").hidden || !el("csFormCard").hidden || !el("faqFormCard").hidden || !el("highlightFormCard").hidden;
  }

  // Terapkan data Supabase terbaru tanpa menimpa form yang sedang diedit pengguna.
  function applyLatestCloudData(cloudData) {
    if (!cloudData || !store.auth.isAuthenticated()) return;
    if (hasOpenEditor()) return;
    const latest = store.load().data;
    let changed = false;
    try {
      changed = JSON.stringify(latest) !== JSON.stringify(data);
    } catch (err) {
      changed = true;
    }
    if (!changed) return;
    data = latest;
    if (!profileDirty && !highlightsDirty) renderAll();
  }

  bindEvents();
  syncAuthView();

  // Sinkronkan data cloud terbaru tanpa mengganggu form yang sedang diedit.
  store.syncFromCloud().then(applyLatestCloudData);
})();
