import { createSeed } from './seed';
import { isValidDate, isValidTime } from '../lib/pickup';
import { buildProduct, normalizePrice } from './selectors';
import {
  DATA_VERSION,
  ORDER_STATUSES,
  ORDER_TYPES,
  type AppData,
  type Brand,
  type Cart,
  type Order,
  type Profile,
  type OrderItem,
  type OrderStatus,
  type Product,
  type PromoCode,
  type Settings,
} from './types';

export const DATA_KEY = 'gullar.data.v1';

type Rec = Record<string, unknown>;

const isRec = (v: unknown): v is Rec => typeof v === 'object' && v !== null && !Array.isArray(v);
const isStr = (v: unknown): v is string => typeof v === 'string';
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

/** Eski fayl nomlari (localStorage'da saqlangan mahsulotlar uchun) → yangi nomlar */
const LEGACY_PHOTOS: Record<string, string> = {
  'photos/rose-25.jpg': 'photos/red-white-roses.jpg',
  'photos/rose-pink.jpg': 'photos/pink-roses-burlap.jpg',
  'photos/rose-white.jpg': 'photos/white-roses-kraft.jpg',
  'photos/rose-101.jpg': 'photos/white-roses-large.jpg',
  'photos/tulip.jpg': 'photos/pink-yellow-peony-roses.jpg',
  'photos/mix.jpg': 'photos/peach-white-roses.jpg',
  'photos/peony.jpg': 'photos/magenta-spray-roses.jpg',
  'photos/daisy.jpg': 'photos/white-chrysanthemum.jpg',
  'photos/bride.jpg': 'photos/pink-white-mixed-bouquet.jpg',
  'photos/sunflower.jpg': 'photos/yellow-peach-roses.jpg',
  'photos/lavender.jpg': 'photos/white-lilies.jpg',
  'photos/sakura.jpg': 'photos/pink-spray-roses.jpg',
  'photos/hydrangea.jpg': 'photos/hydrangea-mix.jpg',
  'photos/monstera.jpg': 'photos/rose-box.jpg',
  'photos/orchid.jpg': 'photos/blue-roses-mini.jpg',
  'photos/succulents.jpg': 'photos/spray-roses-mega.jpg',
};

const bool = (v: unknown, d: boolean): boolean => (typeof v === 'boolean' ? v : d);

function toProduct(v: unknown): Product | null {
  if (!isRec(v)) return null;
  const { id, name, category, price, oldPrice, emoji, description, image, sold } = v;
  if (!isStr(id) || !isStr(name) || !isStr(category) || !isStr(emoji) || !isStr(description)) {
    return null;
  }
  if (!isNum(price) || price < 0) return null;
  return buildProduct({
    id,
    name,
    category,
    price,
    oldPrice: isNum(oldPrice) && oldPrice > 0 ? oldPrice : undefined,
    emoji,
    description,
    image: isStr(image) ? (LEGACY_PHOTOS[image] ?? image) : '',
    inStock: bool(v.inStock, true),
    isNew: bool(v.isNew, false),
    special: bool(v.special, false),
    sold: isNum(sold) && sold >= 0 ? Math.round(sold) : 0,
  });
}

function toOrderItem(v: unknown): OrderItem | null {
  if (!isRec(v)) return null;
  const { productId, name, price, qty } = v;
  if (!isStr(productId) || !isStr(name) || !isNum(price) || !isNum(qty)) return null;
  if (price < 0 || !Number.isInteger(qty) || qty <= 0) return null;
  return { productId, name, price, qty };
}

const isStatus = (v: unknown): v is OrderStatus =>
  ORDER_STATUSES.some((s) => s === v);

function toOrder(v: unknown): Order | null {
  if (!isRec(v)) return null;
  const { id, customer, items, subtotal, discount, total, promoCode, status, createdAt } = v;
  const { pickupDate, pickupTime, note, deliveryFee } = v;
  const type = ORDER_TYPES.find((t) => t === v.type);
  const phone = isStr(v.phone) ? v.phone : '';
  const address = isStr(v.address) ? v.address : '';
  if (!isStr(id) || !isStr(customer) || !isStr(createdAt) || !isStatus(status)) return null;
  if (!isNum(subtotal) || !isNum(discount) || !isNum(total) || !Array.isArray(items)) return null;
  const list = items.map(toOrderItem).filter((i): i is OrderItem => i !== null);
  return {
    id,
    customer,
    phone,
    address,
    items: list,
    subtotal,
    discount,
    total,
    ...(isStr(promoCode) && promoCode !== '' ? { promoCode } : {}),
    status,
    fromApp: bool(v.fromApp, false),
    createdAt,
    ...(type ? { type } : {}),
    ...(isStr(pickupDate) && isValidDate(pickupDate) ? { pickupDate } : {}),
    ...(isStr(pickupTime) && isValidTime(pickupTime) ? { pickupTime } : {}),
    ...(isStr(note) && note !== '' ? { note } : {}),
    ...(isNum(deliveryFee) && deliveryFee >= 0 ? { deliveryFee } : {}),
  };
}

function toPromo(v: unknown): PromoCode | null {
  if (!isRec(v)) return null;
  const { code, percent, active } = v;
  if (!isStr(code) || code.trim() === '' || !isNum(percent) || typeof active !== 'boolean') {
    return null;
  }
  return {
    code: code.trim().toUpperCase(),
    percent: Math.min(100, Math.max(1, Math.round(percent))),
    active,
  };
}

/** Ro'yxatni elementma-element tekshiradi va takroriy kalitlarni tashlaydi. */
function toList<T>(raw: unknown, convert: (v: unknown) => T | null, key: (t: T) => string): T[] | null {
  if (!Array.isArray(raw)) return null;
  const seen = new Set<string>();
  const out: T[] = [];
  for (const entry of raw) {
    const item = convert(entry);
    if (item === null) continue;
    const k = key(item);
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(item);
  }
  return out;
}

function toBrand(raw: unknown, fallback: Brand): Brand {
  if (!isRec(raw)) return fallback;
  const pick = (k: keyof Brand): string => {
    const v = raw[k];
    return isStr(v) ? v : fallback[k];
  };
  return {
    name: pick('name'),
    tagline: pick('tagline'),
    logoEmoji: pick('logoEmoji'),
    logoImage: pick('logoImage'),
    phone: pick('phone'),
  };
}

function toSettings(raw: unknown, fallback: Settings): Settings {
  if (!isRec(raw)) return fallback;
  return {
    notifyOrders: bool(raw.notifyOrders, fallback.notifyOrders),
    deliveryEnabled: bool(raw.deliveryEnabled, fallback.deliveryEnabled),
    deliveryPrice: isNum(raw.deliveryPrice) ? normalizePrice(raw.deliveryPrice) : fallback.deliveryPrice,
  };
}

function toProfile(raw: unknown, fallback: Profile): Profile {
  if (!isRec(raw)) return fallback;
  return { name: isStr(raw.name) ? raw.name : '', phone: isStr(raw.phone) ? raw.phone : '' };
}

function toCart(raw: unknown, products: Product[]): Cart {
  if (!isRec(raw)) return {};
  const cart: Cart = {};
  for (const p of products) {
    const q = raw[p.id];
    if (isNum(q) && Number.isInteger(q) && q > 0) cart[p.id] = q;
  }
  return cart;
}

/**
 * Har qanday qiymatdan to'g'ri AppData yasaydi. Buzilgan bo'lim seed bilan almashtiriladi,
 * buzilgan elementlar tashlab yuboriladi — noto'g'ri localStorage ilovani yiqita olmaydi.
 */
export function sanitizeData(value: unknown): AppData {
  const seed = createSeed();
  if (!isRec(value) || value.version !== DATA_VERSION) return seed;

  const products = toList(value.products, toProduct, (p) => p.id) ?? seed.products;
  return {
    version: DATA_VERSION,
    products,
    orders: toList(value.orders, toOrder, (o) => o.id) ?? seed.orders,
    brand: toBrand(value.brand, seed.brand),
    promos: toList(value.promos, toPromo, (p) => p.code) ?? seed.promos,
    settings: toSettings(value.settings, seed.settings),
    profile: toProfile(value.profile, seed.profile),
    cart: toCart(value.cart, products),
  };
}

export function parseData(raw: string | null): AppData {
  if (!raw) return createSeed();
  try {
    return sanitizeData(JSON.parse(raw));
  } catch {
    return createSeed();
  }
}

export function loadData(): AppData {
  try {
    return parseData(localStorage.getItem(DATA_KEY));
  } catch {
    return createSeed();
  }
}

/** Saqlandi bo‘lsa true. false — xotira to‘lgan yoki yozish taqiqlangan (UI buni ko‘rsatadi). */
export function saveData(data: AppData): boolean {
  try {
    const json = JSON.stringify(data);
    // Bir xil qiymatni qayta yozmaymiz — boshqa tablarda keraksiz 'storage' hodisasi chiqmaydi.
    if (localStorage.getItem(DATA_KEY) !== json) localStorage.setItem(DATA_KEY, json);
    return true;
  } catch {
    return false;
  }
}
