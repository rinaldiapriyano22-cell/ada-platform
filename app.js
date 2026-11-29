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