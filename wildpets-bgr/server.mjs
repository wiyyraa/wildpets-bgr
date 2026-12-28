// Zero-dependency local server serving static files, /admin route, and POST /api/chat proxy to Gemini.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env manually if present so the server runs without third-party packages.
const envPath = path.join(__dirname, ".env");
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const val = trimmed.slice(eqIndex + 1).trim();
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

const PORT = Number(process.env.PORT || 3000);
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "";
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.0-flash";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon"
};

function sendJson(res, status, payload) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(payload));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 1_000_000) {
        reject(new Error("Payload terlalu besar"));
      }
    });
    req.on("end", () => resolve(raw));
    req.on("error", reject);
  });
}

async function handleChat(req, res) {
  const key = GEMINI_API_KEY && GEMINI_API_KEY !== "MASUKKAN_GEMINI_API_KEY_ANDA_DI_SINI" ? GEMINI_API_KEY : "";
  if (!key) {
    return sendJson(res, 200, {
      reply: null,
      fallback: true,
      reason: "GEMINI_API_KEY belum dikonfigurasi."
    });
  }

  let body;
  try {
    body = JSON.parse(await readBody(req));
  } catch (err) {
    return sendJson(res, 400, { error: "Format JSON tidak valid." });
  }

  const message = String(body.message || "").trim();
  if (!message) {
    return sendJson(res, 400, { error: "Pesan tidak boleh kosong." });
  }

  const systemPrompt = String(body.systemPrompt || "Anda adalah minPets, asisten ramah toko hewan eksotis wildpets.bgr di Bogor.");
  const history = Array.isArray(body.history) ? body.history.slice(-8) : [];

  const contents = [];
  for (const item of history) {
    if (!item || !item.text) continue;
    contents.push({
      role: item.role === "assistant" ? "model" : "user",
      parts: [{ text: String(item.text).slice(0, 1500) }]
    });
  }
  contents.push({ role: "user", parts: [{ text: message.slice(0, 1500) }] });

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(GEMINI_MODEL)}:generateContent?key=${encodeURIComponent(key)}`;
    const upstream = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents,
        generationConfig: {
          temperature: 0.5,
          maxOutputTokens: 450
        }
      })
    });

    if (!upstream.ok) {
      return sendJson(res, 502, {
        error: `Gemini API mengembalikan status ${upstream.status}.`,
        fallback: true
      });
    }

    const data = await upstream.json();
    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!reply) {
      return sendJson(res, 502, { error: "Respons AI kosong.", fallback: true });
    }
    return sendJson(res, 200, { reply: reply.trim(), source: "gemini" });
  } catch (err) {
    return sendJson(res, 502, { error: "Gagal terhubung ke Gemini API.", fallback: true });
  }
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
  const pathname = decodeURIComponent(url.pathname);

  if (pathname === "/api/chat" && req.method === "POST") {
    handleChat(req, res);
    return;
  }

  if (pathname === "/api/health") {
    const configured = Boolean(GEMINI_API_KEY && GEMINI_API_KEY !== "MASUKKAN_GEMINI_API_KEY_ANDA_DI_SINI");
    sendJson(res, 200, { ok: true, geminiConfigured: configured });
    return;
  }

  let filePath = pathname;
  if (filePath === "/") filePath = "/index.html";
  if (filePath === "/admin" || filePath === "/admin/") filePath = "/admin.html";

  const resolved = path.resolve(__dirname, "." + filePath);
  if (!resolved.startsWith(__dirname)) {
    res.writeHead(403);
    res.end("Akses ditolak");
    return;
  }

  fs.stat(resolved, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Halaman tidak ditemukan");
      return;
    }
    const ext = path.extname(resolved).toLowerCase();
    res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
    fs.createReadStream(resolved).pipe(res);
  });
});

server.listen(PORT, () => {
  console.log(`wildpets.bgr aktif di http://localhost:${PORT}`);
  console.log(`Halaman Admin: http://localhost:${PORT}/admin`);
  console.log(`Mode minPets: ${GEMINI_API_KEY && GEMINI_API_KEY !== "MASUKKAN_GEMINI_API_KEY_ANDA_DI_SINI" ? "Gemini API aktif" : "Fallback lokal cerdas (isi GEMINI_API_KEY di .env untuk mengaktifkan Gemini)"}`);
});
