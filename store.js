// سلة مشتركة بين صفحات مجنة (محفوظة في المتصفح)
// type: clothing | bags | shoes | watches | jewelry | eyewear — dept: women | men | kids — rank: ترتيب "الأكثر طلبًا"، added: ترتيب "الأحدث"
const CATALOG = {
  bag:       {name:'حقيبة يد جلد بقفل ذهبي',     price:349, old:429, img:'img/bag-front.jpg',    type:'bags',     dept:'women', rank:1,  added:9},
  dress:     {name:'فستان ساتان طويل بأكمام منفوخة', price:299, old:359, img:'img/p-dress.jpg',   type:'clothing', dept:'women', rank:2,  added:12},
  watchmen:  {name:'ساعة رجالية بمينا أخضر',      price:549, old:649, img:'img/p-watch-men.jpg', type:'watches',  dept:'men',   rank:3,  added:11},
  tote:      {name:'حقيبة توت جلد بيج',           price:389, img:'img/p-tote.jpg',              type:'bags',     dept:'women', rank:4,  added:10},
  oxford:    {name:'حذاء أكسفورد جلد بني',         price:399, img:'img/p-oxford.jpg',            type:'shoes',    dept:'men',   rank:5,  added:6},
  kidsdress: {name:'فستان تول للبنات',             price:179, old:219, img:'img/p-kids-dress.jpg', type:'clothing', dept:'kids', rank:6,  added:8},
  watch:     {name:'ساعة نسائية بسوار ذهبي',       price:289, img:'img/w-watches.jpg',           type:'watches',  dept:'women', rank:7,  added:5},
  shirt:     {name:'قميص كتان أبيض',              price:159, img:'img/p-shirt.jpg',             type:'clothing', dept:'men',   rank:8,  added:7},
  jewelry:   {name:'طقم سلسال وأقراط بلون ذهبي',   price:159, img:'img/w-jewelry.jpg',           type:'jewelry',  dept:'women', rank:9,  added:4},
  satchel:   {name:'حقيبة جلد عنّابية بأبازيم',     price:459, old:520, img:'img/p-satchel.jpg',   type:'bags',     dept:'men',   rank:10, added:3},
  shoes:     {name:'حذاء نسائي بكعب متوسط',        price:219, img:'img/w-shoes.jpg',             type:'shoes',    dept:'women', rank:11, added:2},
  eyewear:   {name:'نظارة شمسية نسائية',           price:129, img:'img/w-eyewear.jpg',           type:'eyewear',  dept:'women', rank:12, added:1}
};
// كل المنتجات تفتح صفحة المنتج التجريبية
Object.values(CATALOG).forEach(p => p.href = 'product.html');

const TYPES = {clothing:'ملابس', bags:'حقائب', shoes:'أحذية', watches:'ساعات', jewelry:'مجوهرات', eyewear:'نظارات'};
const DEPTS = {women:'نسائي', men:'رجالي', kids:'أطفال'};

const CART_KEY = 'mjnna-cart';
const FREE_SHIP = 300, SHIP_FEE = 25, MAX_QTY = 5;

function getCart(){
  try {
    const raw = localStorage.getItem(CART_KEY);
    if (raw === null) return [{id:'bag', qty:1, color:'عنّابي', size:'متوسط'}, {id:'jewelry', qty:1}];
    return JSON.parse(raw).filter(l => CATALOG[l.id]);
  } catch(e){ return []; }
}
function saveCart(c){
  try { localStorage.setItem(CART_KEY, JSON.stringify(c)); } catch(e){}
  updateBadge(c);
}
function lineKey(l){ return [l.id, l.color || '', l.size || ''].join('|'); }
function addToCart(item, qty){
  const c = getCart();
  const hit = c.find(l => lineKey(l) === lineKey(item));
  if (hit) hit.qty = Math.min(MAX_QTY, hit.qty + qty);
  else c.push({...item, qty:Math.min(MAX_QTY, qty)});
  saveCart(c);
  return c;
}
function cartCountOf(c){ return c.reduce((n,l) => n + l.qty, 0); }
function updateBadge(c){
  const el = document.getElementById('cartCount');
  if (!el) return;
  const n = cartCountOf(c || getCart());
  el.textContent = n; el.dataset.n = n;
}
function sar(n){ return n.toLocaleString('ar-SA-u-nu-latn', {maximumFractionDigits:2}); }
// ===== المفضلة =====
const WISH_KEY = 'mjnna-wish';
function getWish(){
  try { return (JSON.parse(localStorage.getItem(WISH_KEY)) || []).filter(id => CATALOG[id]); } catch(e){ return []; }
}
function saveWish(w){
  try { localStorage.setItem(WISH_KEY, JSON.stringify(w)); } catch(e){}
  updateWishBadge(w);
}
function toggleWish(id, force){
  const w = getWish(), i = w.indexOf(id);
  const on = force === undefined ? i < 0 : force;
  if (on && i < 0) w.unshift(id);
  if (!on && i >= 0) w.splice(i, 1);
  saveWish(w);
  return on;
}
function updateWishBadge(w){
  const el = document.getElementById('wishCount');
  if (!el) return;
  const n = (w || getWish()).length;
  el.textContent = n; el.dataset.n = n;
}

// ===== الحساب =====
const USER_KEY = 'mjnna-user';
function getProfile(){ try { return JSON.parse(localStorage.getItem(USER_KEY)); } catch(e){ return null; } }
function getUser(){ const u = getProfile(); return u && u.loggedIn ? u : null; }
function saveUser(u){ try { localStorage.setItem(USER_KEY, JSON.stringify(u)); } catch(e){} }
function logout(){ const u = getProfile(); if (u) { u.loggedIn = false; saveUser(u); } }

// ===== الطلبات =====
const ORDERS_KEY = 'mjnna-orders', DAY = 864e5;
function orderOf(no, daysAgo, items, extra){
  const sub = items.reduce((s, l) => s + CATALOG[l.id].price * l.qty, 0);
  const save = items.reduce((s, l) => s + ((CATALOG[l.id].old || CATALOG[l.id].price) - CATALOG[l.id].price) * l.qty, 0);
  const shipFee = sub >= FREE_SHIP ? 0 : SHIP_FEE;
  return {no, date: Date.now() - daysAgo * DAY, items, sub, save, shipFee, cod: 0, total: sub + shipFee, ship: 'std',
    city: 'الرياض', district: 'الملقا', street: 'طريق أنس بن مالك، مبنى 8', sample: true, ...extra};
}
const SAMPLE_ORDERS = [
  orderOf('MJ-418207', 12, [{id:'dress', qty:1}, {id:'shoes', qty:1}], {pay:'card'}),
  orderOf('MJ-397551', 41, [{id:'watch', qty:1}, {id:'eyewear', qty:1}], {pay:'apple'})
];
function getOrders(){
  let saved = [];
  try { saved = JSON.parse(localStorage.getItem(ORDERS_KEY)) || []; } catch(e){}
  return [...saved.filter(o => o.items.every(l => CATALOG[l.id])), ...SAMPLE_ORDERS].sort((a, b) => b.date - a.date);
}
function addOrder(o){
  let saved = [];
  try { saved = JSON.parse(localStorage.getItem(ORDERS_KEY)) || []; } catch(e){}
  saved.unshift(o);
  try { localStorage.setItem(ORDERS_KEY, JSON.stringify(saved.slice(0, 20))); } catch(e){}
}
// حالة الطلب حسب عمره
function orderStatus(o){
  const age = (Date.now() - o.date) / DAY;
  if (age > 5) return {key:'delivered', step:3, label:'تم التوصيل'};
  if (age > 1) return {key:'shipped', step:2, label:'تم الشحن'};
  return {key:'processing', step:1, label:'قيد التجهيز'};
}

// ===== روابط الهيدر والفوتر =====
function wireLinks(){
  const u = getUser();
  document.querySelectorAll('.act.acc, .act.acc-link').forEach(a => {
    a.href = u ? 'account.html' : 'login.html';
    a.setAttribute('aria-label', u ? 'حسابي' : 'دخول / تسجيل');
    const l = a.querySelector('.lbl'); if (l) l.textContent = u ? 'حسابي' : 'دخول / تسجيل';
  });
  document.querySelectorAll('.act[aria-label="المفضلة"]').forEach(a => a.href = 'account.html#wishlist');
  document.querySelectorAll('footer a').forEach(a => {
    const t = a.textContent.trim();
    if (t === 'حسابي') a.href = 'account.html';
    else if (t === 'الطلبات') a.href = 'account.html#orders';
  });
}
// ===== شعارات طرق الدفع =====
const PAY_SVG = {
  mada: '<svg viewBox="0 0 46 16" direction="ltr" style="direction:ltr" role="img" aria-label="مدى"><rect x="0" y="2.6" width="13" height="4.6" rx="1" fill="#259BD6"/><rect x="0" y="8.8" width="13" height="4.6" rx="1" fill="#84B740"/><text x="15.5" y="12.6" direction="ltr" text-anchor="start" font-family="Arial,Helvetica,sans-serif" font-size="12" font-weight="700" fill="#27292D">mada</text></svg>',
  visa: '<svg viewBox="0 7.4 24 9.2" role="img" aria-label="Visa"><path fill="#1A1F71" d="M9.112 8.262L5.97 15.758H3.92L2.374 9.775c-.094-.368-.175-.503-.461-.658C1.447 8.864.677 8.627 0 8.479l.046-.217h3.3a.904.904 0 01.894.764l.817 4.338 2.018-5.102zm8.033 5.049c.008-1.979-2.736-2.088-2.717-2.972.006-.269.262-.555.822-.628a3.66 3.66 0 011.913.336l.34-1.59a5.207 5.207 0 00-1.814-.333c-1.917 0-3.266 1.02-3.278 2.479-.012 1.079.963 1.68 1.698 2.04.756.367 1.01.603 1.006.931-.005.504-.602.725-1.16.734-.975.015-1.54-.263-1.992-.473l-.351 1.642c.453.208 1.289.39 2.156.398 2.037 0 3.37-1.006 3.377-2.564m5.061 2.447H24l-1.565-7.496h-1.656a.883.883 0 00-.826.55l-2.909 6.946h2.036l.405-1.12h2.488zm-2.163-2.656l1.02-2.815.588 2.815zm-8.16-4.84l-1.603 7.496H8.34l1.605-7.496z"/></svg>',
  mc: '<svg viewBox="0 0 32 20" role="img" aria-label="Mastercard"><circle cx="11" cy="10" r="9" fill="#EB001B"/><circle cx="21" cy="10" r="9" fill="#F79E1B"/><path fill="#FF5F00" d="M16 2.52A9 9 0 0 1 16 17.48A9 9 0 0 1 16 2.52Z"/></svg>',
  apple: '<svg viewBox="0 4.1 24 15.8" role="img" aria-label="Apple Pay"><path fill="#000" d="M2.15 4.318a42.16 42.16 0 0 0-.454.003c-.15.005-.303.013-.452.04a1.44 1.44 0 0 0-1.06.772c-.07.138-.114.278-.14.43-.028.148-.037.3-.04.45A10.2 10.2 0 0 0 0 6.222v11.557c0 .07.002.138.003.207.004.15.013.303.04.452.027.15.072.291.142.429a1.436 1.436 0 0 0 .63.63c.138.07.278.115.43.142.148.027.3.036.45.04l.208.003h20.194l.207-.003c.15-.004.303-.013.452-.04.15-.027.291-.071.428-.141a1.432 1.432 0 0 0 .631-.631c.07-.138.115-.278.141-.43.027-.148.036-.3.04-.45.002-.07.003-.138.003-.208l.001-.246V6.221c0-.07-.002-.138-.004-.207a2.995 2.995 0 0 0-.04-.452 1.446 1.446 0 0 0-1.2-1.201 3.022 3.022 0 0 0-.452-.04 10.448 10.448 0 0 0-.453-.003zm0 .512h19.942c.066 0 .131.002.197.003.115.004.25.01.375.032.109.02.2.05.287.094a.927.927 0 0 1 .407.407.997.997 0 0 1 .094.288c.022.123.028.258.031.374.002.065.003.13.003.197v11.552c0 .065 0 .13-.003.196-.003.115-.009.25-.032.375a.927.927 0 0 1-.5.693 1.002 1.002 0 0 1-.286.094 2.598 2.598 0 0 1-.373.032l-.2.003H1.906c-.066 0-.133-.002-.196-.003a2.61 2.61 0 0 1-.375-.032c-.109-.02-.2-.05-.288-.094a.918.918 0 0 1-.406-.407 1.006 1.006 0 0 1-.094-.288 2.531 2.531 0 0 1-.032-.373 9.588 9.588 0 0 1-.002-.197V6.224c0-.065 0-.131.002-.197.004-.114.01-.248.032-.375.02-.108.05-.199.094-.287a.925.925 0 0 1 .407-.406 1.03 1.03 0 0 1 .287-.094c.125-.022.26-.029.375-.032.065-.002.131-.002.196-.003zm4.71 3.7c-.3.016-.668.199-.88.456-.191.22-.36.58-.316.918.338.03.675-.169.888-.418.205-.258.345-.603.308-.955zm2.207.42v5.493h.852v-1.877h1.18c1.078 0 1.835-.739 1.835-1.812 0-1.07-.742-1.805-1.808-1.805zm.852.719h.982c.739 0 1.161.396 1.161 1.089 0 .692-.422 1.092-1.164 1.092h-.979zm-3.154.3c-.45.01-.83.28-1.05.28-.235 0-.593-.264-.981-.257a1.446 1.446 0 0 0-1.23.747c-.527.908-.139 2.255.374 2.995.249.366.549.769.944.754.373-.014.52-.242.973-.242.454 0 .586.242.98.235.41-.007.667-.366.915-.733.286-.417.403-.82.41-.841-.007-.008-.79-.308-.797-1.209-.008-.754.615-1.113.644-1.135-.352-.52-.9-.578-1.09-.593a1.123 1.123 0 0 0-.092-.002zm8.204.397c-.99 0-1.606.533-1.652 1.256h.777c.072-.358.369-.586.845-.586.502 0 .803.266.803.711v.309l-1.097.064c-.951.054-1.488.484-1.488 1.184 0 .72.548 1.207 1.332 1.207.526 0 1.032-.281 1.264-.727h.019v.659h.788v-2.76c0-.803-.62-1.317-1.591-1.317zm1.94.072l1.446 4.009c0 .003-.073.24-.073.247-.125.41-.33.571-.711.571-.069 0-.206 0-.267-.015v.666c.06.011.267.019.335.019.83 0 1.226-.312 1.568-1.283l1.5-4.214h-.868l-1.012 3.259h-.015l-1.013-3.26zm-1.167 2.189v.316c0 .521-.45.917-1.024.917-.442 0-.731-.228-.731-.579 0-.342.278-.56.769-.593z"/></svg>'
};
function payLogos(list, small){
  const h = small ? 24 : 30;
  return list.split(/\s+/).filter(k => PAY_SVG[k]).map(k => k === 'apple'
    ? `<span style="display:inline-flex;height:${h}px;line-height:0;background:#fff;border-radius:5px">${PAY_SVG.apple.replace('<svg ', `<svg height="${h}" `)}</span>`
    : `<span style="display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;height:${h}px;width:${Math.round(h * 1.55)}px;padding:0 ${small ? 4 : 6}px;background:#fff;border:1px solid #d9dce1;border-radius:5px;line-height:0">${PAY_SVG[k].replace('<svg ', `<svg width="100%" height="${Math.round(h * (k === 'visa' ? .5 : .64))}" `)}</span>`
  ).join('');
}
function fillPayLogos(){
  document.querySelectorAll('[data-pay]').forEach(el => {
    el.innerHTML = payLogos(el.dataset.pay, el.hasAttribute('data-pay-sm'));
    el.style.display = 'inline-flex'; el.style.flexWrap = 'wrap'; el.style.gap = '6px'; el.style.alignItems = 'center';
  });
}
document.addEventListener('DOMContentLoaded', () => { updateBadge(); updateWishBadge(); wireLinks(); fillPayLogos(); });
