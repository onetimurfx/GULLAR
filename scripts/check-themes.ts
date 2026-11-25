/**
 * Barcha preset va bir nechta "qiyin" custom ranglar uchun kontrastni tekshiradi.
 * Ishga tushirish: npm run check:themes
 */
import { buildTheme, PRESETS, type ThemeId } from '../src/theme/themes';

const MIN = 4.5;

const cases: { label: string; id: ThemeId; custom: string }[] = [
  ...PRESETS.map((p) => ({ label: p.id, id: p.id as ThemeId, custom: '#e11d48' })),
  // Qiyin custom ranglar: och sariq, to'q ko'k, qora, oq, kulrang, to'yingan yashil
  ...['#ffe600', '#ffffff', '#000000', '#0a0a5c', '#808080', '#00ff00', '#ff00ff', '#e11d48'].map(
    (c) => ({ label: `custom ${c}`, id: 'custom' as ThemeId, custom: c }),
  ),
];

const requiredTokens = [
  '--bg',
  '--bg-gradient',
  '--surface',
  '--surface-strong',
  '--surface-hover',
  '--border',
  '--border-subtle',
  '--shadow',
  '--shadow-accent',
  '--accent',
  '--accent-2',
  '--accent-ink',
  '--accent-soft',
  '--accent-gradient',
  '--on-accent',
  '--text',
  '--text-muted',
  '--input-bg',
  '--overlay',
  '--danger',
  '--success',
  '--blur',
];

let failed = 0;
console.log(`${'tema'.padEnd(18)} matn  muted tugma icon  holat`);
for (const c of cases) {
  const t = buildTheme(c.id, c.custom);
  const r = t.report;
  const missing = requiredTokens.filter((k) => !t.tokens[k]);
  const ok = r.text >= MIN && r.muted >= MIN && r.button >= MIN && r.accentInk >= MIN && missing.length === 0;
  if (!ok) failed++;
  const f = (n: number) => n.toFixed(1).padStart(5);
  console.log(
    `${c.label.padEnd(18)}${f(r.text)} ${f(r.muted)} ${f(r.button)} ${f(r.accentInk)}  ${
      ok ? 'OK' : `XATO${missing.length ? ' (token yo‘q: ' + missing.join(', ') + ')' : ''}`
    }`,
  );
}

console.log(failed === 0 ? `\nBarcha ${cases.length} ta tema ≥ ${MIN}:1` : `\n${failed} ta tema muvaffaqiyatsiz`);
process.exit(failed === 0 ? 0 : 1);
