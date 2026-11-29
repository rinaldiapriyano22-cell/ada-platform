/* ADA admin workspace. Every write is protected again by Supabase RLS. */
(function () {
  'use strict';
  const db = window.adaSupabase;
  const $ = (id) => document.getElementById(id);
  const loginPanel = $('loginPanel');
  const dashboardPanel = $('dashboardPanel');
  let products = [];
  let categories = [];
  let demos = [];

  function message(id, value, error = false) {
    const node = $(id);
    if (!node) return;
    node.textContent = value || '';
    node.style.color = error ? '#b42318' : '';
  }
  function slugify(value) {
    return String(value || '').toLowerCase().trim()
      .normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }
  function setSignedIn(user) {
    loginPanel.hidden = true;
    dashboardPanel.hidden = false;
    $('adminIdentity').textContent = user.email || 'Admin';
  }
  function setSignedOut() {
    dashboardPanel.hidden = true;
    loginPanel.hidden = false;
    $('loginForm').reset();
  }
  async function verifyAdmin(user) {
    const { data, error } = await db.from('profiles').select('role,full_name').eq('id', user.id).maybeSingle();
    if (error) throw error;
    if (!data || data.role !== 'admin') throw new Error('Akun berhasil login tetapi belum memiliki role admin.');
    $('adminIdentity').textContent = data.full_name || user.email || 'Admin';
  }
  async function refreshData() {
    const [categoryResult, productResult, demoResult] = await Promise.all([
      db.from('categories').select('*').order('sort_order'),
      db.from('products').select('*,categories(name)').order('sort_order'),
      db.from('product_demos').select('*,products(name)').order('sort_order')
    ]);
    if (categoryResult.error) throw categoryResult.error;
    if (productResult.error) throw productResult.error;
    if (demoResult.error) throw demoResult.error;
    categories = categoryResult.data || [];
    products = productResult.data || [];
    demos = demoResult.data || [];
    renderData();
  }
  function renderData() {
    $('totalProducts').textContent = String(products.length);
    $('publishedProducts').textContent = String(products.filter((p) => p.status === 'published').length);
    $('totalCategories').textContent = String(categories.length);
    const categorySelect = $('productCategory');
    const demoProduct = $('demoProduct');
    categorySelect.replaceChildren(new Option('Tanpa kategori', ''));
    categories.forEach((category) => categorySelect.add(new Option(category.name, category.id)));
    demoProduct.replaceChildren();
    products.forEach((product) => demoProduct.add(new Option(product.name, product.id)));
    const rows = $('adminProductRows');
    rows.replaceChildren();
    products.forEach((product) => {
      const tr = document.createElement('tr');
      const title = document.createElement('td'); title.textContent = product.name;
      const category = document.createElement('td'); category.textContent = product.categories?.name || '-';
      const status = document.createElement('td'); status.textContent = product.status;
      const actions = document.createElement('td');
      const edit = document.createElement('button'); edit.type='button'; edit.textContent='Edit'; edit.addEventListener('click',()=>editProduct(product));
      const remove = document.createElement('button'); remove.type='button'; remove.textContent='Hapus'; remove.addEventListener('click',()=>deleteProduct(product));
      actions.append(edit, document.createTextNode(' '), remove);
      tr.append(title,category,status,actions); rows.appendChild(tr);
    });
    const categoryList = $('categoryList'); categoryList.replaceChildren();
    categories.forEach((category) => {
      const row = document.createElement('p');
      const name = document.createElement('span'); name.textContent = category.name + ' ';
      const toggle = document.createElement('button'); toggle.type='button';
      toggle.textContent = category.is_active ? 'Nonaktifkan' : 'Aktifkan';
      toggle.addEventListener('click', async () => {
        const { error } = await db.from('categories').update({is_active:!category.is_active}).eq('id',category.id);
        if(error) return message('categoryMessage',error.message,true);
        await refreshData();
      });
      row.append(name,toggle); categoryList.appendChild(row);
    });
    const demoRows = $('demoRows'); demoRows.replaceChildren();
    demos.forEach((demo) => {
      const row = document.createElement('p');
      row.textContent = (demo.products?.name || 'Produk') + ' — ' + demo.demo_name + ' ';
      const toggle = document.createElement('button'); toggle.type='button';
      toggle.textContent = demo.is_active ? 'Nonaktifkan' : 'Aktifkan';
      toggle.addEventListener('click',async()=>{
        const {error}=await db.from('product_demos').update({is_active:!demo.is_active}).eq('id',demo.id);
        if(error) return message('demoMessage',error.message,true);
        await refreshData();
      });
      const remove=document.createElement('button');remove.type='button';remove.textContent='Hapus';
      remove.addEventListener('click',async()=>{
        if(!window.confirm('Hapus demo ini?'))return;
        const {error}=await db.from('product_demos').delete().eq('id',demo.id);
        if(error)return message('demoMessage',error.message,true);
        await refreshData();
      });
      row.append(toggle,document.createTextNode(' '),remove);demoRows.appendChild(row);
    });
  }
  function editProduct(product) {
    $('productId').value = product.id;
    $('productNameInput').value = product.name || '';
    $('productSlug').value = product.slug || '';
    $('productCategory').value = product.category_id || '';
    $('productShort').value = product.short_description || '';
    $('productDescriptionInput').value = product.description || '';
    $('productThumbnail').value = product.thumbnail_url || '';
    $('productStatus').value = product.status || 'draft';
    $('productFeatured').checked = !!product.is_featured;
    window.scrollTo({top:$('productForm').getBoundingClientRect().top+window.scrollY-30,behavior:'smooth'});
  }
  function resetProductForm() { $('productForm').reset(); $('productId').value=''; }
  async function deleteProduct(product) {
    if (!window.confirm('Hapus produk ' + product.name + ' beserta semua demonya?')) return;
    const { error } = await db.from('products').delete().eq('id', product.id);
    if (error) return message('productMessage', error.message, true);
    await refreshData();
  }
  async function onLogin(event) {
    event.preventDefault();
    if (!db) return message('loginMessage','Supabase belum siap. Muat ulang halaman.',true);
    message('loginMessage','Memeriksa akun...');
    const { data, error } = await db.auth.signInWithPassword({email:$('email').value.trim(),password:$('password').value});
    if (error) return message('loginMessage',error.message,true);
    try {
      await verifyAdmin(data.user);
      setSignedIn(data.user);
      await refreshData();
    } catch (err) {
      await db.auth.signOut();
      setSignedOut();
      message('loginMessage',err.message,true);
    }
  }
  async function init() {
    if (!db) return message('loginMessage','Koneksi Supabase tidak tersedia.',true);
    $('loginForm').addEventListener('submit',onLogin);
    $('logoutButton').addEventListener('click',async()=>{await db.auth.signOut();setSignedOut();});
    $('resetProduct').addEventListener('click',resetProductForm);
    $('productNameInput').addEventListener('input',()=>{if(!$('productId').value)$('productSlug').value=slugify($('productNameInput').value);});
    $('categoryName').addEventListener('input',()=>$('categorySlug').value=slugify($('categoryName').value));
    $('productForm').addEventListener('submit',async(event)=>{
      event.preventDefault();
      const id=$('productId').value;
      const payload={name:$('productNameInput').value.trim(),slug:$('productSlug').value.trim(),category_id:$('productCategory').value||null,short_description:$('productShort').value.trim()||null,description:$('productDescriptionInput').value.trim()||null,thumbnail_url:$('productThumbnail').value.trim()||null,status:$('productStatus').value,is_featured:$('productFeatured').checked,updated_at:new Date().toISOString()};
      const {error}=id?await db.from('products').update(payload).eq('id',id):await db.from('products').insert(payload);
      if(error)return message('productMessage',error.message,true);
      message('productMessage','Produk berhasil disimpan.');resetProductForm();await refreshData();
    });
    $('categoryForm').addEventListener('submit',async(event)=>{
      event.preventDefault();
      const payload={name:$('categoryName').value.trim(),slug:$('categorySlug').value.trim()};
      const {error}=await db.from('categories').insert(payload);
      if(error)return message('categoryMessage',error.message,true);
      $('categoryForm').reset();message('categoryMessage','Kategori berhasil ditambahkan.');await refreshData();
    });
    $('demoForm').addEventListener('submit',async(event)=>{
      event.preventDefault();
      const url=new URL($('demoUrl').value);
      if(!['http:','https:'].includes(url.protocol))return message('demoMessage','URL demo harus menggunakan HTTP atau HTTPS.',true);
      const payload={product_id:$('demoProduct').value,demo_name:$('demoName').value.trim(),demo_url:url.href,description:$('demoDescription').value.trim()||null};
      const {error}=await db.from('product_demos').insert(payload);
      if(error)return message('demoMessage',error.message,true);
      $('demoForm').reset();message('demoMessage','Demo berhasil ditambahkan.');await refreshData();
    });
    const {data:{session}}=await db.auth.getSession();
    if(session?.user){
      try{await verifyAdmin(session.user);setSignedIn(session.user);await refreshData();}
      catch(_){await db.auth.signOut();setSignedOut();}
    }
    db.auth.onAuthStateChange((event,sessionNow)=>{
      if(event==='SIGNED_OUT'||!sessionNow){setSignedOut();}
    });
  }
  init().catch((error)=>message('loginMessage',error.message,true));
})();
