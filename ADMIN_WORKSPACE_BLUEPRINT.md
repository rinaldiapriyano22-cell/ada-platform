# ADA ADMIN WORKSPACE — BLUEPRINT
**Versi:** 1.0  
**Tanggal:** 30 November 2026  
**Status:** Rancangan untuk ditinjau — belum mengubah implementasi Admin

## Tujuan
Mengubah Admin Workspace dari dashboard visual satu halaman menjadi area administrasi yang terstruktur, tanpa mengubah website publik ADA (Beranda dan Detail Produk).

## Prinsip desain
- Pertahankan identitas ADA: Manrope, cloud white, navy, magenta, turquoise, logo asli.
- Pertahankan tampilan Dashboard yang sudah ditinjau; perubahan hanya jika diperlukan untuk konsistensi navigasi atau fungsi.
- Setiap menu utama membuka halaman/konten pengelolaan yang jelas, bukan sekadar menggulir ke bagian dashboard.
- Tampilan responsif desktop, tablet, dan ponsel.
- Pengunjung publik tidak diminta login. Login hanya untuk area Admin.
- Gunakan data Supabase, bukan data contoh, setelah skema dan RLS diverifikasi.

## Struktur navigasi Admin
1. **Ringkasan** — `admin.html`
2. **Aplikasi** — `admin-applications.html`
3. **Kategori** — `admin-categories.html`
4. **Demo Aplikasi** — `admin-demos.html`
5. **Keluar** — tindakan logout pada area akun Admin.

Halaman login direncanakan sebagai `admin-login.html`. Jika belum login, akses ke setiap halaman Admin diarahkan ke halaman login. Setelah login, peran pengguna harus diverifikasi sebagai Admin sebelum konten Admin ditampilkan.

## Spesifikasi halaman

### A. Login Admin — `admin-login.html`
- Logo ADA dan tampilan sederhana yang selaras dengan brand.
- Form email dan password.
- Tombol tampil/sembunyikan password.
- Pesan kesalahan yang mudah dipahami.
- Login menggunakan Supabase Auth.
- Setelah autentikasi, periksa profil/role Admin berdasarkan skema aktual yang sudah diverifikasi.
- Jika akun valid tetapi bukan Admin, tolak akses Admin dan tampilkan pesan yang sesuai.
- Jangan menyimpan password di localStorage/sessionStorage.
- Jangan menaruh service-role key atau secret di browser.

### B. Ringkasan — `admin.html`
- Kartu statistik: total aplikasi, published, draft, jumlah kategori.
- Ringkasan aplikasi terbaru atau yang terakhir diperbarui.
- Ringkasan kategori.
- Ringkasan jumlah demo aktif.
- Semua angka bersumber dari Supabase setelah integrasi.
- Tampilkan loading, empty state, dan error state.
- Dashboard bukan tempat utama untuk CRUD lengkap.

### C. Aplikasi — `admin-applications.html`
- Tabel/list aplikasi dengan pencarian dan filter kategori/status.
- Kolom: nama, kategori, platform, status, terakhir diperbarui, tindakan.
- Tombol **Tambah Aplikasi**.
- Form tambah/edit: nama, slug, deskripsi, kategori, thumbnail, platform/jenis produk sesuai skema yang disetujui, demo/tautan sesuai model data, access type, status.
- Tindakan: lihat, edit, hapus (dengan dialog konfirmasi).
- Validasi slug unik, field wajib, URL, dan relasi kategori.
- Jangan menambah kolom database baru sebelum kebutuhan dan skema disetujui.

### D. Kategori — `admin-categories.html`
- Daftar kategori dan jumlah produk per kategori.
- Tombol **Tambah Kategori**.
- Form tambah/edit nama dan slug (serta field lain hanya jika ada di skema aktual).
- Hapus kategori harus ditolak atau memerlukan pemindahan produk jika kategori masih digunakan.
- Validasi nama/slug dan duplikasi.

### E. Demo Aplikasi — `admin-demos.html`
- Pilih produk/aplikasi, lalu tampilkan daftar demo terkait.
- Mendukung banyak demo per produk.
- Field mengikuti tabel `product_demos` yang sudah dicatat: `product_id`, `demo_name`, `demo_url`, `sort_order`, `is_active`; verifikasi ulang skema sebelum coding.
- Tindakan tambah/edit/hapus, aktif/nonaktif, dan pengurutan.
- Contoh label demo yang pernah digunakan: Super Admin, Guru, Orang Tua. Itu contoh untuk TK Digital, bukan daftar wajib untuk produk lain.
- Validasi URL dan keterkaitan dengan produk yang benar.

## Model data yang diketahui (perlu diverifikasi langsung di Supabase)
- `products`
- `categories`
- `product_demos`
- `profiles`

Catatan terdahulu menyebut:
- `products`: `id`, `category_id`, `name`, `slug`, `description`, `thumbnail_url`, `demo_url`, `access_type`, `status`, `created_at`.
- `categories`: `id`, `name`, `slug`, `created_at`.
- `product_demos`: `id`, `product_id`, `demo_name`, `demo_url`, `sort_order`, `is_active`, `created_at`.
- `profiles`: role Admin disebut berada pada kolom `role`, tetapi kolom penghubung ke Auth belum dikonfirmasi.

Catatan ini bukan pengganti pemeriksaan skema aktual. Jangan menulis query/CRUD final sebelum kolom, tipe, foreign key, dan RLS policies diverifikasi.

## Keamanan dan otorisasi
- Supabase Auth untuk autentikasi.
- Verifikasi role Admin setelah login dan saat sesi dipulihkan.
- RLS wajib menjadi pengaman data di database; pemeriksaan JavaScript di browser bukan pengganti RLS.
- Terapkan prinsip akses minimum.
- Uji akses tanpa login, user login non-admin, dan Admin.
- Uji SELECT/INSERT/UPDATE/DELETE sesuai policies.
- Logout mengakhiri sesi Supabase dan mengarahkan ke halaman login.
- Jangan pernah menggunakan service-role key di frontend.

## Pola antarmuka bersama
- Sidebar ADA yang konsisten pada semua halaman Admin.
- Breadcrumb/judul halaman di area konten.
- Tombol aksi utama jelas.
- Tabel dapat digulir horizontal pada layar kecil atau berubah menjadi kartu.
- Dialog konfirmasi untuk penghapusan.
- Feedback sukses/gagal, loading, dan empty state.
- Link kembali ke website publik.
- Status akun Admin dan tombol Keluar.

## Urutan implementasi yang disarankan
1. Review blueprint ini dan setujui struktur halaman.
2. Periksa skema Supabase aktual, khususnya `profiles`, relasi Auth, role, dan policies.
3. Bangun kerangka navigasi multi-halaman tanpa mengubah Beranda/Detail Produk.
4. Bangun Login dan proteksi halaman Admin.
5. Bangun halaman Aplikasi dan CRUD.
6. Bangun halaman Kategori dan CRUD.
7. Bangun halaman Demo Aplikasi dan CRUD.
8. Hubungkan statistik Dashboard ke data aktual.
9. Uji keamanan, fungsi, dan tampilan responsif.
10. Tinjau Preview bersama pengguna.
11. Merge ke `main` hanya setelah persetujuan eksplisit.

## Batas lingkup
- Blueprint ini tidak mengizinkan perubahan pada `index.html`, `detail.html`, atau desain publik.
- Tidak ada perubahan skema Supabase yang disetujui oleh dokumen ini.
- Tidak ada merge/deploy produksi yang disetujui oleh dokumen ini.
- Semua implementasi dilakukan di branch pengembangan dan diuji lewat Preview terlebih dahulu.
