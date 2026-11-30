import { createSeed } from './seed';
import {
  calcTotals,
  findActivePromo,
  itemsFromCart,
  itemsFromLines,
  nextOrderId,
  normalizeCode,
  normalizePrice,
} from './selectors';
import { isAddressOk } from '../lib/validate';
import { isValidDate, isValidTime } from '../lib/pickup';
import type {
  AppData,
  Brand,
  Cart,
  Order,
  OrderInfo,
  OrderLine,
  OrderItem,
  OrderStatus,
  OrderType,
  Product,
  Profile,
  PromoCode,
  Settings,
} from './types';

export type Action =
  | { type: 'hydrate'; data: AppData }
  | { type: 'reset' }
  | { type: 'brand/update'; patch: Partial<Brand> }
  | { type: 'settings/update'; patch: Partial<Settings> }
  | { type: 'profile/update'; patch: Partial<Profile> }
  | { type: 'product/upsert'; product: Product }
  | { type: 'product/remove'; id: string }
  | { type: 'promo/upsert'; promo: PromoCode }
  | { type: 'promo/remove'; code: string }
  | { type: 'order/place'; info: OrderInfo; promoCode?: string; createdAt: string }
  | { type: 'order/quick'; lines: OrderLine[]; info: OrderInfo; promoCode?: string; createdAt: string }
  | { type: 'order/status'; id: string; status: OrderStatus }
  | { type: 'order/remove'; id: string }
  | { type: 'cart/add'; productId: string; qty?: number }
  | { type: 'cart/setQty'; productId: string; qty: number }
  | { type: 'cart/clear' };

const clampPercent = (n: number): number => Math.min(100, Math.max(1, Math.round(n)));

/** Buyurtma yaratadi, sotilgan sonini oshiradi va profilni eslab qoladi. */
function place(
  state: AppData,
  items: OrderItem[],
  info: OrderInfo,
  type: OrderType,
  promoCode: string | undefined,
  createdAt: string,
  cart: Cart,
): AppData {
  if (items.length === 0) return state;
  const delivery = type === 'delivery';
  // O‘chirilgan xizmat yoki manzilsiz yetkazib berish buyurtmasi yaratilmaydi
  if (delivery && (!state.settings.deliveryEnabled || !isAddressOk(info.address))) return state;
  const deliveryFee = delivery ? state.settings.deliveryPrice : 0;
  const note = info.note?.trim();
  const promo = findActivePromo(state.promos, promoCode ?? '');
  const order: Order = {
    id: nextOrderId(state.orders),
    customer: info.customer,
    phone: info.phone,
    address: delivery ? info.address.trim() : '',
    items,
    ...calcTotals(items, promo, deliveryFee),
    ...(promo ? { promoCode: promo.code } : {}),
    status: 'Yangi',
    fromApp: true,
    createdAt,
    type,
    ...(type === 'quick-pickup' ? { pickupDate: info.pickupDate, pickupTime: info.pickupTime } : {}),
    ...(note ? { note } : {}),
    ...(delivery ? { deliveryFee } : {}),
  };
  const qtyById = new Map(items.map((i) => [i.productId, i.qty]));
  return {
    ...state,
    orders: [order, ...state.orders],
    products: state.products.map((p) => (qtyById.has(p.id) ? { ...p, sold: p.sold + (qtyById.get(p.id) ?? 0) } : p)),
    profile: { name: info.customer, phone: info.phone },
    cart,
  };
}

/** Sof funksiya: tashqi holat, Date yoki localStorage ishlatmaydi. */
export function reducer(state: AppData, action: Action): AppData {
  switch (action.type) {
    case 'hydrate':
      return action.data;

    case 'reset':
      return createSeed();

    case 'brand/update':
      return { ...state, brand: { ...state.brand, ...action.patch } };

    case 'settings/update':
      {
      const settings = { ...state.settings, ...action.patch };
      return { ...state, settings: { ...settings, deliveryPrice: normalizePrice(settings.deliveryPrice) } };
    }

    case 'profile/update':
      return { ...state, profile: { ...state.profile, ...action.patch } };

    case 'product/upsert': {
      const exists = state.products.some((p) => p.id === action.product.id);
      return {
        ...state,
        products: exists
          ? state.products.map((p) => (p.id === action.product.id ? action.product : p))
          : [...state.products, action.product],
      };
    }

    case 'product/remove': {
      const { [action.id]: _removed, ...cart } = state.cart;
      return { ...state, products: state.products.filter((p) => p.id !== action.id), cart };
    }

    case 'promo/upsert': {
      const code = normalizeCode(action.promo.code);
      if (code === '') return state;
      const promo: PromoCode = {
        code,
        percent: clampPercent(action.promo.percent),
        active: action.promo.active,
      };
      const exists = state.promos.some((p) => p.code === code);
      return {
        ...state,
        promos: exists
          ? state.promos.map((p) => (p.code === code ? promo : p))
          : [...state.promos, promo],
      };
    }

    case 'promo/remove': {
      const code = normalizeCode(action.code);
      return { ...state, promos: state.promos.filter((p) => p.code !== code) };
    }

    case 'order/place': {
      const type: OrderType = action.info.fulfillment === 'delivery' ? 'delivery' : 'pickup';
      const items = itemsFromCart(state.products, state.cart);
      return place(state, items, action.info, type, action.promoCode, action.createdAt, {});
    }

    case 'order/quick': {
      const { pickupDate = '', pickupTime = '' } = action.info;
      if (!isValidDate(pickupDate) || !isValidTime(pickupTime)) return state;
      const items = itemsFromLines(state.products, action.lines);
      // Tezkor buyurtma savatga tegmaydi
      return place(state, items, action.info, 'quick-pickup', action.promoCode, action.createdAt, state.cart);
    }

    case 'order/status':
      return {
        ...state,
        orders: state.orders.map((o) => (o.id === action.id ? { ...o, status: action.status } : o)),
      };

    case 'order/remove':
      return { ...state, orders: state.orders.filter((o) => o.id !== action.id) };

    case 'cart/add': {
      const product = state.products.find((p) => p.id === action.productId);
      if (!product || !product.inStock) return state;
      const qty = Math.max(1, Math.floor(action.qty ?? 1));
      return {
        ...state,
        cart: { ...state.cart, [action.productId]: (state.cart[action.productId] ?? 0) + qty },
      };
    }

    case 'cart/setQty': {
      const qty = Math.floor(action.qty);
      const { [action.productId]: _removed, ...rest } = state.cart;
      if (qty <= 0 || !state.products.some((p) => p.id === action.productId)) {
        return { ...state, cart: rest };
      }
      return { ...state, cart: { ...rest, [action.productId]: qty } };
    }

    case 'cart/clear':
      return { ...state, cart: {} };
  }
}
