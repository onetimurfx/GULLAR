export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  /** Chegirmadan oldingi narx. Bor bo'lsa va price'dan katta bo'lsa — mahsulot chegirmada. */
  oldPrice?: number;
  /** Rasm bo'lmaganda ko'rsatiladigan emoji */
  emoji: string;
  description: string;
  /** URL, data URL yoki public/photos ichidagi yo'l. Bo'sh yoki yuklanmasa — emoji ko'rsatiladi. */
  image: string;
  inStock: boolean;
  isNew: boolean;
  special: boolean;
  /** Sotilganlar soni ("Oyning eng ko'p sotilgan gullari" bo'limi shunga qarab tuziladi) */
  sold: number;
}

export const ORDER_STATUSES = ['Yangi', 'Yo‘lda', 'Yetkazildi', 'Bekor qilingan'] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface OrderItem {
  productId: string;
  /** Buyurtma vaqtidagi nom va narx saqlanadi — keyin mahsulot o'zgarsa ham tarix buzilmaydi. */
  name: string;
  price: number;
  qty: number;
}

export interface OrderInfo {
  customer: string;
  phone: string;
  address: string;
}

export interface Order {
  id: string;
  customer: string;
  phone: string;
  address: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  total: number;
  promoCode?: string;
  status: OrderStatus;
  /** Mini App'dan berilgan buyurtmalar — mijozning "Buyurtmalar tarixi"da ko'rinadi */
  fromApp: boolean;
  /** ISO sana */
  createdAt: string;
}

export interface Brand {
  name: string;
  tagline: string;
  logoEmoji: string;
  /** Yuklangan logotip (data URL). Bo'lsa emoji o'rniga shu ko'rsatiladi. */
  logoImage: string;
  phone: string;
}

export interface PromoCode {
  /** Doim katta harflarda */
  code: string;
  /** 1–100 */
  percent: number;
  active: boolean;
}

export interface Settings {
  notifyOrders: boolean;
}

export interface Profile {
  name: string;
  phone: string;
}

/** productId -> miqdor */
export type Cart = Record<string, number>;

export const DATA_VERSION = 1;

export interface AppData {
  version: typeof DATA_VERSION;
  products: Product[];
  orders: Order[];
  brand: Brand;
  promos: PromoCode[];
  settings: Settings;
  profile: Profile;
  cart: Cart;
}
