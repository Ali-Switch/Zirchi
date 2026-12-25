'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fa=n=>Number(n).toLocaleString('fa-IR'),T=n=>fa(n)+' تومان';
const day=s=>s?new Date(s.replace(' ','T')+'Z').toLocaleDateString('fa-IR'):'';
const store={get(k,d=[]){try{return JSON.parse(localStorage.getItem('z_'+k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem('z_'+k,JSON.stringify(v))}catch(e){}}};
let DB,S,P={},cart=store.get('cart'),fav=store.get('fav'),seen=store.get('seen'),cmp=store.get('cmp'),ME=null,MY={orders:[],addresses:[],tickets:[],returns:[]};
const api=async(u,d)=>{
 if(window.ZIRCHI_PREVIEW){
  if(u==='/api/catalog')return window.ZIRCHI_DEMO_CATALOG;
  if(u==='/api/me')return {user:null,orders:[],addresses:[],tickets:[],returns:[]};
  if(u.startsWith('/api/reviews/'))return [];
  throw Error('این عملیات در نسخه پیش‌نمایش غیرفعال است؛ برای خرید واقعی از نسخه اصلی استفاده کنید.');
 }
 let r;try{r=await fetch(u,d&&{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)})}catch(e){throw Error('ارتباط با سرور برقرار نشد. اینترنت را بررسی کنید')}
 const j=await r.json().catch(()=>({}));if(!r.ok)throw Error(j.error||'خطا '+r.status);return j
};
const toast=m=>{const t=$('#toast');t.textContent=m;clearTimeout(t.t);t.t=setTimeout(()=>t.textContent='',3500)};
const cat=id=>DB.cats.find(c=>c.id==id)||{name:'',color:'#b9a2ff',shape:0,size_type:'letter'};
const pic=(p,src)=>{const chosen=src||p.imgs?.[0];if(chosen)return `<img src="${esc(chosen)}" alt="${esc(p.n)}" loading="lazy">`;const name=cat(p.c).name||'';const fallback=name.includes('جوراب')?'https://images.unsplash.com/photo-1585499583264-491df5142e83?auto=format&fit=crop&w=900&q=85':name.includes('مردانه')?'https://images.unsplash.com/photo-1561504599-f900052636b3?auto=format&fit=crop&w=900&q=85':name.includes('زیرپوش')?'https://images.unsplash.com/photo-1711516141938-cc5917435dcd?auto=format&fit=crop&w=900&q=85':'https://images.unsplash.com/photo-1566447172003-b861a3a44ae7?auto=format&fit=crop&w=900&q=85';return `<img src="${fallback}" alt="${esc(p.n)} — تصویر نمونه از دسته‌بندی" loading="lazy"><span class="image-sample-tag">تصویر نمونه</span>`};
const off=p=>p.old>p.pr?Math.round((1-p.pr/p.old)*100):0;
const price=p=>`<div class="price"><b>${T(p.pr)}</b>${off(p)?`<s>${fa(p.old)}</s>`:''}</div>`;
const stars=n=>`<span class="stars" aria-label="${fa(n)} از ۵">${'★'.repeat(Math.round(n))}${'☆'.repeat(5-Math.round(n))}</span>`;
const card=p=>`<article class="card" style="--c:${esc(cat(p.c).color)}"><a class="thumb" href="#/p/${p.i}">${pic(p)}${p.stock<1?'<span class="tag out">ناموجود</span>':off(p)?`<span class="tag">${fa(off(p))}٪ تخفیف</span>`:''}</a>
<button class="like" data-a="like" data-v="${p.i}" aria-pressed="${fav.includes(p.i)}" aria-label="علاقه‌مندی">${fav.includes(p.i)?'♡':'♡'}</button><h3><a href="#/p/${p.i}">${esc(p.n)}</a></h3>${p.reviews?`<div class="muted">${stars(p.rating)} (${fa(p.reviews)})</div>`:''}${price(p)}</article>`;
const grid=(l,empty='محصولی پیدا نشد. فیلترها را کم کنید.')=>l.length?`<div class="grid">${l.map(card).join('')}</div>`:`<p class="panel">${empty}</p>`;
const field=(n,l,o={})=>`<label class="${o.full?'full':''}">${l}<input name="${n}" type="${o.type||'text'}" value="${esc(o.value)}" ${o.req===false?'':'required'} ${o.attr||''}></label>`;
const area=(n,l,v='',req='')=>`<label class="full">${l}<textarea name="${n}" rows="3" ${req}>${esc(v)}</textarea></label>`;
const save=()=>{store.set('cart',cart);store.set('fav',fav);store.set('seen',seen);store.set('cmp',cmp);badges()};
const badges=()=>{
 const cartCount=cart.reduce((total,item)=>total+Math.max(0,Number(item.q)||0),0);
 const set=(selector,count,label)=>{
  document.querySelectorAll(selector).forEach(el=>{
   el.textContent=count>99?'۹۹+':fa(count);
   el.hidden=count===0;
   el.setAttribute('aria-label',count?label+'، '+fa(count):label);
   el.setAttribute('title',count?label+'، '+fa(count):label);
  });
 };
 set('[data-count=cart]',cartCount,'تعداد کالاهای سبد خرید');
 set('[data-count=fav]',fav.length,'تعداد علاقه‌مندی‌ها');
};
const modal=h=>{$('#dbody').innerHTML=h;const d=$('#dlg');if(!d.open)d.showModal()};
const view=h=>{$('#m').innerHTML=h};

function chrome(){
 $('#announce').textContent=S.announce;
 const categoryLink=c=>`<a class="mega-category-link" href="#/c/${c.id}" data-category-link>${esc(c.name)}<span aria-hidden="true">←</span></a>`;
 const socks=DB.cats.filter(c=>/جوراب/.test(c.name));
 const men=DB.cats.filter(c=>/مرد|آقا/.test(c.name));
 const women=DB.cats.filter(c=>/زن|خانم|دختر/.test(c.name));
 const under=DB.cats.filter(c=>/زیرپوش/.test(c.name));
 const menCats=[...new Map([...men,...under].map(c=>[c.id,c])).values()];
 const womenCats=[...new Map([...women,...under].map(c=>[c.id,c])).values()];
 const other=DB.cats.filter(c=>!menCats.some(x=>x.id===c.id)&&!womenCats.some(x=>x.id===c.id)&&!socks.some(x=>x.id===c.id));
 const menuGroup=(title,desc,items,open=false)=>`<details class="mega-group" ${open?'open':''}><summary><span class="mega-group-copy"><b>${title}</b><small>${desc}</small></span><span class="mega-chevron" aria-hidden="true"></span></summary><div class="mega-sub">${items.length?items.map(categoryLink).join(''):'<span class="mega-empty">فعلاً دسته‌ای ثبت نشده است.</span>'}</div></details>`;
 // Remove any previous drawer instances before rebuilding the header. This prevents
 // duplicate overlays and stale click handlers when the app re-renders its header.
 document.querySelectorAll('.menu-scrim,.mega-menu').forEach(el=>el.remove());
 $('#hd').innerHTML=`<div class="w header-shell">
 <div class="bar">
  <button class="hamburger" type="button" data-menu-open aria-label="باز کردن منوی دسته‌بندی"><i></i><i></i><i></i></button>
  <a class="header-title" href="#/" aria-label="بازگشت به صفحه اصلی">زیرچی</a>
  <div class="search"><span class="search-mark" aria-hidden="true">⌕</span><input id="q" type="search" placeholder="چی دوست داری پیدا کنی؟" aria-label="جستجو" autocomplete="off"><div class="sug" id="sug" hidden></div></div>
  <nav class="icons" aria-label="دسترسی سریع">
   <a class="header-action" href="#/track" aria-label="پیگیری سفارش"><svg viewBox="0 0 24 24"><path d="M3 7h11v11H3zM14 11h4l3 3v4h-7zM7 18a2 2 0 1 0 4 0m7 0a2 2 0 1 0 4 0"/></svg><span>پیگیری</span></a>
   <a class="header-action" href="#/account" aria-label="حساب کاربری"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.5"/><path d="M5 20c.7-4 3-6 7-6s6.3 2 7 6"/></svg><span>حساب</span></a>
   <a class="header-action icon-only" href="#/wishlist" aria-label="علاقه‌مندی‌ها"><svg viewBox="0 0 24 24"><path d="M20.5 8.8c0 5-8.5 10-8.5 10s-8.5-5-8.5-10a4.5 4.5 0 0 1 8.5-2.2 4.5 4.5 0 0 1 8.5 2.2Z"/></svg><span class="badge" data-count="fav"></span></a>
   <a class="header-action cart-action" href="#/cart" aria-label="سبد خرید"><svg viewBox="0 0 24 24"><path d="M5.5 8.5h13l1.2 11H4.3l1.2-11Z"/><path d="M9 9V6.8a3 3 0 0 1 6 0V9"/></svg><span>سبد خرید</span><span class="badge" data-count="cart"></span></a>
  </nav>
 </div>
 <div class="category-nav-wrap"><span class="category-nav-label">دسته‌بندی</span><nav class="nav" aria-label="دسته‌بندی محصولات"><a class="nav-all" href="#/shop">همه محصولات</a>${DB.cats.slice(0,5).map(c=>`<a href="#/c/${c.id}">${esc(c.name)}</a>`).join('')}</nav><a class="nav-promo" href="#/shop">مشاهده محصولات <b></b></a></div>
 </div>
 <div class="menu-scrim" data-menu-close></div><aside class="mega-menu" aria-label="منوی دسته‌بندی" aria-hidden="true">
  <div class="mega-menu-head"><span class="menu-heading">دسته‌بندی محصولات</span><button type="button" class="menu-close" data-menu-close aria-label="بستن منو">×</button></div>
  <div class="mega-menu-intro"><small>دسته‌بندی‌های زیرچی</small><h2>چه چیزی نیاز داری؟</h2><p>گروه موردنظرت را انتخاب کن.</p></div>
  <a class="mega-all" href="#/shop">مشاهده همه محصولات <b aria-hidden="true">←</b></a>
  <div class="mega-groups">
   ${menuGroup('مردانه','لباس زیر و پوشاک مردانه',menCats,true)}
   ${menuGroup('زنانه','لباس زیر و پوشاک زنانه',womenCats)}
   ${menuGroup('جوراب','مدل‌های روزمره و طرح‌دار',socks)}
   ${other.length?menuGroup('سایر دسته‌ها','تمام محصولات دیگر',other):''}
   ${menuGroup('همه دسته‌بندی‌ها','فهرست کامل محصولات',DB.cats)}
  </div>
  <div class="mega-menu-foot"><a href="#/account">حساب کاربری</a><a href="#/track">پیگیری سفارش</a><a href="#/contact">تماس با ما</a></div>
 </aside>`;
 const menuScrim=$('.menu-scrim'),menuDrawer=$('.mega-menu'),menuButton=$('#hd [data-menu-open]');
 document.body.append(menuScrim,menuDrawer);
 const menuOpen=()=>{document.body.classList.add('menu-open');menuDrawer.setAttribute('aria-hidden','false');menuScrim.setAttribute('aria-hidden','false');setTimeout(()=>menuDrawer.querySelector('.menu-close')?.focus(),60)};
 const menuClose=(restore=true)=>{document.body.classList.remove('menu-open');menuDrawer.setAttribute('aria-hidden','true');menuScrim.setAttribute('aria-hidden','true');if(restore)menuButton?.focus()};
 menuButton.onclick=menuOpen;
 menuScrim.onclick=()=>menuClose();
 menuDrawer.querySelector('.menu-close').onclick=()=>menuClose();
 menuDrawer.addEventListener('click',e=>{const link=e.target.closest('a');if(link)menuClose(false)});
 menuDrawer.querySelectorAll('.mega-group summary').forEach(summary=>summary.addEventListener('click',e=>{const current=summary.parentElement;menuDrawer.querySelectorAll('.mega-group[open]').forEach(group=>{if(group!==current)group.open=false})}));
 if(!window.__zirchiMenuKeyHandler){window.__zirchiMenuKeyHandler=e=>{if(e.key==='Escape'&&document.body.classList.contains('menu-open')){document.body.classList.remove('menu-open');document.querySelector('.mega-menu')?.setAttribute('aria-hidden','true');document.querySelector('.menu-scrim')?.setAttribute('aria-hidden','true')}};document.addEventListener('keydown',window.__zirchiMenuKeyHandler)}
 const q=$('#q'),s=$('#sug');
 q.oninput=()=>{const v=q.value.trim(),l=v?DB.products.filter(p=>(p.n+' '+cat(p.c).name).includes(v)).slice(0,6):[];s.hidden=!v;s.innerHTML=l.map(p=>`<a href="#/p/${p.i}"><span>${esc(p.n)}</span><b>${T(p.pr)}</b></a>`).join('')||'<a>چیزی پیدا نشد</a>'};
 q.onkeydown=e=>{if(e.key=='Enter'){s.hidden=true;filters.q=q.value.trim();location.hash==='#/shop'?route():location.hash='#/shop'}};
 q.onblur=()=>setTimeout(()=>s.hidden=true,200);
 const link=(k,t)=>`<a href="#/page/${k}">${t}</a>`;
 $('#ft').innerHTML=`<div class="w"><div class="cols"><div><h3 class="footer-heading">درباره فروشگاه</h3><p>${esc(S.slogan)}</p>${S.phone?`<p>تلفن: <bdi>${esc(S.phone)}</bdi></p>`:''}${S.address?`<p>${esc(S.address)}</p>`:''}</div>
 <div><h3>راهنما</h3>${link('faq','پرسش‌های پرتکرار')}${link('returns','شرایط مرجوعی')}${link('terms','قوانین')}${link('privacy','حریم خصوصی')}</div>
 <div><h3>فروشگاه</h3>${link('about','درباره ما')}<a href="#/contact">تماس با ما</a><a href="#/track">پیگیری سفارش</a>${S.instagram?`<a href="https://instagram.com/${encodeURIComponent(S.instagram)}" rel="noopener" target="_blank">اینستاگرام</a>`:''}${S.telegram?`<a href="https://t.me/${encodeURIComponent(S.telegram)}" rel="noopener" target="_blank">تلگرام</a>`:''}</div>
 <form data-form="news"><h3>خبر تخفیف‌ها</h3><input type="email" name="email" placeholder="ایمیل شما" required aria-label="ایمیل"><button class="btn hot">عضویت</button></form></div>
 ${/^https:\/\//.test(S.enamad)?`<p><a href="${esc(S.enamad)}" target="_blank" rel="noopener">نماد اعتماد الکترونیکی</a></p>`:''}<p class="muted"> ${new Date().toLocaleDateString('fa-IR',{year:'numeric'})}</p></div>`;
 badges();
}

function home(){
 const ps=DB.products,feat=ps.filter(p=>p.featured),best=[...ps].sort((a,b)=>b.sold-a.sold).slice(0,4),sale=ps.filter(off).slice(0,4);
 const hanging=ps.slice(0,6);
 const real={
  line:'https://images.unsplash.com/photo-1734523855899-351344dfe748?auto=format&fit=crop&w=2000&q=90',
  colorful:'https://images.unsplash.com/photo-1585499583264-491df5142e83?auto=format&fit=crop&w=1200&q=88',
  lifestyle:'https://images.unsplash.com/photo-1734523504191-94076e8c150b?auto=format&fit=crop&w=1200&q=88',
  intimate:'https://images.unsplash.com/photo-1566447172003-b861a3a44ae7?auto=format&fit=crop&w=1400&q=88',
  knit:'https://images.unsplash.com/photo-1773747488288-1fab0d4aa979?auto=format&fit=crop&w=1200&q=88'
 };
 const slides=(S.banners||[]).filter(b=>b.img).slice(0,5);
 const fallback=[
  {img:real.line,link:'#/shop'},
  {img:real.colorful,link:'#/shop'},
  {img:real.intimate,link:'#/shop'}
 ];
 const banners=slides.length?slides:fallback;
 const hangerCard=(p,n)=>`<div class="hanger-item" style="--sway:${(n%2?1:-1)*(2.5+n%3)}deg;--delay:${n*.16}s"><span class="hanger-hook"></span><span class="hanger-clip"><i></i></span><article class="card hanger-card"><a class="thumb" href="#/p/${p.i}">${pic(p)}${p.stock<1?'<span class="tag out">ناموجود</span>':off(p)?`<span class="tag">${fa(off(p))}٪ تخفیف</span>`:''}</a><button class="like" data-a="like" data-v="${p.i}" aria-pressed="${fav.includes(p.i)}" aria-label="علاقه‌مندی">${fav.includes(p.i)?'♡':'♡'}</button><h3><a href="#/p/${p.i}">${esc(p.n)}</a></h3>${price(p)}<a class="hanger-view" href="#/p/${p.i}">دیدن جزئیات <b></b></a></article></div>`;
 view(`<div class="w zirchi-v2">
 <section class="rope-hero">
  
  <div class="rope-scene" aria-label="ویترین محصولات آویزان از بند">
   <div class="rope-scene-head"><div><b>ویترین زیرچی</b></div></div>
   <div class="rope-light"></div><div class="rope-line"></div><div class="rope-items">${hanging.map(hangerCard).join('')}</div>
   <div class="rope-bottom"><span>برای دیدن محصولات، به طرفین بکشید</span></div>
  </div>
 </section>
 <section class="motion-banner" id="zirchiBanner" aria-label="پیشنهادهای ویژه زیرچی">
  <div class="banner-track">${banners.map((b,i)=>`<a class="banner-slide${i?'':' active'}" href="${/^(#|https:\/\/)/.test(b.link||'')?esc(b.link):'#/shop'}" style="--banner:url('${esc(b.img)}')"><span class="banner-shade"></span><span class="banner-copy"><b>${['راحتی، انتخابی که هر روز تکرار می‌کنی.','رنگی بپوش؛ حال خوبت را پنهان نکن.','نرمیِ جزئیات را از نزدیک ببین.'][i%3]}</b><em>کشف کالکشن <strong></strong></em></span><span class="banner-count">0${i+1} <i></i> 0${banners.length}</span></a>`).join('')}</div>
  <div class="banner-controls"><button type="button" data-banner="prev" aria-label="بنر قبلی">→</button><div class="banner-dots">${banners.map((b,i)=>`<button type="button" data-banner-dot="${i}" class="${i?'':'active'}" aria-label="رفتن به بنر ${i+1}"></button>`).join('')}</div><button type="button" data-banner="next" aria-label="بنر بعدی">←</button></div>
 </section>
 ${sale.length?`<section class="compact-collection discount-collection"><div class="section-top"><div><h2>فرصت خرید</h2><p>محصولات منتخب با قیمت کمتر</p></div><a class="text-link" href="#/shop" data-a="onsale">همه تخفیف‌ها</a></div>${grid(sale)}</section>`:''}
 <section class="compact-collection best-collection"><div class="section-top"><div><h2>پرفروش‌ها</h2></div><a class="text-link" href="#/shop">همه محصولات</a></div>${grid(best)}</section>
 </div>`);
 const rail=$('.rope-items');if(rail){const items=[...rail.querySelectorAll('.hanger-item')];let frame=0;const paint=()=>{frame=0;const b=rail.getBoundingClientRect(),mid=b.left+b.width/2;items.forEach(el=>{const r=el.getBoundingClientRect(),d=Math.min(1,Math.abs(r.left+r.width/2-mid)/(b.width/2));el.style.setProperty('--lift',(36*(1-d*d))+'px');el.style.setProperty('--zoom',String(1.13-.24*d));el.style.setProperty('--tilt',((r.left+r.width/2-mid)/b.width*7)+'deg');});};const schedule=()=>{if(!frame)frame=requestAnimationFrame(paint)};rail.addEventListener('scroll',schedule,{passive:true});if(window.ResizeObserver)new ResizeObserver(schedule).observe(rail);requestAnimationFrame(()=>{items[Math.floor((items.length-1)/2)]?.scrollIntoView({block:'nearest',inline:'center',behavior:'instant'});paint()});}
 const root=$('#zirchiBanner');if(root){
  const all=$$('.banner-slide',root),dots=$$('.banner-dots button',root);let at=0,timer;
  const show=n=>{at=(n+all.length)%all.length;all.forEach((el,i)=>el.classList.toggle('active',i===at));dots.forEach((el,i)=>el.classList.toggle('active',i===at))};
  const stop=()=>clearInterval(timer),play=()=>{stop();if(all.length>1)timer=setInterval(()=>{if(!root.isConnected){stop();return}show(at+1)},5600)};
  root.querySelectorAll('[data-banner]').forEach(b=>b.onclick=()=>{show(at+(b.dataset.banner==='next'?1:-1));play()});dots.forEach((b,i)=>b.onclick=()=>{show(i);play()});
  root.addEventListener('mouseenter',stop);root.addEventListener('mouseleave',play);root.addEventListener('focusin',stop);root.addEventListener('focusout',play);play();
 }
 const hero=$('.hero-photo-stack');if(hero&&!matchMedia('(prefers-reduced-motion: reduce)').matches){hero.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;hero.style.setProperty('--px',`${x*12}px`);hero.style.setProperty('--py',`${y*10}px`)});hero.addEventListener('pointerleave',()=>{hero.style.setProperty('--px','0px');hero.style.setProperty('--py','0px')})}
}
let filters={q:'',sort:'new',size:'',color:'',max:'',stock:false,sale:false},lastCat;
function listing(c){
 if(lastCat!==(c?.id??'all')){lastCat=c?.id??'all';filters={...filters,size:'',color:'',max:''}}
 const base=DB.products.filter(p=>!c||p.c==c.id),sizes=[...new Set(base.flatMap(p=>p.sizes))],colors=[...new Set(base.flatMap(p=>p.colors))];
 const opt=(k,l,all)=>`<select data-f="${k}" aria-label="${all}"><option value="">${all}</option>${l.map(x=>`<option ${filters[k]==x?'selected':''}>${esc(x)}</option>`).join('')}</select>`;
 view(`<div class="w">${c?`<div class="cathead" style="--c:${esc(c.color)}"><div><h1>${esc(c.name)}</h1><p>${esc(c.descr)}</p></div>${c.img?`<img src="${esc(c.img)}" alt="">`:art(c.shape,'#fff')}</div>`:`<h2 style="margin-top:28px">${filters.q?`نتیجه‌ی «${esc(filters.q)}»`:'همه محصولات'}</h2>`}
 <div class="filters"><select data-f="sort" aria-label="مرتب‌سازی">${[['new','جدیدترین'],['pop','پرفروش‌ترین'],['cheap','ارزان‌ترین'],['exp','گران‌ترین'],['rate','بهترین امتیاز']].map(o=>`<option value="${o[0]}" ${filters.sort==o[0]?'selected':''}>${o[1]}</option>`).join('')}</select>
 ${opt('size',sizes,'همه سایزها')}${colors.length?opt('color',colors,'همه رنگ‌ها'):''}<input type="number" data-f="max" placeholder="حداکثر قیمت" value="${esc(filters.max)}" aria-label="حداکثر قیمت">
 <label><input type="checkbox" data-f="stock" ${filters.stock?'checked':''}>فقط موجود</label><label><input type="checkbox" data-f="sale" ${filters.sale?'checked':''}>فقط تخفیف‌دار</label>${filters.q?'<button class="link" data-a="clearq">پاک‌کردن جستجو</button>':''}</div><div id="list"></div></div>`);
 const draw=()=>{let l=base.filter(p=>(c||(p.n+' '+p.descr).includes(filters.q))&&(!filters.size||p.sizes.includes(filters.size))&&(!filters.color||p.colors.includes(filters.color))&&(!filters.max||p.pr<=+filters.max)&&(!filters.stock||p.stock>0)&&(!filters.sale||off(p)));
  const by={cheap:(a,b)=>a.pr-b.pr,exp:(a,b)=>b.pr-a.pr,pop:(a,b)=>b.sold-a.sold,rate:(a,b)=>b.rating-a.rating}[filters.sort];if(by)l=[...l].sort(by);$('#list').innerHTML=`<p class="muted">${fa(l.length)} محصول</p>`+grid(l)};
 $$('[data-f]').forEach(e=>e.oninput=()=>{filters[e.dataset.f]=e.type=='checkbox'?e.checked:e.value;draw()});draw();
}

let sel={};
async function product(p){
 sel={s:'',col:p.colors.length==1?p.colors[0]:'',q:1};seen=[p.i,...seen.filter(i=>i!=p.i)].slice(0,8);save();
 const c=cat(p.c),out=s=>p.stock<1||(Object.keys(p.sizestock).length&&!p.sizestock[s]);
 view(`<div class="w"><p class="muted" style="margin-top:16px"><a href="#/">خانه</a> / <a href="#/c/${c.id}">${esc(c.name)}</a></p><div class="pdp" style="--c:${esc(c.color)}"><div><div class="thumb" id="main">${pic(p)}</div>${p.imgs.length>1?`<div class="thumbs">${p.imgs.map(u=>`<button data-a="img" data-v="${esc(u)}" aria-label="تصویر"><img src="${esc(u)}" alt=""></button>`).join('')}</div>`:''}</div>
 <div class="stack"><h2>${esc(p.n)}</h2>${p.reviews?`<div>${stars(p.rating)} <span class="muted">${fa(p.reviews)} نظر</span></div>`:''}${price(p)}<p class="pre">${esc(p.descr)}</p>
 ${p.colors.length?`<div><b>رنگ</b><div class="chips">${p.colors.map(x=>`<button class="chip ${sel.col==x?'on':''}" data-a="pick" data-k="col" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div></div>`:''}
 <div><b>سایز</b> <button class="link" data-a="sizer" data-v="${p.i}">اندازه‌یاب</button><div class="chips">${p.sizes.map(x=>`<button class="chip" data-a="pick" data-k="s" data-v="${esc(x)}" ${out(x)?'disabled':''}>${esc(x)}</button>`).join('')}</div></div>
 ${p.stock>0?`${p.stock<=S.low_stock?`<p class="err">فقط ${fa(p.stock)} عدد مانده</p>`:''}<div class="chips"><button class="btn hot" data-a="add" data-v="${p.i}">افزودن به سبد</button><button class="btn" data-a="buy" data-v="${p.i}">خرید سریع</button></div>`
 :`<form class="panel" data-form="waitlist"><p>ناموجود است. موبایل بدهید تا وقتی رسید خبرتان کنیم.</p><input type="hidden" name="pid" value="${p.i}">${field('contact','موبایل',{type:'tel'})}<button class="btn">خبرم کنید</button></form>`}
 <div class="chips"><button class="btn ghost small" data-a="like" data-v="${p.i}">${fav.includes(p.i)?'♡':'♡'}</button><button class="btn ghost small" data-a="cmp" data-v="${p.i}">افزودن به مقایسه</button><button class="btn ghost small" data-a="share">کپی پیوند</button></div>
 <details class="panel" open><summary>جنس و نگهداری</summary><p>${esc(p.material)||'ثبت نشده'}</p><p>${esc(p.care)}</p>${p.sku?`<p class="muted">کد کالا: ${esc(p.sku)}</p>`:''}</details>
 <details class="panel"><summary>ارسال و مرجوعی</summary><p class="pre">${esc(S.returns)}</p></details></div></div>
 <section class="split"><div class="panel"><h3>نظر خریداران</h3><div id="revs">…</div></div><form class="panel stack" data-form="review"><h3>نظر شما</h3><input type="hidden" name="pid" value="${p.i}">${field('name','نام',{value:ME?.name})}<label>امتیاز<select name="rating">${[5,4,3,2,1].map(n=>`<option value="${n}">${'★'.repeat(n)}</option>`).join('')}</select></label>${area('text','متن نظر','','required')}<button class="btn">ثبت نظر</button></form></section>
 <section><h2>از همین کشو</h2>${grid(DB.products.filter(x=>x.c==p.c&&x.i!=p.i).slice(0,4),'محصول دیگری در این دسته نیست.')}</section></div>`);
 const r=await api('/api/reviews/'+p.i).catch(()=>[]);const box=$('#revs');
 if(box)box.innerHTML=r.map(x=>`<div class="row" style="display:block"><b>${esc(x.name)}</b> ${stars(x.rating)} <span class="muted">${day(x.at)}</span><p>${esc(x.text)}</p>${x.reply?`<p class="muted">پاسخ فروشگاه: ${esc(x.reply)}</p>`:''}</div>`).join('')||'<p>هنوز نظری ثبت نشده. اولین نفر باشید.</p>';
}

function sizer(p){
 const shoe=cat(p.c).size_type=='shoe';
 modal(`<h3>اندازه‌یاب</h3><form data-form="sizer" class="stack" data-shoe="${shoe?1:0}">${field('n',shoe?'شماره کفش':'دور کمر یا باسن (سانتی‌متر)',{type:'number'})}<button class="btn">سایز من</button><p id="sizeout" aria-live="polite"></p></form>
 ${shoe?'':'<table><tr><th>سایز</th><th>M</th><th>L</th><th>XL</th><th>XXL</th></tr><tr><td>دور کمر</td><td>۷۰–۸۰</td><td>۸۱–۹۰</td><td>۹۱–۱۰۰</td><td>۱۰۱–۱۱۲</td></tr></table>'}`);
}

function wishlist(){view(`<div class="w pad"><h2>علاقه‌مندی‌ها</h2>${grid(fav.map(i=>P[i]).filter(Boolean),'هنوز چیزی ذخیره نکرده‌اید. روی ♡ هر محصول بزنید.')}</div>`)}
function compare(){const l=cmp.map(i=>P[i]).filter(Boolean);const row=(t,f)=>`<tr><th>${t}</th>${l.map(p=>`<td>${f(p)}</td>`).join('')}</tr>`;
 view(`<div class="w pad"><h2>مقایسه</h2>${l.length?`<div class="panel" style="overflow-x:auto"><table>${row('نام',p=>`<a href="#/p/${p.i}">${esc(p.n)}</a>`)}${row('قیمت',p=>T(p.pr))}${row('جنس',p=>esc(p.material)||'—')}${row('سایز',p=>esc(p.sizes.join('، ')))}${row('رنگ',p=>esc(p.colors.join('، '))||'—')}${row('امتیاز',p=>p.reviews?stars(p.rating):'—')}${row('',p=>`<button class="link" data-a="uncmp" data-v="${p.i}">حذف</button>`)}</table></div>`:'<p class="panel">برای مقایسه، از صفحه‌ی محصول «افزودن به مقایسه» را بزنید.</p>'}</div>`)}
const PAGES={about:'درباره ما',returns:'شرایط مرجوعی',terms:'قوانین و مقررات',privacy:'حریم خصوصی',faq:'پرسش‌های پرتکرار'};
function page(k){const body=k=='faq'?S.faq.split(/\n\s*\n/).map(b=>{const[q,...a]=b.split('\n');return`<details class="panel"><summary>${esc(q)}</summary><p class="pre">${esc(a.join('\n'))}</p></details>`}).join(''):`<div class="panel pre">${esc(S[k])}</div>`;view(`<div class="w pad stack"><h2>${PAGES[k]}</h2>${body}</div>`)}
function contact(){view(`<div class="w pad"><h2>تماس با ما</h2><div class="split"><form class="panel form" data-form="contact">${field('name','نام',{value:ME?.name})}${field('contact','موبایل یا ایمیل',{value:ME?.email})}${field('subject','موضوع',{full:1})}${area('message','پیام','','required')}<div class="full"><button class="btn">ارسال پیام</button></div></form><div class="panel"><p>${esc(S.phone)}</p><p><bdi>${esc(S.email)}</bdi></p><p>${esc(S.address)}</p></div></div></div>`)}

let tab='orders';
function account(){
 if(!ME){
 const signup=location.hash.includes('signup');
 view(`<div class="auth-page">
  <section class="auth-aside">
   
   <div class="auth-aside-copy"><small>THE EVERYDAY EDIT</small><h1>برای هر روز،<br>یک انتخاب خوب.</h1><p>راحتی و سادگی، درست همان‌جایی که باید باشند.</p></div>
   <div class="auth-aside-image"><img src="https://images.unsplash.com/photo-1585499583264-491df5142e83?auto=format&fit=crop&w=1100&q=88" alt="انتخاب‌های رنگی زیرچی"></div>
   
  </section>
  <section class="auth-main">
   <a class="auth-back" href="#/">بازگشت به فروشگاه <span>←</span></a>
   <div class="auth-box">
    
    <div class="auth-tabs" role="tablist" aria-label="ورود یا ثبت‌نام">
     <button type="button" role="tab" aria-selected="${!signup}" data-auth-toggle="login" class="${signup?'':'active'}">ورود</button>
     <button type="button" role="tab" aria-selected="${signup}" data-auth-toggle="register" class="${signup?'active':''}">ثبت‌نام</button>
    </div>
    <div class="auth-intro"><small>${signup?'CREATE YOUR ACCOUNT':'GOOD TO SEE YOU AGAIN'}</small><h2>${signup?'حساب زیرچی بساز':'خوش برگشتی'}</h2><p>${signup?'با ساخت حساب، سفارش‌ها و انتخاب‌هایت را یک‌جا مدیریت کن.':'برای ادامه خرید، وارد حساب کاربری‌ات شو.'}</p></div>
    <form class="stack auth-form" data-form="login" ${signup?'hidden':''}>
     ${field('email','ایمیل',{type:'email'})}
     ${field('password','رمز عبور',{type:'password'})}
     <button class="btn auth-submit">ورود به حساب <span>←</span></button>
    </form>
    <form class="stack auth-form" data-form="register" ${signup?'':'hidden'}>
     ${field('name','نام و نام خانوادگی')}
     ${field('email','ایمیل',{type:'email'})}
     ${field('password','رمز عبور · حداقل ۸ نویسه',{type:'password'})}
     <button class="btn auth-submit">ساخت حساب کاربری <span>←</span></button>
    </form>
    <div class="auth-footnote"><span>خرید امن</span><i></i><span>حفظ حریم خصوصی</span></div>
   </div>
   
  </section>
 </div>`);return}
 const V={
 orders:()=>MY.orders.map(o=>`<div class="panel"><div class="row"><b>سفارش ${fa(o.id)}</b><span>${day(o.at)}</span><b>${T(o.total)}</b></div><p>${esc(o.items)}</p><p>وضعیت: <b>${o.status}</b></p><div class="chips"><a class="btn small" href="#/order/${o.id}/${o.token}">جزئیات و فاکتور</a><button class="btn ghost small" data-a="reorder" data-v="${o.id}">خرید دوباره</button>
 ${['ارسال شد','تحویل شد'].includes(o.status)&&!MY.returns.some(r=>r.order_id==o.id)?`<button class="btn ghost small" data-a="return" data-v="${o.id}">درخواست مرجوعی</button>`:''}</div>${MY.returns.filter(r=>r.order_id==o.id).map(r=>`<p class="muted">مرجوعی: ${r.status}</p>`).join('')}</div>`).join('')||'<div class="panel">هنوز سفارشی ندارید. <a class="link" href="#/shop">شروع خرید</a></div>',
 addresses:()=>MY.addresses.map(a=>`<div class="panel row"><span>${esc(a.name)} — ${esc(a.province)}، ${esc(a.city)}، ${esc(a.street)}، پلاک ${esc(a.plaque)} — کد پستی ${esc(a.postal)}</span><button class="link" data-a="addrdel" data-v="${a.id}">حذف</button></div>`).join('')||'<div class="panel">هنگام ثبت سفارش، گزینه‌ی «ذخیره نشانی» را بزنید.</div>',
 messages:()=>MY.tickets.map(t=>`<div class="panel"><b>${esc(t.subject||'پیام')}</b><p>${esc(t.message)}</p><p class="muted">${t.reply?'پاسخ: '+esc(t.reply):'در انتظار پاسخ'}</p></div>`).join('')||'<div class="panel">پیامی ندارید. <a class="link" href="#/contact">پیام بدهید</a></div>',
 profile:()=>`<form class="panel form" data-form="profile">${field('name','نام',{value:ME.name})}${field('mobile','موبایل',{value:ME.mobile,req:false,type:'tel'})}<div class="full"><button class="btn">ذخیره مشخصات</button></div></form><form class="panel form" data-form="password">${field('old','رمز فعلی',{type:'password'})}${field('new','رمز جدید',{type:'password'})}<div class="full"><button class="btn">تغییر رمز</button></div></form>`};
 view(`<div class="w pad"><h2>سلام ${esc(ME.name)}</h2><div class="tabs">${[['orders','سفارش‌ها'],['addresses','نشانی‌ها'],['messages','پیام‌ها'],['profile','مشخصات و رمز']].map(a=>`<button class="chip ${tab==a[0]?'on':''}" data-a="tab" data-v="${a[0]}">${a[1]}</button>`).join('')}<button class="btn ghost small" data-a="logout">خروج</button></div><div class="stack">${V[tab]()}</div></div>`);
}
const me=async()=>{const j=await api('/api/me').catch(()=>({user:null}));ME=j.user;if(ME)MY=j};

async function route(){
 const[h,a,b]=location.hash.replace(/^#\/?/,'').split('/');$('#dlg').close();$('#sug').hidden=true;
 $$('.nav a').forEach(x=>x.classList.toggle('on',x.getAttribute('href')==location.hash));
 if(h=='c'&&DB.cats.some(c=>c.id==a))listing(cat(a));
 else if(h=='shop')listing(null);
 else if(h=='p'&&P[a])product(P[a]);
 else if(h=='cart')cartPage();
 else if(h=='checkout')await checkout();
 else if(h=='order')await orderPage(a,b);
 else if(h=='track')trackPage();
 else if(h=='account'){await me();account()}
 else if(h=='wishlist')wishlist();
 else if(h=='compare')compare();
 else if(h=='page'&&PAGES[a])page(a);
 else if(h=='contact')contact();
 else home();
 document.title=($('#m h1,#m h2')?.textContent||S.name)+' | '+S.name;scrollTo({top:0,behavior:'instant'});
}

const actions={
 close:()=>$('#dlg').close(),
 like:(v,b)=>{const i=+v;fav=fav.includes(i)?fav.filter(x=>x!=i):[...fav,i];save();b.textContent=fav.includes(i)?'♡':'♡'},
 img:v=>$('#main').innerHTML=`<img src="${esc(v)}" alt="">`,
 pick:(v,b)=>{sel[b.dataset.k]=v;$$(`[data-a=pick][data-k=${b.dataset.k}]`).forEach(x=>x.classList.toggle('on',x==b))},
 add:v=>addToCart(P[v])&&modal(`<h3>به سبد اضافه شد</h3><p>${esc(P[v].n)}</p><div class="chips"><a class="btn hot" href="#/cart">دیدن سبد</a><button class="btn ghost" data-a="close">ادامه خرید</button></div>`),
 buy:v=>addToCart(P[v])&&(location.hash='#/checkout'),
 sizer:v=>sizer(P[v]),
 cmp:v=>{const i=+v;if(!cmp.includes(i))cmp=[...cmp,i].slice(-3);save();location.hash='#/compare'},
 uncmp:v=>{cmp=cmp.filter(i=>i!=v);save();compare()},
 share:()=>navigator.clipboard?.writeText(location.href).then(()=>toast('پیوند کپی شد'),()=>toast('کپی نشد')),
 onsale:()=>{filters.sale=true;filters.q=''},
 clearq:()=>{filters.q='';$('#q').value='';listing(null)},
 tab:v=>{tab=v;account()},
 logout:async()=>{await api('/api/logout',{}).catch(()=>{});ME=null;account()},
 addrdel:async v=>{await api('/api/addressdel',{id:v});await me();account()},
 return:v=>modal(`<h3>مرجوعی سفارش ${fa(v)}</h3><form class="stack" data-form="return"><input type="hidden" name="id" value="${+v}">${area('reason','دلیل مرجوعی','','required')}<button class="btn">ثبت درخواست</button></form>`),
 reorder:v=>{const o=MY.orders.find(o=>o.id==v);let n=0;o.lines.forEach(l=>{if(P[l.i]&&P[l.i].stock>0){cart.push({i:l.i,s:l.s,col:l.col||'',q:l.q});n++}});save();if(n)location.hash='#/cart';else toast('اقلام این سفارش موجود نیستند')},
};
document.addEventListener('click',e=>{
 const auth=e.target.closest('[data-auth-toggle]');
 if(auth){const v=auth.dataset.authToggle;document.querySelectorAll('[data-auth-toggle]').forEach(b=>{b.classList.toggle('active',b===auth);b.setAttribute('aria-selected',String(b===auth))});document.querySelectorAll('.auth-form').forEach(f=>f.hidden=f.dataset.form!==v);const intro=document.querySelector('.auth-intro');if(intro){intro.querySelector('small').textContent=v==='register'?'CREATE YOUR ACCOUNT':'GOOD TO SEE YOU AGAIN';intro.querySelector('h2').textContent=v==='register'?'حساب زیرچی بساز':'خوش برگشتی';intro.querySelector('p').textContent=v==='register'?'با ساخت حساب، سفارش‌ها و انتخاب‌هایت را یک‌جا مدیریت کن.':'برای ادامه خرید، وارد حساب کاربری‌ات شو.'}}
});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-a]');if(!b)return;try{await actions[b.dataset.a]?.(b.dataset.v,b,e)}catch(x){toast(x.message)}});
const forms={
 news:async d=>{await api('/api/news',d);return'عضو شدید'},
 waitlist:async d=>{await api('/api/waitlist',d);return'ثبت شد. خبرتان می‌کنیم'},
 review:async d=>{await api('/api/review',d);return'نظر شما ثبت شد و پس از تأیید نمایش داده می‌شود'},
 contact:async d=>{await api('/api/contact',d);return'پیام ارسال شد'},
 login:async d=>{await api('/api/login',d);await me();account()},
 register:async d=>{await api('/api/register',d);await me();account()},
 profile:async d=>{await api('/api/profile',d);await me();return'ذخیره شد'},
 password:async d=>{await api('/api/password',d);return'رمز عوض شد'},
 return:async d=>{await api('/api/return',d);await me();$('#dlg').close();account();return'درخواست ثبت شد'},
 sizer:async(d,f)=>{const n=+d.n;const r=f.dataset.shoe=='1'?(n<=40?'۳۶ تا ۴۰':'۴۱ تا ۴۵'):n<=80?'M':n<=90?'L':n<=100?'XL':'XXL';$('#sizeout').textContent='سایز پیشنهادی: '+r},
};
document.addEventListener('submit',async e=>{const f=e.target,k=f.dataset.form;if(!k||!forms[k])return;e.preventDefault();const btn=e.submitter;if(btn)btn.disabled=true;
 try{const m=await forms[k](Object.fromEntries(new FormData(f)),f);if(m){toast(m);if(['news','waitlist','review','contact','password'].includes(k))f.reset()}}catch(x){toast(x.message)}finally{if(btn)btn.disabled=false}});

async function boot(){
 try{
  DB=await api('/api/catalog');
  if(!DB||!DB.site||!Array.isArray(DB.products)||!Array.isArray(DB.cats))throw Error('اطلاعات فروشگاه ناقص یا نامعتبر است.');
  S=DB.site;DB.products.forEach(p=>P[p.i]=p);cart=cart.filter(x=>P[x.i]);
  await me();chrome();
  addEventListener('hashchange',route);route();
 }catch(e){
  console.error('Zirchi startup failed:',e);
  view(`<div class="w pad"><section class="panel"><h2>بارگذاری فروشگاه انجام نشد</h2><p>${esc(e?.message||'خطای نامشخص در راه‌اندازی فروشگاه')}</p><button class="btn hot" onclick="location.reload()">تلاش دوباره</button></section></div>`);
 }
}
addEventListener('DOMContentLoaded',boot);