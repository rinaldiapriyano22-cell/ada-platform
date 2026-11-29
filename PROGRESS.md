# ADA — Progress / Handover

## Revisi desain berdasarkan referensi terbaru
- Dasar tetap ADA v0.3; tidak mengambil perubahan header v0.4.
- Katalog: kategori di atas, kartu produk 3D di tengah, tombol panah besar mengambang di kiri dan kanan.
- Bagian Hubungi Kami dan footer digabung menjadi satu area navy yang lebih ringkas.
- CTA Hubungi Kami berada di bagian atas area navy; logo dan ikon sosial di bawahnya; copyright strip putih di paling bawah.
- Logo footer diproses khusus untuk latar navy: latar putih transparan, teks nama brand putih, aksen gradient dipertahankan.
- Ikon sosial hanya visual; belum memiliki tautan akun resmi.

## Belum selesai
- Integrasi katalog/demo dengan Supabase dan login Admin.
- Ganti email contoh dengan kontak resmi.
- Tambahkan tautan media sosial resmi.
- Uji responsive lintas perangkat dan deploy.


## Logo footer HQ refinement
- Footer logo rebuilt from the original brand wordmark: navy top lettering changed to white, white outer background removed while preserving the gradient slogan band.
- Transparent PNG exported at 3x resolution for sharper rendering.


## Revisi kecil
- Teks petunjuk di bawah slider katalog ("Geser atau gunakan panah...") dihapus sesuai arahan. Tombol panah tetap ada.


## Revisi fondasi berikutnya
- Basis desain: ADA v0.3 showroom/footer yang disetujui.
- Logo asli unggahan pengguna dipasang di kiri atas header; logo footer tidak diubah.
- Teks petunjuk slider dihapus; panah navigasi tetap.
- Supabase JS v2 dan konfigurasi Project URL + publishable key dimuat pada homepage.
- Status: client initialization disiapkan; query katalog live, autentikasi Admin, pengaturan logo melalui Admin, dan pengujian RLS belum dikerjakan.
- Catatan: jangan gunakan secret/service-role key di browser.
