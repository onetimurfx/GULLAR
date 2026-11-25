import { useState } from 'react';
import { Icon, type IconName } from '../components/Icon';
import { formatPrice, PRODUCTS } from '../data/products';
import { ThemeSettings } from './ThemeSettings';

type Page = 'dashboard' | 'orders' | 'products' | 'settings';
type SettingsTab = 'general' | 'design';

const MENU: { id: Page; label: string; icon: IconName }[] = [
  { id: 'dashboard', label: 'Boshqaruv', icon: 'chart' },
  { id: 'orders', label: 'Buyurtmalar', icon: 'list' },
  { id: 'products', label: 'Mahsulotlar', icon: 'box' },
  { id: 'settings', label: 'Sozlamalar', icon: 'settings' },
];

const ORDERS = [
  { id: '#1042', customer: 'Dilnoza A.', total: 289000, status: 'Yangi' },
  { id: '#1041', customer: 'Aziz R.', total: 438000, status: 'Yo‘lda' },
  { id: '#1040', customer: 'Madina K.', total: 159000, status: 'Yetkazildi' },
  { id: '#1039', customer: 'Sherzod T.', total: 215000, status: 'Yetkazildi' },
];

const STATS: { label: string; value: string; icon: IconName }[] = [
  { label: 'Bugungi buyurtmalar', value: '18', icon: 'cart' },
  { label: 'Daromad', value: formatPrice(4260000), icon: 'chart' },
  { label: 'Faol chegirmalar', value: '2', icon: 'tag' },
  { label: 'Mahsulotlar', value: String(PRODUCTS.length), icon: 'box' },
];

export function AdminApp() {
  const [page, setPage] = useState<Page>('settings');
  const [settingsTab, setSettingsTab] = useState<SettingsTab>('design');
  const [notify, setNotify] = useState(true);

  const title = MENU.find((m) => m.id === page)?.label ?? '';

  return (
    <div className="admin">
      <nav className="admin-menu glass" aria-label="Admin menyusi">
        <div className="brand">
          <div className="brand-logo" aria-hidden="true">
            🌷
          </div>
          <div>
            <h1>Gullar</h1>
            <p className="muted">Admin Panel</p>
          </div>
        </div>
        {MENU.map((m) => (
          <button
            key={m.id}
            type="button"
            className="menu-item"
            aria-current={page === m.id ? 'page' : undefined}
            onClick={() => setPage(m.id)}
          >
            <Icon name={m.icon} size={20} />
            {m.label}
          </button>
        ))}
        <div className="menu-sep" />
        <a className="menu-item" href="#/" style={{ textDecoration: 'none' }}>
          <Icon name="shop" size={20} />
          Mini App
        </a>
      </nav>

      <div className="admin-main">
        <header className="admin-head glass">
          <h2>{title}</h2>
          <span className="badge">DEMO</span>
        </header>

        {page === 'dashboard' && (
          <>
            <div className="stats">
              {STATS.map((s) => (
                <div className="stat glass" key={s.label}>
                  <span className="stat-icon">
                    <Icon name={s.icon} size={20} />
                  </span>
                  <span className="muted">{s.label}</span>
                  <strong>{s.value}</strong>
                </div>
              ))}
            </div>
            <section className="panel glass">
              <h3>So‘nggi buyurtmalar</h3>
              <OrderRows />
            </section>
          </>
        )}

        {page === 'orders' && (
          <section className="panel glass">
            <h3>Barcha buyurtmalar</h3>
            <OrderRows />
          </section>
        )}

        {page === 'products' && (
          <section className="panel glass">
            <h3>Mahsulotlar ro‘yxati</h3>
            <div className="rows">
              {PRODUCTS.map((p) => (
                <div className="row" key={p.id}>
                  <div className="row-main">
                    <span className="row-emoji" aria-hidden="true">
                      {p.emoji}
                    </span>
                    <div>
                      <strong>{p.name}</strong>
                      <div className="muted" style={{ fontSize: 13 }}>
                        {p.category}
                      </div>
                    </div>
                  </div>
                  <span className="price">{formatPrice(p.price)}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {page === 'settings' && (
          <>
            <div className="tabs" role="tablist" aria-label="Sozlamalar bo‘limlari">
              <button
                type="button"
                role="tab"
                className="chip"
                aria-selected={settingsTab === 'general'}
                aria-pressed={settingsTab === 'general'}
                onClick={() => setSettingsTab('general')}
              >
                Umumiy
              </button>
              <button
                type="button"
                role="tab"
                className="chip"
                aria-selected={settingsTab === 'design'}
                aria-pressed={settingsTab === 'design'}
                onClick={() => setSettingsTab('design')}
              >
                <Icon name="palette" size={16} style={{ verticalAlign: '-3px', marginRight: 6 }} />
                Dizayn ranglari
              </button>
            </div>

            {settingsTab === 'general' ? (
              <section className="panel glass">
                <h3>Do‘kon ma’lumotlari</h3>
                <div className="form-grid">
                  <label className="field-label">
                    Do‘kon nomi
                    <span className="field">
                      <input defaultValue="Gullar" />
                    </span>
                  </label>
                  <label className="field-label">
                    Telefon
                    <span className="field">
                      <input defaultValue="+998 90 123 45 67" />
                    </span>
                  </label>
                </div>
                <label className="switch">
                  <span>Yangi buyurtma bildirishnomalari</span>
                  <input
                    type="checkbox"
                    checked={notify}
                    onChange={(e) => setNotify(e.target.checked)}
                  />
                </label>
              </section>
            ) : (
              <ThemeSettings />
            )}
          </>
        )}
      </div>
    </div>
  );
}

function OrderRows() {
  return (
    <div className="rows">
      {ORDERS.map((o) => (
        <div className="row" key={o.id}>
          <div>
            <strong>{o.id}</strong> · {o.customer}
            <div className="muted" style={{ fontSize: 13 }}>
              {formatPrice(o.total)}
            </div>
          </div>
          <span className="badge">{o.status}</span>
        </div>
      ))}
    </div>
  );
}
