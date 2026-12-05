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
document.addEventListener('DOMContentLoaded', () => updateBadge());
