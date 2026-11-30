/* ADA public detail page: reads the selected product and its active demos from Supabase. */
(() => {
  const $ = (s) => document.querySelector(s);
  const nameEl = $('#productName'), descEl = $('#productDescription');
  const demoList = $('#demoList'), demoCount = $('#demoCount'), message = $('#detailMessage');
  const menu = $('.menu-toggle'), nav = $('.site-header .nav');
  if (menu && nav) menu.addEventListener('click', () => {
    const open = nav.classList.toggle('open'); menu.setAttribute('aria-expanded', String(open));
  });
  const safeUrl = (value) => {
    try { const u = new URL(value); return ['https:', 'http:'].includes(u.protocol) ? u.href : null; }
    catch { return null; }
  };
  const empty = (text) => {
    demoList.replaceChildren(); const el = document.createElement('div');
    el.className = 'demo-empty'; el.textContent = text; demoList.append(el); demoCount.textContent = '0 demo';
  };
  async function load() {
    const slug = new URLSearchParams(location.search).get('product');
    if (!slug) { nameEl.textContent = 'Produk tidak ditemukan'; descEl.textContent = 'Pilih produk melalui katalog ADA.'; empty('Tautan ini belum menyertakan identitas produk. Silakan kembali ke katalog.'); return; }
    if (!window.adaSupabase) { nameEl.textContent = 'Produk belum dapat dimuat'; descEl.textContent = 'Koneksi data belum tersedia.'; empty('Koneksi Supabase belum berhasil. Periksa konfigurasi dan muat ulang halaman.'); return; }
    const { data: product, error: pError } = await window.adaSupabase.from('products')
      .select('id,name,slug,short_description,description,status,category_id').eq('slug', slug).maybeSingle();
    if (pError || !product) {
      console.error('ADA product query:', pError); nameEl.textContent = 'Produk belum tersedia';
      descEl.textContent = 'Produk belum dapat diakses melalui katalog publik.';
      empty('Produk tidak ditemukan atau belum diizinkan untuk dibaca oleh pengunjung. Periksa status Published dan kebijakan RLS tabel products.'); return;
    }
    nameEl.textContent = product.name || 'Produk ADA';
    descEl.textContent = product.description || product.short_description || 'Informasi produk akan segera diperbarui.';
    document.title = `${product.name || 'Detail Produk'} — ADA`;
    const { data: demos, error: dError } = await window.adaSupabase.from('product_demos')
      .select('id,demo_name,demo_url,description,sort_order,is_active')
      .eq('product_id', product.id).eq('is_active', true).order('sort_order', { ascending: true });
    if (dError) { console.error('ADA demo query:', dError); empty('Daftar demo belum dapat dimuat. Periksa kebijakan SELECT publik pada tabel product_demos.'); return; }
    demoList.replaceChildren();
    const rows = demos || []; demoCount.textContent = `${rows.length} demo tersedia`;
    if (!rows.length) { empty('Belum ada demo aktif untuk produk ini.'); return; }
    const demoIcon = (name) => {
      const key = (name || '').toLowerCase();
      if (key.includes('admin')) return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 20 6v5c0 5-3.4 8.3-8 10-4.6-1.7-8-5-8-10V6l8-3Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="m8.5 12 2.2 2.2 4.8-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      if (key.includes('guru') || key.includes('teacher')) return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9.5 12 5l9 4.5-9 4.5-9-4.5Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M7 12v4.2c2.8 2.2 7.2 2.2 10 0V12M21 10v6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="21" cy="18" r="1" fill="currentColor"/></svg>';
      return '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3.5 19c.4-3 2.4-4.8 5.5-4.8s5.1 1.8 5.5 4.8M16 5.5a3 3 0 0 1 0 5.8M17 14.5c2.2.5 3.4 2 3.7 4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
    };
    rows.forEach((demo, i) => {
      const card = document.createElement('article'); card.className = 'demo-card';
      const top = document.createElement('div'); top.className = 'demo-card-top';
      const icon = document.createElement('span'); icon.className = 'demo-icon'; icon.setAttribute('aria-hidden','true'); icon.innerHTML = demoIcon(demo.demo_name);
      const state = document.createElement('span'); state.className = 'demo-status'; state.textContent = 'AKTIF'; top.append(icon, state);
      const title = document.createElement('h3'); title.textContent = demo.demo_name || `Demo ${i + 1}`;
      const copy = document.createElement('p'); copy.textContent = demo.description || `Lihat gambaran penggunaan ${demo.demo_name || 'area aplikasi'} pada ${product.name || 'produk ini'}.`;
      const link = document.createElement('a'); const url = safeUrl(demo.demo_url);
      link.className = `demo-open${url ? '' : ' disabled'}`; link.textContent = url ? 'Buka Demo ↗' : 'URL belum tersedia';
      if (url) { link.href = url; link.target = '_blank'; link.rel = 'noopener noreferrer'; }
      else link.setAttribute('aria-disabled', 'true');
      card.append(top, title, copy, link); demoList.append(card);
    });
  }
  load().catch((err) => { console.error('ADA detail page error:', err); empty('Terjadi kendala saat memuat halaman. Silakan muat ulang.'); message.hidden = false; message.textContent = 'Jika masalah berlanjut, periksa koneksi Supabase dan Console browser.'; });
})();
