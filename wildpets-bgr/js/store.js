// Persistence layer: LocalStorage cache + Supabase online sync
(function () {
  const STORAGE_KEY = "wildpets_bgr_store_v1";
  const AUTH_KEY = "wildpets_bgr_admin_session_v1";
  const CRED_KEY = "wildpets_bgr_admin_cred_v1";

  const DEFAULT_USERNAME = "admin";
  const DEFAULT_PASS_PLAIN = "wildpets2026";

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

  // Ambil data terbaru dari Supabase dan simpan ke cache lokal
  async function syncFromCloud() {
    if (typeof window.loadWildpetsFromSupabase !== "function") return null;
    try {
      const cloudData = await window.loadWildpetsFromSupabase();
      const valid = validateStoreData(cloudData);
      if (valid) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(valid));
        return valid;
      }
    } catch (err) {
      console.warn("Gagal sinkronisasi dari Supabase:", err);
    }
    return null;
  }

  function save(nextData) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextData));
      // Kirim perubahan ke Supabase di latar belakang
      if (typeof window.saveWildpetsToSupabase === "function") {
        window.saveWildpetsToSupabase(nextData).then(function (ok) {
          if (ok) console.log("Data berhasil tersimpan ke Supabase!");
        });
      }
      return { ok: true, error: null };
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
    return { data: seed, ok: result.ok, error: result.error };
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

  async function sha256(text) {
    if (window.crypto && window.crypto.subtle) {
      const enc = new TextEncoder().encode(text);
      const buf = await window.crypto.subtle.digest("SHA-256", enc);
      return Array.from(new Uint8Array(buf))
        .map(function (b) { return b.toString(16).padStart(2, "0"); })
        .join("");
    }
    let hash = 0;
    for (let i = 0; i < text.length; i += 1) {
      hash = ((hash << 5) - hash) + text.charCodeAt(i);
      hash |= 0;
    }
    return "fb_" + Math.abs(hash).toString(16);
  }

  async function getCredentials() {
    const raw = localStorage.getItem(CRED_KEY);
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch (e) {}
    }
    return {
      username: DEFAULT_USERNAME,
      passHash: await sha256(DEFAULT_PASS_PLAIN)
    };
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

    // 2. Fallback login lokal (username: admin)
    const cred = await getCredentials();
    const inputHash = await sha256(cleanPass);
    if (cleanUser.toLowerCase() === cred.username.toLowerCase() && inputHash === cred.passHash) {
      sessionStorage.setItem(AUTH_KEY, JSON.stringify({ user: cred.username, at: Date.now(), mode: "local" }));
      return { ok: true };
    }
    return { ok: false, error: "Username/email atau kata sandi salah." };
  }

  async function updatePassword(currentPassword, newPassword) {
    const cred = await getCredentials();
    const curHash = await sha256(String(currentPassword || ""));
    if (curHash !== cred.passHash) {
      return { ok: false, error: "Kata sandi lama tidak sesuai." };
    }
    if (String(newPassword || "").length < 6) {
      return { ok: false, error: "Kata sandi baru minimal 6 karakter." };
    }
    const next = { username: cred.username, passHash: await sha256(String(newPassword)) };
    localStorage.setItem(CRED_KEY, JSON.stringify(next));
    return { ok: true };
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
      updatePassword: updatePassword,
      defaultHint: { username: DEFAULT_USERNAME, password: DEFAULT_PASS_PLAIN }
    }
  };
})();
