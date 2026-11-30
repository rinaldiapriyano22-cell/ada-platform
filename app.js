const menu=document.querySelector('.menu-toggle'),nav=document.querySelector('.nav');
if(menu&&nav){menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));});}
const stage=document.querySelector('#productCarousel');
const cards=()=>[...document.querySelectorAll('.showcase-card:not([hidden])')];
let active=0;
function renderCarousel(){const list=cards();if(!list.length)return;active=(active+list.length)%list.length;list.forEach((card,i)=>{let offset=i-active;const n=list.length;if(offset>n/2)offset-=n;if(offset< -n/2)offset+=n;card.style.setProperty('--offset',offset);card.classList.toggle('is-active',offset===0);card.style.zIndex=String(20-Math.abs(offset));card.setAttribute('aria-hidden',String(Math.abs(offset)>1));});}
document.querySelector('#prevProduct')?.addEventListener('click',()=>{active--;renderCarousel();});
document.querySelector('#nextProduct')?.addEventListener('click',()=>{active++;renderCarousel();});
document.querySelectorAll('.filter').forEach(btn=>btn.addEventListener('click',()=>{document.querySelectorAll('.filter').forEach(x=>x.classList.remove('active'));btn.classList.add('active');const f=btn.dataset.filter;document.querySelectorAll('.showcase-card').forEach(c=>c.hidden=!(f==='Semua'||c.dataset.category===f));active=0;renderCarousel();}));
document.querySelectorAll('.showcase-card').forEach(card=>card.addEventListener('click',e=>{if(e.target.closest('a'))return;const list=cards();active=list.indexOf(card);renderCarousel();}));
let startX=0;if(stage){stage.addEventListener('touchstart',e=>startX=e.changedTouches[0].screenX,{passive:true});stage.addEventListener('touchend',e=>{const dx=e.changedTouches[0].screenX-startX;if(Math.abs(dx)>35){active+=dx<0?1:-1;renderCarousel();}},{passive:true});}
renderCarousel();
async function loadCatalogThumbnails(){
  const db=window.adaSupabase;
  if(!db)return;
  const images=[...document.querySelectorAll('[data-product-thumbnail]')];
  for(const img of images){
    const slug=img.dataset.productThumbnail;
    if(!slug)continue;
    try{
      const {data,error}=await db.from('products').select('thumbnail_url').eq('slug',slug).maybeSingle();
      if(error)throw error;
      const url=data?.thumbnail_url;
      if(url){
        const parsed=new URL(url,location.href);
        if(!['https:','http:'].includes(parsed.protocol))continue;
        img.onload=()=>{img.hidden=false;};
        img.onerror=()=>{img.hidden=true;};
        img.src=parsed.href;
      }
    }catch(error){console.error('ADA catalog thumbnail:',error);}
  }
}
loadCatalogThumbnails();
