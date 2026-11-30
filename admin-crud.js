// ADA Admin CRUD — uses only verified public table columns.
(function(){
'use strict';
const client=window.adaSupabase, section=document.body.dataset.adminSection;
if(!client||!section)return;
const $=id=>document.getElementById(id);
const config={
 applications:{table:'products',title:'Aplikasi',select:'id,category_id,name,slug,short_description,description,thumbnail_url,status,is_featured,sort_order,created_at,updated_at',fields:[
  ['name','Nama aplikasi','text',true],['slug','Slug / URL pendek','text',true],['category_id','Kategori','category',false],['short_description','Deskripsi singkat','textarea',false],['description','Deskripsi lengkap','textarea',false],['thumbnail_url','URL thumbnail','url',false],['status','Status','select',true,['draft','published']],['is_featured','Tampilkan sebagai unggulan','checkbox',false],['sort_order','Urutan tampil','number',false]
 ],columns:[['name','Nama aplikasi'],['category','Kategori'],['status','Status'],['is_featured','Unggulan']]},
 categories:{table:'categories',title:'Kategori',select:'id,name,slug,description,sort_order,is_active,created_at',fields:[
  ['name','Nama kategori','text',true],['slug','Slug','text',true],['description','Deskripsi','textarea',false],['sort_order','Urutan tampil','number',false],['is_active','Kategori aktif','checkbox',false]
 ],columns:[['name','Nama kategori'],['slug','Slug'],['is_active','Status'],['sort_order','Urutan']]},
 demos:{table:'product_demos',title:'Demo aplikasi',select:'id,product_id,demo_name,demo_url,description,platform_type,preview_image_url,sort_order,is_active,created_at',fields:[
  ['product_id','Aplikasi','product',true],['demo_name','Nama demo','text',true],['platform_type','Jenis platform','select',true,['web','desktop','mobile_web','android']],['demo_url','URL demo','url',true],['preview_image_url','URL screenshot / preview','url',false],['description','Deskripsi','textarea',false],['sort_order','Urutan tampil','number',false],['is_active','Demo aktif','checkbox',false]
 ],columns:[['demo_name','Nama demo'],['product','Aplikasi'],['platform_type','Platform'],['preview_image_url','Preview'],['demo_url','URL demo'],['is_active','Status']]}
};
const cfg=config[section];let rows=[],categories=[],products=[],editing=null;
const message=(txt,error=false)=>{const n=$('crudMessage');n.textContent=txt;n.className='admin-crud-message '+(error?'is-error':'is-success');};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function loadRelations(){
 if(section==='applications'||section==='demos'){
  const {data,error}=await client.from('categories').select('id,name').order('sort_order').order('name');
  if(error)throw error;categories=data||[];
 }
 if(section==='demos'||section==='applications'){
  const {data,error}=await client.from('products').select('id,name').order('name');
  if(error)throw error;products=data||[];
 }
}
function relationName(id,list){return list.find(x=>x.id===id)?.name||'—'}
function render(){
 const term=$('searchRecords').value.trim().toLowerCase();
 const filtered=rows.filter(r=>JSON.stringify(r).toLowerCase().includes(term));
 $('recordCount').textContent=filtered.length+' data';
 $('tableHead').innerHTML='<tr>'+cfg.columns.map(c=>'<th>'+c[1]+'</th>').join('')+'<th>Tindakan</th></tr>';
 $('tableBody').innerHTML=filtered.length?filtered.map(r=>'<tr>'+cfg.columns.map(([key])=>{
 let val=r[key];
 if(key==='category')val=relationName(r.category_id,categories);
 if(key==='product')val=relationName(r.product_id,products);
 if(key==='is_active'||key==='is_featured')val=val?'Aktif':'Tidak';
 if(key==='status')val=val==='published'?'Published':'Draft';
 if(key==='demo_url')val='<a class="admin-row-link" href="'+esc(r.demo_url)+'" target="_blank" rel="noopener">Buka demo ↗</a>';
 if(key==='preview_image_url')val=r.preview_image_url?'<a class="admin-row-link" href="'+esc(r.preview_image_url)+'" target="_blank" rel="noopener">Lihat gambar ↗</a>':'—';
 if(key==='platform_type')val=({web:'Web Application',desktop:'Desktop Application',mobile_web:'Mobile Web',android:'Android Application'})[val]||val;
 return '<td>'+(key==='demo_url'||key==='preview_image_url'?val:esc(val??'—'))+'</td>';
 }).join('')+'<td><div class="admin-row-actions"><button type="button" data-edit="'+r.id+'">Edit</button><button type="button" data-delete="'+r.id+'" class="danger">Hapus</button></div></td></tr>').join(''):'<tr><td colspan="'+(cfg.columns.length+1)+'" class="admin-empty">Belum ada data. Gunakan tombol Tambah untuk membuat data pertama.</td></tr>';
}
function fieldMarkup(f,value){
 const [key,label,type,required,options]=f;const req=required?'required':'';
 if(type==='textarea')return '<label class="admin-field admin-field-wide">'+label+'<textarea name="'+key+'" '+req+' rows="3">'+esc(value??'')+'</textarea></label>';
 if(type==='checkbox')return '<label class="admin-field admin-check"><input type="checkbox" name="'+key+'" '+(value?'checked':'')+'> '+label+'</label>';
 if(type==='select'){const labels={web:'Web Application',desktop:'Desktop Application',mobile_web:'Mobile Web',android:'Android Application'};return '<label class="admin-field">'+label+'<select name="'+key+'" '+req+'>'+options.map(o=>'<option value="'+o+'" '+(value===o?'selected':'')+'>'+(labels[o]||o)+'</option>').join('')+'</select></label>';}
 if(type==='category'||type==='product'){const list=type==='category'?categories:products;const prop=type==='category'?'id':'id';return '<label class="admin-field">'+label+'<select name="'+key+'" '+req+'><option value="">Pilih '+label.toLowerCase()+'</option>'+list.map(o=>'<option value="'+o[prop]+'" '+(value===o[prop]?'selected':'')+'>'+esc(o.name)+'</option>').join('')+'</select></label>';}
 return '<label class="admin-field">'+label+'<input name="'+key+'" type="'+(type==='number'?'number':type)+'" value="'+esc(value??(type==='number'?0:''))+'" '+req+'></label>';
}
function openModal(record){
 editing=record||null;$('modalTitle').textContent=(record?'Edit ':'Tambah ')+cfg.title;
 $('formError').textContent='';$('formFields').innerHTML=cfg.fields.map(f=>fieldMarkup(f,record?record[f[0]]:f[0]==='status'?'draft':f[0]==='is_active'?true:f[0]==='is_featured'?false:f[0]==='sort_order'?0:null)).join('');
 $('recordModal').hidden=false;
}
function closeModal(){$('recordModal').hidden=true;editing=null;}
async function refresh(){
 try{
  await loadRelations();
  const {data,error}=await client.from(cfg.table).select(cfg.select).order('sort_order',{ascending:true}).order('created_at',{ascending:false});
  if(error)throw error;rows=data||[];render();
 }catch(e){message('Gagal memuat data: '+e.message,true);$('tableBody').innerHTML='<tr><td colspan="6">Periksa koneksi dan kebijakan RLS Supabase.</td></tr>';}
}
$('addRecord').addEventListener('click',()=>openModal());
$('closeModal').addEventListener('click',closeModal);
document.querySelectorAll('[data-close-modal]').forEach(n=>n.addEventListener('click',closeModal));
$('searchRecords').addEventListener('input',render);
$('tableBody').addEventListener('click',async e=>{
 const edit=e.target.closest('[data-edit]'),del=e.target.closest('[data-delete]');
 if(edit){openModal(rows.find(r=>r.id===edit.dataset.edit));return;}
 if(del){const row=rows.find(r=>r.id===del.dataset.delete);if(!row||!confirm('Hapus data ini? Tindakan ini tidak dapat dibatalkan.'))return;
  const {error}=await client.from(cfg.table).delete().eq('id',row.id);if(error)message('Gagal menghapus: '+error.message,true);else{message('Data berhasil dihapus.');await refresh();}
 }
});
$('recordForm').addEventListener('submit',async e=>{
 e.preventDefault();$('formError').textContent='';const form=new FormData(e.currentTarget),payload={};
 for(const f of cfg.fields){const [key,,type]=f;if(type==='checkbox')payload[key]=e.currentTarget.elements[key].checked;else{const raw=form.get(key);payload[key]=type==='number'?(raw===''?0:Number(raw)):(raw===''?null:String(raw).trim());}}
 if(section==='applications'&&payload.category_id==='')payload.category_id=null;
 try{
  const query=editing?client.from(cfg.table).update(payload).eq('id',editing.id):client.from(cfg.table).insert(payload);
  const {error}=await query;if(error)throw error;
  closeModal();message(editing?'Perubahan berhasil disimpan.':'Data baru berhasil ditambahkan.');await refresh();
 }catch(err){$('formError').textContent=err.message||'Tidak dapat menyimpan data.';}
});
refresh();
})();