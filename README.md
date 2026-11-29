# ADA — Application Development Agency

Digital product showroom ADA menggunakan HTML, CSS, JavaScript, Supabase, dan Cloudflare Pages.

## Halaman
- `index.html`: beranda, katalog, filter kategori, dan slider produk.
- `detail.html`: detail produk dan daftar beberapa demo per produk.
- `admin.html`: autentikasi admin dan workspace manajemen katalog.
- `test-koneksi.html`: pemeriksaan koneksi Supabase.

## Menjalankan lokal
Buka folder ini melalui server lokal, misalnya:
`python -m http.server 8000`
Lalu buka `http://localhost:8000`.

## Konfigurasi Supabase
`supabase-config.js` hanya boleh berisi Project URL dan publishable/anon key. Jangan pernah menaruh service_role key, access token, atau password di repository maupun browser.

Aplikasi memakai tabel `categories`, `products`, `product_demos`, dan `profiles`. Pengunjung membaca data publik melalui RLS. Admin masuk melalui Supabase Auth dan harus memiliki `profiles.role = 'admin'`. Semua operasi tulis tetap dilindungi RLS di database.

## Catatan sebelum produksi
- Verifikasi Data API di Supabase Project Settings → API / Data API. Jika tabel menyatakan API disabled, cek exposed schema dan grants sebelum mengaktifkan akses.
- Audit seluruh RLS policy dan fungsi `is_admin()` di database.
- Atur redirect URLs Supabase Auth ke domain produksi dan localhost.
- Ganti alamat email placeholder `hello@ada.example` sebelum publikasi.
- Jalankan pengujian browser untuk katalog, detail, login, CRUD, RLS, dan responsivitas.
- Pastikan media sosial hanya ditautkan ke akun resmi yang telah diverifikasi.
