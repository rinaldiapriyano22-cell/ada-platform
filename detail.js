/* ADA Detail Product — polished layout with live Supabase demo previews */
(() => {
  const $ = (s) => document.querySelector(s);
  const nameEl = $('#productName'), descEl = $('#productDescription');
  const demoList = $('#demoList'), demoCount = $('#demoCount'), message = $('#detailMessage');
  const menu = $('.menu-toggle'), nav = $('.site-header .nav');
  if (menu && nav) menu.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menu.setAttribute('aria-expanded', String(open));
  });

  const safeUrl = (value) => {
    try { const u = new URL(value); return ['https:', 'http:'].includes(u.protocol) ? u.href : null; }
    catch { return null; }
  };
  const platformInfo = {
    web: { label: 'Web Application', frame: 'device-browser' },
    desktop: { label: 'Desktop Application', frame: 'device-monitor' },
    mobile_web: { label: 'Mobile Web', frame: 'device-phone' },
    android: { label: 'Android Application', frame: 'device-android' }
  };
  const empty = (text) => {
    demoList.replaceChildren();
    const el = document.createElement('div');
    el.className = 'demo-empty';
    el.textContent = text;
    demoList.append(el);
    demoCount.textContent = '0 demo';
  };

  function createDemoCard(demo, index) {
    const info = platformInfo[demo.platform_type] || platformInfo.web;
    const card = document.createElement('article');
    card.className = 'demo-card';

    const stage = document.createElement('div');
    stage.className = 'demo-device-stage';

    const device = document.createElement('div');
    device.className = 'demo-device ' + info.frame;
    const screen = document.createElement('div');
    screen.className = 'device-screen';

    const previewUrl = safeUrl(demo.preview_image_url);
    if (previewUrl) {
      const img = document.createElement('img');
      img.src = previewUrl;
      img.alt = 'Screenshot ' + (demo.demo_name || 'demo aplikasi');
      img.loading = 'lazy';
      img.decoding = 'async';
      img.addEventListener('error', () => {
        img.remove();
        screen.classList.add('preview-unavailable');
        screen.textContent = 'Screenshot belum dapat dimuat';
      }, { once: true });
      screen.append(img);
    } else {
      screen.classList.add('preview-unavailable');
      screen.textContent = 'Preview belum tersedia';
    }
    device.append(screen);
    stage.append(device);

    const top = document.createElement('div');
    top.className = 'demo-card-top';
    const status = document.createElement('span');
    status.className = 'demo-status';
    status.textContent = 'AKTIF';
    top.append(status);

    const platform = document.createElement('span');
    platform.className = 'demo-platform-label';
    platform.textContent = info.label;

    const title = document.createElement('h3');
    title.textContent = demo.demo_name || 'Demo ' + (index + 1);

    const copy = document.createElement('p');
    copy.textContent = demo.description || 'Jelajahi pengalaman ' + (demo.demo_name || 'aplikasi') + '.';

    const link = document.createElement('a');
    const url = safeUrl(demo.demo_url);
    link.className = 'demo-open' + (url ? '' : ' disabled');
    link.textContent = url ? 'Buka Demo ↗' : 'URL belum tersedia';
    if (url) {
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    } else {
      link.setAttribute('aria-disabled', 'true');
    }

    card.append(stage, top, platform, title, copy, link);
    return card;
  }

  async function load() {
    const slug = new URLSearchParams(location.search).get('product');
    if (!slug) {
      nameEl.textContent = 'Produk tidak ditemukan';
      descEl.textContent = 'Pilih produk melalui katalog ADA.';
      empty('Tautan ini belum menyertakan identitas produk. Silakan kembali ke katalog.');
      return;
    }
    if (!window.adaSupabase) {
      nameEl.textContent = 'Produk belum dapat dimuat';
      descEl.textContent = 'Koneksi data belum tersedia.';
      empty('Koneksi Supabase belum berhasil. Periksa konfigurasi dan muat ulang halaman.');
      return;
    }

    const { data: product, error: pError } = await window.adaSupabase
      .from('products')
      .select('id,name,slug,short_description,description,status,category_id,thumbnail_url')
      .eq('slug', slug).maybeSingle();

    if (pError || !product) {
      console.error('ADA product query:', pError);
      nameEl.textContent = 'Produk belum tersedia';
      descEl.textContent = 'Produk belum dapat diakses melalui katalog publik.';
      empty('Produk tidak ditemukan atau belum diizinkan untuk dibaca oleh pengunjung. Periksa status Published dan kebijakan RLS tabel products.');
      return;
    }

    nameEl.textContent = product.name || 'Produk ADA';
    descEl.textContent = product.description || product.short_description || 'Informasi produk akan segera diperbarui.';
    document.title = (product.name || 'Detail Produk') + ' — ADA';
    const thumbnail = $('#productThumbnail');
    if (thumbnail) {
      thumbnail.alt = 'Tampilan ' + (product.name || 'produk ADA');
      thumbnail.removeAttribute('src');
    }

    let { data: demos, error: dError } = await window.adaSupabase
      .from('product_demos')
      .select('id,demo_name,demo_url,description,platform_type,preview_image_url,sort_order,is_active')
      .eq('product_id', product.id)
      .eq('is_active', true)
      .order('sort_order', { ascending: true });

    // Keep the page usable if the optional preview columns have not been added yet.
    if (dError) {
      console.warn('ADA optional demo preview fields unavailable; retrying legacy fields:', dError);
      const legacy = await window.adaSupabase.from('product_demos')
        .select('id,demo_name,demo_url,description,sort_order,is_active')
        .eq('product_id', product.id).eq('is_active', true)
        .order('sort_order', { ascending: true });
      demos = (legacy.data || []).map((demo) => ({ ...demo, platform_type: 'web', preview_image_url: null }));
      dError = legacy.error;
    }
    if (dError) {
      console.error('ADA demo query:', dError);
      empty('Daftar demo belum dapat dimuat. Periksa kebijakan SELECT publik pada tabel product_demos.');
      return;
    }

    demoList.replaceChildren();
    const rows = demos || [];

    // Use the product thumbnail when valid; fall back to a working demo screenshot.
    if (thumbnail) {
      const fallbackPreview = rows.map((demo) => safeUrl(demo.preview_image_url)).find(Boolean);
      const productThumbnail = safeUrl(product.thumbnail_url);
      const useFallback = () => {
        if (fallbackPreview && thumbnail.dataset.fallbackApplied !== 'true') {
          thumbnail.dataset.fallbackApplied = 'true';
          thumbnail.src = fallbackPreview;
        }
      };
      thumbnail.addEventListener('error', useFallback, { once: true });
      if (productThumbnail) thumbnail.src = productThumbnail;
      else useFallback();
    }

    demoCount.textContent = rows.length + ' demo tersedia';
    if (!rows.length) {
      empty('Belum ada demo aktif untuk produk ini.');
      return;
    }
    rows.forEach((demo, index) => demoList.append(createDemoCard(demo, index)));
  }

  load().catch((err) => {
    console.error('ADA detail page error:', err);
    empty('Terjadi kendala saat memuat halaman. Silakan muat ulang.');
    if (message) {
      message.hidden = false;
      message.textContent = 'Jika masalah berlanjut, periksa koneksi Supabase dan Console browser.';
    }
  });
})();