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
      .select('id,name,slug,short_description,description,status,category_id,thumbnail_url').eq('slug', slug).maybeSingle();
    if (pError || !product) {
      console.error('ADA product query:', pError); nameEl.textContent = 'Produk belum tersedia';
      descEl.textContent = 'Produk belum dapat diakses melalui katalog publik.';
      empty('Produk tidak ditemukan atau belum diizinkan untuk dibaca oleh pengunjung. Periksa status Published dan kebijakan RLS tabel products.'); return;
    }
    nameEl.textContent = product.name || 'Produk ADA';
    const thumbnail = $('#productThumbnail');
    if (thumbnail && product.thumbnail_url) thumbnail.src = product.thumbnail_url;
    if (thumbnail) thumbnail.alt = `Tampilan ${product.name || 'produk ADA'}`;
    descEl.textContent = product.description || product.short_description || 'Informasi produk akan segera diperbarui.';
    document.title = `${product.name || 'Detail Produk'} — ADA`;
    const { data: demos, error: dError } = await window.adaSupabase.from('product_demos')
      .select('id,demo_name,demo_url,description,sort_order,is_active')
      .eq('product_id', product.id).eq('is_active', true).order('sort_order', { ascending: true });
    if (dError) { console.error('ADA demo query:', dError); empty('Daftar demo belum dapat dimuat. Periksa kebijakan SELECT publik pada tabel product_demos.'); return; }
    demoList.replaceChildren();
    const rows = demos || []; demoCount.textContent = `${rows.length} demo tersedia`;
    if (!rows.length) { empty('Belum ada demo aktif untuk produk ini.'); return; }
    const devicePreview = (name) => {
      const key = (name || '').toLowerCase();
      const phone = key.includes('orang') || key.includes('parent');
      const tablet = key.includes('guru') || key.includes('teacher');
      const type = phone ? 'phone' : tablet ? 'tablet' : 'laptop';
      const label = phone ? 'MOBILE APP PREVIEW' : tablet ? 'TABLET DASHBOARD PREVIEW' : 'ADMIN DASHBOARD PREVIEW';
      return `<div class="device-preview ${type}" role="img" aria-label="${label}">
        <div class="device-frame">
          <div class="device-screen">
            <div class="mini-topbar"><span class="mini-brand">TK Digital</span><i></i><i></i></div>
            <div class="mini-layout">
              <aside class="mini-sidebar"><b></b><b></b><b></b><b></b></aside>
              <div class="mini-content">
                <strong></strong>
                <div class="mini-stats"><i></i><i></i><i></i></div>
                <div class="mini-panel"><div class="mini-bars"><b></b><b></b><b></b><b></b></div></div>
                <div class="mini-rows"><i></i><i></i><i></i></div>
              </div>
            </div>
          </div>
          ${phone ? '<span class="device-speaker"></span><span class="device-home"></span>' : ''}
        </div>
        <span class="device-caption">${label}</span>
      </div>`;
    };
    rows.forEach((demo, i) => {
      const card = document.createElement('article'); card.className = 'demo-card';
      const top = document.createElement('div'); top.className = 'demo-card-top';
      const preview = document.createElement('div'); preview.className = 'demo-device-stage'; preview.innerHTML = devicePreview(demo.demo_name);
      const state = document.createElement('span'); state.className = 'demo-status'; state.textContent = 'AKTIF'; top.append(state);
      const title = document.createElement('h3'); title.textContent = demo.demo_name || `Demo ${i + 1}`;
      const copy = document.createElement('p'); copy.textContent = demo.description || `Lihat gambaran penggunaan ${demo.demo_name || 'area aplikasi'} pada ${product.name || 'produk ini'}.`;
      const link = document.createElement('a'); const url = safeUrl(demo.demo_url);
      link.className = `demo-open${url ? '' : ' disabled'}`; link.textContent = url ? 'Buka Demo ↗' : 'URL belum tersedia';
      if (url) { link.href = url; link.target = '_blank'; link.rel = 'noopener noreferrer'; }
      else link.setAttribute('aria-disabled', 'true');
      card.append(preview, top, title, copy, link); demoList.append(card);
    });
  }
  load().catch((err) => { console.error('ADA detail page error:', err); empty('Terjadi kendala saat memuat halaman. Silakan muat ulang.'); message.hidden = false; message.textContent = 'Jika masalah berlanjut, periksa koneksi Supabase dan Console browser.'; });
})();
