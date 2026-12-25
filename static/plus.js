'use strict';
// امکانات و بهبودهای ظاهری؛ روی store.js سوار می‌شود
const outOf=(p,s)=>p.stock<1||(Object.keys(p.sizestock||{}).length>0&&!p.sizestock[s]);

// علاقه‌مندی: قلب پر و خالی
actions.like=(v,b)=>{const i=+v,on=!fav.includes(i);fav=on?[...fav,i]:fav.filter(x=>x!==i);save();
  $$(`[data-a=like][data-v="${i}"]`).forEach(x=>{x.textContent=on?'♥':'♡';x.setAttribute('aria-pressed',on)});
  toast(on?'به علاقه‌مندی‌ها اضافه شد':'از علاقه‌مندی‌ها حذف شد')};

// خرید سریع از روی کارت
actions.quick=v=>{const p=P[v];
  if(p.colors.length>1){location.hash='#/p/'+p.i;return}
  modal(`<h3>${esc(p.n)}</h3>${price(p)}<p>سایز را انتخاب کنید تا به سبد اضافه شود</p><div class="qsizes">${p.sizes.map(s=>`<button data-a="quickadd" data-v="${p.i}" data-s="${esc(s)}" ${outOf(p,s)?'disabled':''}>${esc(s)}</button>`).join('')}</div><button class="link" data-a="sizer" data-v="${p.i}">سایزم را نمی‌دانم</button>`)};
actions.quickadd=(v,b)=>{const p=P[v];sel={s:b.dataset.s,col:p.colors[0]||'',q:1};
  if(addToCart(p)){$('#dlg').close();toast(p.n+' به سبد اضافه شد')}};

function enhance(){
  $$('#m .card:not([data-plus])').forEach(c=>{c.dataset.plus=1;
    const like=$('[data-a=like]',c);if(!like)return;const p=P[like.dataset.v];
    like.textContent=fav.includes(p.i)?'♥':'♡';
    if(p.stock>0)$('.thumb',c).insertAdjacentHTML('afterend',`<button class="quick" data-a="quick" data-v="${p.i}">افزودن سریع</button>`)});
  // بازدیدهای اخیر در صفحه اصلی
  if(/^#?\/?$/.test(location.hash)&&!$('#recent')){
    const l=seen.map(i=>P[i]).filter(Boolean).slice(0,4);
    if(l.length&&$('#m').children.length)$('#m').insertAdjacentHTML('beforeend',`<section class="w pad" id="recent"><h2>اخیراً دیده‌اید</h2>${grid(l)}</section>`)}
}

// تصویر خراب ← طرح برداری
addEventListener('error',e=>{const im=e.target;if(im.tagName!=='IMG'||!DB)return;
  const id=im.closest('.card')?.querySelector('[data-a=like]')?.dataset.v,c=id?cat(P[id].c):null;
  const t=document.createElement('template');t.innerHTML=art(c?.shape??0,c?.color||'#71558d',im.alt);
  im.replaceWith(t.content)},true);

addEventListener('DOMContentLoaded',()=>{
  new MutationObserver(enhance).observe($('#m'),{childList:true,subtree:true});
  const ic=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  document.body.insertAdjacentHTML('beforeend',`<nav class="tabbar" aria-label="ناوبری پایین">
  <a href="#/">${ic('M4 11 12 4l8 7v9h-5v-6H9v6H4z')}خانه</a>
  <a href="#/shop">${ic('M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z')}فروشگاه</a>
  <a href="#/wishlist">${ic('M20 9c0 5-8 10-8 10S4 14 4 9a4 4 0 0 1 8-2 4 4 0 0 1 8 2z')}علاقه‌مندی<b data-count="fav" hidden></b></a>
  <a href="#/cart">${ic('M5 8h14l-1 12H6zM9 8a3 3 0 0 1 6 0')}سبد<b data-count="cart" hidden></b></a></nav>
  <button class="totop" aria-label="برگشت به بالا" hidden>↑</button>`);
  const up=$('.totop');up.onclick=()=>scrollTo({top:0,behavior:'smooth'});
  addEventListener('scroll',()=>up.hidden=scrollY<600,{passive:true});
  const mark=()=>{$$('.tabbar a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')===(location.hash||'#/')));if(DB)badges()};
  addEventListener('hashchange',mark);setTimeout(mark,100);
});
