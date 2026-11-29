/* ADA public product detail, backed by Supabase RLS-protected read policies. */
(function () {
  'use strict';
  const nameNode = document.querySelector('#productName');
  const descriptionNode = document.querySelector('#productDescription');
  const demoList = document.querySelector('#demoList');
  const notice = document.querySelector('#detailNotice');
  const params = new URLSearchParams(window.location.search);
  const slug = params.get('product');

  function text(value, fallback = '') {
    return typeof value === 'string' && value.trim() ? value.trim() : fallback;
  }
  function showError(message) {
    if (nameNode) nameNode.textContent = 'Produk belum tersedia';
    if (descriptionNode) descriptionNode.textContent = message;
    if (demoList) demoList.replaceChildren();
  }
  function addDemo(demo) {
    const article = document.createElement('article');
    article.className = 'demo-item';
    const heading = document.createElement('h3');
    heading.textContent = text(demo.demo_name, 'Demo aplikasi');
    const paragraph = document.createElement('p');
    paragraph.textContent = text(demo.description, 'Lihat contoh penggunaan aplikasi.');
    const link = document.createElement('a');
    link.href = demo.demo_url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = 'Buka Demo ↗';
    article.append(heading, paragraph, link);
    return article;
  }

  async function loadDetail() {
    if (!slug) {
      showError('Tautan produk tidak menyertakan slug.');
      return;
    }
    if (!window.adaSupabase) {
      showError('Koneksi layanan data belum siap. Coba muat ulang halaman.');
      return;
    }
    try {
      const { data: product, error } = await window.adaSupabase.from('products')
        .select('id,name,short_description,description,thumbnail_url,slug')
        .eq('slug', slug).eq('status', 'published').maybeSingle();
      if (error) throw error;
      if (!product) {
        showError('Produk tidak ditemukan atau belum dipublikasikan.');
        return;
      }
      nameNode.textContent = text(product.name, 'Produk ADA');
      descriptionNode.textContent = text(product.description, text(product.short_description, 'Informasi produk ADA.'));
      const contact = document.querySelector('#contactProduct');
      if (contact) {
        contact.href = 'mailto:hello@ada.example?subject=' + encodeURIComponent('Tanya Produk: ' + product.name);
      }
      const preview = document.querySelector('#detailPreview');
      if (preview && product.thumbnail_url) {
        const image = document.createElement('img');
        image.src = product.thumbnail_url;
        image.alt = text(product.name, 'Gambar produk');
        image.style.cssText = 'width:100%;height:100%;object-fit:cover;border-radius:18px';
        preview.replaceChildren(image);
      }
      const { data: demos, error: demoError } = await window.adaSupabase.from('product_demos')
        .select('id,demo_name,demo_url,description,sort_order')
        .eq('product_id', product.id).eq('is_active', true).order('sort_order');
      if (demoError) throw demoError;
      demoList.replaceChildren();
      if (!demos || !demos.length) {
        const empty = document.createElement('p');
        empty.className = 'notice';
        empty.textContent = 'Demo untuk produk ini belum tersedia.';
        demoList.appendChild(empty);
      } else {
        demos.forEach((demo) => {
          try {
            const url = new URL(demo.demo_url);
            if (!['http:', 'https:'].includes(url.protocol)) return;
            demoList.appendChild(addDemo({ ...demo, demo_url: url.href }));
          } catch (_) { /* Do not render invalid demo URLs. */ }
        });
      }
      if (notice) notice.hidden = true;
    } catch (error) {
      console.error('[ADA] Gagal memuat detail produk.', error);
      showError('Detail produk belum dapat dimuat. Periksa koneksi database atau coba lagi.');
    }
  }
  loadDetail();
})();
