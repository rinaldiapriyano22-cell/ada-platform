(function(){
'use strict';
const client=window.adaSupabase;
const params=new URLSearchParams(location.search);
const slug=params.get('product');
const list=document.querySelector('.demo-list');
const status=document.querySelector('#demoStatus');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const labels={web:'Web Application',desktop:'Desktop Application',mobile_web:'Mobile Web',android:'Android Application'};
const frameClass={web:'device-browser',desktop:'device-monitor',mobile_web:'device-phone',android:'device-android'};
function card(d){
 const platform=d.platform_type||'web';
 const label=labels[platform]||'Application';
 const frame=frameClass[platform]||'device-browser';
 const image=d.preview_image_url?'<div class="demo-device '+frame+'"><div class="device-screen"><img src="'+esc(d.preview_image_url)+'" alt="Preview '+esc(d.demo_name)+'" loading="lazy"></div></div>':'<div class="demo-device '+frame+' demo-placeholder"><div class="device-screen"><span>Preview belum tersedia</span></div></div>';
 const href=esc(d.demo_url||'#');
 return '<article class="demo-card"><div class="demo-visual">'+image+'</div><div class="demo-meta"><span class="demo-platform">'+esc(label)+'</span><h3>'+esc(d.demo_name)+'</h3><p>'+esc(d.description||'Jelajahi pengalaman '+d.demo_name+'.')+'</p><a class="btn btn-card" href="'+href+'" target="_blank" rel="noopener">Buka Demo ↗</a></div></article>';
}
async function init(){
 if(!client){status.textContent='Koneksi database belum tersedia.';return;}
 if(!slug){status.textContent='Produk tidak ditemukan. Buka detail dari katalog.';list.innerHTML='';return;}
 try{
  const {data:product,error:pErr}=await client.from('products').select('id,name,description,short_description').eq('slug',slug).maybeSingle();
  if(pErr)throw pErr;
  if(!product){status.textContent='Produk tidak ditemukan.';list.innerHTML='';return;}
  document.querySelector('#productName').textContent=product.name;
  document.querySelector('#productDescription').textContent=product.description||product.short_description||'';
  const {data:demos,error:dErr}=await client.from('product_demos').select('id,demo_name,demo_url,description,platform_type,preview_image_url,sort_order').eq('product_id',product.id).eq('is_active',true).order('sort_order',{ascending:true});
  if(dErr)throw dErr;
  if(!demos?.length){status.textContent='Demo belum tersedia.';list.innerHTML='';return;}
  status.textContent=demos.length+' demo tersedia';
  list.innerHTML=demos.map(card).join('');
 }catch(err){console.error('ADA detail load error:',err);status.textContent='Demo belum dapat dimuat. Silakan coba beberapa saat lagi.';list.innerHTML='';}
}
init();
})();