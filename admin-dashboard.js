// ADA Admin Dashboard — live Supabase overview
(function () {
  'use strict';
  const client = window.adaSupabase;
  if (!client) return;

  const $ = (selector) => document.querySelector(selector);
  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
  const setStat = (name, value) => {
    const node = document.querySelector('[data-stat="' + name + '"]');
    if (node) node.textContent = String(value).padStart(2, '0');
  };
  const state = $('[data-dashboard-state]');

  async function loadDashboard() {
    try {
      const [productsResult, categoriesResult, demosResult] = await Promise.all([
        client.from('products').select('id,category_id,name,short_description,status').order('created_at', { ascending: false }),
        client.from('categories').select('id,name,is_active').order('sort_order', { ascending: true }).order('name'),
        client.from('product_demos').select('id')
      ]);
      const failed = [productsResult, categoriesResult, demosResult].find((result) => result.error);
      if (failed) throw failed.error;

      const products = productsResult.data || [];
      const categories = categoriesResult.data || [];
      const demos = demosResult.data || [];
      const published = products.filter((item) => item.status === 'published').length;
      const drafts = products.filter((item) => item.status === 'draft').length;

      setStat('total-products', products.length);
      setStat('published-products', published);
      setStat('draft-products', drafts);
      setStat('total-categories', categories.length);

      const tbody = $('#dashboardProducts');
      if (tbody) {
        tbody.innerHTML = products.length ? products.map((product) => {
          const category = categories.find((item) => item.id === product.category_id);
          const isPublished = product.status === 'published';
          return '<tr>' +
            '<td><div class="admin-product"><span class="admin-product-icon pink">' + esc((product.name || 'A').slice(0, 2).toUpperCase()) + '</span><span><strong>' + esc(product.name) + '</strong><small>' + esc(product.short_description || 'Belum ada deskripsi singkat') + '</small></span></div></td>' +
            '<td>' + esc(category ? category.name : '—') + '</td>' +
            '<td><span class="admin-muted">—</span></td>' +
            '<td><span class="admin-badge ' + (isPublished ? 'published' : 'draft') + '">' + (isPublished ? 'Published' : esc(product.status || 'Draft')) + '</span></td>' +
            '<td>' + (isPublished ? '<a class="admin-row-link" href="detail.html">Lihat detail ↗</a>' : '<span class="admin-muted">Belum tersedia</span>') + '</td>' +
            '</tr>';
        }).join('') : '<tr><td colspan="5" class="admin-empty">Belum ada aplikasi di database. Tambahkan melalui menu Aplikasi.</td></tr>';
      }

      const categoryBox = $('#dashboardCategories');
      if (categoryBox) {
        categoryBox.innerHTML = categories.length ? categories.map((category) => {
          const count = products.filter((product) => product.category_id === category.id).length;
          return '<span>' + esc(category.name) + ' <b>' + String(count).padStart(2, '0') + '</b></span>';
        }).join('') : '<span>Belum ada kategori</span>';
      }
      if (state) state.textContent = 'DATA SUPABASE';
      const note = document.querySelector('.admin-note-foot');
      if (note) note.innerHTML = '<span class="admin-status-dot"></span> Data Supabase berhasil dimuat · ' + demos.length + ' demo tersimpan';
    } catch (error) {
      console.error('ADA dashboard data error:', error);
      if (state) state.textContent = 'GAGAL MEMUAT';
      const tbody = $('#dashboardProducts');
      if (tbody) tbody.innerHTML = '<tr><td colspan="5" class="admin-empty">Data belum dapat dimuat: ' + esc(error.message || 'Periksa koneksi Supabase dan izin RLS.') + '</td></tr>';
      const categoryBox = $('#dashboardCategories');
      if (categoryBox) categoryBox.innerHTML = '<span>Kategori belum dapat dimuat</span>';
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', loadDashboard);
  else loadDashboard();
})();