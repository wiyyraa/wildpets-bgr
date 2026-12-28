// minPets chatbot module: calls /api/chat (Gemini proxy) when configured, falls back to local catalog/caresheet responder.
(function () {
  function normalize(text) {
    return String(text || "")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s]/gu, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function buildSystemPrompt(data) {
    const p = data.profile;
    const stockLines = data.animals.map(function (a) {
      return "- " + a.name + " (" + a.morph + ", " + a.category + ", " + a.age + ", " + a.gender + "): " +
        window.WildpetsStore.formatRupiah(a.price) + " | Status: " + a.status;
    }).join("\n");

    const careLines = data.caresheets.map(function (c) {
      return "### " + c.speciesName + " (" + c.scientificName + ")\n" +
        "Kandang: " + c.setup.minSize + " | Substrat: " + c.setup.substrate + " | Suhu: " + c.setup.temperature + " | Kelembapan: " + c.setup.humidity + "\n" +
        "Pakan utama: " + c.makanan.mainDiet + " | Pantangan: " + c.makanan.avoid + "\n" +
        "Perawatan harian: " + c.perawatan.daily + " | Tanda sehat: " + c.perawatan.healthySigns;
    }).join("\n\n");

    const faqLines = (data.faqs || []).map(function (f) {
      return "Q: " + f.question + "\nA: " + f.answer;
    }).join("\n\n");

    return [
      "Kamu adalah minPets, asisten customer service dan perawatan hewan eksotis 24 jam untuk toko wildpets.bgr di Bogor.",
      "Gaya bicara: ramah, jelas, ringkas, solutif, berbahasa Indonesia alami. Hindari emoji berlebihan dan jangan gunakan karakter em dash.",
      "Aturan: jawab berdasarkan data katalog, caresheet, dan FAQ toko di bawah ini. Jika pengguna ingin memesan, booking, menanyakan foto/video terbaru, atau kondisi darurat medis hewan, arahkan ke WhatsApp admin wildpets.bgr (" + p.whatsappDisplay + ") atau dokter hewan eksotis.",
      "Kontak Toko:\nAlamat: " + p.address + "\nJam: " + p.operationalHours + "\nInstagram: " + p.instagramHandle + "\nPengiriman: " + p.shippingInfo,
      "Stok Katalog Saat Ini:\n" + stockLines,
      "Ringkasan Caresheet:\n" + careLines,
      "FAQ Toko:\n" + faqLines
    ].join("\n\n");
  }

  function findMatchingCaresheet(query, caresheets) {
    const q = normalize(query);
    const aliases = {
      "dormice": "dormouse",
      "pygmy dormouse": "dormouse",
      "gliridae": "dormouse",
      "falk": "cockatiel",
      "parkit": "cockatiel",
      "hedgehog": "landak mini",
      "landak": "landak mini",
      "dumpy": "tree frog",
      "katak": "tree frog",
      "gecko": "leopard gecko",
      "python": "ball python",
      "ular": "ball python",
      "hamster": "syrian hamster",
      "glider": "sugar glider",
      "joey": "sugar glider"
    };

    let matched = caresheets.find(function (c) {
      const sp = normalize(c.speciesName);
      const sci = normalize(c.scientificName);
      return q.indexOf(sp) !== -1 || q.indexOf(sci) !== -1;
    });

    if (!matched) {
      const keys = Object.keys(aliases);
      for (let i = 0; i < keys.length; i += 1) {
        if (q.indexOf(keys[i]) !== -1) {
          const target = aliases[keys[i]];
          matched = caresheets.find(function (c) {
            return normalize(c.speciesName).indexOf(target) !== -1;
          });
          if (matched) break;
        }
      }
    }
    return matched || null;
  }

  function findMatchingAnimals(query, animals) {
    const q = normalize(query);
    const aliasMap = [
      ["dormice", "dormouse"],
      ["gliridae", "dormouse"],
      ["glider", "sugar glider"],
      ["joey", "sugar glider"],
      ["hedgehog", "landak mini"],
      ["landak", "landak mini"],
      ["gecko", "leopard gecko"],
      ["python", "ball python"],
      ["ular", "ball python"],
      ["hamster", "syrian hamster"],
      ["falk", "cockatiel"],
      ["parkit", "cockatiel"],
      ["burung", "cockatiel"],
      ["katak", "tree frog"],
      ["dumpy", "tree frog"]
    ];

    let hits = animals.filter(function (a) {
      return q.indexOf(normalize(a.name)) !== -1 ||
        q.indexOf(normalize(a.morph)) !== -1 ||
        q.indexOf(normalize(a.category)) !== -1;
    });

    if (!hits.length) {
      for (let i = 0; i < aliasMap.length; i += 1) {
        if (q.indexOf(aliasMap[i][0]) !== -1) {
          hits = animals.filter(function (a) {
            return normalize(a.name).indexOf(aliasMap[i][1]) !== -1;
          });
          if (hits.length) break;
        }
      }
    }
    return hits;
  }

  function localRespond(message, data) {
    const q = normalize(message);
    const p = data.profile;
    const store = window.WildpetsStore;

    // 1. Check greeting
    if (/^(halo|hai|hi|hello|assalamualaikum|permisi|p|tes|test)$/.test(q)) {
      return {
        text: "Halo, selamat datang di wildpets.bgr. Saya minPets. Kamu bisa tanya stok hewan terbaru, harga, setup kandang, pakan harian, atau info COD Bogor.",
        waMessage: "Halo admin wildpets.bgr, saya ingin konsultasi seputar hewan eksotis."
      };
    }

    // 2. Contact / location / hours / WA queries
    if (/(lokasi|alamat|dimana|bogor|jam|buka|tutup|whatsapp|\bwa\b|instagram|\big\b|kontak|hubungi|cod|kirim|ongkir)/.test(q)) {
      return {
        text: "Info wildpets.bgr:\n" +
          "Lokasi: " + p.address + "\n" +
          "Jam operasional: " + p.operationalHours + "\n" +
          "WhatsApp: " + p.whatsappDisplay + "\n" +
          "Instagram: " + p.instagramHandle + "\n\n" +
          p.shippingInfo,
        waMessage: "Halo admin wildpets.bgr, saya mau tanya lokasi/COD atau ongkir ke area saya."
      };
    }

    // 3. Admin-configured FAQ match
    const faqs = data.faqs || [];
    let bestFaq = null;
    let bestScore = 0;
    faqs.forEach(function (faq) {
      const kws = Array.isArray(faq.keywords) ? faq.keywords : [];
      let score = 0;
      kws.forEach(function (kw) {
        const nk = normalize(kw);
        if (nk && q.indexOf(nk) !== -1) score += nk.length;
      });
      if (score > bestScore) {
        bestScore = score;
        bestFaq = faq;
      }
    });

    const isCareQuestion = /(kandang|setup|ukuran|substrat|alas|suhu|kelembap|makan|pakan|nutrisi|suplemen|kalsium|pantangan|rawat|perawatan|handling|mandi|sehat|sakit|tips)/.test(q);
    const isStockQuestion = /(stok|ready|tersedia|harga|jual|beli|pesan|order|booking|umur|morph|kelamin|berapa)/.test(q);
    const cs = findMatchingCaresheet(q, data.caresheets);
    const matchedAnimals = findMatchingAnimals(q, data.animals);

    // 4. Care sheet answer for specific species
    if (cs && isCareQuestion) {
      if (/(makan|pakan|nutrisi|suplemen|kalsium|pantangan)/.test(q)) {
        return {
          text: "Panduan pakan " + cs.speciesName + " (" + cs.scientificName + "):\n" +
            "- Pakan utama: " + cs.makanan.mainDiet + "\n" +
            "- Selingan: " + cs.makanan.treats + "\n" +
            "- Suplemen: " + cs.makanan.supplements + "\n" +
            "- Jadwal: " + cs.makanan.schedule + "\n" +
            "- Hindari: " + cs.makanan.avoid,
          waMessage: "Halo admin wildpets.bgr, saya mau konsultasi pakan untuk " + cs.speciesName + "."
        };
      }
      if (/(kandang|setup|ukuran|substrat|alas|suhu|kelembap|lampu)/.test(q)) {
        return {
          text: "Setup kandang " + cs.speciesName + ":\n" +
            "- Ukuran minimal: " + cs.setup.minSize + "\n" +
            "- Substrat/alas: " + cs.setup.substrate + "\n" +
            "- Suhu ideal: " + cs.setup.temperature + "\n" +
            "- Kelembapan: " + cs.setup.humidity + "\n" +
            "- Pencahayaan & aksesoris: " + cs.setup.lightingAndAccessories,
          waMessage: "Halo admin wildpets.bgr, saya mau tanya rekomendasi kandang untuk " + cs.speciesName + "."
        };
      }
      if (/(sakit|sehat|tanda|lemas|mencret|handling|bersih|rawat|perawatan|mandi)/.test(q)) {
        return {
          text: "Perawatan " + cs.speciesName + ":\n" +
            "- Harian: " + cs.perawatan.daily + "\n" +
            "- Mingguan: " + cs.perawatan.weekly + "\n" +
            "- Handling: " + cs.perawatan.handling + "\n" +
            "- Tanda sehat: " + cs.perawatan.healthySigns + "\n" +
            "- Waspada sakit: " + cs.perawatan.sickSigns + "\n\n" +
            "Bila gejala sakit berlanjut, segera hubungi dokter hewan eksotis terdekat.",
          waMessage: "Halo admin wildpets.bgr, saya mau tanya perawatan " + cs.speciesName + "."
        };
      }
      return {
        text: "Ringkasan caresheet " + cs.speciesName + ":\n" +
          cs.summary + "\n\n" +
          "- Kandang minimal: " + cs.setup.minSize + "\n" +
          "- Suhu ideal: " + cs.setup.temperature + "\n" +
          "- Pakan utama: " + cs.makanan.mainDiet + "\n\n" +
          "Kamu bisa gulir ke bagian Panduan Caresheet untuk membaca tab lengkapnya.",
        waMessage: "Halo admin wildpets.bgr, saya tertarik dengan " + cs.speciesName + " dan ingin konsultasi."
      };
    }

    // 5. Stock / price answer for matched animals
    if (matchedAnimals.length > 0) {
      const listText = matchedAnimals.map(function (a) {
        return "- " + a.name + " (" + a.morph + "): " + store.formatRupiah(a.price) +
          " | " + a.age + ", " + a.gender + " | Status: " + a.status;
      }).join("\n");
      const first = matchedAnimals[0];
      return {
        text: "Status katalog untuk pencarian kamu:\n" + listText +
          "\n\nKlik kartu hewan di katalog untuk detail lengkap atau lanjut WhatsApp admin untuk foto/video terbaru.",
        waMessage: "Halo admin wildpets.bgr, saya mau tanya stok dan video terbaru " + first.name + " (" + first.morph + ")."
      };
    }

    // 6. General stock overview
    if (isStockQuestion) {
      const available = data.animals.filter(function (a) { return a.status === "Tersedia"; });
      if (!available.length) {
        return {
          text: "Saat ini seluruh unit di katalog sedang Booked atau Terjual. Hubungi admin via WhatsApp untuk jadwal restock berikutnya.",
          waMessage: "Halo admin wildpets.bgr, kapan jadwal restock hewan berikutnya?"
        };
      }
      const lines = available.map(function (a) {
        return "- " + a.name + " (" + a.morph + "): " + store.formatRupiah(a.price);
      }).join("\n");
      return {
        text: "Hewan yang sedang berstatus Tersedia saat ini (" + available.length + " unit):\n" + lines +
          "\n\nMau tanya setup kandang atau pesan salah satunya? Ketik nama hewannya atau klik tombol WhatsApp di bawah.",
        waMessage: "Halo admin wildpets.bgr, saya tertarik dengan stok yang tersedia di website."
      };
    }

    // 7. FAQ fallback if matched strongly
    if (bestFaq && bestScore >= 4) {
      return {
        text: bestFaq.answer,
        waMessage: "Halo admin wildpets.bgr, saya ingin bertanya lebih lanjut soal: " + bestFaq.question
      };
    }

    // 8. Species mentioned without care/stock keyword
    if (cs) {
      return {
        text: cs.speciesName + " (" + cs.scientificName + "): " + cs.summary +
          "\n\nMau saya jelaskan bagian setup kandang, pakan, atau cek ketersediaan stoknya?",
        waMessage: "Halo admin wildpets.bgr, saya mau tanya tentang " + cs.speciesName + "."
      };
    }

    // 9. Honest default fallback
    return {
      text: "Saya bisa bantu cek stok katalog, harga, setup kandang, pakan, dan tanda kesehatan untuk: " +
        data.caresheets.map(function (c) { return c.speciesName; }).slice(0, 6).join(", ") +
        ", serta info lokasi/COD Bogor.\n\nCoba ketik misalnya \"Cek stok Sugar Glider\" atau \"Setup kandang Dormice\". Untuk transaksi langsung, klik tombol WhatsApp di bawah.",
      waMessage: "Halo admin wildpets.bgr, saya ingin bertanya langsung ke admin."
    };
  }

  async function ask(message, history, data) {
    // Try backend Gemini proxy first when served via server.mjs; seamlessly fall back offline.
    try {
      const controller = new AbortController();
      const timer = setTimeout(function () { controller.abort(); }, 7000);
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          message: message,
          history: history,
          systemPrompt: buildSystemPrompt(data)
        })
      });
      clearTimeout(timer);
      if (res.ok) {
        const json = await res.json();
        if (json && json.reply) {
          return {
            text: json.reply,
            source: "gemini",
            waMessage: "Halo admin wildpets.bgr, saya sudah chat dengan minPets dan ingin menanyakan pesanan."
          };
        }
      }
    } catch (e) {
      // Static file server or no API key configured: continue to local fallback.
    }

    const fallback = localRespond(message, data);
    return {
      text: fallback.text,
      source: "local",
      waMessage: fallback.waMessage
    };
  }

  window.MinPetsBot = {
    ask: ask,
    buildSystemPrompt: buildSystemPrompt
  };
})();
