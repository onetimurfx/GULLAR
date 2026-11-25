import {
  clamp,
  contrastRatio,
  ensureContrast,
  hexToHsl,
  hslToHex,
  normalizeHex,
  readableOn,
  wrapHue,
  type HSL,
} from './colors';

export type PresetId =
  | 'blue'
  | 'pink'
  | 'purple'
  | 'green'
  | 'orange'
  | 'dark'
  | 'white';

export type ThemeId = PresetId | 'custom';

export interface PresetDef {
  id: PresetId;
  label: string;
  emoji: string;
  /** Asosiy (accent) rang — butun Liquid Glass palitrasi shundan hosil bo'ladi. */
  base: string;
  mode: 'light' | 'dark';
  neutral?: boolean;
  minL?: number;
  /** Gradientning ikkinchi rangi hue bo'yicha qancha siljiydi (default +26°). */
  hueShift?: number;
}

/** Yagona manba: preset ranglar faqat shu yerda yoziladi. */
export const PRESETS: readonly PresetDef[] = [
  { id: 'blue', label: 'Blue', emoji: '🔵', base: '#2f7df6', mode: 'light' },
  { id: 'pink', label: 'Pink', emoji: '🌸', base: '#e8458f', mode: 'light', hueShift: -26 },
  { id: 'purple', label: 'Purple', emoji: '🟣', base: '#8b5cf6', mode: 'light' },
  { id: 'green', label: 'Green', emoji: '🟢', base: '#1f9d63', mode: 'light' },
  { id: 'orange', label: 'Orange', emoji: '🟠', base: '#f08a1c', mode: 'light' },
  { id: 'dark', label: 'Dark', emoji: '⚫', base: '#8b9cff', mode: 'dark' },
  {
    id: 'white',
    label: 'White',
    emoji: '⚪',
    base: '#1f2937',
    mode: 'light',
    neutral: true,
    minL: 12,
  },
];

export interface ContrastReport {
  /** Asosiy matn / fon */
  text: number;
  /** Ikkinchi darajali matn / fon */
  muted: number;
  /** Tugma matni / tugma rangi (gradientning eng yomon nuqtasi) */
  button: number;
  /** Accent rangli matn va iconlar / shisha yuza */
  accentInk: number;
}

export interface BuiltTheme {
  tokens: Record<string, string>;
  scheme: 'light' | 'dark';
  metaColor: string;
  report: ContrastReport;
}

const hsla = (h: number, s: number, l: number, a: number): string =>
  `hsla(${Math.round(wrapHue(h))}, ${Math.round(clamp(s, 0, 100))}%, ${Math.round(
    clamp(l, 0, 100),
  )}%, ${a})`;

const hsl = (h: number, s: number, l: number): string =>
  `hsl(${Math.round(wrapHue(h))}, ${Math.round(clamp(s, 0, 100))}%, ${Math.round(
    clamp(l, 0, 100),
  )}%)`;

/**
 * Eng yaxshi o'qiladigan matn rangini (oq/to'q) tanlaydi, so'ng gradientning ikkala
 * rangini shu matn bilan kontrast ≥ 4.5:1 bo'lguncha to'qlashtiradi yoki ochlashtiradi.
 */
function fitButtonColors(
  a: HSL,
  b: HSL,
  preferWhite = true,
): { accent: string; accent2: string; onAccent: string } {
  // 1) Och temada oq matn afzal: rang unchalik qorayib ketmasa (L ≥ 30), shuni tanlaymiz.
  //    To'q temada accent ochiq qolishi kerak (icon/matn uchun), shuning uchun u yerda o'tkazib yuboriladi.
  if (preferWhite) {
    const whiteA = ensureContrast(a, '#ffffff', 4.5, 'darken');
    const whiteB = ensureContrast(b, '#ffffff', 4.5, 'darken');
    if (Math.min(hexToHsl(whiteA).l, hexToHsl(whiteB).l) >= 30) {
      return { onAccent: '#ffffff', accent: whiteA, accent2: whiteB };
    }
  }
  // 2) Aks holda (sariq, och ranglar, dark tema) to'q matn + kerak bo'lsa ochroq rang
  const onAccent = readableOn([hslToHex(a), hslToHex(b)]);
  const direction = onAccent === '#ffffff' ? 'darken' : 'lighten';
  return {
    onAccent,
    accent: ensureContrast(a, onAccent, 4.5, direction),
    accent2: ensureContrast(b, onAccent, 4.5, direction),
  };
}

interface LightOptions {
  neutral?: boolean;
  minL?: number;
  hueShift?: number;
}

function buildLight(baseHex: string, opts: LightOptions = {}): BuiltTheme {
  const base = hexToHsl(baseHex);
  const h = base.h;
  const neutral = opts.neutral === true;
  const sat = neutral ? 0 : clamp(base.s, 0, 100);
  const bgS = Math.min(sat, 70);
  const glowS = neutral ? 0 : Math.min(sat + 10, 95);

  const rawAccent: HSL = {
    h,
    s: neutral ? 8 : clamp(base.s, 0, 95),
    l: clamp(base.l, opts.minL ?? 32, 56),
  };
  const rawAccent2: HSL = {
    h: wrapHue(h + (neutral ? 0 : (opts.hueShift ?? 26))),
    s: rawAccent.s,
    l: clamp(rawAccent.l + (neutral ? 16 : 8), 0, 72),
  };
  // Tugma matni va gradientning ikkala uchi orasida kontrast ≥ 4.5 bo'lishi shart
  const { accent, accent2, onAccent } = fitButtonColors(rawAccent, rawAccent2);
  const accentHsl = hexToHsl(accent);

  const bgSolid = hslToHex({ h, s: bgS, l: 94 });
  const surfaceSolid = hslToHex({ h, s: bgS, l: 98 });
  const text = hslToHex({ h, s: Math.min(sat, 40), l: 10 });
  const muted = ensureContrast({ h, s: Math.min(sat, 22), l: 36 }, bgSolid, 4.8);
  const accentInk = ensureContrast(accentHsl, surfaceSolid, 4.5);

  const tokens: Record<string, string> = {
    '--bg': bgSolid,
    '--bg-gradient': [
      `radial-gradient(60% 45% at 10% 6%, ${hsla(h, glowS, 72, 0.6)}, transparent 70%)`,
      `radial-gradient(55% 45% at 94% 20%, ${hsla(h + 32, glowS, 78, 0.5)}, transparent 70%)`,
      `radial-gradient(70% 55% at 50% 104%, ${hsla(h - 28, glowS, 80, 0.6)}, transparent 70%)`,
      `linear-gradient(165deg, ${hsl(h, bgS, 97)}, ${hsl(h, bgS, 91)})`,
    ].join(', '),
    '--surface': hsla(h, bgS, 99, 0.52),
    '--surface-strong': hsla(h, bgS, 99, 0.8),
    '--surface-hover': hsla(h, bgS, 100, 0.92),
    '--border': hsla(h, bgS, 100, 0.78),
    '--border-subtle': hsla(h, neutral ? 0 : bgS, 38, 0.16),
    '--shadow': `0 10px 34px ${hsla(h, neutral ? 0 : 55, 30, 0.16)}, 0 2px 8px ${hsla(
      h,
      neutral ? 0 : 55,
      30,
      0.08,
    )}`,
    '--shadow-accent': `0 8px 22px ${hsla(accentHsl.h, accentHsl.s, accentHsl.l, 0.38)}`,
    '--accent': accent,
    '--accent-2': accent2,
    '--accent-ink': accentInk,
    '--accent-soft': hsla(accentHsl.h, accentHsl.s, accentHsl.l, 0.14),
    '--accent-gradient': `linear-gradient(135deg, ${accent}, ${accent2})`,
    '--on-accent': onAccent,
    '--text': text,
    '--text-muted': muted,
    '--input-bg': hsla(h, bgS, 100, 0.66),
    '--overlay': hsla(h, Math.min(bgS, 40), 12, 0.38),
    '--danger': '#b3261e',
    '--success': neutral ? '#1b7a46' : ensureContrast({ h: 150, s: 70, l: 32 }, surfaceSolid),
    '--blur': '18px',
  };

  return {
    tokens,
    scheme: 'light',
    metaColor: bgSolid,
    report: {
      text: contrastRatio(text, bgSolid),
      muted: contrastRatio(muted, bgSolid),
      button: Math.min(contrastRatio(onAccent, accent), contrastRatio(onAccent, accent2)),
      accentInk: contrastRatio(accentInk, surfaceSolid),
    },
  };
}

function buildDark(baseHex: string): BuiltTheme {
  const base = hexToHsl(baseHex);
  const h = base.h;
  const rawAccent: HSL = {
    h,
    s: clamp(base.s, 0, 100),
    l: clamp(base.l, 62, 80),
  };
  const rawAccent2: HSL = {
    h: wrapHue(h + 30),
    s: rawAccent.s,
    l: clamp(rawAccent.l - 8, 0, 100),
  };
  const { accent, accent2, onAccent } = fitButtonColors(rawAccent, rawAccent2, false);
  const accentHsl = hexToHsl(accent);

  const bgSolid = hslToHex({ h, s: 35, l: 7 });
  const surfaceSolid = hslToHex({ h, s: 30, l: 15 });
  const text = hslToHex({ h, s: 25, l: 96 });
  const muted = ensureContrast({ h, s: 15, l: 66 }, bgSolid, 4.8, 'lighten');

  const tokens: Record<string, string> = {
    '--bg': bgSolid,
    '--bg-gradient': [
      `radial-gradient(60% 45% at 10% 6%, ${hsla(h, 70, 45, 0.34)}, transparent 70%)`,
      `radial-gradient(55% 45% at 94% 20%, ${hsla(h + 40, 65, 40, 0.26)}, transparent 70%)`,
      `radial-gradient(70% 55% at 50% 104%, ${hsla(h - 30, 65, 38, 0.3)}, transparent 70%)`,
      `linear-gradient(165deg, ${hsl(h, 35, 9)}, ${hsl(h, 38, 5)})`,
    ].join(', '),
    '--surface': hsla(h, 30, 22, 0.5),
    '--surface-strong': hsla(h, 30, 17, 0.78),
    '--surface-hover': hsla(h, 32, 26, 0.88),
    '--border': hsla(h, 40, 88, 0.16),
    '--border-subtle': hsla(h, 40, 88, 0.09),
    '--shadow': `0 12px 36px ${hsla(h, 50, 2, 0.55)}, 0 2px 8px ${hsla(h, 50, 2, 0.35)}`,
    '--shadow-accent': `0 8px 22px ${hsla(accentHsl.h, accentHsl.s, accentHsl.l - 20, 0.45)}`,
    '--accent': accent,
    '--accent-2': accent2,
    '--accent-ink': accent,
    '--accent-soft': hsla(accentHsl.h, accentHsl.s, accentHsl.l, 0.18),
    '--accent-gradient': `linear-gradient(135deg, ${accent}, ${accent2})`,
    '--on-accent': onAccent,
    '--text': text,
    '--text-muted': muted,
    '--input-bg': hsla(h, 30, 26, 0.5),
    '--overlay': hsla(h, 50, 3, 0.62),
    '--danger': '#ff9a93',
    '--success': '#6fe0a1',
    '--blur': '20px',
  };

  return {
    tokens,
    scheme: 'dark',
    metaColor: bgSolid,
    report: {
      text: contrastRatio(text, bgSolid),
      muted: contrastRatio(muted, bgSolid),
      button: Math.min(contrastRatio(onAccent, accent), contrastRatio(onAccent, accent2)),
      accentInk: contrastRatio(accent, surfaceSolid),
    },
  };
}

export const DEFAULT_CUSTOM = '#e11d48';

export function buildTheme(id: ThemeId, custom: string): BuiltTheme {
  if (id === 'custom') {
    return buildLight(normalizeHex(custom) ?? DEFAULT_CUSTOM);
  }
  const preset = PRESETS.find((p) => p.id === id) ?? PRESETS[0]!;
  return preset.mode === 'dark'
    ? buildDark(preset.base)
    : buildLight(preset.base, {
        neutral: preset.neutral,
        minL: preset.minL,
        hueShift: preset.hueShift,
      });
}
