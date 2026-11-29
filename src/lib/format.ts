export const formatPrice = (n: number): string =>
  `${n.toLocaleString('ru-RU').replace(/ /g, ' ')} so‘m`;
