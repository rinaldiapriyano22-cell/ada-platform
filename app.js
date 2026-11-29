/* ADA public showroom: preserve approved carousel design, hydrate product data safely. */
(function () {
  'use strict';

  const menu = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav');
  if (menu && nav) {
    menu.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      menu.setAttribute('aria-expanded', String(open));
    });
  }

  const stage = document.querySelector('#productCarousel');
  const cards = () => [...document.querySelectorAll('.showcase-card:not([hidden])')];
  let active = 0;

  function renderCarousel() {
    const list = cards();
    if (!list.length) return;
    active = (active + list.length) % list.length;
    list.forEach((card, index) => {
      let offset = index - active;
      const count = list.length;
      if (offset > count / 2) offset -= count;
      if (offset < -count / 2) offset += count;
      card.style.setProperty('--offset', offset);
      card.classList.toggle('is-active', offset === 0);
      card.style.zIndex = String(20 - Math.abs(offset));
      card.setAttribute('aria-hidden', String(Math.abs(offset) > 1));
    });
  }

  document.querySelector('#prevProduct')?.addEventListener('click', () => {
    active -= 1;
    renderCarousel();
  });
  document.querySelector('#nextProduct')?.addEventListener('click', () => {
    active += 1;
    renderCarousel();
  });
  document.querySelectorAll('.filter').forEach((button) => {
    button.addEventListener('click', () => {
      document.querySelectorAll('.filter').forEach((item) => item.classList.remove('active'));
      button.classList.add('active');
      const filter = button.dataset.filter;
      document.querySelectorAll('.showcase-card').forEach((card) => {
        card.hidden = !(filter === 'Semua' || card.dataset.category === filter);
      });
      active = 0;
      renderCarousel();
    });
  });
  document.querySelectorAll('.showcase-card').forEach((card) => {
    card.addEventListener('click', (event) => {
      if (event.target.closest('a')) return;
      const list = cards();
      active = list.indexOf(card);
      renderCarousel();
    });
  });
  let startX = 0;
  if (stage) {
    stage.addEventListener('touchstart', (event) => {
      startX = event.changedTouches[0].screenX;
    }, { passive: true });
    stage.addEventListener('touchend', (event) => {
      const delta = event.changedTouches[0].screenX - startX;
      if (Math.abs(delta) > 35) {
        active += delta < 0 ? 1 : -1;
        renderCarousel();
      }
    }, { passive: true });
  }

  function safeText(value, fallback = '') {
    return typeof value === 'string' && value.trim() ? value.trim() : fallback;
  }

  function slugify(value) {
    return String(value || '').toLowerCase().trim()
      .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }

  function makeCard(product) {
    const article = document.createElement('article');
    article.className = 'showcase-card';
    article.dataset.category = safeText(product.category_name, 'Lainnya');
    article.dataset.productId = product.id;

    const screen = document.createElement('div');
    screen.className = 'product-screen business-screen';
    if (product.thumbnail_url) {
      const image = document.createElement('img');
      image.src = product.thumbnail_url;
      image.alt = safeText(product.name, 'Gambar produk');
      image.loading = 'lazy';
      image.style.cssText = 'width:100%;height:100%;object-fit:cover';
      image.onerror = () => { image.remove(); };
      screen.appendChild(image);
    } else {
      const label = document.createElement('span');
      label.className = 'screen-label';
      label.textContent = safeText(product.category_name, 'PRODUK DIGITAL').toUpperCase();
      const preview = document.createElement('div');
      preview.className = 'business-preview';
      const heading = document.createElement('div');
      heading.className = 'business-head';
      preview.appendChild(heading);
      const stats = document.createElement('div');
      stats.className = 'business-stat';
      for (let i = 0; i < 3; i += 1) stats.appendChild(document.createElement('i'));
      preview.append(label, stats, document.createElement('div'));
      preview.prepend(heading);
      screen.append(label, preview);
    }

    const info = document.createElement('div');
    info.className = 'showcase-info';
    const kicker = document.createElement('div');
    kicker.className = 'product-kicker';
    const category = document.createElement('span');
    category.textContent = safeText(product.category_name, 'PRODUK').toUpperCase();
    const type = document.createElement('span');
    type.textContent = safeText(product.product_type, 'WEB APP');
    kicker.append(category, type);

    const title = document.createElement('h3');
    title.textContent = safeText(product.name, 'Produk ADA');
    const description = document.createElement('p');
    description.textContent = safeText(product.short_description, 'Solusi digital dari ADA.');
    const actions = document.createElement('div');
    actions.className = 'product-actions';
    const link = document.createElement('a');
    link.className = 'btn btn-card';
    link.href = 'detail.html?product=' + encodeURIComponent(safeText(product.slug, slugify(product.name)));
    link.textContent = 'Detail & Demo ↗';
    const status = document.createElement('span');
    status.className = 'product-status';
    status.textContent = product.is_featured ? 'UNGGULAN' : 'PRODUK';
    actions.append(link, status);
    info.append(kicker, title, description, actions);
    article.append(screen, info);
    return article;
  }

  function renderCategories(categories) {
    const row = document.querySelector('.category-row');
    if (!row || !Array.isArray(categories) || !categories.length) return;
    const allButton = row.querySelector('[data-filter="Semua"]');
    row.replaceChildren();
    if (allButton) row.appendChild(allButton);
    categories.forEach((category) => {
      const button = document.createElement('button');
      button.className = 'filter';
      button.dataset.filter = category.name;
      button.textContent = category.name;
      button.addEventListener('click', () => {
        row.querySelectorAll('.filter').forEach((item) => item.classList.remove('active'));
        button.classList.add('active');
        document.querySelectorAll('.showcase-card').forEach((card) => {
          card.hidden = !(card.dataset.category === category.name);
        });
        active = 0;
        renderCarousel();
      });
      row.appendChild(button);
    });
    if (allButton) {
      allButton.addEventListener('click', () => {
        row.querySelectorAll('.filter').forEach((item) => item.classList.remove('active'));
        allButton.classList.add('active');
        document.querySelectorAll('.showcase-card').forEach((card) => { card.hidden = false; });
        active = 0;
        renderCarousel();
      });
    }
  }

  async function loadShowroom() {
    const db = window.adaSupabase;
    const stageNode = document.querySelector('#productCarousel');
    if (!db || !stageNode) {
      renderCarousel();
      return;
    }
    try {
      const [{ data: categories, error: categoryError }, { data: products, error: productError }] = await Promise.all([
        db.from('categories').select('id,name,slug,sort_order').eq('is_active', true).order('sort_order'),
        db.from('products').select('id,category_id,name,slug,short_description,description,thumbnail_url,is_featured,sort_order,categories(name)')
          .eq('status', 'published').order('sort_order')
      ]);
      if (categoryError) throw categoryError;
      if (productError) throw productError;
      if (Array.isArray(categories) && categories.length) renderCategories(categories);
      if (Array.isArray(products)) {
        const rows = products.map((product) => ({
          ...product,
          category_name: product.categories?.name || 'Lainnya'
        }));
        if (rows.length) {
          stageNode.querySelectorAll('.showcase-card').forEach((card) => card.remove());
          const previous = stageNode.querySelector('#prevProduct');
          rows.forEach((product) => stageNode.appendChild(makeCard(product)));
          if (previous) stageNode.prepend(previous);
          const next = stageNode.querySelector('#nextProduct');
          if (next) stageNode.appendChild(next);
        }
      }
      renderCarousel();
    } catch (error) {
      console.error('[ADA] Gagal memuat katalog Supabase. Menampilkan katalog bawaan.', error);
      renderCarousel();
    }
  }

  renderCarousel();
  loadShowroom();
})();
