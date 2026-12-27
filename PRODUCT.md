# FlipPlay

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Greenfield, delegated (ditawarkan ke pengguna): **Vanilla JavaScript + Tailwind CSS (CLI build)**. Alasan: konsisten dengan ketentuan praktikum Modul 6 (frontend tanpa framework, tanpa langkah bundling runtime), tetap menyajikan tampilan yang disiplin dan terawat lewat Tailwind v4 dengan satu file CSS hasil build.

## Users

Mahasiswa dan pengajar praktikum Pemrograman Web yang memeriksa hasil Modul 6 di lab atau laptop; browser desktop, lalu mengecek responsivitas di ponsel. Mereka butuh bukti alur autentikasi JWT, pembedaan role, dan operasi CRUD + upload benar-benar berjalan ke API Laravel, termasuk loading state dan error per field.

## Product Purpose

FlipPlay adalah katalog konten video (judul, deskripsi, kategori, status, thumbnail, dan file video) yang terhubung ke REST API Laravel. Frontend ini menjadikan API tersebut sebuah aplikasi web yang bisa digunakan: pengguna umum mendaftar/masuk dan melihat katalog; creator mengelola konten; role mengatur apa yang terlihat dan boleh dilakukan.

## Positioning

Satu aplikasi yang memakai kembali API FlipPlay (JWT) apa adanya, dengan alur role yang jujur: tampilan berubah mengikuti role yang sedang login, bukan sekadar menyembunyikan tombol. Semua data ditampilkan dari database MySQL asli lewat API, bukan data dummy.

## Operating Context

- Frontend dilayani dari `fliplay-frontend` (asumsi: `python -m http.server` atau server statis lain di `http://127.0.0.1:5500`).
- Backend `fliplay-laravel` berjalan di `http://127.0.0.1:8000` (`php artisan serve --host=127.0.0.1 --port=8000`).
- Akses file storage lewat `http://127.0.0.1:8000/storage/...` (symlink publik ke `storage/app/public`).
- Alur evaluasi: register/login sebagai `user` → halaman utama menampilkan konten → menu Creator Studio tidak muncul → buka URL studio langsung dialihkan → login sebagai `creator` → menu muncul → tambah konten (error per field bila tidak valid) → upload thumbnail/video via FormData → konten tampil → edit/hapus → token dihapus via DevTools lalu aksi protected → dialihkan ke login dengan pesan sesi berakhir → login kembali lalu logout → aksi protected ditolak.

## Capabilities and Constraints

- Autentikasi: `POST /api/register` (membuat role `user`), `POST /api/login`, `GET /api/me`, `POST /api/logout`, `POST /api/refresh`. Token JWT disimpan di `localStorage` dan dilampirkan sebagai `Authorization: Bearer`.
- Role: `user`, `creator`, `admin`. Hanya `creator` yang boleh CRUD media; `admin` mengelola kategori; `user` hanya melihat.
- Konten: `GET /api/media` publik (katalog), `GET /api/media/{id}` publik, `GET /api/category` publik. CRUD media (`POST/PUT/DELETE /api/media`) memerlukan role `creator`.
- Media: field `title`, `description`, `status` (enum persis `on going`, `finshed`, `upcoming`), `category_id`, `thumbnail` (gambar, maks 2 MB), `url` (video `mp4/mov/avi/wmv`, maks 100 MB). Upload memakai `FormData` dengan nama field `thumbnail` dan `url`.
- Error: 401 token hilang/kedaluwarsa/ter-blacklist → sesi dibersihkan, dialihkan ke login dengan pesan jelas; 403 role tidak berhak → pesan jelas tanpa crash; 422 → `errors` per field ditampilkan di bawah field yang bersangkutan.
- Loading: setiap fetch tampil skeleton/spinner, dan tombol submit dinonaktifkan selama request berjalan.
- Konfigurasi terpusat: `API_BASE_URL` dan `STORAGE_BASE_URL` dari `config.js` yang membaca nilai default dari `VITE_*` bila ada, atau nilai tetap; `.env.example` mendokumentasikan pasangannya.
- Backend disesuaikan minimal agar alur di atas valid: `GET /api/media` dan `GET /api/category` dibuka publik, `register` selalu membuat role `user` dan memvalidasi `username` unik, `update` media menangani penggantian file (hapus file lama), unauthenticated API selalu membalas 401 JSON (tanpa redirect), dan seeder menyediakan akun demo.

## Brand Commitments

- Nama: FlipPlay. Suara antarmuka berbahasa Indonesia.
- Media video adalah "bintang"-nya: thumbnail dan pemutar video asli dari API harus tampil sebagai konten nyata, bukan placeholder dekoratif.

## Evidence on Hand

- Backend nyata di `../fliplay-laravel` (Laravel 12 + `php-open-source-saver/jwt-auth`), database MySQL `fliplay_laravel` berisi kategori `Anime` dan 2 media (thumbnail PNG + file MP4 di `storage/app/public`).
- Akun demo hasil seeder: `user@gmail.com / user1234` (user), `creator@gmail.com / creator123` (creator), `admin@gmail.com / admin123` (admin).
- Tidak ada aset brand tambahan (logo, ilustrasi) yang diberikan; aset tersebut boleh dibuat sebagai SVG geometris, bukan meniru foto.

## Product Principles

1. Kejujuran alur: apa yang tampak di layar adalah hasil nyata dari API dan role saat itu.
2. Role menentukan akses, bukan sekadar kosmetik: guard di route, penyesuaian menu, dan pesan 401/403 yang jelas.
3. Umpan balik selalu: loading, error per field, konfirmasi hapus, dan pesan sukses/gagal.
4. Terawat dan dapat dijalankan ulang: dokumentasi run, akun demo, dan konfigurasi terpusat.
5. Konten video dipamerkan sebagaimana adanya; antarmuka memudar di belakangnya saat dibutuhkan.

## Accessibility & Inclusion

- Kontras teks minimal 4.5:1, focus-visible jelas, label form terhubung (`<label for>`), status error diumumkan (`aria-invalid`, `aria-describedby`, `role="alert"`/`aria-live`), tombol memiliki teks yang menjelaskan aksinya, dan halaman tetap dapat digunakan dengan keyboard.
