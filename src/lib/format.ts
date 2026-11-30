export const formatPrice = (n: number): string =>
  `${n.toLocaleString('ru-RU').replace(/ /g, ' ')} so‘m`;

/** Yetkazib berish narxi: 0 — bepul */
export const formatDeliveryFee = (n: number): string => (n === 0 ? 'Bepul' : formatPrice(n));
