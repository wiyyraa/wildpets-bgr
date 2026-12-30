// Persistence layer: LocalStorage cache + Supabase online sync
(function () {
  const STORAGE_KEY = "wildpets_bgr_store_v1";
  const AUTH_KEY = "wildpets_bgr_admin_session_v1";

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function formatRupiah(value) {
    const num = Number(value) || 0;
    return "Rp " + num.toLocaleString("id-ID");
  }

  function buildWhatsappUrl(number, message) {
    const clean = String(number || "").replace(/\D/g, "");
    if (!clean) return "#kontak";
    return "https://wa.me/" + clean + "?text=" + encodeURIComponent(message);
  }

  function normalizeHighlightVariant(variant) {
    const value = String(variant || "").toLowerCase();
    if (value === "gold" || value === "featured" || value === "emas" || value === "kuning") return "gold";
    return "light";
  }

  function normalizeHighlights(raw) {
    const defaults = deepClone(window.WILDPETS_DEFAULT_DATA.highlights || {
      title: "",
      subtitle: "",
      cards: []
    });
    if (!raw || typeof raw !== "object") return defaults;

    const rawCards = Array.isArray(raw.cards) ? raw.cards : defaults.cards;
    return {
      title: typeof raw.title === "string" ? raw.title : defaults.title,
      subtitle: typeof raw.subtitle === "string" ? raw.subtitle : defaults.subtitle,
      cards: rawCards.map(function (card, index) {
        const fallback = defaults.cards[index] || defaults.cards[0] || {};
        const item = card && typeof card === "object" ? card : {};
        const variant = item.variant != null ? normalizeHighlightVariant(item.variant)
          : normalizeHighlightVariant(fallback.variant);
        return {
          id: String(item.id || ("highlight-" + (index + 1))),
          icon: String(item.icon || fallback.icon || "leaf"),
          title: String(item.title != null ? item.title : (fallback.title || "")),
          description: String(item.description != null ? item.description : (fallback.description || "")),
          buttonLabel: String(item.buttonLabel != null ? item.buttonLabel : (fallback.buttonLabel || "")),
          buttonUrl: String(item.buttonUrl != null ? item.buttonUrl : (fallback.buttonUrl || "")),
          variant: variant
        };
      })
    };
  }

  function validateStoreData(parsed) {
    if (!parsed || !parsed.profile || !Array.isArray(parsed.animals) || !Array.isArray(parsed.caresheets)) {
      return null;
    }
    if (!Array.isArray(parsed.faqs)) {
      parsed.faqs = deepClone(window.WILDPETS_DEFAULT_DATA.faqs);
    }
    if (!Array.isArray(parsed.categories)) {
      parsed.categories = deepClone(window.WILDPETS_DEFAULT_DATA.categories);
    }
    parsed.highlights = normalizeHighlights(parsed.highlights);
    return parsed;
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seed = deepClone(window.WILDPETS_DEFAULT_DATA);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
        return { data: seed, error: null };
      }
      const parsed = validateStoreData(JSON.parse(raw));
      if (!parsed) throw new Error("Format penyimpanan lokal tidak valid.");
      return { data: parsed, error: null };
    } catch (err) {
      return {
        data: deepClone(window.WILDPETS_DEFAULT_DATA),
        error: "Penyimpanan browser gagal dibaca. Menampilkan data bawaan sementara."
      };
    }
  }

  // Ambil data terbaru dari Supabase sekali per sesi halaman, lalu simpan ke cache lokal.
  let cloudSyncPromise = null;
  function syncFromCloud() {
    if (typeof window.loadWildpetsFromSupabase !== "function") return Promise.resolve(null);
    if (!cloudSyncPromise) {
      cloudSyncPromise = Promise.resolve(window.loadWildpetsFromSupabase())
        .then(function (cloudData) {
          const valid = validateStoreData(cloudData);
          if (valid) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(valid));
            return valid;
          }
          return null;
        })
        .catch(function (err) {
          console.warn("Gagal sinkronisasi dari Supabase:", err);
          cloudSyncPromise = null;
          return null;
        });
    }
    return cloudSyncPromise;
  }

  // Antrekan simpan ke Supabase agar perubahan berurutan dan tidak saling menimpa.
  let cloudSaveQueue = Promise.resolve(true);
  function save(nextData) {
    try {
      const snapshot = deepClone(nextData);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
      window.dispatchEvent(new CustomEvent("wildpets:store-updated", { detail: snapshot }));

      let cloudPromise = null;
      if (typeof window.saveWildpetsToSupabase === "function") {
        cloudPromise = cloudSaveQueue
          .then(function () { return window.saveWildpetsToSupabase(snapshot); })
          .then(function (ok) { return Boolean(ok); })
          .catch(function (err) {
            console.warn("Gagal menyimpan ke Supabase:", err);
            return false;
          });
        cloudSaveQueue = cloudPromise.catch(function () { return false; });
      }
      return { ok: true, error: null, cloudPromise: cloudPromise };
    } catch (err) {
      return {
        ok: false,
        error: "Gagal menyimpan perubahan. Ukuran gambar atau penyimpanan browser mungkin penuh."
      };
    }
  }

  function reset() {
    const seed = deepClone(window.WILDPETS_DEFAULT_DATA);
    const result = save(seed);
    return { data: seed, ok: result.ok, error: result.error, cloudPromise: result.cloudPromise };
  }

  function syncCategories(data) {
    const fixed = ["Semua", "Mamalia", "Gliridae", "Reptil", "Rodentia", "Aves", "Amfibi"];
    const extra = data.animals
      .map(function (a) { return String(a.category || "").trim(); })
      .filter(function (c) { return c && fixed.indexOf(c) === -1; });
    const uniqueExtra = [];
    extra.forEach(function (c) {
      if (uniqueExtra.indexOf(c) === -1) uniqueExtra.push(c);
    });
    data.categories = fixed.concat(uniqueExtra);
    return data;
  }

  async function login(username, password) {
    const cleanUser = String(username || "").trim();
    const cleanPass = String(password || "");

    if (!cleanUser.includes("@")) {
      return { ok: false, error: "Gunakan email admin Supabase untuk login." };
    }

    if (typeof supabaseClient === "undefined") {
      return { ok: false, error: "Koneksi Supabase belum siap." };
    }

    const { data, error } = await supabaseClient.auth.signInWithPassword({
      email: cleanUser,
      password: cleanPass
    });

    if (!error && data && data.user) {
      sessionStorage.setItem(AUTH_KEY, JSON.stringify({ user: data.user.email, at: Date.now(), mode: "supabase" }));
      return { ok: true };
    }

    return { ok: false, error: "Email atau kata sandi Supabase salah." };
  }

  async function updatePassword(currentPassword, newPassword) {
    if (typeof supabaseClient === "undefined") {
      return { ok: false, error: "Koneksi Supabase belum siap." };
    }
    if (String(newPassword || "").length < 6) {
      return { ok: false, error: "Kata sandi baru minimal 6 karakter." };
    }
    try {
      const userRes = await supabaseClient.auth.getUser();
      const user = userRes && userRes.data ? userRes.data.user : null;
      if (!user || !user.email) {
        return { ok: false, error: "Sesi admin tidak ditemukan. Silakan masuk ulang." };
      }
      const verify = await supabaseClient.auth.signInWithPassword({
        email: user.email,
        password: String(currentPassword || "")
      });
      if (verify.error) {
        return { ok: false, error: "Kata sandi lama tidak sesuai." };
      }
      const { error } = await supabaseClient.auth.updateUser({
        password: String(newPassword)
      });
      if (error) {
        return { ok: false, error: error.message || "Gagal memperbarui kata sandi." };
      }
      return { ok: true };
    } catch (err) {
      return { ok: false, error: "Gagal menghubungi Supabase. Coba lagi." };
    }
  }

  function isAuthenticated() {
    try {
      const raw = sessionStorage.getItem(AUTH_KEY);
      return Boolean(raw && JSON.parse(raw).user);
    } catch (e) {
      return false;
    }
  }

  function logout() {
    if (typeof supabaseClient !== "undefined") {
      supabaseClient.auth.signOut().catch(function () {});
    }
    sessionStorage.removeItem(AUTH_KEY);
  }

  function generateId(prefix) {
    return prefix + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 6);
  }

  function resizeImageToDataUrl(file, maxWidth, quality) {
    return new Promise(function (resolve, reject) {
      const reader = new FileReader();
      reader.onerror = function () { reject(new Error("Gagal membaca berkas gambar.")); };
      reader.onload = function (ev) {
        const img = new Image();
        img.onerror = function () { reject(new Error("Berkas bukan gambar yang valid.")); };
        img.onload = function () {
          const targetW = Math.min(maxWidth || 960, img.width);
          const ratio = targetW / img.width;
          const targetH = Math.round(img.height * ratio);
          const canvas = document.createElement("canvas");
          canvas.width = targetW;
          canvas.height = targetH;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, targetW, targetH);
          resolve(canvas.toDataURL("image/jpeg", quality || 0.78));
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  // Otomatis tarik data terbaru dari Supabase saat website dibuka
  if (typeof window.loadWildpetsFromSupabase === "function") {
    syncFromCloud().then(function (cloudData) {
      if (cloudData) {
        window.dispatchEvent(new CustomEvent("wildpets:cloud-synced", { detail: cloudData }));
      }
    });
  }

  window.WildpetsStore = {
    STORAGE_KEY: STORAGE_KEY,
    load: load,
    syncFromCloud: syncFromCloud,
    save: save,
    reset: reset,
    syncCategories: syncCategories,
    formatRupiah: formatRupiah,
    buildWhatsappUrl: buildWhatsappUrl,
    generateId: generateId,
    resizeImageToDataUrl: resizeImageToDataUrl,
    auth: {
      login: login,
      logout: logout,
      isAuthenticated: isAuthenticated,
      updatePassword: updatePassword
    }
  };
})();
