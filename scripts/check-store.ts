/**
 * Markaziy store (reducer, seed, localStorage validatsiyasi) uchun tekshiruv.
 * Ishga tushirish: npm run check:store
 */
import { reducer } from '../src/store/reducer';
import { createSeed } from '../src/store/seed';
import {
  calcTotals,
  findActivePromo,
  discountPercent,
  getCategories,
  homeSections,
  itemsFromCart,
  nextOrderId,
} from '../src/store/selectors';
import { parseData, sanitizeData } from '../src/store/storage';
import { formatPickup, isPast, isValidDate, isValidTime } from '../src/lib/pickup';
import type { AppData, Product } from '../src/store/types';

let passed = 0;
let failed = 0;

function check(name: string, cond: boolean, extra = ''): void {
  if (cond) passed++;
  else failed++;
  console.log(`${cond ? 'PASS' : 'FAIL'} ${name}${!cond && extra ? `  → ${extra}` : ''}`);
}

const eq = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);
const run = (s: AppData, ...actions: Parameters<typeof reducer>[1][]): AppData =>
  actions.reduce(reducer, s);

// ---- seed
const s0 = createSeed();
const s0b = createSeed();
s0.products[0]!.name = 'MUTATED';
check('seed har safar yangi obyekt', s0b.products[0]!.name !== 'MUTATED');
check(
  'seed buyurtmalari: jami = mahsulotlar yig‘indisi',
  createSeed().orders.every(
    (o) => o.subtotal === o.items.reduce((n, i) => n + i.price * i.qty, 0) && o.total === o.subtotal - o.discount,
  ),
);
check('seed: 16 mahsulot, 6 buyurtma, 2 promokod', (() => {
  const s = createSeed();
  return s.products.length === 16 && s.orders.length === 6 && s.promos.length === 2;
})());
check('seed JSON aylanishidan o‘zgarishsiz o‘tadi', eq(sanitizeData(JSON.parse(JSON.stringify(createSeed()))), createSeed()));

// ---- savat
const base = createSeed();
let s = run(base, { type: 'cart/add', productId: 'tulip' }, { type: 'cart/add', productId: 'tulip', qty: 2 });
check('cart/add yig‘iladi', s.cart['tulip'] === 3);
check('cart/add: noma’lum mahsulot e’tiborsiz', eq(run(base, { type: 'cart/add', productId: 'nope' }).cart, {}));
check('cart/add: qty ≥ 1 ga majburlanadi', run(base, { type: 'cart/add', productId: 'mix', qty: -5 }).cart['mix'] === 1);
check('cart/setQty o‘rnatadi', run(s, { type: 'cart/setQty', productId: 'tulip', qty: 7 }).cart['tulip'] === 7);
check('cart/setQty 0 → o‘chadi', !('tulip' in run(s, { type: 'cart/setQty', productId: 'tulip', qty: 0 }).cart));
check('cart/clear', eq(run(s, { type: 'cart/clear' }).cart, {}));
check('product/remove savatdan ham olib tashlaydi', (() => {
  const r = run(s, { type: 'product/remove', id: 'tulip' });
  return !r.products.some((p) => p.id === 'tulip') && !('tulip' in r.cart);
})());

// ---- buyurtma
const withCart = run(createSeed(), { type: 'cart/add', productId: 'tulip', qty: 2 }, { type: 'cart/add', productId: 'daisy' });
const placed = run(withCart, { type: 'order/place', info: { customer: 'Test', phone: '+998901112233', address: '' }, promoCode: ' gullar20 ', createdAt: '2026-11-28T00:00:00.000Z' });
const o = placed.orders[0]!;
check('order/place: yangi buyurtma ro‘yxat boshida', o.customer === 'Test' && placed.orders.length === 7);
check('order/place: id keyingi raqam', o.id === '#1043', o.id);
check('order/place: promokod hisoblandi (2×215000+139000=569000, −20%)', o.subtotal === 569000 && o.discount === 113800 && o.total === 455200 && o.promoCode === 'GULLAR20', JSON.stringify(o));
check('order/place: savat tozalandi, status Yangi', eq(placed.cart, {}) && o.status === 'Yangi');
check('order/place: bo‘sh savat — o‘zgarmaydi', run(createSeed(), { type: 'order/place', info: { customer: 'X', phone: '+998901112233', address: '' }, createdAt: 'z' }).orders.length === 6);
const inactive = run(createSeed(), { type: 'promo/upsert', promo: { code: 'GULLAR20', percent: 20, active: false } }, { type: 'cart/add', productId: 'tulip' }, { type: 'order/place', info: { customer: 'X', phone: '+998901112233', address: '' }, promoCode: 'GULLAR20', createdAt: 'z' });
check('nofaol promokod chegirma bermaydi', inactive.orders[0]!.discount === 0 && inactive.orders[0]!.promoCode === undefined);
const wrong = run(withCart, { type: 'order/place', info: { customer: 'X', phone: '+998901112233', address: '' }, promoCode: 'YOQ', createdAt: 'z' });
check('noma’lum promokod chegirma bermaydi', wrong.orders[0]!.discount === 0);
check('order/status', run(placed, { type: 'order/status', id: '#1043', status: 'Yetkazildi' }).orders[0]!.status === 'Yetkazildi');
check('order/remove', run(placed, { type: 'order/remove', id: '#1043' }).orders.length === 6);
check('buyurtma tarixi mahsulot o‘zgarsa ham saqlanadi', (() => {
  const r = run(placed, { type: 'product/upsert', product: { ...placed.products.find((p) => p.id === 'tulip')!, price: 1, name: 'Yangi nom' } });
  return r.orders[0]!.items.some((i) => i.name === 'Sariq-pushti bahor buketi' && i.price === 215000);
})());

// ---- promokod
const p1 = run(createSeed(), { type: 'promo/upsert', promo: { code: '  yoz5 ', percent: 500, active: true } });
check('promo/upsert: kod katta harf, foiz 100 gacha', p1.promos.at(-1)!.code === 'YOZ5' && p1.promos.at(-1)!.percent === 100);
check('promo/upsert: mavjudini yangilaydi (takror yo‘q)', run(p1, { type: 'promo/upsert', promo: { code: 'yoz5', percent: 5, active: false } }).promos.filter((p) => p.code === 'YOZ5').length === 1);
check('promo/upsert: bo‘sh kod rad etiladi', run(createSeed(), { type: 'promo/upsert', promo: { code: '   ', percent: 5, active: true } }).promos.length === 2);
check('promo/remove', run(p1, { type: 'promo/remove', code: 'yoz5' }).promos.length === 2);
check('findActivePromo', findActivePromo(createSeed().promos, 'bahor10')?.percent === 10 && findActivePromo(createSeed().promos, '') === undefined);

// ---- mahsulot va kategoriya
const newP: Product = { id: 'orchid-x', name: 'Orxideya', category: 'Orxideyalar', price: 300000, emoji: '🌺', description: 'x', image: '', inStock: true, isNew: false, special: false, sold: 0 };
const withP = run(createSeed(), { type: 'product/upsert', product: newP });
check('product/upsert: yangi qo‘shildi', withP.products.length === 17);
check('kategoriyalar mahsulotlardan olinadi', eq(getCategories(withP.products), ['Hammasi', 'Atirgullar', 'Buketlar', 'Mavsumiy', 'Orxideyalar']));
check('product/upsert: mavjudi almashtirildi', run(withP, { type: 'product/upsert', product: { ...newP, price: 1 } }).products.find((p) => p.id === 'orchid-x')!.price === 1);

// ---- brend va sozlamalar
check('brand/update', run(createSeed(), { type: 'brand/update', patch: { name: 'Atirgul' } }).brand.name === 'Atirgul');
check('settings/update', run(createSeed(), { type: 'settings/update', patch: { notifyOrders: false } }).settings.notifyOrders === false);

// ---- reset
check('reset seed holatiga qaytaradi', eq(run(withCart, { type: 'brand/update', patch: { name: 'Q' } }, { type: 'reset' }), createSeed()));

// ---- hisob-kitob yordamchilari
check('calcTotals yaxlitlash', calcTotals([{ productId: 'a', name: 'a', price: 333, qty: 1 }], { code: 'A', percent: 10, active: true }).discount === 33);
check('nextOrderId: bo‘sh ro‘yxat → #1001', nextOrderId([]) === '#1001');
check('itemsFromCart: o‘chirilgan mahsulot tashlanadi', itemsFromCart(createSeed().products, { ghost: 3, tulip: 1 }).length === 1);

// ---- localStorage validatsiyasi (buzilgan ma'lumot)
check('parseData(null) → seed', eq(parseData(null), createSeed()));
check('parseData(yaroqsiz JSON) → seed', eq(parseData('{{{'), createSeed()));
check('parseData(massiv/son) → seed', eq(parseData('[1,2]'), createSeed()) && eq(parseData('42'), createSeed()));
check('versiya mos kelmasa → seed', eq(sanitizeData({ ...createSeed(), version: 999 }), createSeed()));

const broken = {
  ...createSeed(),
  products: [
    { id: 'ok', name: 'A', category: 'C', price: 10, emoji: 'e', description: 'd' },
    { id: 'ok', name: 'takror', category: 'C', price: 10, emoji: 'e', description: 'd' },
    { id: 'bad', name: 'B', category: 'C', price: -5, emoji: 'e', description: 'd' },
    { id: 'bad2', name: 3 },
    null,
    'matn',
  ],
  orders: 'buzilgan',
  promos: [{ code: 'x', percent: 'ko‘p', active: true }, { code: 'ok1', percent: 15, active: true }],
  brand: { name: 5, tagline: 'T' },
  settings: 'x',
  cart: { ok: 2, bad: 9, ghost: 4, neg: -1, frac: 1.5 },
};
const fixed = sanitizeData(broken);
check('buzilgan mahsulotlar va takrorlar tashlanadi', fixed.products.length === 1 && fixed.products[0]!.name === 'A');
check('buzilgan buyurtmalar bo‘limi → seed', eq(fixed.orders, createSeed().orders));
check('buzilgan promokod tashlanadi, yaroqlisi qoladi', fixed.promos.length === 1 && fixed.promos[0]!.code === 'OK1');
check('brend: yaroqsiz maydonlar seeddan, yaroqlisi saqlanadi', fixed.brand.name === 'Gullar' && fixed.brand.tagline === 'T');
check('settings: buzilgan → seed', fixed.settings.notifyOrders === true);
check('savat: faqat mavjud mahsulot va to‘g‘ri miqdor', eq(fixed.cart, { ok: 2 }), JSON.stringify(fixed.cart));
check('foydalanuvchi hamma mahsulotni o‘chirsa — bo‘sh ro‘yxat saqlanadi (seedga qaytmaydi)', sanitizeData({ ...createSeed(), products: [] }).products.length === 0);

// --- Bosh sahifa bo'limlari va rasm migratsiyasi ---
{
  const seed = createSeed();
  const secs = homeSections(seed.products);
  check('5 ta bo‘lim', secs.length === 5, String(secs.length));
  check('har bir bo‘limda kamida 4 mahsulot', secs.every((x) => x.items.length >= 4), secs.map((x) => x.items.length).join(','));
  const slots = secs.reduce((n, x) => n + x.items.length, 0);
  const unique = new Set(secs.flatMap((x) => x.items.map((p) => p.id))).size;
  check('takrorlanish ≤ 7 ta', slots - unique <= 7, `${slots - unique}`);
  check('bo‘limda mahsulot takrorlanmaydi', secs.every((x) => new Set(x.items.map((p) => p.id)).size === x.items.length));
  check('tugagan mahsulot bo‘limda yo‘q', secs.every((x) => x.items.every((p) => p.inStock)));
  check('rasm nomlari noyob', new Set(seed.products.map((p) => p.image)).size === seed.products.length);
  const old = JSON.parse(JSON.stringify(seed)) as AppData;
  old.products[0] = { ...old.products[0]!, image: 'photos/rose-25.jpg' };
  const migrated = sanitizeData(old);
  check('eski rasm yo‘li yangisiga o‘tadi', migrated.products[0]?.image === 'photos/red-white-roses.jpg');
}

// --- Yangi narxlar va chegirma foizi ---
{
  const seed = createSeed();
  const by = (id: string): Product => seed.products.find((p) => p.id === id)!;
  const orchid = by('orchid');
  const mega = by('succulents');
  check('orxideya: 159 000 / 189 000', orchid.price === 159000 && orchid.oldPrice === 189000);
  check('mega buket: 1 690 000 / 1 890 000', mega.price === 1690000 && mega.oldPrice === 1890000);
  check('chegirma foizi: orxideya 16%, mega 11%', discountPercent(orchid) === 16 && discountPercent(mega) === 11);
  const after = reducer({ ...seed, cart: {} }, { type: 'reset' });
  check('reset yangi narxlarni saqlaydi', after.products.find((p) => p.id === 'orchid')?.price === 159000 && after.products.find((p) => p.id === 'succulents')?.oldPrice === 1890000);
  const info = { customer: 'T', phone: '+998901112233', address: '' };
  const placed = reducer(reducer(seed, { type: 'cart/add', productId: 'succulents', qty: 1 }), { type: 'order/place', info, createdAt: '2026-11-29T00:00:00.000Z' });
  check('buyurtma yangi narx bilan: 1 690 000', placed.orders[0]?.total === 1690000 && placed.orders[0]?.items[0]?.price === 1690000);
  const withPromo = reducer(reducer(seed, { type: 'cart/add', productId: 'orchid', qty: 2 }), { type: 'order/place', info, promoCode: 'GULLAR20', createdAt: '2026-11-29T00:00:00.000Z' });
  check('promokod yangi narxdan: 2×159 000 −20% = 254 400', withPromo.orders[0]?.total === 254400, String(withPromo.orders[0]?.total));
}

{
  const sold = Object.fromEntries(createSeed().products.map((p) => [p.id, p.sold]));
  check('orxideya sotilgan soni 44 (≠ narx)', sold.orchid === 44 && Object.values(sold).every((n) => n < 1000));
}

// --- Tezkor buyurtma (olib ketish) ---
{
  const at = '2026-11-29T05:00:00.000Z';
  const info = { customer: 'Ali', phone: '+998901112233', address: 'kerak emas', note: '  Lenta bilan  ', pickupDate: '2026-12-01', pickupTime: '14:30' };
  const seed = run(createSeed(), { type: 'cart/add', productId: 'mix' });
  const r = run(seed, { type: 'order/quick', lines: [{ productId: 'tulip', qty: 2 }, { productId: 'daisy', qty: 1 }], info, createdAt: at });
  const q = r.orders[0]!;
  check('quick: bir nechta mahsulot', q.items.length === 2 && q.total === 2 * 215000 + 139000, String(q.total));
  check('quick: tur, sana, vaqt, izoh saqlanadi', q.type === 'quick-pickup' && q.pickupDate === '2026-12-01' && q.pickupTime === '14:30' && q.note === 'Lenta bilan');
  check('quick: manzil va yetkazish narxi saqlanmaydi', q.address === '' && q.deliveryFee === undefined);
  check('quick: savat o‘zgarmaydi', eq(r.cart, { mix: 1 }));
  check('quick: JSON aylanishidan o‘zgarishsiz o‘tadi', eq(sanitizeData(JSON.parse(JSON.stringify(r))), r));
  check('quick: sanasiz rad etiladi', run(seed, { type: 'order/quick', lines: [{ productId: 'tulip', qty: 1 }], info: { ...info, pickupDate: '' }, createdAt: at }) === seed);
  check('quick: noto‘g‘ri vaqt rad etiladi', run(seed, { type: 'order/quick', lines: [{ productId: 'tulip', qty: 1 }], info: { ...info, pickupTime: '25:00' }, createdAt: at }) === seed);
  check('quick: bo‘sh tanlov rad etiladi', run(seed, { type: 'order/quick', lines: [{ productId: 'nope', qty: 1 }, { productId: 'tulip', qty: 0 }], info, createdAt: at }) === seed);
  const st = run(r, { type: 'order/status', id: q.id, status: 'Yetkazildi' }).orders[0]!;
  check('status o‘zgarsa buyurtma ma’lumotlari saqlanadi', st.status === 'Yetkazildi' && st.pickupDate === '2026-12-01' && st.type === 'quick-pickup');
}

// --- Yetkazib berish ---
{
  const at = '2026-11-29T05:00:00.000Z';
  const info = { customer: 'Vali', phone: '+998901112233', address: ' Chilonzor, 5-uy ', fulfillment: 'delivery' as const };
  const withCart = run(createSeed(), { type: 'cart/add', productId: 'tulip' });
  check('standart: yetkazib berish o‘chiq, narx 0', withCart.settings.deliveryEnabled === false && withCart.settings.deliveryPrice === 0);
  check('o‘chiq bo‘lsa yetkazish buyurtmasi yaratilmaydi, savat qoladi', run(withCart, { type: 'order/place', info, createdAt: at }) === withCart);
  const on = run(withCart, { type: 'settings/update', patch: { deliveryEnabled: true, deliveryPrice: 30000 } });
  const d = run(on, { type: 'order/place', info, promoCode: 'GULLAR20', createdAt: at }).orders[0]!;
  check('delivery: tur, manzil, narx saqlanadi', d.type === 'delivery' && d.address === 'Chilonzor, 5-uy' && d.deliveryFee === 30000);
  check('delivery: promokod faqat mahsulotga, narx jamiga qo‘shiladi', d.subtotal === 215000 && d.discount === 43000 && d.total === 202000, String(d.total));
  check('delivery: manzilsiz rad etiladi', run(on, { type: 'order/place', info: { ...info, address: '  ' }, createdAt: at }) === on);
  const free = run(on, { type: 'settings/update', patch: { deliveryPrice: 0 } }, { type: 'order/place', info, createdAt: at }).orders[0]!;
  check('delivery: bepul — deliveryFee 0 saqlanadi', free.deliveryFee === 0 && free.total === 215000);
  const pk = run(on, { type: 'order/place', info: { ...info, fulfillment: 'pickup' }, createdAt: at }).orders[0]!;
  check('pickup: manzil va narx yo‘q', pk.type === 'pickup' && pk.address === '' && pk.deliveryFee === undefined && pk.total === 215000);
  const placed = run(on, { type: 'order/place', info, createdAt: at });
  check('narx keyin o‘zgarsa eski buyurtma o‘zgarmaydi', run(placed, { type: 'settings/update', patch: { deliveryPrice: 99000 } }).orders[0]!.deliveryFee === 30000);
  check('sozlama va buyurtma qayta yuklanganda saqlanadi', eq(parseData(JSON.stringify(placed)), placed));
  check('narx: manfiy → 0, kasr yaxlitlanadi', run(on, { type: 'settings/update', patch: { deliveryPrice: -5 } }).settings.deliveryPrice === 0 && run(on, { type: 'settings/update', patch: { deliveryPrice: 10.6 } }).settings.deliveryPrice === 11);
}

// --- Eski localStorage ma'lumotlari ---
{
  const old = JSON.parse(JSON.stringify(createSeed()));
  old.settings = { notifyOrders: false };
  old.orders[0].fromApp = true;
  old.brand.name = 'Mening do‘konim';
  const m = sanitizeData(old);
  check('eski buyurtmalar o‘zgarishsiz qoladi', eq(m.orders, old.orders));
  check('eski buyurtmaga tur qo‘shilmaydi', m.orders.every((x) => x.type === undefined));
  check('eski sozlamalar saqlanib, yangi maydonlar qo‘shiladi', eq(m.settings, { notifyOrders: false, deliveryEnabled: false, deliveryPrice: 0 }));
  check('eski brend va mahsulotlar saqlanadi', m.brand.name === 'Mening do‘konim' && eq(m.products, old.products));
  const bad = JSON.parse(JSON.stringify(createSeed()));
  Object.assign(bad.orders[0], { type: 'x', pickupDate: '2026-13-40', pickupTime: 'ertaga', deliveryFee: -1 });
  const b = sanitizeData(bad).orders[0]!;
  check('buzilgan yangi maydonlar tashlanadi, buyurtma qoladi', b.id === '#1042' && !('type' in b) && !('pickupDate' in b) && !('pickupTime' in b) && !('deliveryFee' in b));
}

// --- Sana/vaqt yordamchilari ---
check('sana tekshiruvi', isValidDate('2028-02-29') && !isValidDate('2026-02-29') && !isValidDate('01.12.2026'));
check('vaqt tekshiruvi', isValidTime('00:00') && isValidTime('23:59') && !isValidTime('24:00') && !isValidTime('9:00'));
{
  const now = new Date(2026, 10, 29, 15, 10);
  check('o‘tgan vaqt aniqlanadi', isPast('2026-11-29', '15:09', now) && !isPast('2026-11-29', '15:10', now) && !isPast('2026-11-30', '00:00', now));
}
check('sana formati', formatPickup('2026-12-01', '14:30') === '01.12.2026, 14:30');

console.log(`\n${passed} o‘tdi, ${failed} muvaffaqiyatsiz`);
process.exit(failed === 0 ? 0 : 1);
