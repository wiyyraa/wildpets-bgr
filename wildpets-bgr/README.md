# wildpets.bgr Website

Website profil usaha, katalog hewan eksotis captive-bred, panduan caresheet lengkap, dashboard admin, dan chatbot AI 24 jam **minPets** untuk **wildpets.bgr** (Bogor).

## Struktur Folder

```text
wildpets-bgr/
├── index.html              # Halaman publik (Beranda, Profil, Katalog, Caresheet, Chat minPets)
├── admin.html              # Halaman login & dashboard admin (juga bisa diakses lewat /admin)
├── server.mjs              # Server lokal Node.js tanpa dependensi + proxy aman Gemini API
├── .env.example            # Contoh konfigurasi environment variable Gemini API Key
├── css/
│   ├── styles.css          # Gaya halaman publik responsif (mobile, tablet, desktop)
│   └── admin.css           # Gaya dashboard admin
├── js/
│   ├── data.js             # Data awal (8 hewan, 8 caresheet lengkap, profil & FAQ)
│   ├── store.js            # Penyimpanan LocalStorage & autentikasi simulasi admin
│   ├── minpets.js          # Logika bot minPets (integrasi proxy Gemini + fallback lokal cerdas)
│   ├── app.js              # Controller halaman publik
│   └── admin.js            # Controller CRUD admin
└── assets/
    ├── wildpets-logo.jpg   # Logo asli wildpets.bgr
    └── images/             # Foto hewan katalog & banner
```

## Cara Menjalankan

### Opsi 1: Dengan Node.js Server (Direkomendasikan)
Mendukung route `/admin` serta proxy backend `POST /api/chat` untuk Gemini API agar API key tidak pernah terekspos ke browser:

```bash
cd wildpets-bgr
node server.mjs
```

Buka:
- Website publik: `http://localhost:3000`
- Dashboard admin: `http://localhost:3000/admin` (atau klik ikon gembok **Admin** di footer)

### Opsi 2: Hosting Statis / Buka Langsung
Anda juga bisa mengunggah folder ini ke Netlify, Vercel, GitHub Pages, atau membuka `index.html` langsung di browser. Saat backend `/api/chat` tidak aktif, chatbot **minPets** otomatis menggunakan mode fallback cerdas berbasis data katalog, caresheet, dan FAQ lokal.

## Menghubungkan API Key Gemini untuk minPets

1. Salin `.env.example` menjadi `.env`:
   ```bash
   cp .env.example .env
   ```
2. Isi `GEMINI_API_KEY` dengan API key dari Google AI Studio.
3. Jalankan ulang `node server.mjs`. Status pada header chat **minPets** otomatis berubah ke mode Gemini AI.

## Akun Login Admin (Simulasi LocalStorage)

- Username default: `admin`
- Kata sandi default: `wildpets2026`
- Kata sandi dapat diganti di tab **Profil & Kontak**.

> Catatan keamanan: LocalStorage cocok untuk simulasi/prototipe atau pengelolaan lokal. Jika website akan dipakai publik di internet dengan keamanan penuh, pindahkan penyimpanan data dan login admin ke backend atau Supabase Auth.

## Hal yang Perlu Anda Lengkapi Sebelum Go-Live

- Ganti nomor WhatsApp placeholder (`0812-0000-0000`), alamat lengkap Bogor, dan jam operasional lewat **Admin > Profil & Kontak**.
- Unggah foto asli **Leopard Gecko** dan **Cockatiel (Parkit Falk)** lewat **Admin > Katalog Hewan > Edit**, karena dua item tersebut saat ini memakai ilustrasi placeholder bergaya logo.
