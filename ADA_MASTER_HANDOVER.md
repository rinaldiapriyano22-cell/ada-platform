# ADA — MASTER HANDOVER
**Application Development Agency**  
**Slogan:** Building Digital Solutions.  
**Diperbarui: 30 November 2026**

> Dokumen pegangan utama untuk melanjutkan proyek ADA di sesi atau obrolan baru. Status di bawah berdasarkan file repository dan hasil pengujian yang tercatat hingga tanggal pembaruan. Periksa kembali status layanan sebelum melakukan perubahan berikutnya.

## 1. Ringkasan proyek
ADA adalah showroom/katalog publik untuk menampilkan produk aplikasi digital, halaman detail, tautan demo, dan kontak pemesanan.

- Pengunjung website publik tidak perlu login.
- Admin login untuk mengelola aplikasi, kategori, dan tautan demo.
- Jangan menambahkan portal pelanggan, pembayaran, subscription, atau role tambahan tanpa persetujuan.
- Kerjakan bertahap. Pertahankan pekerjaan yang sudah disetujui. Minta persetujuan sebelum perubahan besar, merge, atau deployment produksi.

## 2. Identitas dan standar desain
- Nama: **Application Development Agency (ADA)**
- Slogan: **Building Digital Solutions.**
- Font: **Manrope**
- Gaya: premium SaaS, bersih, modern, rapi, responsif.
- Palet: navy `#102447`, magenta `#E81770`, turquoise `#08B9B0`, cloud white `#F7F9FC`.
- Logo: gunakan `assets/ada-brand.png` dan aset brand yang disetujui. Jangan mengubah warna, bentuk, atau gradient.
- Footer: jangan menambah bidang/background ekstra di belakang logo dan tagline. Pertahankan tagline dan susunan ikon sosial yang disetujui. Tautan sosial belum tersedia sampai akun resmi diberikan.
- Dasar desain website publik yang dicatat: ADA v0.3 yang disetujui; jangan mengambil perubahan header v0.4 tanpa persetujuan.

## 3. Teknologi dan alamat
- Frontend: HTML, CSS, JavaScript.
- Database/autentikasi: Supabase.
- Hosting/deployment: Cloudflare Workers Builds.
- Source control: GitHub.

Repository: https://github.com/rinaldiapriyano22-cell/ada-platform  
Branch produksi: `main`  
Branch pengembangan: `feature/admin-workspace-layout`  
Website produksi: https://ada-platform.rinaldi22.workers.dev/  
Admin produksi: https://ada-platform.rinaldi22.workers.dev/admin.html  
Preview branch: https://feature-admin-workspace-layout-ada-platform.rinaldi22.workers.dev/  
Preview Admin: https://feature-admin-workspace-layout-ada-platform.rinaldi22.workers.dev/admin.html  
PR #1: https://github.com/rinaldiapriyano22-cell/ada-platform/pull/1

**Catatan:** PR #1 masih terbuka dan belum digabungkan saat dokumen ini dibuat. Jangan merge atau deploy ke produksi tanpa persetujuan eksplisit pengguna.

## 4. Struktur file repository yang sudah diperiksa
- `index.html` — beranda dan katalog publik.
- `detail.html` — detail produk dan demo.
- `admin.html` — dashboard Admin versi pratinjau.
- `styles.css` — stylesheet website utama.
- `admin.css` — stylesheet khusus Admin Workspace.
- `app.js` — interaksi frontend publik.
- `supabase-config.js` — konfigurasi publik Supabase.
- `supabase-init.js` — inisialisasi Supabase JS v2.
- `wrangler.jsonc` — konfigurasi Wrangler yang ditambahkan di branch pengembangan untuk Preview.
- `DATABASE_SCHEMA_NOTES.md`, `PROJECT_MASTER.md`, `PROGRESS.md`, `README.md` — catatan proyek.
- Folder `assets/` berisi aset website, termasuk logo ADA. Jangan hapus/ganti aset tanpa alasan dan persetujuan.

## 5. Kondisi proyek yang sudah diverifikasi

### Website publik
- Beranda dan Detail Produk sudah ada dan harus dipertahankan.
- Jangan mengubah tampilan/fungsi Beranda dan Detail Produk saat mengerjakan Admin, kecuali ada persetujuan khusus.
- Katalog dan beberapa konten masih berupa data contoh/statis menurut catatan proyek.
- Email `hello@ada.example` tercatat sebagai placeholder dan harus diganti dengan alamat resmi sebelum publikasi.
- Ikon sosial belum memiliki tautan akun resmi yang dikonfirmasi.

### Admin Workspace
- `admin.html` memuat dashboard pratinjau; `admin.css` dibuat khusus dan dihubungkan dari halaman Admin.
- Tampilan Preview Admin berhasil dimuat dan telah diperiksa pengguna.
- Komponen visual: sidebar, Ringkasan, Aplikasi, Kategori, Demo aplikasi, kartu statistik, tabel contoh aplikasi, ringkasan kategori, dan catatan status integrasi.
- Data yang terlihat masih data contoh: TK Digital, Business Dashboard, Workflow Manager.
- Navigasi menggunakan tautan anchor pada satu halaman, bukan halaman pengelolaan terpisah. Menu Aplikasi/Kategori/Demo belum membuka halaman CRUD tersendiri.
- Dashboard dinilai baik secara visual untuk dilanjutkan, tetapi belum menjadi sistem administrasi fungsional.
- Halaman Admin saat ini terbuka tanpa login. **Jangan anggap aman untuk penggunaan nyata.**
- Login Supabase Auth, pemeriksaan role Admin, dan Logout belum dibuat.
- CRUD aplikasi, kategori, dan demo belum dibuat/diuji.

### Supabase
- Project URL dan publishable key publik berada di `supabase-config.js`; `supabase-init.js` menginisialisasi Supabase JS v2.
- Catatan database menyebut tabel: `profiles`, `categories`, `products`, `product_demos`.
- Catatan menyebut RLS aktif dan role Admin disimpan di `profiles.role`.
- Catatan tersebut adalah handover, bukan dump SQL. Skema kolom, relasi Auth ke profiles, policies, dan fungsi `is_admin()` harus diperiksa langsung di Supabase sebelum implementasi/produksi.
- Nama kolom penghubung Auth ke `profiles` belum dikonfirmasi. Pengguna menunda pengiriman screenshot tabel `profiles`.
- Login Admin direncanakan memakai Supabase Auth. Pengunjung publik tetap tanpa login.
- Query katalog live, autentikasi Admin, dan pengujian RLS belum diverifikasi selesai.
- Jangan pernah menaruh Supabase `service_role` key atau secret di frontend. Publishable/anon key boleh berada di frontend dengan RLS dan policies yang benar.

## 6. Riwayat Preview Cloudflare
- Pengaturan Production yang diperiksa: branch `main`, Build command `None`, Deploy command `npx wrangler deploy`, root directory `/`.
- Pengaturan Previews Base: Preview branches aktif, Build command `None`, Preview command `npx wrangler preview`, root directory `/`.
- Preview sebelumnya gagal karena konfigurasi Wrangler tidak memiliki blok `previews`.
- File `wrangler.jsonc` ditambahkan di branch `feature/admin-workspace-layout` dengan blok `previews: {}`.
- Setelah perubahan, GitHub PR menampilkan Build Success dan Deployment Success untuk commit `b6b611c`. Preview URL berhasil dibuat.
- Satu build lama masih Failed dari commit `52460af`; jangan samakan kegagalan lama dengan build terbaru yang berhasil.
- Production tidak diubah oleh pekerjaan Preview ini. Jangan ubah konfigurasi Production tanpa kebutuhan yang terverifikasi.

## 7. Status Pull Request
PR #1: **Perbaiki tampilan Admin Workspace ADA**
- Base: `main`; head: `feature/admin-workspace-layout`.
- Status saat handover: Open, belum merged.
- PR berisi perubahan Admin Workspace dan konfigurasi Wrangler Preview.
- Screenshot GitHub yang dikirim pengguna menunjukkan semua checks passed dan tidak ada konflik dengan base branch pada saat itu.
- Preview deployment berhasil dan URL Admin Preview sudah diuji secara visual.
- Belum ada persetujuan pengguna untuk merge.

## 8. Hasil audit menu Admin

| Menu | Kondisi yang diuji |
|---|---|
| Ringkasan | Dashboard tampil secara visual. |
| Aplikasi | Menu mengarah ke bagian daftar aplikasi pada halaman yang sama; belum ada halaman CRUD tersendiri. |
| Kategori | Menu mengarah ke bagian ringkasan kategori pada halaman yang sama; belum ada halaman CRUD tersendiri. |
| Demo Aplikasi | Menu mengarah ke bagian/catatan demo pada halaman yang sama; belum ada halaman pengelolaan demo tersendiri. |

Kesimpulan: **UI dashboard sudah tampil, tetapi Admin belum menjadi sistem pengelolaan aplikasi yang fungsional dan belum diamankan dengan login.**

## 9. Rencana pekerjaan berikutnya
1. Lindungi tampilan yang sudah disetujui. Jangan mengubah Beranda, Detail Produk, logo, footer, atau Dashboard tanpa kebutuhan dan persetujuan.
2. Buat blueprint Admin lengkap: Ringkasan, Aplikasi, Kategori, Demo Aplikasi, Login, Logout. Sepakati alur dan elemen UI sebelum coding.
3. Verifikasi skema Supabase: tabel `profiles`, kolom penghubung Auth, kolom `role`, relasi tabel, RLS policies, dan fungsi Admin. Jangan menebak nama kolom.
4. Implementasikan Login Supabase Auth. Periksa sesi saat Admin dimuat; validasi role Admin; tolak akses jika belum login/tidak berwenang; sediakan Logout. Jangan hanya menyembunyikan tampilan dengan JavaScript.
5. Buat halaman Aplikasi: daftar dari database dan fungsi tambah/edit/hapus dengan validasi serta izin.
6. Buat halaman Kategori: daftar dan pengelolaan kategori.
7. Buat halaman Demo Aplikasi: kelola beberapa demo per produk (nama, URL, urutan, status aktif).
8. Hubungkan Dashboard ke data aktual, bukan angka contoh.
9. Uji keamanan dan fungsi: pengguna tanpa login, pengguna non-admin, admin, RLS SELECT/INSERT/UPDATE/DELETE, dan akses langsung URL.
10. Uji responsif desktop, tablet, dan ponsel.
11. Minta pengguna meninjau Preview.
12. Merge/deploy produksi hanya setelah persetujuan eksplisit.

## 10. Aturan kerja wajib
- Pertahankan kode, struktur folder, desain, dan fitur yang sudah ada.
- Kerjakan perubahan kecil dan terfokus; jangan rebuild dari nol.
- Jangan mengubah Beranda atau Detail Produk ketika lingkup tugas hanya Admin.
- Jangan mengubah logo, tagline, warna brand, font Manrope, atau footer yang sudah disetujui.
- Jangan menghapus file atau mengubah skema database tanpa alasan, pemeriksaan, dan persetujuan.
- Jangan menebak struktur tabel/policy Supabase.
- Jangan menaruh secret/service-role key, password, atau token di kode frontend atau dokumen. Jangan meminta pengguna mengirimkannya.
- Gunakan branch pengembangan dan Preview terlebih dahulu.
- Jangan merge PR, mengubah `main`, atau deploy produksi tanpa persetujuan eksplisit.
- Jelaskan tugas pengguna dengan bahasa sederhana dan satu langkah pada satu waktu.
- Catat setiap perubahan: file yang diubah, tujuan, branch/commit, hasil pengujian, dan hal yang belum selesai.
- Jika belum terverifikasi, tulis sebagai belum diketahui/belum diuji, bukan fakta.

## 11. Cara melanjutkan di obrolan baru
Salin pesan ini ke obrolan baru:

> Lanjutkan proyek ADA berdasarkan file ADA_MASTER_HANDOVER.md di repository. Baca dokumen itu terlebih dahulu, periksa status branch dan PR terbaru sebelum mengubah kode. Pertahankan desain dan fitur yang sudah disetujui. Jangan ubah Beranda/Detail Produk, jangan merge ke main atau deploy produksi tanpa persetujuan saya. Jelaskan progres dengan bahasa sederhana dan kerjakan satu tahap pada satu waktu.

Jika file lokal tersedia, unggah juga file tersebut di obrolan baru agar konteks handover dapat langsung dibaca.

## 12. Catatan pembaruan
Dokumen ini disusun dari file repository yang diperiksa dan progres percakapan hingga 30 November 2026. Status GitHub, Cloudflare, dan Supabase dapat berubah; selalu periksa status terbaru sebelum melanjutkan pekerjaan.
