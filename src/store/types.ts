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

export type Fulfillment = 'pickup' | 'delivery';

export const ORDER_TYPES = ['quick-pickup', 'pickup', 'delivery'] as const;
export type OrderType = (typeof ORDER_TYPES)[number];

export interface OrderInfo {
  customer: string;
  phone: string;
  /** Faqat yetkazib berishda saqlanadi */
  address: string;
  /** Berilmasa — do‘kondan olib ketish */
  fulfillment?: Fulfillment;
  /** Olib ketish sanasi, mahalliy vaqt: YYYY-MM-DD */
  pickupDate?: string;
  /** Olib ketish vaqti: HH:mm */
  pickupTime?: string;
  note?: string;
}

export interface OrderLine {
  productId: string;
  qty: number;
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
  /** Quyidagi maydonlar eski buyurtmalarda yo‘q */
  type?: OrderType;
  pickupDate?: string;
  pickupTime?: string;
  note?: string;
  /** Buyurtma vaqtidagi yetkazib berish narxi (total ichida). 0 — bepul. */
  deliveryFee?: number;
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
  deliveryEnabled: boolean;
  /** so‘m; 0 — bepul yetkazib berish */
  deliveryPrice: number;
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
