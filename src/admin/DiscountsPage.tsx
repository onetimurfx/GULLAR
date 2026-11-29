import { useState } from 'react';
import { Icon } from '../components/Icon';
import { useData } from '../store/DataProvider';
import { discountPercent, normalizeCode, withDiscount } from '../store/selectors';

export function DiscountsPage() {
  const { data, actions } = useData();
  const [code, setCode] = useState('');
  const [percent, setPercent] = useState('10');
  const pct = Number(percent);
  const canAdd = normalizeCode(code) !== '' && pct >= 1 && pct <= 100;

  return (
    <>
      <section className="panel glass">
        <h3>Promokodlar</h3>
        <div className="rows">
          {data.promos.map((p) => (
            <div className="row" key={p.code}>
              <div className="row-main">
                <span className="badge">{p.code}</span>
                <label className="field mini">
                  <input
                    inputMode="numeric"
                    value={p.percent}
                    aria-label={`${p.code} foizi`}
                    onChange={(e) =>
                      actions.upsertPromo({ ...p, percent: Number(e.target.value.replace(/\D/g, '').slice(0, 3)) || 1 })
                    }
                  />
                  <span>%</span>
                </label>
              </div>
              <div className="row-actions">
                <label className="switch compact">
                  <input
                    type="checkbox"
                    checked={p.active}
                    aria-label={`${p.code} faol`}
                    onChange={(e) => actions.upsertPromo({ ...p, active: e.target.checked })}
                  />
                </label>
                <button type="button" className="icon-btn" aria-label={`${p.code} — o‘chirish`} onClick={() => actions.removePromo(p.code)}>
                  <Icon name="trash" size={18} />
                </button>
              </div>
            </div>
          ))}
          {data.promos.length === 0 && <p className="muted">Promokodlar yo‘q</p>}
        </div>
        <div className="form-2 add-promo">
          <label className="field">
            <Icon name="tag" size={18} />
            <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="YANGI15" aria-label="Yangi promokod" />
          </label>
          <label className="field mini">
            <input inputMode="numeric" value={percent} onChange={(e) => setPercent(e.target.value.replace(/\D/g, '').slice(0, 3))} aria-label="Foiz" />
            <span>%</span>
          </label>
        </div>
        <div>
          <button
            type="button"
            className="btn"
            disabled={!canAdd}
            onClick={() => {
              actions.upsertPromo({ code, percent: pct, active: true });
              setCode('');
            }}
          >
            <Icon name="plus" size={18} /> Promokod qo‘shish
          </button>
        </div>
      </section>

      <section className="panel glass">
        <h3>Mahsulot chegirmalari</h3>
        <p className="muted">Foiz kiriting — mijoz ilovasida “Chegirmalar” bo‘limida avtomatik chiqadi. 0 — chegirmasiz.</p>
        <div className="rows">
          {data.products.map((p) => (
            <div className="row" key={p.id}>
              <div className="row-main">
                <span className="row-emoji" aria-hidden="true">
                  {p.emoji}
                </span>
                <strong className="clamp2">{p.name}</strong>
              </div>
              <label className="field mini">
                <input
                  inputMode="numeric"
                  value={discountPercent(p)}
                  aria-label={`${p.name} chegirmasi`}
                  onChange={(e) => actions.upsertProduct(withDiscount(p, Number(e.target.value.replace(/\D/g, '').slice(0, 2)) || 0))}
                />
                <span>%</span>
              </label>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
