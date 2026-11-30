import { buildProduct, calcTotals } from './selectors';
import {
  DATA_VERSION,
  type AppData,
  type Order,
  type OrderStatus,
  type Product,
  type PromoCode,
} from './types';

interface Opts {
  /** public/photos ichidagi fayl nomi (kengaytmasiz) */
  photo: string;
  old?: number;
  desc: string;
  sold: number;
  isNew?: boolean;
  special?: boolean;
  inStock?: boolean;
}

/** Seed rasmlari `public/photos/<photo>.jpg`. Fayl bo'lmasa — fallback ko'rinish chiqadi. */
const p = (id: string, name: string, category: string, emoji: string, price: number, o: Opts): Product =>
  buildProduct({
    id,
    name,
    category,
    price,
    oldPrice: o.old,
    emoji,
    description: o.desc,
    image: `photos/${o.photo}.jpg`,
    inStock: o.inStock ?? true,
    isNew: o.isNew ?? false,
    special: o.special ?? false,
    sold: o.sold,
  });

const products = (): Product[] => [
  p('rose-25', 'Qizil va oq atirgullar buketi', 'Atirgullar', '🌹', 289000, {
    photo: 'red-white-roses',
    old: 349000,
    desc: 'Qizil va krem atirgullar, yashil barglar bilan — nafis o‘ramda.',
    sold: 142,
  }),
  p('rose-pink', 'Pushti atirgullar buketi', 'Atirgullar', '🌸', 199000, {
    photo: 'pink-roses-burlap',
    desc: 'Nafis pushti atirgullar, jut o‘ramda.',
    sold: 128,
  }),
  p('rose-white', 'Oq atirgullar buketi', 'Atirgullar', '🤍', 259000, {
    photo: 'white-roses-kraft',
    desc: 'Toza oq atirgullar — nozik va oqko‘ngil sovg‘a.',
    sold: 117,
  }),
  p('rose-101', 'Katta oq atirgullar buketi', 'Atirgullar', '🤍', 1290000, {
    photo: 'white-roses-large',
    old: 1490000,
    desc: 'Yodda qoladigan sovg‘a — yuzlab oq atirgullardan yirik buket.',
    sold: 58,
    special: true,
  }),
  p('tulip', 'Sariq-pushti bahor buketi', 'Buketlar', '🌺', 215000, {
    photo: 'pink-yellow-peony-roses',
    desc: 'Sariq va to‘q pushti gullardan yorqin bahor buketi.',
    sold: 84,
    isNew: true,
  }),
  p('mix', 'Bahor aralash buketi', 'Buketlar', '💐', 249000, {
    photo: 'peach-white-roses',
    old: 289000,
    desc: 'Shaftoli, pushti va oq atirgullardan nafis kompozitsiya.',
    sold: 88,
  }),
  p('peony', 'Pion atirgullar buketi', 'Buketlar', '🌸', 329000, {
    photo: 'magenta-spray-roses',
    desc: 'Yumshoq, pionga o‘xshash pushti atirgullar.',
    sold: 52,
    isNew: true,
  }),
  p('daisy', 'Oq krizantema buketi', 'Buketlar', '🌼', 139000, {
    photo: 'white-chrysanthemum',
    desc: 'Oq krizantema va sariq atirgullar — yorqin va yoqimli.',
    sold: 79,
    isNew: true,
  }),
  p('bride', 'Kelin guldastasi', 'Buketlar', '🤍', 459000, {
    photo: 'pink-white-mixed-bouquet',
    desc: 'Gortenziya, krizantema va atirgullardan nafis pushti-oq guldasta.',
    sold: 47,
    special: true,
  }),
  p('sunflower', 'Quyoshli sariq buket', 'Mavsumiy', '💛', 179000, {
    photo: 'yellow-peach-roses',
    old: 209000,
    desc: 'Sariq va shaftoli atirgullardan quyoshli kayfiyat uchun buket.',
    sold: 71,
  }),
  p('lavender', 'Liliya guldastasi', 'Mavsumiy', '🪷', 159000, {
    photo: 'white-lilies',
    desc: 'Yirik oq liliyalar — xushbo‘y va hashamatli.',
    sold: 104,
  }),
  p('sakura', 'Pushti buta atirgullar', 'Mavsumiy', '🌸', 199000, {
    photo: 'pink-spray-roses',
    desc: 'Sakura rangidagi mayda atirgullardan to‘la buket.',
    sold: 47,
    inStock: false,
  }),
  p('hydrangea', 'Gortenziya buketi', 'Mavsumiy', '💠', 229000, {
    photo: 'hydrangea-mix',
    old: 269000,
    desc: 'Ko‘k, yashil va pushti gortenziyalardan yirik buket.',
    sold: 66,
  }),
  p('monstera', 'Atirgul qutisi', 'Atirgullar', '🎀', 259000, {
    photo: 'rose-box',
    desc: 'Pushti atirgullar lenta bilan bezatilgan qutida.',
    sold: 96,
    special: true,
  }),
  p('orchid', 'Ko‘k atirgullar mini buketi', 'Atirgullar', '💙', 159000, {
    photo: 'blue-roses-mini',
    old: 189000,
    desc: 'Ko‘k atirgullardan kichik, jutga o‘ralgan buket.',
    sold: 44,
    special: true,
  }),
  p('succulents', 'Mega buket', 'Buketlar', '💐', 1690000, {
    photo: 'spray-roses-mega',
    old: 1890000,
    desc: 'Yuzlab mayda atirgullardan yirik, ko‘zni qamashtiruvchi buket.',
    sold: 29,
    isNew: true,
  }),
];

const promos = (): PromoCode[] => [
  { code: 'GULLAR20', percent: 20, active: true },
  { code: 'BAHOR10', percent: 10, active: true },
];

function orders(list: Product[]): Order[] {
  const make = (
    id: string,
    customer: string,
    phone: string,
    address: string,
    lines: [string, number][],
    status: OrderStatus,
    createdAt: string,
  ): Order => {
    const items = lines.flatMap(([productId, qty]) => {
      const prod = list.find((x) => x.id === productId);
      return prod ? [{ productId, name: prod.name, price: prod.price, qty }] : [];
    });
    return { id, customer, phone, address, items, ...calcTotals(items), status, fromApp: false, createdAt };
  };

  return [
    make('#1042', 'Dilnoza A.', '+998 90 111 22 33', 'Yunusobod, 12-uy', [['rose-25', 1]], 'Yangi', '2026-11-27T09:12:00.000Z'),
    make('#1041', 'Aziz R.', '+998 91 222 33 44', 'Chilonzor, 9-kvartal', [['mix', 1], ['sunflower', 1]], 'Yo‘lda', '2026-11-26T15:40:00.000Z'),
    make('#1040', 'Madina K.', '+998 93 333 44 55', 'Mirobod, 4-uy', [['lavender', 1]], 'Yetkazildi', '2026-11-26T08:05:00.000Z'),
    make('#1039', 'Sherzod T.', '+998 94 444 55 66', 'Sergeli, 21-uy', [['tulip', 1]], 'Yetkazildi', '2026-11-25T11:30:00.000Z'),
    make('#1038', 'Jasur B.', '+998 97 555 66 77', 'Mirzo Ulug‘bek, 7-uy', [['peony', 1]], 'Yetkazildi', '2026-11-23T13:10:00.000Z'),
    make('#1037', 'Nodira S.', '+998 99 666 77 88', 'Yakkasaroy, 15-uy', [['rose-pink', 1], ['daisy', 1]], 'Yetkazildi', '2026-11-22T10:20:00.000Z'),
  ];
}

/** Har safar yangi obyekt qaytaradi — seed hech qachon umumiy holatga aylanib qolmaydi. */
export function createSeed(): AppData {
  const list = products();
  return {
    version: DATA_VERSION,
    products: list,
    orders: orders(list),
    brand: {
      name: 'Gullar',
      tagline: 'Premium gul do‘koni',
      logoEmoji: '🌷',
      logoImage: '',
      phone: '+998 90 123 45 67',
    },
    promos: promos(),
    settings: { notifyOrders: true, deliveryEnabled: false, deliveryPrice: 0 },
    profile: { name: '', phone: '' },
    cart: {},
  };
}
