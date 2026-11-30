import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { normalizeHex } from './colors';
import {
  applyTheme,
  DEFAULT_STATE,
  loadThemeState,
  parseThemeState,
  saveThemeState,
  STORAGE_KEY,
  type ThemeState,
} from './themeStore';
import { buildTheme, type BuiltTheme, type PresetId } from './themes';

interface ThemeContextValue {
  state: ThemeState;
  built: BuiltTheme;
  setPreset: (id: PresetId) => void;
  /** Noto'g'ri HEX bo'lsa false qaytaradi va hech narsani o'zgartirmaydi. */
  setCustom: (hex: string) => boolean;
  reset: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ThemeState>(loadThemeState);

  /** Boshqa tabdan kelgan holatlar — ular storage'da allaqachon bor */
  const [received] = useState(() => new WeakSet<ThemeState>());

  // Har bir o'zgarishda: CSS variables + localStorage. Boshqa tabdan kelgan holat qayta yozilmaydi:
  // aks holda kechikkan tab eski rangni yangisining ustidan yozib yuboradi.
  useEffect(() => {
    applyTheme(state);
    if (!received.has(state)) saveThemeState(state);
  }, [state, received]);

  // Mini App va Admin Panel boshqa tab/oynada ochiq bo'lsa ham sinxron bo'ladi
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY) return;
      // Nusxa: parse umumiy DEFAULT_STATE qaytarishi mumkin, uni "kelgan" deb belgilab bo‘lmaydi
      const next = { ...parseThemeState(e.newValue) };
      if (e.newValue !== null) received.add(next);
      setState(next);
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [received]);

  const setPreset = useCallback((id: PresetId) => {
    setState((s) => ({ ...s, id }));
  }, []);

  const setCustom = useCallback((hex: string) => {
    const valid = normalizeHex(hex);
    if (!valid) return false;
    setState({ id: 'custom', custom: valid });
    return true;
  }, []);

  const reset = useCallback(() => setState(DEFAULT_STATE), []);

  const built = useMemo(() => buildTheme(state.id, state.custom), [state]);

  const value = useMemo<ThemeContextValue>(
    () => ({ state, built, setPreset, setCustom, reset }),
    [state, built, setPreset, setCustom, reset],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme faqat <ThemeProvider> ichida ishlaydi');
  return ctx;
}
