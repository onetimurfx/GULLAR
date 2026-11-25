export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  oldPrice?: number;
  emoji: string;
  description: string;
}

export const CATEGORIES = ['Hammasi', 'Atirgullar', 'Buketlar', 'Mavsumiy', 'Xona gullari'] as const;

export const PRODUCTS: Product[] = [
  {
    id: 'rose-25',
    name: '25 ta qizil atirgul',
    category: 'Atirgullar',
    price: 289000,
    oldPrice: 349000,
    emoji: '🌹',
    description: 'Yangi uzilgan Ekvador atirgullari, ipak lenta bilan o‘ralgan.',
  },
  {
    id: 'tulip',
    name: 'Lolalar buketi',
    category: 'Buketlar',
    price: 215000,
    emoji: '🌷',
    description: '15 ta rang-barang lola, kraft qog‘ozda.',
  },
  {
    id: 'mix',
    name: 'Bahor aralash buketi',
    category: 'Buketlar',
    price: 249000,
    oldPrice: 289000,
    emoji: '💐',
    description: 'Mavsumiy gullardan nafis kompozitsiya.',
  },
  {
    id: 'sunflower',
    name: 'Kungaboqarlar',
    category: 'Mavsumiy',
    price: 179000,
    emoji: '🌻',
    description: '7 ta yirik kungaboqar — quyoshli kayfiyat uchun.',
  },
  {
    id: 'lavender',
    name: 'Lavanda guldastasi',
    category: 'Mavsumiy',
    price: 159000,
    emoji: '🪻',
    description: 'Xushbo‘y lavanda, quritib ham saqlash mumkin.',
  },
  {
    id: 'sakura',
    name: 'Sakura shoxlari',
    category: 'Mavsumiy',
    price: 199000,
    emoji: '🌸',
    description: 'Gullagan sakura shoxlari, vaza uchun.',
  },
  {
    id: 'daisy',
    name: 'Moychechak buketi',
    category: 'Buketlar',
    price: 139000,
    emoji: '🌼',
    description: 'Sodda va yoqimli — har kuni uchun.',
  },
  {
    id: 'monstera',
    name: 'Monstera (idishda)',
    category: 'Xona gullari',
    price: 259000,
    emoji: '🪴',
    description: 'Tirik xona o‘simligi, sopol idishda yetkaziladi.',
  },
];

export const formatPrice = (n: number): string =>
  `${n.toLocaleString('ru-RU').replace(/ /g, ' ')} so‘m`;
