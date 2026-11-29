import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type Dispatch,
  type ReactNode,
} from 'react';
import { reducer, type Action } from './reducer';
import { DATA_KEY, loadData, parseData, saveData } from './storage';
import type { AppData, Brand, OrderInfo, OrderStatus, Product, Profile, PromoCode, Settings } from './types';

/** UI shu amallarni chaqiradi; reducer action'lari tashqariga chiqmaydi. */
export interface DataActions {
  resetDemo: () => void;
  updateBrand: (patch: Partial<Brand>) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  updateProfile: (patch: Partial<Profile>) => void;
  upsertProduct: (product: Product) => void;
  removeProduct: (id: string) => void;
  upsertPromo: (promo: PromoCode) => void;
  removePromo: (code: string) => void;
  placeOrder: (info: OrderInfo, promoCode?: string) => void;
  quickOrder: (productId: string, qty: number, info: OrderInfo, promoCode?: string) => void;
  setOrderStatus: (id: string, status: OrderStatus) => void;
  removeOrder: (id: string) => void;
  addToCart: (productId: string, qty?: number) => void;
  setCartQty: (productId: string, qty: number) => void;
  clearCart: () => void;
}

interface DataContextValue {
  data: AppData;
  actions: DataActions;
}

const DataContext = createContext<DataContextValue | null>(null);

function createActions(dispatch: Dispatch<Action>): DataActions {
  return {
    resetDemo: () => dispatch({ type: 'reset' }),
    updateBrand: (patch) => dispatch({ type: 'brand/update', patch }),
    updateSettings: (patch) => dispatch({ type: 'settings/update', patch }),
    updateProfile: (patch) => dispatch({ type: 'profile/update', patch }),
    upsertProduct: (product) => dispatch({ type: 'product/upsert', product }),
    removeProduct: (id) => dispatch({ type: 'product/remove', id }),
    upsertPromo: (promo) => dispatch({ type: 'promo/upsert', promo }),
    removePromo: (code) => dispatch({ type: 'promo/remove', code }),
    placeOrder: (info, promoCode) =>
      dispatch({
        type: 'order/place',
        info,
        createdAt: new Date().toISOString(),
        ...(promoCode ? { promoCode } : {}),
      }),
    quickOrder: (productId, qty, info, promoCode) =>
      dispatch({
        type: 'order/quick',
        productId,
        qty,
        info,
        createdAt: new Date().toISOString(),
        ...(promoCode ? { promoCode } : {}),
      }),
    setOrderStatus: (id, status) => dispatch({ type: 'order/status', id, status }),
    removeOrder: (id) => dispatch({ type: 'order/remove', id }),
    addToCart: (productId, qty) =>
      dispatch({ type: 'cart/add', productId, ...(qty === undefined ? {} : { qty }) }),
    setCartQty: (productId, qty) => dispatch({ type: 'cart/setQty', productId, qty }),
    clearCart: () => dispatch({ type: 'cart/clear' }),
  };
}

export function DataProvider({ children }: { children: ReactNode }) {
  const [data, dispatch] = useReducer(reducer, undefined, loadData);

  // Har bir o'zgarish localStorage'ga yoziladi
  useEffect(() => {
    saveData(data);
  }, [data]);

  // Boshqa tab/oynada (masalan, Admin Panel) o'zgarsa, shu yerda ham yangilanadi.
  // key === null — storage tozalangan holat (demo boshlang'ich holatga qaytadi).
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== null && e.key !== DATA_KEY) return;
      dispatch({ type: 'hydrate', data: parseData(e.key === null ? null : e.newValue) });
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const actions = useMemo(() => createActions(dispatch), []);
  const value = useMemo<DataContextValue>(() => ({ data, actions }), [data, actions]);

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData(): DataContextValue {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData faqat <DataProvider> ichida ishlaydi');
  return ctx;
}
