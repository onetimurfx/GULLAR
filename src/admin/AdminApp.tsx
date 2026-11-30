import { useState } from 'react';
import { ImagePicker } from '../components/ImagePicker';
import { Icon, type IconName } from '../components/Icon';
import { Logo } from '../components/Logo';
import { StorageNotice } from '../components/StorageNotice';
import { formatDeliveryFee } from '../lib/format';
import { useData } from '../store/DataProvider';
import { useTheme } from '../theme/ThemeProvider';
import { DashboardPage } from './DashboardPage';
import { DiscountsPage } from './DiscountsPage';
import { OrdersPage } from './OrdersPage';
import { ProductsPage } from './ProductsPage';
import { ThemeSettings } from './ThemeSettings';

type Page = 'dashboard' | 'orders' | 'products' | 'discounts' | 'settings';
type SettingsTab = 'general' | 'design';

const MENU: { id: Page; label: string; icon: IconName }[] = [
  { id: 'dashboard', label: 'Boshqaruv', icon: 'chart' },
  { id: 'orders', label: 'Buyurtmalar', icon: 'list' },
  { id: 'products', label: 'Mahsulotlar', icon: 'box' },
  { id: 'discounts', label: 'Chegirmalar', icon: 'tag' },
  { id: 'settings', label: 'Sozlamalar', icon: 'settings' },
];

export function AdminApp() {
  const { data, actions } = useData();
  const { brand, settings } = data;
  const { reset: resetTheme } = useTheme();

  const [page, setPage] = useState<Page>('dashboard');
  const [settingsTab, setSettingsTab] = useState<SettingsTab>('general');
  const [confirmReset, setConfirmReset] = useState(false);

  const title = MENU.find((m) => m.id === page)?.label ?? '';

  // Demo ma'lumotlar (mahsulot, buyurtma, brend, promokod, savat) va dizayn rangi — birga qaytariladi
  const resetDemo = () => {
    actions.resetDemo();
    resetTheme();
    setConfirmReset(false);
  };

  return (
    <div className="admin">
      <nav className="admin-menu glass" aria-label="Admin menyusi">
        <div className="brand">
          <Logo brand={brand} />
          <div>
            <h1>{brand.name || 'Gullar'}</h1>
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
        <StorageNotice />

        {page === 'dashboard' && <DashboardPage />}
        {page === 'orders' && <OrdersPage />}
        {page === 'products' && <ProductsPage />}
        {page === 'discounts' && <DiscountsPage />}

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
              <>
                <section className="panel glass">
                  <h3>Do‘kon ma’lumotlari</h3>
                  <div className="form-grid">
                    <label className="field-label">
                      Do‘kon nomi
                      <span className="field">
                        <input
                          value={brand.name}
                          onChange={(e) => actions.updateBrand({ name: e.target.value })}
                        />
                      </span>
                    </label>
                    <label className="field-label">
                      Telefon
                      <span className="field">
                        <input
                          value={brand.phone}
                          onChange={(e) => actions.updateBrand({ phone: e.target.value })}
                        />
                      </span>
                    </label>
                  </div>
                  <label className="field-label">
                    Shior
                    <span className="field">
                      <input
                        value={brand.tagline}
                        onChange={(e) => actions.updateBrand({ tagline: e.target.value })}
                      />
                    </span>
                  </label>
                  <div className="form-photo">
                    <Logo brand={brand} />
                    <label className="field" style={{ width: 90 }}>
                      <input
                        value={brand.logoEmoji}
                        maxLength={4}
                        aria-label="Logotip emojisi"
                        onChange={(e) => actions.updateBrand({ logoEmoji: e.target.value })}
                      />
                    </label>
                    <ImagePicker
                      value={brand.logoImage}
                      size={256}
                      label="Logotip yuklash"
                      onChange={(v) => actions.updateBrand({ logoImage: v })}
                    />
                  </div>
                  <label className="switch">
                    <span>
                      Yangi buyurtma bildirishnomalari
                      <small className="muted" style={{ display: 'block' }}>
                        Demo: bildirishnoma yuborilmaydi, faqat sozlama saqlanadi
                      </small>
                    </span>
                    <input
                      type="checkbox"
                      checked={settings.notifyOrders}
                      onChange={(e) => actions.updateSettings({ notifyOrders: e.target.checked })}
                    />
                  </label>
                </section>

                <section className="panel glass" aria-labelledby="delivery-title">
                  <h3 id="delivery-title">Yetkazib berish xizmati</h3>
                  <label className="switch">
                    <span>Yetkazib berishni yoqish</span>
                    <input
                      type="checkbox"
                      checked={settings.deliveryEnabled}
                      onChange={(e) => actions.updateSettings({ deliveryEnabled: e.target.checked })}
                    />
                  </label>
                  <label className="field-label">
                    Yetkazib berish narxi (so‘m)
                    <span className="field">
                      <input
                        inputMode="numeric"
                        value={String(settings.deliveryPrice)}
                        onFocus={(e) => e.target.select()}
                        onChange={(e) =>
                          actions.updateSettings({ deliveryPrice: Number(e.target.value.replace(/\D/g, '')) })
                        }
                      />
                    </span>
                  </label>
                  <p className="muted" role="status">
                    {!settings.deliveryEnabled
                      ? 'O‘chirilgan — mijozlarga yetkazib berish ko‘rsatilmaydi.'
                      : settings.deliveryPrice === 0
                        ? 'Mijozlarga: bepul yetkazib berish'
                        : `Mijozlarga: ${formatDeliveryFee(settings.deliveryPrice)}`}
                  </p>
                </section>

                <section className="panel glass">
                  <h3>Demo ma’lumotlar</h3>
                  <p className="muted">
                    Mahsulotlar, buyurtmalar, do‘kon nomi, promokodlar, savat va dizayn rangi
                    boshlang‘ich holatga qaytariladi.
                  </p>
                  {confirmReset ? (
                    <div className="preview-actions">
                      <button type="button" className="btn btn-ghost btn-danger" onClick={resetDemo}>
                        Ha, qaytarish
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={() => setConfirmReset(false)}
                      >
                        Bekor qilish
                      </button>
                    </div>
                  ) : (
                    <div>
                      <button
                        type="button"
                        className="btn btn-ghost btn-danger"
                        onClick={() => setConfirmReset(true)}
                      >
                        Boshlang‘ich holatga qaytarish
                      </button>
                    </div>
                  )}
                </section>
              </>
            ) : (
              <ThemeSettings />
            )}
          </>
        )}
      </div>
    </div>
  );
}
