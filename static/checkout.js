'use strict';
// سبد، ثبت سفارش سه‌مرحله‌ای، فاکتور و پیگیری
const PROV={'آذربایجان شرقی':'تبریز,مراغه,مرند,اهر,میانه','آذربایجان غربی':'ارومیه,خوی,مهاباد,بوکان,میاندوآب','اردبیل':'اردبیل,پارس‌آباد,مشگین‌شهر,خلخال','اصفهان':'اصفهان,کاشان,خمینی‌شهر,نجف‌آباد,شاهین‌شهر','البرز':'کرج,فردیس,نظرآباد,هشتگرد','ایلام':'ایلام,دهلران,ایوان','بوشهر':'بوشهر,برازجان,گناوه,عسلویه','تهران':'تهران,اسلامشهر,شهریار,ورامین,ری,قدس,پردیس,دماوند','چهارمحال و بختیاری':'شهرکرد,بروجن,فارسان','خراسان جنوبی':'بیرجند,قائن,طبس','خراسان رضوی':'مشهد,نیشابور,سبزوار,تربت حیدریه,قوچان','خراسان شمالی':'بجنورد,شیروان,اسفراین','خوزستان':'اهواز,آبادان,خرمشهر,دزفول,ماهشهر','زنجان':'زنجان,ابهر,خدابنده','سمنان':'سمنان,شاهرود,دامغان,گرمسار','سیستان و بلوچستان':'زاهدان,زابل,چابهار,ایرانشهر','فارس':'شیراز,مرودشت,جهرم,فسا,کازرون,لار','قزوین':'قزوین,تاکستان,الوند','قم':'قم','کردستان':'سنندج,سقز,مریوان,بانه','کرمان':'کرمان,رفسنجان,سیرجان,جیرفت,بم','کرمانشاه':'کرمانشاه,اسلام‌آباد غرب,کنگاور','کهگیلویه و بویراحمد':'یاسوج,گچساران,دهدشت','گلستان':'گرگان,گنبد کاووس,علی‌آباد','گیلان':'رشت,بندر انزلی,لاهیجان,لنگرود','لرستان':'خرم‌آباد,بروجرد,دورود','مازندران':'ساری,بابل,آمل,قائم‌شهر,چالوس,تنکابن','مرکزی':'اراک,ساوه,خمین,محلات','هرمزگان':'بندرعباس,میناب,قشم,کیش','همدان':'همدان,ملایر,نهاوند','یزد':'یزد,میبد,اردکان'};

function addToCart(p){
 if(p.colors.length&&!sel.col){toast('اول رنگ را انتخاب کنید');return false}
 if(!sel.s){toast('اول سایز را انتخاب کنید');return false}
 const f=cart.find(x=>x.i==p.i&&x.s==sel.s&&x.col==sel.col);f?f.q=Math.min(50,f.q+1):cart.push({i:p.i,s:sel.s,col:sel.col,q:1});save();return true;
}
const lineHTML=(x,k,edit)=>{const p=P[x.i];return`<div class="cartline" style="--c:${esc(cat(p.c).color)}"><a class="thumb" href="#/p/${p.i}">${pic(p)}</a><div><b>${esc(p.n)}</b><div class="muted">${esc(x.s)}${x.col?' | '+esc(x.col):''}</div>${edit?`<span class="qty"><button data-a="qty" data-v="${k},1" aria-label="بیشتر">+</button>${fa(x.q)}<button data-a="qty" data-v="${k},-1" aria-label="کمتر">−</button></span> <button class="link" data-a="rm" data-v="${k}">حذف</button>`:`<span>${fa(x.q)} عدد</span>`}</div><b>${T(p.pr*x.q)}</b></div>`};
const subtotal=()=>cart.reduce((a,x)=>a+P[x.i].pr*x.q,0);
function freeMeter(sum){if(!S.free_over)return'';const left=S.free_over-sum;return`<p>${left>0?`${T(left)} دیگر تا ارسال رایگان`:'ارسال پستی شما رایگان است'}</p><div class="meter"><i style="width:${Math.min(100,sum/S.free_over*100)}%"></i></div>`}
function cartPage(){
 if(!cart.length){view('<div class="w pad"><div class="panel"><h2>سبد خالی است</h2><a class="btn hot" href="#/shop">دیدن محصولات</a></div></div>');return}
 view(`<div class="w pad"><h2>سبد خرید</h2><div class="split"><div class="panel">${cart.map((x,k)=>lineHTML(x,k,true)).join('')}</div><div class="panel stack sticky">${freeMeter(subtotal())}<div class="row"><span>جمع کالاها</span><b>${T(subtotal())}</b></div><p class="muted">هزینه‌ی ارسال در مرحله‌ی بعد حساب می‌شود.</p><a class="btn hot block" href="#/checkout">ادامه‌ی ثبت سفارش</a></div></div></div>`);
}
actions.qty=v=>{const[k,n]=v.split(',').map(Number);cart[k].q=Math.min(50,cart[k].q+n);if(cart[k].q<1)cart.splice(k,1);save();cartPage()};
actions.rm=v=>{cart.splice(+v,1);save();cartPage()};

let CO={},step=1,Q=null;
const STEPS=['گیرنده و نشانی','ارسال و بسته‌بندی','پرداخت'];
const quoteBody=()=>({items:cart,province:CO.province,city:CO.city,code:CO.code,gift:CO.gift});
async function checkout(){
 if(!cart.length){location.hash='#/cart';return}
 CO={...store.get('addr',{}),...CO};if(ME){CO.name??=ME.name;CO.phone??=ME.mobile;CO.email??=ME.email}
 step=1;await draw();
}
async function draw(){
 try{Q=await api('/api/quote',quoteBody())}catch(e){view(`<div class="w pad"><div class="panel"><p class="err">${esc(e.message)}</p><a class="btn" href="#/cart">ویرایش سبد</a></div></div>`);return}
 if(!Q.shipping.some(s=>s.id==CO.ship))CO.ship=Q.shipping[0]?.id;
 if(!Q.payments.some(s=>s.id==CO.pay))CO.pay=Q.payments[0]?.id;
 const v=(n,o={})=>({value:CO[n],...o});
 const radio=(name,val,title,desc,side='')=>`<label class="opt"><input type="radio" name="${name}" value="${esc(val)}" ${CO[name]==val?'checked':''}><div><b>${esc(title)}</b><span class="muted">${esc(desc)}</span></div><b>${side}</b></label>`;
 const check=(n,t)=>`<label class="opt full"><input type="checkbox" name="${n}" ${CO[n]?'checked':''}><div>${t}</div></label>`;
 const body=step==1?`<div class="form">
  ${ME&&MY.addresses.length?`<label class="full">نشانی‌های ذخیره‌شده<select id="saved"><option value="">نشانی تازه</option>${MY.addresses.map(a=>`<option value="${a.id}">${esc(a.city)}، ${esc(a.street)}</option>`).join('')}</select></label>`:''}
  ${field('name','نام و نام خانوادگی گیرنده',v('name',{attr:'autocomplete="name" minlength="3"'}))}${field('phone','موبایل',v('phone',{type:'tel',attr:'inputmode="tel" autocomplete="tel" placeholder="۰۹۱۲۳۴۵۶۷۸۹"'}))}
  <label>استان<select name="province" id="prov" required><option value="">انتخاب کنید</option>${Object.keys(PROV).map(x=>`<option ${CO.province==x?'selected':''}>${x}</option>`).join('')}</select></label>
  ${field('city','شهر',v('city',{attr:'list="cities" autocomplete="off"'}))}<datalist id="cities"></datalist>
  ${field('street','نشانی (محله، خیابان، کوچه)',v('street',{full:1,attr:'minlength="8"'}))}
  ${field('plaque','پلاک',v('plaque'))}${field('unit','واحد',v('unit',{req:false}))}
  ${field('postal','کد پستی (۱۰ رقم)',v('postal',{attr:'inputmode="numeric" maxlength="12"'}))}${field('alt_phone','تلفن دوم (اختیاری)',v('alt_phone',{req:false,type:'tel'}))}
  ${field('national','کد ملی (اختیاری)',v('national',{req:false,attr:'inputmode="numeric" maxlength="10"'}))}${field('email','ایمیل (اختیاری)',v('email',{req:false,type:'email'}))}
  ${ME?check('save_address','این نشانی برای خرید بعدی ذخیره شود'):''}</div>`
 :step==2?`<h3>روش ارسال</h3>${Q.shipping.map(s=>radio('ship',s.id,s.title,`${s.desc} ${s.days}`,s.cost?T(s.cost):'رایگان')).join('')||'<p class="err">برای این شهر روش ارسالی فعال نیست. با فروشگاه تماس بگیرید.</p>'}
  <div class="form" style="margin-top:14px"><label>زمان مناسب تحویل<select name="time">${['فرقی ندارد','صبح (۹ تا ۱۳)','عصر (۱۳ تا ۱۸)'].map(x=>`<option ${CO.time==x?'selected':''}>${x}</option>`).join('')}</select></label>
  ${check('plain','بسته‌بندی بدون نشان (نام فروشگاه و محصول روی پاکت نباشد)')}${check('gift',`بسته‌بندی هدیه (${T(S.gift_price)})`)}
  <label class="full" id="gn" ${CO.gift?'':'hidden'}>متن کارت هدیه<input name="gift_note" maxlength="200" value="${esc(CO.gift_note)}"></label>${area('note','توضیح سفارش (اختیاری)',CO.note)}</div>`
 :`<h3>روش پرداخت</h3>${Q.payments.map(p=>radio('pay',p.id,p.title,p.desc)).join('')||'<p class="err">هیچ روش پرداختی فعال نیست.</p>'}
  ${CO.pay=='card'?(p=>`<div class="panel" style="background:var(--paper)"><p>واریز به کارت <bdi><b>${esc(p.card)}</b></bdi> به نام <b>${esc(p.owner)}</b></p>${field('card_ref','شماره پیگیری واریز',v('card_ref'))}</div>`)(Q.payments.find(p=>p.id=='card')):''}
  <label class="opt"><input type="checkbox" name="agree" required><div><a class="link" href="#/page/terms" target="_blank">قوانین فروشگاه</a> را می‌پذیرم</div></label>`;
 const ship=Q.shipping.find(s=>s.id==CO.ship),cost=step>1&&ship?ship.cost:0,total=Q.subtotal-Q.discount+cost+Q.gift;
 view(`<div class="w pad"><h2>ثبت سفارش</h2><div class="steps">${STEPS.map((t,i)=>`<div class="${i<step?'done':''}">${i+1<step?`<button type="button" data-a="step" data-v="${i+1}">${t}</button>`:t}</div>`).join('')}</div>
 <div class="split"><form class="panel" id="co" data-form="checkout">${body}<p class="err" id="coerr" role="alert"></p><div class="chips">${step>1?`<button type="button" class="btn ghost" data-a="step" data-v="${step-1}">مرحله قبل</button>`:''}<button class="btn hot">${step<3?'مرحله بعد':CO.pay&&Q.payments.find(p=>p.id==CO.pay)?.online?'پرداخت '+T(total):'ثبت نهایی سفارش'}</button></div></form>
 <aside class="panel stack sticky">${cart.map((x,k)=>lineHTML(x,k)).join('')}
 <div><label for="code">کد تخفیف</label><div class="chips" style="flex-wrap:nowrap"><input id="code" value="${esc(CO.code)}"><button type="button" class="btn small" data-a="coupon">اعمال</button></div>${Q.coupon_error?`<p class="err">${esc(Q.coupon_error)}</p>`:''}</div>
 <div><div class="row"><span>جمع کالاها</span><span>${T(Q.subtotal)}</span></div>${Q.discount?`<div class="row"><span>تخفیف</span><span>−${T(Q.discount)}</span></div>`:''}<div class="row"><span>ارسال</span><span>${step>1&&ship?(ship.cost?T(ship.cost):'رایگان'):'مرحله بعد'}</span></div>${Q.gift?`<div class="row"><span>بسته‌بندی هدیه</span><span>${T(Q.gift)}</span></div>`:''}<div class="row"><b>قابل پرداخت</b><b>${T(total)}</b></div></div></aside></div></div>`);
 const cities=()=>$('#cities')&&($('#cities').innerHTML=(PROV[$('#prov').value]||'').split(',').map(c=>`<option value="${c}">`).join(''));cities();
 const f=$('#co');
 f.oninput=e=>{if(e.target.name&&e.target.name!='agree'){CO[e.target.name]=e.target.type=='checkbox'?e.target.checked:e.target.value}
  if(e.target.id=='prov'){CO.city='';f.elements.city.value='';cities()}
  if(e.target.id=='saved'){const a=MY.addresses.find(a=>a.id==e.target.value);if(a){Object.assign(CO,a);delete CO.id;draw()}}};
 f.onchange=e=>{if(['ship','pay','gift'].includes(e.target.name))draw()};
}
actions.step=async v=>{step=+v;await draw();scrollTo(0,0)};
actions.coupon=async()=>{CO.code=$('#code').value.trim();await draw()};
forms.checkout=async()=>{
 $('#coerr').textContent='';
 try{
  if(step==1){const d=digits(CO);if(!/^(\+98|0098|0)9\d{9}$/.test(d.phone))throw Error('شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود');if(!/^\d{10}$/.test(d.postal))throw Error('کد پستی باید ۱۰ رقم باشد');
   store.set('addr',Object.fromEntries(['name','phone','province','city','street','plaque','unit','postal'].map(k=>[k,CO[k]||''])));step=2;await draw();scrollTo(0,0);return}
  if(step==2){if(!CO.ship)throw Error('روش ارسال را انتخاب کنید');step=3;await draw();scrollTo(0,0);return}
  const r=await api('/api/order',{...CO,items:cart});
  cart=[];save();CO={};
  if(r.redirect){location.href=r.redirect;return}
  if(r.pay_error)toast(r.pay_error);
  location.hash=`#/order/${r.id}/${r.token}`;
 }catch(x){const e=$('#coerr');if(e)e.textContent=x.message;else toast(x.message)}
};
function digits(o){const t=s=>String(s||'').replace(/[۰-۹]/g,c=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[\s-]/g,'');return{phone:t(o.phone),postal:t(o.postal)}}

const FLOW=['جدید','در حال آماده‌سازی','ارسال شد','تحویل شد'];
function orderHTML(o){const d=o.data,waiting=o.status=='در انتظار پرداخت';
 return`<div class="w pad stack"><h2>${waiting?'پرداخت هنوز انجام نشده':o.status=='لغو شد'?'این سفارش لغو شده':`سفارش ${fa(o.id)}`}</h2>
 ${FLOW.includes(o.status)?`<div class="steps">${FLOW.map((s,i)=>`<div class="${i<=FLOW.indexOf(o.status)?'done':''}">${s}</div>`).join('')}</div>`:''}
 ${waiting?`<div class="panel noprint"><p>کالاها نیم ساعت برای شما نگه داشته می‌شوند. اگر مبلغ از حسابتان کم شده، طی ۷۲ ساعت برمی‌گردد.</p><button class="btn hot" data-a="pay" data-v="${o.id},${esc(o.token)}">پرداخت ${T(o.total)}</button></div>`:''}
 ${o.tracking?`<div class="panel">کد رهگیری مرسوله: <bdi><b>${esc(o.tracking)}</b></bdi> ${o.track_url?`<a class="link" href="${esc(o.track_url)}" target="_blank" rel="noopener">رهگیری در سایت پست</a>`:''}</div>`:''}
 <div class="panel"><div class="row"><b>فاکتور سفارش ${fa(o.id)}</b><span>${day(o.at)}</span></div>
 <p>گیرنده: ${esc(o.name)} — <bdi>${esc(o.phone)}</bdi></p><p>نشانی: ${esc(o.address)}${d.postal?` — کد پستی: <bdi>${esc(d.postal)}</bdi>`:''}</p>
 ${o.lines.length?o.lines.map(l=>`<div class="row"><span>${esc(l.n)} (${esc(l.s)}${l.col?'، '+esc(l.col):''}) × ${fa(l.q)}</span><span>${T(l.pr*l.q)}</span></div>`).join(''):`<p>${esc(o.items)}</p>`}
 ${o.discount?`<div class="row"><span>تخفیف</span><span>−${T(o.discount)}</span></div>`:''}${o.ship_title?`<div class="row"><span>ارسال (${esc(o.ship_title)})</span><span>${o.ship_cost?T(o.ship_cost):'رایگان'}</span></div>`:''}${o.extra?`<div class="row"><span>بسته‌بندی هدیه</span><span>${T(o.extra)}</span></div>`:''}
 <div class="row"><b>مبلغ کل</b><b>${T(o.total)}</b></div><p>پرداخت: ${esc(o.pay_title)} — ${({paid:'پرداخت شده',review:'در انتظار تأیید واریز',refunded:'بازپرداخت شده'})[o.pay_status]||'پرداخت نشده'}${o.pay_ref&&o.pay_status=='paid'?` — کد مرجع <bdi>${esc(o.pay_ref)}</bdi>`:''}</p></div>
 <div class="chips noprint"><button class="btn" data-a="print">چاپ فاکتور</button><a class="btn ghost" href="#/shop">ادامه خرید</a></div></div>`}
async function orderPage(id,t){try{view(orderHTML(await api(`/api/order/${+id}?t=${encodeURIComponent(t||'')}`)))}catch(e){view(`<p class="w pad">${esc(e.message)}</p>`)}}
function trackPage(){view(`<div class="w pad"><h2>پیگیری سفارش</h2><form class="panel form" data-form="track">${field('id','شماره سفارش',{attr:'inputmode="numeric"'})}${field('phone','موبایل گیرنده',{type:'tel'})}<div class="full"><button class="btn">پیگیری</button></div></form></div>`)}
forms.track=async d=>{const o=await api('/api/track',d);location.hash=`#/order/${o.id}/${o.token}`};
actions.pay=async v=>{const[id,t]=v.split(',');location.href=(await api('/api/pay',{id,t})).redirect};
actions.print=()=>print();