export interface HSL {
  h: number;
  s: number;
  l: number;
}

export const clamp = (n: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, n));

export const wrapHue = (h: number): number => ((h % 360) + 360) % 360;

/** "#abc" | "abc" | "#aabbcc" -> "#aabbcc" (kichik harflarda), noto'g'ri bo'lsa null. */
export function normalizeHex(input: string): string | null {
  let v = input.trim().replace(/^#/, '');
  if (/^[0-9a-f]{3}$/i.test(v)) v = v.split('').map((c) => c + c).join('');
  return /^[0-9a-f]{6}$/i.test(v) ? `#${v.toLowerCase()}` : null;
}

export function hexToHsl(hex: string): HSL {
  const n = parseInt(hex.slice(1), 16);
  const r = ((n >> 16) & 255) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (d !== 0) {
    s = d / (1 - Math.abs(2 * l - 1));
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
  }
  return { h: wrapHue(h), s: s * 100, l: l * 100 };
}

export function hslToHex({ h, s, l }: HSL): string {
  const S = clamp(s, 0, 100) / 100;
  const L = clamp(l, 0, 100) / 100;
  const k = (n: number) => (n + wrapHue(h) / 30) % 12;
  const a = S * Math.min(L, 1 - L);
  const f = (n: number) =>
    L - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  const to = (x: number) =>
    Math.round(clamp(x, 0, 1) * 255)
      .toString(16)
      .padStart(2, '0');
  return `#${to(f(0))}${to(f(8))}${to(f(4))}`;
}

export function luminance(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  const lin = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return (
    0.2126 * lin((n >> 16) & 255) +
    0.7152 * lin((n >> 8) & 255) +
    0.0722 * lin(n & 255)
  );
}

/** WCAG kontrast nisbati (1 — 21). */
export function contrastRatio(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

const LIGHT_INK = '#ffffff';
const DARK_INK = '#10131c';

/** Berilgan fon(lar) ustida eng yaxshi o'qiladigan matn rangi (oq yoki to'q). */
export function readableOn(backgrounds: string[]): string {
  const worst = (ink: string) =>
    Math.min(...backgrounds.map((bg) => contrastRatio(ink, bg)));
  return worst(LIGHT_INK) >= worst(DARK_INK) ? LIGHT_INK : DARK_INK;
}

/** Rangni fon ustida kamida `min` kontrast berguncha to'qlashtiradi/ochlashtiradi. */
export function ensureContrast(
  color: HSL,
  bgHex: string,
  min = 4.5,
  direction: 'darken' | 'lighten' = 'darken',
): string {
  const step = direction === 'darken' ? -1 : 1;
  let l = color.l;
  let hex = hslToHex({ ...color, l });
  for (let i = 0; i < 100 && contrastRatio(hex, bgHex) < min; i++) {
    l = clamp(l + step, 0, 100);
    hex = hslToHex({ ...color, l });
  }
  return hex;
}
