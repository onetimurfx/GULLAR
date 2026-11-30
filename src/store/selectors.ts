import type { Cart, Order, OrderItem, OrderLine, OrderType, Product, PromoCode } from './types';

export const ORDER_TYPE_LABELS: Record<OrderType, string> = {
  'quick-pickup': 'Tezkor buyurtma — olib ketish',
  pickup: 'Oddiy buyurtma — olib ketish',
  delivery: 'Yetkazib berish',
};

/** Eski buyurtmalarda tur saqlanmagan — taxmin qilmaymiz */
export const orderTypeLabel = (type: OrderType | undefined): string =>
  type ? ORDER_TYPE_LABELS[type] : 'Turi ko‘rsatilmagan';

export const MAX_DELIVERY_PRICE = 10_000_000;

export const normalizePrice = (n: number): number =>
  Number.isFinite(n) ? Math.min(MAX_DELIVERY_PRICE, Math.max(0, Math.round(n))) : 0;

export const ALL_CATEGORIES = 'Hammasi';

export const normalizeCode = (code: string): string => code.trim().toUpperCase();

const CATEGORY_EMOJI: Record<string, string> = {
  Atirgullar: '🌹',
  Buketlar: '💐',
  Mavsumiy: '🌻',
  'Xona gullari': '🪴',
};

export const emojiForCategory = (category: string): string => CATEGORY_EMOJI[category] ?? '🌸';

/** Mahsulotni kanonik kalit tartibida yig'adi (localStorage'dan aylanib kelganda o'zgarmasligi uchun). */
export function buildProduct(p: Omit<Product, 'oldPrice'> & { oldPrice?: number | undefined }): Product {
  return {
    id: p.id,
    name: p.name,
    category: p.category,
    price: p.price,
    ...(p.oldPrice !== undefined && p.oldPrice > p.price ? { oldPrice: p.oldPrice } : {}),
    emoji: p.emoji,
    description: p.description,
    image: p.image,
    inStock: p.inStock,
    isNew: p.isNew,
    special: p.special,
    sold: p.sold,
  };
}

export const isDiscounted = (p: Product): boolean => p.oldPrice !== undefined && p.oldPrice > p.price;

export const discountPercent = (p: Product): number =>
  p.oldPrice !== undefined && p.oldPrice > p.price ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;

/** Chegirmasiz (asl) narx */
export const basePrice = (p: Product): number => (isDiscounted(p) ? (p.oldPrice ?? p.price) : p.price);

/** Mahsulotga foiz bo'yicha chegirma qo'yadi (0 — chegirmani olib tashlaydi). */
export function withDiscount(p: Product, percent: number): Product {
  const base = basePrice(p);
  const pct = Math.min(90, Math.max(0, Math.round(percent)));
  if (pct === 0) return buildProduct({ ...p, price: base, oldPrice: undefined });
  return buildProduct({ ...p, price: Math.round((base * (100 - pct)) / 100 / 100) * 100, oldPrice: base });
}

export function findActivePromo(promos: PromoCode[], code: string): PromoCode | undefined {
  const c = normalizeCode(code);
  if (c === '') return undefined;
  return promos.find((p) => p.active && p.code === c);
}

/** Savatdagi mavjud va sotuvda bor mahsulotlar (mahsulotlar ro'yxati tartibida). */
export function itemsFromCart(products: Product[], cart: Cart): OrderItem[] {
  const items: OrderItem[] = [];
  for (const p of products) {
    const qty = cart[p.id] ?? 0;
    if (qty > 0 && p.inStock) items.push({ productId: p.id, name: p.name, price: p.price, qty });
  }
  return items;
}

/** Tanlangan qatorlardan buyurtma mahsulotlari: takrorlar qo‘shiladi, tugagan/noma’lumlar tashlanadi. */
export function itemsFromLines(products: Product[], lines: OrderLine[]): OrderItem[] {
  const cart: Cart = {};
  for (const l of lines) {
    const qty = Math.floor(l.qty);
    if (qty > 0) cart[l.productId] = (cart[l.productId] ?? 0) + qty;
  }
  return itemsFromCart(products, cart);
}

/** Promokod faqat mahsulotlarga amal qiladi; yetkazib berish narxi jamiga qo‘shiladi. */
export function calcTotals(
  items: OrderItem[],
  promo?: PromoCode,
  deliveryFee = 0,
): { subtotal: number; discount: number; total: number } {
  const subtotal = items.reduce((n, i) => n + i.qty * i.price, 0);
  const discount = promo ? Math.round((subtotal * promo.percent) / 100) : 0;
  return { subtotal, discount, total: subtotal - discount + deliveryFee };
}

export function cartCount(cart: Cart, products: Product[]): number {
  return itemsFromCart(products, cart).reduce((n, i) => n + i.qty, 0);
}

/** Kategoriyalar mahsulotlardan olinadi — mahsulot qo'shilganda/o'chirilganda avtomatik yangilanadi. */
export function getCategories(products: Product[]): string[] {
  return [ALL_CATEGORIES, ...new Set(products.map((p) => p.category))];
}

export function nextOrderId(orders: Order[]): string {
  const max = orders.reduce((m, o) => {
    const n = Number.parseInt(o.id.replace(/\D/g, ''), 10);
    return Number.isFinite(n) ? Math.max(m, n) : m;
  }, 1000);
  return `#${max + 1}`;
}

export interface HomeSection {
  id: 'best' | 'discounts' | 'new' | 'bouquets' | 'special';
  icon: string;
  title: string;
  /** Avto-harakat tezligi (px/s) — bo'limlar bir xil sinxron ketmasligi uchun farq qiladi */
  speed: number;
  /** Kartadagi belgi: best — reyting (#1), new — "Yangi", special — "Maxsus"; discounts/bouquets — standart */
  tag: 'rank' | 'new' | 'special' | null;
  items: Product[];
}

const MIN_ITEMS = 4;

/**
 * Bosh sahifadagi 5 ta harakatlanuvchi bo'lim. Bo'limlar tartib bilan to'ldiriladi:
 * avval boshqa bo'limda ishlatilmagan mahsulotlar olinadi, bo'lim kamida 4 ta bo'lishi uchun
 * kerak bo'lsa takrorlanadiganlari qo'shiladi. Bo'sh bo'limlar chiqarilmaydi.
 */
export function homeSections(products: Product[]): HomeSection[] {
  const available = products.filter((p) => p.inStock);
  const bySold = (a: Product, b: Product) => b.sold - a.sold;
  const used = new Set<string>();

  const pick = (candidates: Product[], max: number): Product[] => {
    const fresh = candidates.filter((p) => !used.has(p.id)).slice(0, max);
    const items =
      fresh.length >= MIN_ITEMS
        ? fresh
        : [...fresh, ...candidates.filter((p) => used.has(p.id))].slice(0, Math.max(MIN_ITEMS, fresh.length));
    items.forEach((p) => used.add(p.id));
    return items;
  };

  const sections: HomeSection[] = [
    {
      id: 'best',
      icon: '🏆',
      title: 'Oyning eng ko‘p sotilgan gullari',
      speed: 28,
      tag: 'rank',
      items: pick([...available].sort(bySold), 5),
    },
    {
      id: 'discounts',
      icon: '🏷️',
      title: 'Chegirmalar',
      speed: 34,
      tag: null,
      items: pick(available.filter(isDiscounted).sort((a, b) => discountPercent(b) - discountPercent(a)), 5),
    },
    {
      id: 'new',
      icon: '✨',
      title: 'Yangi kelgan gullar',
      speed: 24,
      tag: 'new',
      items: pick(available.filter((p) => p.isNew).sort(bySold), 6),
    },
    {
      id: 'bouquets',
      icon: '💐',
      title: 'Mashhur buketlar',
      speed: 30,
      tag: null,
      items: pick(available.filter((p) => p.category === 'Buketlar').sort(bySold), 6),
    },
    {
      id: 'special',
      icon: '🎁',
      title: 'Maxsus takliflar',
      speed: 26,
      tag: 'special',
      items: pick(available.filter((p) => p.special).sort(bySold), 6),
    },
  ];
  return sections.filter((s) => s.items.length > 0);
}
