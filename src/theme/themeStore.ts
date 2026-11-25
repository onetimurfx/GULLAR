import { normalizeHex } from './colors';
import { buildTheme, DEFAULT_CUSTOM, PRESETS, type ThemeId } from './themes';

export interface ThemeState {
  id: ThemeId;
  custom: string;
}

export const STORAGE_KEY = 'gullar.theme.v1';

export const DEFAULT_STATE: ThemeState = { id: 'blue', custom: DEFAULT_CUSTOM };

function isThemeId(v: unknown): v is ThemeId {
  return v === 'custom' || PRESETS.some((p) => p.id === v);
}

export function parseThemeState(raw: string | null): ThemeState {
  if (!raw) return DEFAULT_STATE;
  try {
    const data = JSON.parse(raw) as Partial<ThemeState>;
    return {
      id: isThemeId(data.id) ? data.id : DEFAULT_STATE.id,
      custom: normalizeHex(String(data.custom ?? '')) ?? DEFAULT_STATE.custom,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function loadThemeState(): ThemeState {
  try {
    return parseThemeState(localStorage.getItem(STORAGE_KEY));
  } catch {
    return DEFAULT_STATE;
  }
}

export function saveThemeState(state: ThemeState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* private mode yoki to'lgan storage — DEMO uchun e'tiborsiz qoldiramiz */
  }
}

/** Tokenlarni :root ga yozadi — sahifani qayta yuklamasdan butun UI yangilanadi. */
export function applyTheme(state: ThemeState): void {
  const { tokens, scheme, metaColor } = buildTheme(state.id, state.custom);
  const root = document.documentElement;
  for (const [name, value] of Object.entries(tokens)) {
    root.style.setProperty(name, value);
  }
  root.dataset.theme = state.id;
  root.style.colorScheme = scheme;
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', metaColor);
}
