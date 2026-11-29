# Database notes

Database Supabase `ada-platform-v2` telah dibuat sebelumnya oleh pengguna. Menurut catatan pengerjaan, tabel yang sudah dibuat: `profiles`, `categories`, `products`, `product_demos`; RLS telah diaktifkan dengan kebijakan publik untuk kategori aktif, produk published, dan demo aktif pada produk published. Admin dikelola melalui `profiles.role`.

Catatan ini adalah ringkasan handover dari progres percakapan, bukan dump SQL yang dapat dipakai untuk membangun ulang database. Sebelum produksi, verifikasi ulang policy dan fungsi `is_admin()` di Supabase. Jangan pernah menaruh `service_role` key di frontend.
