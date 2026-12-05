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
document.addEventListener('DOMContentLoaded', () => { updateBadge(); updateWishBadge(); wireLinks(); });
