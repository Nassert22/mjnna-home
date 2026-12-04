// سلة مشتركة بين صفحات مجنة (محفوظة في المتصفح)
const CATALOG = {
  bag:     {name:'حقيبة يد جلد بقفل ذهبي',      price:349, old:429, img:'img/bag-front.jpg', href:'product.html'},
  watch:   {name:'ساعة نسائية بسوار ذهبي',       price:289, img:'img/w-watches.jpg', href:'product.html'},
  jewelry: {name:'طقم سلسال وأقراط بلون ذهبي',   price:159, img:'img/w-jewelry.jpg', href:'product.html'},
  shoes:   {name:'حذاء نسائي بكعب متوسط',        price:219, img:'img/w-shoes.jpg',   href:'product.html'},
  eyewear: {name:'نظارة شمسية نسائية',           price:129, img:'img/w-eyewear.jpg', href:'product.html'}
};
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
document.addEventListener('DOMContentLoaded', () => updateBadge());
