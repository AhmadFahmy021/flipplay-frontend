---
name: FlipPlay
description: Katalog video edukasi yang dipetakan sebagai diagram transit tengah-malam.
colors:
  enamel-900: "#071322"
  enamel-800: "#0a1a2f"
  enamel-700: "#0d2340"
  rail: "#102844"
  rail-hi: "#14345a"
  seam: "#1d3a5c"
  seam-hi: "#2b5382"
  porcelain: "#f3ead8"
  mist: "#9bb2cd"
  mist-dim: "#859dbb"
  scarlet: "#ff5a3c"
  scarlet-hi: "#ff7057"
  cobalt: "#3aa0ff"
  amber: "#ffd24a"
  jade: "#3ecf8e"
typography:
  display:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.875rem, 4vw, 2.75rem)"
    fontWeight: 800
    lineHeight: 1.05
    letterSpacing: "-0.028em"
  body:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: "normal"
  label:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "0.1em"
rounded:
  control: "0.625rem"
  card: "0.875rem"
  chip: "0.5625rem"
  dot: "999px"
spacing:
  xxs: "0.375rem"
  xs: "0.5rem"
  sm: "0.75rem"
  md: "1rem"
  lg: "1.5rem"
  xl: "2.5rem"
components:
  button-primary:
    backgroundColor: "{colors.scarlet}"
    textColor: "#1a0a05"
    rounded: "{rounded.control}"
    padding: "0 0.9375rem"
    height: "2.5rem"
    typography: "{typography.body}"
  button-primary-hover:
    backgroundColor: "{colors.scarlet-hi}"
    textColor: "#1a0a05"
    rounded: "{rounded.control}"
    padding: "0 0.9375rem"
    height: "2.5rem"
  button-secondary:
    backgroundColor: "{colors.rail}"
    textColor: "{colors.porcelain}"
    rounded: "{rounded.control}"
    padding: "0 0.9375rem"
    height: "2.5rem"
  button-danger:
    backgroundColor: "#f5472a"
    textColor: "#1a0a05"
    rounded: "{rounded.control}"
    padding: "0 0.9375rem"
    height: "2.5rem"
  input:
    backgroundColor: "{colors.enamel-900}"
    textColor: "{colors.porcelain}"
    rounded: "{rounded.control}"
    padding: "0 0.75rem"
    height: "2.625rem"
    typography: "{typography.body}"
  panel:
    backgroundColor: "{colors.enamel-700}"
    textColor: "{colors.porcelain}"
    rounded: "{rounded.card}"
    padding: "1.25rem"
  role-badge:
    backgroundColor: "{colors.rail}"
    textColor: "{colors.mist}"
    rounded: "0.3125rem"
    padding: "0 0.4375rem"
    height: "1.375rem"
    typography: "{typography.label}"
---

# Design System: FlipPlay

## Overview

**Creative North Star: "Midnight Transit Diagram"**

FlipPlay dibaca sebagai peta jalur konten, bukan deretan kartu identik. Latar
enamel biru tengah-malam (`#0a1a2f`) menjadi bidang gelap, rel samping satu
tingkat lebih terang (`#102844`) memetakan kategori dan status seperti jalur
kereta, dan setiap video adalah sebuah "stasiun" dengan titik dan lintasan
berwarna. Thumbnail serta video asli dari API tetap menjadi isi utama; antarmuka
memudar di belakang kontennya saat dibutuhkan.

Kepadatan sedang: informasi penting (judul, status, kategori, tanggal,
thumbnail 16:9) tampil dalam satu baris stasiun yang dapat dipindai, bukan
ditebar ke banyak kartu sama besar. Warna jalur (scarlet untuk kategori/aksi,
cobalt untuk *upcoming*, amber untuk *on going*, jade untuk *ok*) dipakai hemat
sebagai penanda arah, bukan hiasan. Semua tinta aksen hadir sebagai titik,
garis 2px, atau chip kecil trên bidang gelap yang tenang.

Bahasa antarmuka konsisten Bahasa Indonesia, dengan suara tenang dan tegas
("Jelajahi FlipPlay", "Creator Studio", "Konten baru", "Keluar"). Tidak ada
gradien dekoratif, tidak ada glassmorphism, tidak ada sudut membulat besar.
Kedalaman dibangun dengan lapisan tonal (enamel-900 → enamel-800 → rail →
rail-hi), bukan bayangan.

**Key Characteristics:**
- Bidang enamel tengah-malam dengan rel samping terang satu tingkat.
- Peta jalur: kategori & status sebagai lintasan berwarna dengan titik stasiun.
- Teks porselen hangat (`#f3ead8`) di atas permukaan dingin; meredup ke mist
  (`#9bb2cd`) untuk informasi sekunder.
- Satu aksen api (scarlet) pada aksi utama; aksen lain hanya untuk status/ink.
- Figtree self-host, tabular-nums untuk angka, radius sedang (10–14px).
- Kontrol web standar (tombol, input, select, dialog `<dialog>`), tanpa ornamen.

## Colors

Palet dingin tengah-malam dengan tinta porselen hangat sebagai lawan, ditambah
empat tinta jalur yang mengkode status/aksi.

### Primary
- **Scarlet Signal** (`#ff5a3c`): aksi utama (tombol primer), garis penanda
  halaman aktif pada nav, penanda jalur kategori/aksi, dan aksen fokus
  `::selection`. Hover mengangkat ke `#ff7057`.

### Secondary
- **Cobalt Route** (`#3aa0ff`): *ink* untuk status `upcoming`/"Segera Hadir" dan
  border fokus field form (input fokus berubah border ke cobalt).
- **Amber Route** (`#ffd24a`): *ink* untuk status `on going`/"Sedang Berjalan",
  `:focus-visible` global (outline 2px amber, offset 2px), dan `.skip-link`.
- **Jade Route** (`#3ecf8e`): *ink* untuk status `finshed`/"Selesai" dan umpan
  balik sukses (notice/toast `data-tone="ok"`).

### Neutral
- **Enamel Ground** (`#0a1a2f`): bidang dasar seluruh halaman.
- **Enamel Deep** (`#071322`): background input/textarea/select dan bidang
  thumbnail gelap.
- **Enamel Panel** (`#0d2340`): permukaan panel, dialog, dan kartu.
- **Rail Slate** (`#102844`): rel samping, topbar, permukaan tombol sekunder.
- **Rail High** (`#14345a`): state hover pada rel dan permukaan sekunder.
- **Seam** (`#1d3a5c`): border 1px standar; `#2b5382` (seam-hi) untuk hover
  border dan garis pemisah yang lebih tegas.
- **Porcelain** (`#f3ead8`): teks utama.
- **Mist** (`#9bb2cd`): teks sekunder, label non-aktif; `#859dbb` (mist-dim)
  untuk placeholder, heading rel, dan metadata.

### Named Rules
**The One Voice Rule.** Scarlet muda muncul pada ≤10% satu layar: tombol
primer, penanda halaman aktif, dan titik kategori. Warna lain hanya mengkode
status atau menyatakan fokus/umpan balik.

**The Tonal Depth Rule.** Kedalaman dibuat dengan menaikkan satu tingkat tone
(ground → panel → rail → rail-hi), tidak dengan bayangan, kecuali pada dialog
dan toast yang memang melayang di atas halaman.

## Typography

**Display Font:** Figtree (dengan `ui-sans-serif, system-ui, sans-serif`)
**Body Font:** Figtree (variable 300–900, self-host `woff2`, latin + latin-ext)

**Character:** Satu keluarga humanist transit sans menjaga kepribadian wayfinding
yang netral; bobot tebal 800 dan tracking negatif ringan memberi ketegasan judul
tanpa dekorasi. Angka memakai `font-variant-numeric: tabular-nums` agar kolom
jumlah dan tanggal sejajar.

### Hierarchy
- **Display** (800, clamp(1.875rem–2.75rem), 1.05, −0.028em): hero halaman
  ("Jelajahi FlipPlay", "Kelola konten") dan angka ringkasan besar.
- **Headline** (700, 1.125–1.375rem, 1.2, −0.022em): judul panel, judul
  bagian rel, judul dialog.
- **Title** (600, 0.9375–1rem, 1.35): judul konten pada baris stasiun dan
  daftar studio.
- **Body** (400, 0.9375rem, 1.55): deskripsi konten, isi formulir, pesan. Teks
  panjang dibatasi `max-width: 68ch` (`.measure`).
- **Label** (700, 0.6875rem, 1.2, 0.1em, uppercase): heading rel ("Jalur
  kategori", "Jalur status", "Sebaran status") dan badge role.

### Named Rules
**The Tabular Number Rule.** Setiap angka yang berderet vertikal (jumlah
stasiun, tanggal, ukuran file, stasiun indeks) memakai `.num` /
`tabular-nums` sehingga digit tidak melompat saat data berubah.

## Layout

Grid utama memakai kontainer `max-w-[92rem]` dengan padding horizontal 1rem
(≥640px: 1.5rem). Pada ≥1024px halaman katalog membagi dua kolom:
rel kiri tetap **296px** (`lg:grid-cols-[296px_minmax(0,1fr)]`) untuk peta
kategori & status, lalu panel utama mengambil sisa lebar. Kontainer grid selalu
mendefinisikan kolom dasar `grid-cols-[minmax(0,1fr)]` dan item grid diberi
`min-width: 0` agar konten lebar (input 100%, thumbnail) tidak mendorong track
melebihi viewport di layar sempit.

Topbar setinggi 64px (`h-16`) dan sticky di atas. Jarak vertikal antar blok
mengikuti ritme `gap-6` (1.5rem) dan `py-10` (2.5rem) untuk bantalan atas/bawah
main. Di bawah 1024px rel berubah menjadi deretan chip filter horizontal yang
dirender di atas daftar; di bawah 640px navigasi utama pindah ke menu collapse
`#nav-mobile` (tombol `#nav-toggle`, panel absolut selebar kontainer).

Form Creator Studio memakai grid dua kolom di ≥1024px
(`minmax(0,1fr)` untuk field + `18rem` untuk pratinjau/ringkasan), dan bertumpuk
satu kolom di layar sempit. Semua breakpoint menggunakan Tailwind (`sm` 640px,
`lg` 1024px).

## Elevation & Depth

Sistem tidak memakai bayangan pada permukaan stasiun: kedalaman dibuat lewat
lapisan tonal (ground → panel → rail → rail-hi) dan border seam 1px. Bayangan
hanya untuk elemen yang benar-benar melayang di atas halaman: dialog `.sheet`
(`0 24px 60px -18px rgba(2,8,16,0.85), 0 2px 8px -2px rgba(2,8,16,0.6)`) dan toast
(`0 16px 32px -16px rgba(2,8,16,0.9)`). Backdrop dialog memakai `rgba(4,11,21,0.72)`
dengan `backdrop-filter: blur(2px)`.

### Shadow Vocabulary
- **Overlay Lift** (`0 24px 60px -18px rgba(2, 8, 16, 0.85), 0 2px 8px -2px rgba(2, 8, 16, 0.6)`):
  dialog konfirmasi dan form sheet.
- **Toast Lift** (`0 16px 32px -16px rgba(2, 8, 16, 0.9)`): notifikasi pojok.

### Named Rules
**The Flat-By-Default Rule.** Permukaan di dalam alur halaman datar; bayangan
hanya muncul pada lapisan yang memang mengambang (dialog, toast).

## Shapes

Radius terkendali: kontrol form & tombol `0.625rem` (10px), chip filter/tag
`0.5625rem` (9px), panel & dialog `0.875rem` (`--radius-card`, 14px), badge role
`0.3125rem` (5px), titik stasiun/status bulat penuh (`999px`), dan sudut
thumbnail `0.625rem` pada bingkai 16:9.

Garis adalah bahasa utama bentuk: lintasan jalur setebal 2px, border seam 1px,
`::after` nav aktif 2px. File field memakai border putus-putus (`dashed`) 1px
seam-hi untuk menandakan area unggah. Ikon bersifat garis (stroke) 1.75px dari
keluarga lucide-style.

## Components

### Buttons
- **Shape:** radius 10px (`--radius-control`), tinggi 40px (small: 34px,
  radius 9px), padding inline 15px (small: 11px), teks 0.875rem/600.
- **Primary:** background scarlet, teks `#1a0a05`; hover `--color-scarlet-hi`.
- **Secondary:** background rail + border seam, teks porselen; hover rail-hi +
  seam-hi.
- **Ghost:** transparan, teks mist; hover rail-hi + porselen.
- **Danger:** `#f5472a`, teks `#1a0a05`; hover `#ff6047`.
- **Hover / Focus:** transisi warna 170ms `cubic-bezier(0.22, 1, 0.36, 1)`,
  `:active` turun 1px, `:disabled`/`[aria-disabled]` opacity 0.5 + cursor
  not-allowed. Fokus memakai outline amber global 2px offset 2px.

### Chips (if used)
- **Style:** `.chip-filter` tinggi 34px, border seam, radius 9px, teks mist,
  titik warna `--ink` di kiri (7px). `.tag` tinggi 22px, border seam, radius 5px,
  teks 0.6875rem mist.
- **State:** hover border seam-hi + teks porselen; terpilih
  `aria-current="true"` memakai background rail-hi, border seam-hi, teks
  porselen 600. `data-tone` pada notice/toast memilih `--ink` (cobalt/scarlet/
  amber/jade).

### Cards / Containers
- **Corner Style:** panel 14px (`--radius-card`), panel quiet 14px transparan.
- **Background:** `.panel` memakai `enamel-700`; `.panel-quiet` transparan.
- **Shadow Strategy:** datar (lihat *Flat-By-Default Rule*).
- **Border:** 1px `seam`.
- **Internal Padding:** 1.25rem untuk panel; baris stasiun `py-4`.

### Inputs / Fields
- **Style:** tinggi 42px (textarea min 112px), border seam 1px, background
  enamel-900, radius 10px, teks porselen, caret amber, placeholder mist-dim.
- **Focus:** border berubah ke cobalt dan background ke `#08192c`.
- **Error / Disabled:** `[aria-invalid="true"]` → border scarlet + background
  `#1b1013`; pesan `.field-error` di bawah field (0.75rem, `#ff8a72`) dengan
  `aria-describedby` & `role="alert"`. File field: `.file-field` dashed
  seam-hi; hover/focus-within border cobalt.

### Navigation
- **Style:** `.nav-link` tinggi 32px, teks 0.875rem/500 mist, garis bawah
  `::after` 2px selebar tautan. Halaman aktif: teks porselen 600 + garis bawah
  scarlet. Hover: porselen.
- **Mobile treatment:** desktop nav tersembunyi di <640px; `#nav-toggle`
  (ghost small, `aria-expanded`) membuka `#nav-mobile` (panel absolut, latar
  rail, border bawah seam, item `.flex` dengan latar rail-hi untuk aktif).
  Setiap perubahan rute menutup menu.
- **Identity:** nama pengguna terpotong (`truncate`, maks 13rem) + badge role
  `.role-badge` (`data-role="creator"` → scarlet di atas `#1c1210`;
  `data-role="admin"` → amber di atas `#1b1608`) + tombol "Keluar".

### Station Map (signature)
- **Station row (katalog):** grid `1.875rem minmax(0,1fr)`. Kolom kiri memuat
  titik `.row-dot` (13px, border 2.5px `--ink`) di atas lintasan `.row-rail`
  (garis 2px `--ink` opacity 0.34) yang menyambung antar stasiun; pada stasiun
  pertama/terakhir lintasan dipangkas ke 50%. Hover menyorot titik (`background:
  --ink`). Bingkai thumbnail `.thumb-frame` 16:9 dengan zoom halus 1.035 saat
  hover; gambar rusak memunculkan `.thumb-fallback`.
- **Station (rel samping):** `.station` grid `1.75rem minmax(0,1fr) auto`,
  tinggi minimum 36px, latar rail-hi & teks porselen saat hover; aktif
  `aria-current="true"` mengisi titik `--ink`.
- **Lane diagram (sebaran status):** `.lane` grid `7.25rem minmax(0,1fr) 1.5rem`
  (≥640px: `9rem … 1.75rem`) dengan label uppercase dan lintasan 2px; tiap
  `.lane-stop` diposisikan absolut di `left` persentase jumlah stasiun, titik
  11px border 2.5px `--ink` yang berisi `--ink` saat hover/fokus dan
  `transform: scale(1.28)`.

## Do's and Don'ts

### Do:
- **Do** pakai warna jalur (scarlet/cobalt/amber/jade) hanya sebagai `--ink` pada
  titik, garis 2px, chip, border fokus, atau tombol primer.
- **Do** pertahankan bidang enamel (`#0a1a2f`) sebagai dasar dan rel (`#102844`)
  satu tingkat lebih terang untuk navigasi/peta.
- **Do** beri angka yang berjajar `tabular-nums` dan batasi panjang baca ke 68ch.
- **Do** pertahankan `grid-cols-[minmax(0,1fr)]` + `min-width: 0` pada kontainer
  grid agar konten lebar tidak menggeser layout di layar sempit.
- **Do** tampilkan umpan balik status: skeleton saat memuat, spinner di tombol
  & `disabled` selama request, `role="alert"` untuk error, toast untuk hasil.

### Don't:
- **Don't** memakai bayangan pada panel/kartu di dalam alur; kedalaman dibuat
  dengan lapisan tonal + border seam.
- **Don't** memakai sudut bulat besar (≥16px) atau bentuk pill pada kontrol;
  radius maksimum adalah 14px pada panel/dialog.
- **Don't** menambahkan gradien dekoratif, glassmorphism, atau ornamen gambar
  di luar isi media (thumbnail/video asli API).
- **Don't** menampilkan menu atau aksi Creator ke role selain `creator`.
- **Don't** memakai warna selain palet di atas untuk teks utama; teks sekunder
  memakai mist/mist-dim dengan kontras ≥4.5:1.
