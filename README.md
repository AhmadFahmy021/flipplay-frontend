# FlipPlay - Frontend

FlipPlay adalah aplikasi web katalog konten video yang dikembangkan sebagai frontend untuk praktikum Pemrograman Web. Aplikasi ini menggunakan **Vanilla JavaScript (ES modules)** dan **Tailwind CSS v4**, serta terhubung ke REST API Laravel 12 dengan autentikasi JWT.

Pengguna dapat menjelajahi katalog, mendaftar, masuk, dan menonton video. Pengguna ber-role `creator` dapat mengelola konten, sedangkan `admin` dapat mengelola kategori. Sistem akan menyesuaikan menu dan hak akses berdasarkan role.

## Teknologi

- Vanilla JavaScript dengan ES modules
- Tailwind CSS v4 melalui Tailwind CLI
- PHP 8.2+ sebagai server statis pengembangan
- REST API Laravel 12 dengan JWT
- localStorage untuk menyimpan token dan data sesi frontend

## Prasyarat

Pastikan perangkat telah menyediakan:

| Perangkat | Versi minimum | Keterangan |
| --- | --- | --- |
| Node.js dan npm | Node.js 18+ | Instalasi paket dan build CSS |
| PHP | 8.2+ | Menjalankan frontend melalui server statis |
| Backend FlipPlay Laravel | PHP 8.2+, Laravel 12 | Menyediakan REST API |
| MySQL atau MariaDB | Sesuai backend | Penyimpanan data |
| Composer | 2.x | Mengelola dependensi backend |

Susunan folder yang digunakan pada pengembangan:

```text
praktik/
|-- fliplay-laravel/
`-- fliplay-frontend/
```

## Instalasi dan Konfigurasi

### 1. Jalankan backend Laravel

Masuk ke folder backend melalui terminal terpisah:

```powershell
cd ..\fliplay-laravel
composer install
Copy-Item .env.example .env
php artisan key:generate
php artisan jwt:secret
php artisan migrate --seed
php artisan storage:link
php artisan serve --host=127.0.0.1 --port=8000
```

Backend harus tersedia di `http://127.0.0.1:8000`.

### 2. Instal frontend

Masuk ke folder frontend:

```powershell
cd .\fliplay-frontend
npm install
```

Salin dan sesuaikan konfigurasi environment:

```powershell
Copy-Item .env.example .env
npm run build
```

Variabel yang tersedia pada [.env.example](./.env.example):

| Variabel | Nilai bawaan | Fungsi |
| --- | --- | --- |
| `API_BASE_URL` | `http://127.0.0.1:8000/api` | Alamat REST API Laravel |
| `STORAGE_BASE_URL` | `http://127.0.0.1:8000/storage` | Alamat thumbnail dan video publik |
| `FRONTEND_PORT` | `5500` | Informasi port frontend; server saat ini dijalankan melalui skrip `npm run serve` pada port 5500 |

Alur konfigurasi adalah `.env` -> `scripts/generate-env.mjs` -> `env.js` -> `assets/js/config.js`. Jika `.env` tidak tersedia, aplikasi menggunakan nilai bawaan yang sesuai dengan konfigurasi lokal.

### 3. Jalankan frontend

```powershell
npm run serve
```

Buka `http://127.0.0.1:5500`.

Untuk pengembangan CSS, jalankan Tailwind dalam mode watch pada terminal terpisah:

```powershell
npm run dev
```

Setelah mengubah nilai `.env`, jalankan kembali `npm run build` agar `env.js` dan CSS diperbarui.

## Akun Demo

Akun berikut dibuat oleh seeder backend:

| Role | Email | Kata sandi | Hak utama |
| --- | --- | --- | --- |
| User | `user@gmail.com` | `user1234` | Menjelajahi dan menonton katalog |
| Creator | `creator@gmail.com` | `creator123` | Mengelola konten video |
| Admin | `admin@gmail.com` | `admin123` | Mengelola kategori |

## Fitur dan Cara Penggunaan

| Fitur | Cara penggunaan |
| --- | --- |
| Pendaftaran akun | Pilih **Daftar**, isi nama lengkap, username, email, dan kata sandi minimal 8 karakter. Akun baru selalu dibuat sebagai role `user`. |
| Login dan logout | Pilih **Masuk**, masukkan email dan kata sandi. Pilih **Keluar** pada bagian akun untuk mengakhiri sesi. |
| Navigasi berbasis role | Menu **Creator Studio** muncul untuk role `creator`. Menu **Kelola Kategori** muncul untuk role `admin`. |
| Jelajahi katalog | Buka halaman utama untuk melihat semua konten. Gunakan filter kategori dan status pada panel samping atau filter ponsel. |
| Buka dan putar video | Pilih kartu konten atau titik pada peta status. Video akan dibuka dalam dialog dengan kontrol pemutar bawaan browser. |
| Kelola konten oleh creator | Masuk sebagai `creator`, pilih **Creator Studio**, lalu pilih **Konten baru** untuk menambah atau **Ubah** pada baris konten untuk mengedit. |
| Unggah thumbnail dan video | Isi judul, deskripsi, status, dan kategori. Pilih thumbnail JPG/PNG/GIF/SVG maksimal 2 MB serta video MP4/MOV/AVI/WMV maksimal 100 MB, lalu unggah. |
| Ubah atau hapus konten | Pada form ubah, kosongkan berkas jika file lama tidak ingin diganti. Pilih **Hapus** lalu konfirmasi dialog untuk menghapus konten beserta file terkait. |
| Kelola kategori oleh admin | Masuk sebagai `admin`, buka **Kelola Kategori**, lalu gunakan form untuk menambah kategori atau tombol **Ubah**/**Hapus** pada daftar. |
| Validasi dan umpan balik | Kesalahan validasi ditampilkan pada bidang yang terkait. Tombol menjadi nonaktif saat proses berlangsung dan pesan sukses/gagal ditampilkan sebagai toast. |
| Perlindungan sesi | Respons 401 menghapus sesi dan mengarahkan ke halaman login. Akses role yang tidak berwenang akan diarahkan dengan pesan yang sesuai. |

## Status Konten

Nilai status yang digunakan oleh backend mengikuti nama berikut:

| Nilai API | Tampilan |
| --- | --- |
| `upcoming` | Segera Hadir |
| `on going` | Sedang Berjalan |
| `finshed` | Selesai |

## Rute Frontend

| Hash route | Hak akses | Fungsi |
| --- | --- | --- |
| `#/` | Publik | Halaman katalog dan filter konten |
| `#/login` | Tamu | Login |
| `#/register` | Tamu | Pendaftaran |
| `#/studio` | Creator | Daftar konten milik studio |
| `#/studio/new` | Creator | Tambah konten |
| `#/studio/:id/edit` | Creator | Ubah konten |
| `#/admin/categories` | Admin | Kelola kategori |

## Struktur Folder

```text
fliplay-frontend/
|-- index.html
|-- env.js
|-- .env.example
|-- package.json
|-- assets/
|   |-- styles.css
|   |-- fonts/
|   `-- js/
|       |-- app.js
|       |-- router.js
|       |-- api.js
|       |-- session.js
|       |-- config.js
|       |-- ui.js
|       `-- views/
|-- src/
|   `-- styles.css
|-- scripts/
|   `-- generate-env.mjs
`-- docs/
    |-- API.md
    `-- FlipPlay.postman_collection.json
```

## Skrip npm

| Perintah | Fungsi |
| --- | --- |
| `npm install` | Memasang dependensi frontend |
| `npm run env` | Membuat `env.js` dari `.env` |
| `npm run build:css` | Mengompilasi `src/styles.css` menjadi `assets/styles.css` |
| `npm run build` | Menjalankan pembaruan environment dan build CSS |
| `npm run dev` | Menjalankan build CSS secara watch |
| `npm run serve` | Menjalankan server frontend di `127.0.0.1:5500` |

## Dokumentasi API

- [docs/API.md](./docs/API.md) berisi daftar endpoint autentikasi, kategori, dan media.
- [docs/FlipPlay.postman_collection.json](./docs/FlipPlay.postman_collection.json) dapat diimpor ke Postman untuk mencoba API secara terpisah.

## Catatan Teknis

- Pembaruan media dengan berkas dikirim sebagai `POST /api/media/{id}` dengan field `_method=PUT`, karena PHP tidak memproses multipart pada permintaan PUT asli dengan konsisten.
- Respons API mengembalikan path file relatif, misalnya `thumbnails/abc.png` atau `media/abc.mp4`. Frontend menggabungkannya dengan `STORAGE_BASE_URL`.
- Pastikan `php artisan storage:link` sudah dijalankan pada backend agar thumbnail dan video dapat diakses melalui URL publik.
