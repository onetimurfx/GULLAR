/** Olib ketish sanasi/vaqti — qurilmaning mahalliy vaqtida, matn ko‘rinishida saqlanadi (soat mintaqasi o‘girilmaydi). */

const pad = (n: number): string => String(n).padStart(2, '0');

export const toDateValue = (d: Date): string => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export function isValidDate(v: string): boolean {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
  if (!m) return false;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return toDateValue(d) === v;
}

export const isValidTime = (v: string): boolean => /^([01]\d|2[0-3]):[0-5]\d$/.test(v);

/** To‘g‘ri sana va vaqt hozirgi daqiqadan oldin bo‘lsa — true */
export const isPast = (date: string, time: string, now: Date): boolean =>
  `${date}T${time}` < `${toDateValue(now)}T${pad(now.getHours())}:${pad(now.getMinutes())}`;

export function formatPickup(date: string, time: string): string {
  const [y, m, d] = date.split('-');
  return `${d}.${m}.${y}, ${time}`;
}

/** Buyurtma yaratilgan vaqt: dd.mm.yyyy, HH:mm (mahalliy vaqt) — barcha qurilmalarda bir xil */
export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}, ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
