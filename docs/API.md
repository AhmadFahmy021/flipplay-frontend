# Dokumentasi Endpoint API FlipPlay

Base URL default: `http://127.0.0.1:8000/api`

Semua respons berformat JSON. Endpoint bertanda 🔒 memerlukan header:

```
Authorization: Bearer <access_token>
Accept: application/json
```

## Ringkasan Autentikasi

| Item | Nilai |
| --- | --- |
| Skema | JWT Bearer (`php-open-source-saver/jwt-auth`) |
| Masa berlaku token | 3600 detik (60 menit), dapat diperbarui lewat `POST /refresh` |
| Penyimpanan di frontend | `localStorage` (`fliplay_token`, `fliplay_role`, `fliplay_user`) |
| Role tersedia | `user`, `creator`, `admin` |

### Format respons error umum

| Status | Bentuk respons | Arti |
| --- | --- | --- |
| 401 | `{"message":"Unauthenticated."}` atau `{"message":"Invalid credentials."}` | Token tidak ada / kedaluwarsa / sudah di-logout, atau kredensial salah |
| 403 | `{"message":"Forbidden"}` | Token valid tetapi role tidak berhak |
| 422 | `{"message":"...","errors":{"field":["pesan"]}}` | Validasi gagal (error per field) |
| 404 | `{"message":"..."}` | Resource tidak ditemukan |

---

## 1. Autentikasi

| Method | Endpoint | Auth | Role | Deskripsi |
| --- | --- | --- | --- | --- |
| `POST` | `/register` | Tidak | Publik | Mendaftar akun baru. Role selalu dipaksa `user`. Mengembalikan `access_token`, `token_type`, `expires_in` (201). |
| `POST` | `/login` | Tidak | Publik | Login dengan `email` dan `password`. Mengembalikan `access_token`, `token_type`, `expires_in`. Gagal → 401 `Invalid credentials.` |
| `GET` | `/me` | 🔒 Ya | `user`, `creator`, `admin` | Mengembalikan profil pengguna yang sedang login: `name`, `username`, `email`, `role`. |
| `POST` | `/refresh` | 🔒 Ya | `user`, `creator`, `admin` | Menerbitkan token baru dari token yang masih berlaku (token lama di-blacklist). |
| `POST` | `/logout` | 🔒 Ya | `user`, `creator`, `admin` | Mengeluarkan pengguna; token yang dipakai langsung di-blacklist sehingga request berikutnya 401. |

### Body `POST /register`

| Field | Tipe | Wajib | Aturan |
| --- | --- | --- | --- |
| `name` | string | Ya | maks 255 karakter |
| `username` | string | Ya | maks 255, unik di tabel `users` |
| `email` | string | Ya | format email, unik di tabel `users` |
| `password` | string | Ya | minimal 8 karakter |
| `role` | string | Tidak | bila dikirim hanya boleh `user` (nilai lain ditolak 422) |

Contoh respons 201:

```json
{
  "access_token": "eyJ0eXAiOiJKV1Qi...",
  "token_type": "bearer",
  "expires_in": 3600
}
```

### Body `POST /login`

```json
{ "email": "creator@gmail.com", "password": "creator123" }
```

Respons 200 sama seperti register. Respons 401:

```json
{ "message": "Invalid credentials." }
```

---

## 2. Kategori

| Method | Endpoint | Auth | Role | Deskripsi |
| --- | --- | --- | --- | --- |
| `GET` | `/category` | Tidak | Publik | Daftar seluruh kategori (`{"data":[{"id","name",...}]}`). Dipakai untuk filter katalog dan pilihan kategori di form Creator Studio. |
| `POST` | `/category` | 🔒 Ya | `admin` | Membuat kategori baru. Body: `name` (wajib, maks 255). Respons hanya `{"status":"success","message":"Category created successfully"}` — tanpa objek, jadi frontend menyegarkan daftar dari `GET /category`. |
| `PUT/PATCH` | `/category/{id}` | 🔒 Ya | `admin` | Mengubah nama kategori. Body: `name`. |
| `DELETE` | `/category/{id}` | 🔒 Ya | `admin` | Menghapus kategori. Konten (`media`) yang memakai kategori ini ikut terhapus karena FK `onDelete('cascade')`. |

---

## 3. Media (konten FlipPlay)

| Method | Endpoint | Auth | Role | Deskripsi |
| --- | --- | --- | --- | --- |
| `GET` | `/media` | Tidak | Publik | Daftar seluruh konten media untuk halaman utama. Respons `{"data":[{id, slug, title, description, thumbnail, url, status, category, created_at, updated_at}]}`. |
| `GET` | `/media/{id}` | Tidak | Publik | Detail satu konten media (termasuk `category`). |
| `POST` | `/media` | 🔒 Ya | `creator` | Menambah konten baru. Wajib `multipart/form-data` (upload file). Respons 201 `{"status":"success","message":"Media created successfully"}`. |
| `PUT` / `PATCH` | `/media/{id}` | 🔒 Ya | `creator` | Mengubah konten. Semua field opsional. Untuk mengirim file lewat multipart gunakan `POST` dengan field `_method=PUT`. File baru menggantikan file lama (file lama dihapus dari disk). |
| `DELETE` | `/media/{id}` | 🔒 Ya | `creator` | Menghapus konten beserta file thumbnail dan video yang tersimpan. Respons `{"status":"success","message":"Media deleted successfully"}`. |
| `PUT` | `/media/{id}/move` | 🔒 Ya | `creator` | Memindahkan konten ke kategori lain. Body JSON: `category_id` (wajib, harus ada di tabel `category`). |

### Field `POST /media` (multipart/form-data)

| Field | Tipe | Wajib | Aturan |
| --- | --- | --- | --- |
| `title` | text | Ya | string, maks 200 karakter |
| `description` | text | Ya | string |
| `status` | text | Ya | salah satu: `on going`, `finshed`, `upcoming` (ejaan mengikuti backend) |
| `category_id` | text | Ya | id kategori yang ada di tabel `category` |
| `thumbnail` | file | Ya | gambar `jpeg, png, jpg, gif, svg`, maks 2048 KB (2 MB) |
| `url` | file | Ya | video `mp4, mov, avi, wmv`, maks 102400 KB (100 MB) |

### Field `PUT/PATCH /media/{id}`

Semua field opsional: `title` (maks 200), `description`, `status` (`on going` | `finshed` | `upcoming`), `category_id`, `thumbnail` (file), `url` (file).

### URL file media

Nilai `thumbnail` dan `url` pada respons API adalah path relatif di disk `public`, misalnya:

```json
"thumbnail": "thumbnails/abc123.png",
"url": "media/xyz789.mp4"
```

Frontend membentuk URL publik dengan prefix `STORAGE_BASE_URL` (`http://127.0.0.1:8000/storage`):

- Thumbnail: `http://127.0.0.1:8000/storage/thumbnails/abc123.png`
- Video: `http://127.0.0.1:8000/storage/media/xyz789.mp4`

Pastikan symlink `php artisan storage:link` sudah dibuat di backend.

Contoh respons 201 `POST /media` (tanpa objek media baru):

```json
{ "status": "success", "message": "Media created successfully" }
```

Contoh respons 422 (error per field):

```json
{
  "message": "The given data was invalid.",
  "errors": {
    "title": ["The title field is required."],
    "thumbnail": ["The thumbnail must be a file of type: jpeg, png, jpg, gif, svg."],
    "status": ["The selected status is invalid."]
  }
}
```

---

## 4. Endpoint lain di luar modul ini

Backend juga memiliki `NewsController` dan `CommentController` untuk kebutuhan Modul 5, namun tidak dihubungkan ke frontend Modul 6 dan tidak termasuk dalam Paket Postman.
