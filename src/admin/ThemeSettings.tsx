import { useEffect, useMemo, useState } from 'react';
import { Icon } from '../components/Icon';
import { normalizeHex } from '../theme/colors';
import { useTheme } from '../theme/ThemeProvider';
import { buildTheme, PRESETS, type ThemeId } from '../theme/themes';

const MIN_CONTRAST = 4.5;

interface Option {
  id: ThemeId;
  label: string;
  emoji: string;
}

/** Admin Panel → Sozlamalar → Dizayn ranglari */
export function ThemeSettings() {
  const { state, built, setPreset, setCustom, reset } = useTheme();
  const [hexInput, setHexInput] = useState(state.custom);
  const [hexError, setHexError] = useState(false);

  useEffect(() => {
    setHexInput(state.custom);
    setHexError(false);
  }, [state.custom]);

  const options: Option[] = useMemo(
    () => [
      ...PRESETS.map((p) => ({ id: p.id, label: p.label, emoji: p.emoji })),
      { id: 'custom' as const, label: 'Custom', emoji: '🎨' },
    ],
    [],
  );

  // Har bir variant o'zining gradienti va tugma matni rangi bilan ko'rsatiladi
  const previews = useMemo(
    () =>
      Object.fromEntries(
        options.map((o) => {
          const t = buildTheme(o.id, state.custom).tokens;
          return [o.id, { gradient: t['--accent-gradient'], ink: t['--on-accent'] }];
        }),
      ) as Record<ThemeId, { gradient: string; ink: string }>,
    [options, state.custom],
  );

  const onHexChange = (value: string) => {
    setHexInput(value);
    if (normalizeHex(value)) {
      setHexError(false);
      setCustom(value);
    }
  };

  const checks: { label: string; value: number }[] = [
    { label: 'Matn', value: built.report.text },
    { label: 'Ikkinchi matn', value: built.report.muted },
    { label: 'Tugma', value: built.report.button },
    { label: 'Accent/icon', value: built.report.accentInk },
  ];

  return (
    <section className="panel glass" aria-labelledby="theme-title">
      <div>
        <h3 id="theme-title">Dizayn rangini o‘zgartirish</h3>
        <p className="muted">
          Bitta rangni tanlang — Mini App va Admin Panelning butun Liquid Glass dizayni bir zumda
          shu rangga moslashadi. Tanlov brauzerda saqlanadi.
        </p>
      </div>

      <div className="theme-grid" role="group" aria-label="Tayyor ranglar">
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            className="theme-option"
            aria-pressed={state.id === o.id}
            onClick={() => (o.id === 'custom' ? setCustom(state.custom) : setPreset(o.id))}
          >
            <span className="swatch" style={{ background: previews[o.id].gradient }}>
              <span className="swatch-check" style={{ color: previews[o.id].ink }}>
                <Icon name="check" size={24} />
              </span>
            </span>
            <span>
              {o.emoji} {o.label}
            </span>
          </button>
        ))}
      </div>

      <div className="custom-row">
        <label className="field-label">
          Custom color
          <input
            type="color"
            className="color-input"
            value={state.custom}
            onChange={(e) => onHexChange(e.target.value)}
            aria-label="Istalgan rangni tanlash"
          />
        </label>
        <label className="field-label">
          HEX kod
          <span className="field" style={{ width: 150 }}>
            <input
              value={hexInput}
              maxLength={7}
              spellCheck={false}
              placeholder="#e11d48"
              aria-invalid={hexError}
              onChange={(e) => onHexChange(e.target.value)}
              onBlur={() => setHexError(!normalizeHex(hexInput))}
            />
          </span>
        </label>
        <button type="button" className="btn btn-ghost" onClick={reset}>
          Standartga qaytarish
        </button>
      </div>
      {hexError && <p className="error-text">HEX noto‘g‘ri. Masalan: #e11d48</p>}

      <div className="preview" aria-label="Ko‘rinish namunasi">
        <strong>Ko‘rinish namunasi</strong>
        <span className="field">
          <Icon name="search" size={18} />
          <input placeholder="Qidiruv maydoni" aria-label="Namuna qidiruv maydoni" />
        </span>
        <div className="preview-actions">
          <button type="button" className="btn">
            Asosiy tugma
          </button>
          <button type="button" className="btn btn-ghost">
            Ikkinchi tugma
          </button>
          <button type="button" className="chip" aria-pressed="true">
            Faol chip
          </button>
          <span className="badge">−20%</span>
        </div>
      </div>

      <div>
        <p className="muted" style={{ marginBottom: 8, fontSize: 13 }}>
          Kontrast tekshiruvi (WCAG AA ≥ {MIN_CONTRAST}:1)
        </p>
        <div className="contrast-list">
          {checks.map((c) => (
            <span className="badge" key={c.label}>
              {c.value >= MIN_CONTRAST ? '✓' : '⚠'} {c.label}: <b>{c.value.toFixed(1)}:1</b>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
