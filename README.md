# FlipPlay — Frontend

Frontend katalog konten video **FlipPlay** untuk praktikum Pemrograman Web **Modul 6**.
Aplikasi ini menghubungkan antarmuka pengguna (bahasa Indonesia) ke REST API
Laravel 12 + JWT yang sudah dikerjakan pada Modul 5. Frontend dibangun tanpa
framework: **Vanilla JavaScript (ES modules) + Tailwind CSS v4 (build via CLI)**.

> Catatan: frontend ini **tidak membangun ulang backend**. API `fliplay-laravel`
> dipakai apa adanya (dengan beberapa penyesuaian ringan yang sudah ada pada
> backend Modul 5, misalnya `GET /media` dan `GET /category` publik serta
> register yang selalu membuat role `user`).

---

## Fitur

- **Autentikasi di frontend** — halaman register & login, penyimpanan token JWT
  dan role ke `localStorage`, token dilampirkan sebagai `Authorization: Bearer`,
  dan logout memanggil `POST /logout` lalu menghapus sesi lokal.
- **Role & akses halaman** — menu *Creator Studio* hanya tampil untuk `creator`
  dan menu *Kelola Kategori* hanya tampil untuk `admin`; *route guard*
  mengalihkan tamu ke halaman login dan role yang tidak berhak (`user`/`creator`
  ke Kelola Kategori) ke login dengan pesan jelas; respons `401`/`403`
  ditampilkan sebagai pesan tanpa membuat halaman crash.
- **Kelola kategori (admin)** — halaman `#/admin/categories`: daftar kategori
  beserta jumlah konten per kategori, form tambah, ubah nama inline, dan hapus
  dengan dialog konfirmasi (memperingatkan konten yang ikut terhapus karena
  cascade).
- **Integrasi data** — katalog di halaman utama diambil dari `GET /media`;
  creator dapat menambah, mengubah, dan menghapus konten melalui antarmuka.
- **File upload** — form memakai `FormData`; thumbnail & video diunggah ke
  backend dan ditampilkan lewat URL `STORAGE_BASE_URL` dari API.
- **Loading state & penanganan error** — skeleton/spinner di setiap proses
  pengambilan/pengiriman data, tombol submit dinonaktifkan selama request,
  error validasi ditampilkan **per field**, dan token kedaluwarsa (401)
  mengembalikan pengguna ke login dengan pesan sesi berakhir.
- **Konfigurasi terpusat** — base URL API disimpan lewat `.env` → `env.js` →
  `config.js`.

---

## Prasyarat

| Komponen | Versi | Catatan |
| --- | --- | --- |
| Backend `fliplay-laravel` | Laravel 12 (`php ^8.2`) | Sudah berisi `php-open-source-saver/jwt-auth` dan seeder akun demo |
| PHP | 8.2+ | Untuk backend & `php -S` frontend |
| Composer | 2.x | Untuk backend |
| MySQL / MariaDB | 5.7+ / 10.4+ | Database `fliplay_laravel` |
| Node.js | 18+ | Untuk `npm install` dan `npx tailwindcss` |

Struktur folder yang diasumsikan:

```
praktik/
├── fliplay-laravel/   # backend API (Modul 5)
└── fliplay-frontend/  # project ini
```

---

## Cara Menjalankan

### 1. Backend (`fliplay-laravel`)

Jalankan dari folder backend (terminal terpisah):

```powershell
cd ..\fliplay-laravel

# 1. Pasang dependensi (sekali)
composer install

# 2. Salin konfigurasi & isi kredensial database MySQL
Copy-Item .env.example .env

# 3. Buat key aplikasi + key JWT
php artisan key:generate
php artisan jwt:secret

# 4. Siapkan database, jalankan migrasi & seeder akun demo
php artisan migrate --seed

# 5. Buat symlink penyimpanan publik (thumbnail & video)
php artisan storage:link

# 6. Jalankan server API
php artisan serve --host=127.0.0.1 --port=8000
```

Pastikan nilai di `.env` backend sesuai, contoh:

```ini
APP_URL=http://127.0.0.1:8000
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=fliplay_laravel
DB_USERNAME=root
DB_PASSWORD=
```

### 2. Frontend (project ini)

Jalankan dari folder `fliplay-frontend` (terminal terpisah):

```powershell
# 1. Pasang dependensi (sekali)
npm install

# 2. (Opsional) salin konfigurasi environment
Copy-Item .env.example .env

# 3. Bangun file CSS Tailwind + tulis env.js
npm run build

# 4. Jalankan server statis frontend
npm run serve
```

Frontend berjalan di <http://127.0.0.1:5500> dan memanggil API di
<http://127.0.0.1:8000/api>.

> `npm run build` menjalankan `npm run env` (menulis `env.js` dari `.env`) lalu
> `npm run build:css` (mengompilasi `src/styles.css` → `assets/styles.css`).
> Jalankan ulang setiap kali nilai `.env` atau class CSS berubah.

### 3. Akun demo

| Role | Email | Kata sandi |
| --- | --- | --- |
| User | `user@gmail.com` | `user1234` |
| Creator | `creator@gmail.com` | `creator123` |
| Admin | `admin@gmail.com` | `admin123` |

Akun ini dibuat oleh `DatabaseSeeder` (`php artisan migrate --seed`). Role
`admin` membuka menu *Kelola Kategori* di frontend (`#/admin/categories`) untuk
menambah, mengubah, dan menghapus kategori. Role `creator` memakai *Creator
Studio*, sedangkan `user` hanya melihat katalog di halaman utama.

---

## Konfigurasi (environment variable)

Salin [.env.example](./.env.example) menjadi `.env`, lalu sesuaikan bila perlu:

| Variabel | Default | Fungsi |
| --- | --- | --- |
| `API_BASE_URL` | `http://127.0.0.1:8000/api` | Base URL endpoint REST |
| `STORAGE_BASE_URL` | `http://127.0.0.1:8000/storage` | Base URL file publik (thumbnail/video) |
| `FRONTEND_PORT` | `5500` | Port server statis `npm run serve` |

Alur konfigurasi: `.env` → `scripts/generate-env.mjs` → `env.js` →
`assets/js/config.js` (urutan prioritas: `window.FLIPPLAY_CONFIG` > `env.js` >
nilai bawaan). Nilai bawaan sudah diset agar situs tetap berjalan walau `.env`
tidak dibuat.

---

## Struktur folder

```
fliplay-frontend/
├── index.html                 # Shell: topbar, nav desktop/mobile, #app
├── env.js                     # Dihasilkan `npm run env` (jangan diedit manual)
├── .env.example               # Contoh variabel environment
├── package.json               # Script build/dev/serve
├── PRODUCT.md                 # Konteks produk (Impeccable)
├── DESIGN.md                  # Sistem desain (tokens, komponen, aturan)
├── assets/
│   ├── styles.css             # Hasil build Tailwind
│   ├── fonts/                 # Figtree (self-hosted, woff2)
│   └── js/
│       ├── app.js             # Bootstrap, nav role-aware, route + guard
│       ├── router.js          # Hash router + regex rute dinamis
│       ├── api.js             # Wrapper fetch, ApiError, penanganan 401/403
│       ├── session.js         # Penyimpanan sesi localStorage
│       ├── ui.js              # Ikon, toast, dialog, helper form
│       ├── config.js          # Konfigurasi terpusat (API/Storage URL)
│       └── views/             # home, auth, studio, studio-form, admin, not-found
├── scripts/generate-env.mjs   # Menulis env.js dari .env
├── src/styles.css             # Sumber Tailwind + komponen kustom
└── docs/
    ├── API.md                 # Dokumentasi endpoint API
    └── FlipPlay.postman_collection.json  # Koleksi Postman
```

---

## Alur yang diverifikasi (checklist penilaian)

1. ✅ Registrasi & login pengguna baru (role `user`), token tersimpan.
2. ✅ Halaman utama menampilkan konten FlipPlay dari `GET /media`.
3. ✅ Menu *Creator Studio* tidak tampil untuk role `user`.
4. ✅ `user` membuka `#/studio` langsung → dialihkan ke login (`reason=forbidden`).
5. ✅ Login `creator` → menu *Creator Studio* tampil.
6. ✅ Tambah konten: data kosong/tidak valid menampilkan error per field.
7. ✅ Upload thumbnail/video via `FormData` → konten langsung tampil di home.
8. ✅ File hasil upload dapat diakses lewat URL `STORAGE_BASE_URL` dari API.
9. ✅ Ubah (`_method=PUT` multipart) dan hapus (dialog konfirmasi) konten.
10. ✅ Token dihapus via DevTools → aksi protected → 401 → kembali ke login
    dengan pesan "Sesi berakhir".
11. ✅ Login kembali lalu logout → request protected ditolak.
12. ✅ Login `admin` → menu *Kelola Kategori* tampil dan `#/admin/categories`
    menampilkan daftar kategori dari `GET /category`.
13. ✅ Tambah kategori: nama kosong menampilkan error per field; nama valid →
    toast sukses dan baris baru muncul tanpa reload halaman.
14. ✅ Ubah nama kategori secara inline dan hapus dengan dialog konfirmasi
    (menyebutkan jumlah konten yang ikut terhapus).
15. ✅ `user`/`creator` membuka `#/admin/categories` → dialihkan ke login
    (`reason=admin`), tamu dialihkan dengan `reason=auth`.

---

## Dokumentasi endpoint & Postman

- [docs/API.md](./docs/API.md) — daftar lengkap endpoint (method, endpoint,
  Auth, Role, deskripsi) untuk Auth, Kategori, dan Media.
- [docs/FlipPlay.postman_collection.json](./docs/FlipPlay.postman_collection.json)
  — koleksi Postman siap impor; request login/register menyimpan `access_token`
  ke variabel koleksi secara otomatis.

---

## Catatan teknis penting

- **Update media dengan file**: PHP tidak mengurai multipart pada `PUT` asli,
  sehingga frontend mengirim `POST /api/media/{id}` dengan field `_method=PUT`.
- **Enum status backend**: nilai persis `upcoming`, `on going` (dengan spasi),
  `finshed` (tanpa huruf "i" kedua) — label UI: "Segera Hadir", "Sedang
  Berjalan", "Selesai".
- **URL file**: respons API mengembalikan path relatif disk `public`
  (mis. `thumbnails/abc.png`); frontend membentuk URL publik dengan prefix
  `STORAGE_BASE_URL`.
