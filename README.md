# ADA Prototype v0.1

Prototype awal Application Development Agency.

## Jalankan
Buka `index.html` di browser, atau jalankan server lokal:
`python -m http.server 8000`
Lalu buka `http://localhost:8000`.

## Halaman
- `index.html`: beranda dan katalog
- `detail.html`: detail produk dan daftar demo
- `admin.html`: pratinjau dashboard Admin (BELUM login sungguhan)
- `styles.css`, `app.js`: gaya dan interaksi sederhana

## Penting
- Logo ADA disimpan apa adanya di `assets/ada-brand.png`.
- Font UI: Manrope.
- Palet utama: navy, turquoise, magenta, cloud white.
- Kontak email masih placeholder `hello@ada.example`, wajib diganti sebelum publikasi.
- Data katalog masih contoh statis.
- Supabase belum dihubungkan. Jangan menganggap dashboard preview sebagai sistem admin aman.
- Belum layak dipublikasikan untuk penggunaan produksi.

## Supabase
Konfigurasi browser ada di `supabase-config.js`; inisialisasi client ada di `supabase-init.js`. Ini baru menyiapkan client, belum menjalankan query katalog atau login Admin. Pastikan RLS dan policy diuji sebelum data digunakan. Jangan pernah memasukkan secret/service-role key ke frontend.
