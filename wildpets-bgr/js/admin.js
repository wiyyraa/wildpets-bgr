// Admin dashboard controller for managing wildpets.bgr catalog, caresheets, profile, and minPets FAQs.
(function () {
  const store = window.WildpetsStore;
  let data = store.load().data;
  let uploadedImageDataUrl = null;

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

  function persist(successMsg) {
    store.syncCategories(data);
    const res = store.save(data);
    if (!res.ok) {
      showToast(res.error, true);
      return false;
    }
    if (successMsg) showToast(successMsg, false);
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
    renderProfileForm();
    renderFaqs();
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
    if (cs) {
      el("csFormTitle").textContent = "Edit Caresheet: " + cs.speciesName;
      el("csId").value = cs.id;
      el("csSpecies").value = cs.speciesName || "";
      el("csSci").value = cs.scientificName || "";
      el("csCategory").value = cs.category || "";
      el("csDifficulty").value = cs.difficulty || "";
      el("csImage").value = cs.image || "";
      el("csSummary").value = cs.summary || "";
      el("csMinSize").value = cs.setup.minSize || "";
      el("csSubstrate").value = cs.setup.substrate || "";
      el("csTemp").value = cs.setup.temperature || "";
      el("csHumidity").value = cs.setup.humidity || "";
      el("csLighting").value = cs.setup.lightingAndAccessories || "";
      el("csMainDiet").value = cs.makanan.mainDiet || "";
      el("csTreats").value = cs.makanan.treats || "";
      el("csSupplements").value = cs.makanan.supplements || "";
      el("csSchedule").value = cs.makanan.schedule || "";
      el("csAvoid").value = cs.makanan.avoid || "";
      el("csDaily").value = cs.perawatan.daily || "";
      el("csWeekly").value = cs.perawatan.weekly || "";
      el("csHandling").value = cs.perawatan.handling || "";
      el("csHealthy").value = cs.perawatan.healthySigns || "";
      el("csSick").value = cs.perawatan.sickSigns || "";
      el("csTips").value = (cs.tips || []).join("\n");
    } else {
      el("csFormTitle").textContent = "Tambah Caresheet Baru";
      el("csForm").reset();
      el("csId").value = "";
      el("csImage").value = "assets/images/sugar-glider.jpg";
    }
    el("csFormCard").hidden = false;
    el("csFormCard").scrollIntoView({ behavior: "smooth" });
  }

  function renderProfileForm() {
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
      const res = await store.auth.login(el("loginUsername").value, el("loginPassword").value);
      if (!res.ok) {
        el("loginError").textContent = res.error;
        el("loginError").hidden = false;
        return;
      }
      data = store.load().data;
      syncAuthView();
    });

    el("logoutBtn").addEventListener("click", function () {
      store.auth.logout();
      el("loginPassword").value = "";
      syncAuthView();
    });

    el("resetDataBtn").addEventListener("click", function () {
      if (!window.confirm("Kembalikan seluruh katalog, caresheet, profil, dan FAQ ke data awal?")) return;
      const res = store.reset();
      data = res.data;
      if (res.ok) {
        renderAll();
        showToast("Seluruh data berhasil dikembalikan ke kondisi awal.", false);
      } else {
        showToast(res.error, true);
      }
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

    el("animalForm").addEventListener("submit", function (ev) {
      ev.preventDefault();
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

      if (persist(id ? "Data hewan diperbarui." : "Hewan baru ditambahkan ke katalog.")) {
        el("animalFormCard").hidden = true;
        renderAnimals();
      }
    });

    el("animalTableBody").addEventListener("change", function (ev) {
      const sel = ev.target.closest("[data-status-id]");
      if (!sel) return;
      const id = sel.getAttribute("data-status-id");
      const item = data.animals.find(function (a) { return a.id === id; });
      if (!item) return;
      item.status = sel.value;
      if (persist("Status " + item.name + " diubah ke " + item.status + ".")) {
        renderAnimals();
      }
    });

    el("animalTableBody").addEventListener("click", function (ev) {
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
        if (persist(target.name + " dihapus dari katalog.")) {
          renderAnimals();
        }
      }
    });

    // Caresheet CRUD
    el("newCsBtn").addEventListener("click", function () { openCsForm(null); });
    el("cancelCsBtn").addEventListener("click", function () { el("csFormCard").hidden = true; });

    el("csForm").addEventListener("submit", function (ev) {
      ev.preventDefault();
      const id = el("csId").value;
      const record = {
        id: id || store.generateId("cs"),
        speciesName: el("csSpecies").value.trim(),
        scientificName: el("csSci").value.trim(),
        category: el("csCategory").value.trim(),
        difficulty: el("csDifficulty").value.trim() || "Pemula",
        image: el("csImage").value.trim() || "assets/images/sugar-glider.jpg",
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

      if (persist(id ? "Caresheet diperbarui." : "Caresheet baru ditambahkan.")) {
        el("csFormCard").hidden = true;
        renderCaresheets();
      }
    });

    el("csList").addEventListener("click", function (ev) {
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
        if (persist("Caresheet " + target.speciesName + " dihapus.")) {
          renderCaresheets();
        }
      }
    });

    // Profile form
    el("profileForm").addEventListener("submit", function (ev) {
      ev.preventDefault();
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
      persist("Profil dan kontak usaha berhasil disimpan.");
    });

    // Password form
    el("passwordForm").addEventListener("submit", async function (ev) {
      ev.preventDefault();
      const res = await store.auth.updatePassword(el("curPass").value, el("newPass").value);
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

    el("faqForm").addEventListener("submit", function (ev) {
      ev.preventDefault();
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
      if (persist(id ? "FAQ minPets diperbarui." : "FAQ minPets ditambahkan.")) {
        el("faqFormCard").hidden = true;
        renderFaqs();
      }
    });

    el("faqList").addEventListener("click", function (ev) {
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
        if (persist("FAQ dihapus.")) {
          renderFaqs();
        }
      }
    });
  }

  bindEvents();
  syncAuthView();
})();
