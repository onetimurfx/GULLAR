import { useCallback, useMemo, useState } from 'react';
import { Icon } from '../components/Icon';
import { Modal } from '../components/Modal';
import { CATEGORIES, formatPrice, PRODUCTS, type Product } from '../data/products';
import { BottomNav, type Tab } from './BottomNav';
import { ProductCard } from './ProductCard';

const PROMO_CODE = 'GULLAR20';
const PROMO_RATE = 0.2;

export function MiniApp() {
  const [tab, setTab] = useState<Tab>('home');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [selected, setSelected] = useState<Product | null>(null);
  const [modalQty, setModalQty] = useState(1);
  const [promo, setPromo] = useState('');
  const [ordered, setOrdered] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PRODUCTS.filter(
      (p) =>
        (category === CATEGORIES[0] || p.category === category) &&
        (q === '' || p.name.toLowerCase().includes(q)),
    );
  }, [query, category]);

  const add = useCallback((id: string, qty = 1) => {
    setCart((c) => ({ ...c, [id]: (c[id] ?? 0) + qty }));
  }, []);

  const changeQty = useCallback((id: string, delta: number) => {
    setCart((c) => {
      const next = (c[id] ?? 0) + delta;
      const { [id]: _removed, ...rest } = c;
      return next > 0 ? { ...rest, [id]: next } : rest;
    });
  }, []);

  const cartLines = PRODUCTS.filter((p) => (cart[p.id] ?? 0) > 0).map((p) => ({
    product: p,
    qty: cart[p.id] ?? 0,
  }));
  const cartCount = cartLines.reduce((n, l) => n + l.qty, 0);
  const subtotal = cartLines.reduce((n, l) => n + l.qty * l.product.price, 0);
  const promoActive = promo.trim().toUpperCase() === PROMO_CODE;
  const discount = promoActive ? Math.round(subtotal * PROMO_RATE) : 0;

  const openProduct = (p: Product) => {
    setModalQty(1);
    setSelected(p);
  };

  const catalog = (
    <>
      <label className="field">
        <Icon name="search" size={20} />
        <input
          type="search"
          placeholder="Gul qidirish…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Gul qidirish"
        />
      </label>

      <div className="chips" role="group" aria-label="Kategoriyalar">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            className="chip"
            aria-pressed={category === c}
            onClick={() => setCategory(c)}
          >
            {c}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="empty glass muted">Hech narsa topilmadi 🌱</div>
      ) : (
        <div className="grid">
          {filtered.map((p) => (
            <ProductCard key={p.id} product={p} onOpen={openProduct} onAdd={(x) => add(x.id)} />
          ))}
        </div>
      )}
    </>
  );

  return (
    <main className="miniapp">
      <header className="topbar">
        <div className="brand">
          <div className="brand-logo" aria-hidden="true">
            🌷
          </div>
          <div>
            <h1>Gullar</h1>
            <p className="muted">Gul do‘koni · DEMO</p>
          </div>
        </div>
        <button
          type="button"
          className="icon-btn"
          aria-label="Savatni ochish"
          onClick={() => setTab('cart')}
        >
          <Icon name="cart" size={20} />
        </button>
      </header>

      {tab === 'home' && (
        <>
          <section className="banner" aria-label="Chegirma">
            <h2>−20% chegirma</h2>
            <p>Birinchi buyurtmangizga yangi uzilgan gullar uchun</p>
            <span className="promo">{PROMO_CODE}</span>
            <span className="banner-emoji" aria-hidden="true">
              💐
            </span>
          </section>
          <div className="section-title">
            <span>Mashhur gullar</span>
          </div>
          {catalog}
        </>
      )}

      {tab === 'catalog' && (
        <>
          <div className="section-title">
            <span>Katalog</span>
            <span className="muted" style={{ fontSize: 13, fontWeight: 500 }}>
              {filtered.length} ta mahsulot
            </span>
          </div>
          {catalog}
        </>
      )}

      {tab === 'cart' && (
        <>
          <div className="section-title">
            <span>Savat</span>
          </div>
          {cartLines.length === 0 ? (
            <div className="empty glass">
              <p className="muted">Savat hozircha bo‘sh 🛒</p>
              <button type="button" className="btn" style={{ marginTop: 14 }} onClick={() => setTab('home')}>
                Gul tanlash
              </button>
            </div>
          ) : (
            <>
              <div className="cart-list">
                {cartLines.map(({ product, qty }) => (
                  <div className="cart-item glass" key={product.id}>
                    <div className="product-art" aria-hidden="true">
                      {product.emoji}
                    </div>
                    <div>
                      <div className="product-name">{product.name}</div>
                      <div className="price">{formatPrice(product.price * qty)}</div>
                    </div>
                    <div className="stepper">
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => changeQty(product.id, -1)}
                        aria-label="Kamaytirish"
                      >
                        <Icon name="minus" size={16} />
                      </button>
                      <output aria-live="polite">{qty}</output>
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => changeQty(product.id, 1)}
                        aria-label="Ko‘paytirish"
                      >
                        <Icon name="plus" size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="summary glass">
                <label className="field">
                  <Icon name="tag" size={20} />
                  <input
                    placeholder={`Promokod (${PROMO_CODE})`}
                    value={promo}
                    onChange={(e) => setPromo(e.target.value)}
                    aria-label="Promokod"
                  />
                  {promoActive && <Icon name="check" size={20} />}
                </label>
                <div className="summary-row muted">
                  <span>Mahsulotlar</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                {promoActive && (
                  <div className="summary-row">
                    <span className="badge">Chegirma −20%</span>
                    <span>−{formatPrice(discount)}</span>
                  </div>
                )}
                <div className="summary-row summary-total">
                  <span>Jami</span>
                  <span>{formatPrice(subtotal - discount)}</span>
                </div>
                <button type="button" className="btn btn-block" onClick={() => setOrdered(true)}>
                  Buyurtma berish
                </button>
              </div>
            </>
          )}
        </>
      )}

      {tab === 'profile' && (
        <>
          <div className="section-title">
            <span>Profil</span>
          </div>
          <div className="glass panel">
            <div className="row-main">
              <div className="brand-logo" aria-hidden="true">
                🌸
              </div>
              <div>
                <h3>Mehmon</h3>
                <p className="muted">Telegram foydalanuvchisi (DEMO)</p>
              </div>
            </div>
            <p className="muted">
              Dizayn rangi Admin Panel → Sozlamalar → Dizayn ranglari bo‘limidan o‘zgartiriladi va
              Mini Appda darhol qo‘llanadi.
            </p>
            <a className="btn btn-ghost" href="#/admin" style={{ textDecoration: 'none' }}>
              <Icon name="settings" size={18} /> Admin Panelni ochish
            </a>
          </div>
        </>
      )}

      <BottomNav tab={tab} cartCount={cartCount} onChange={setTab} />

      {selected && (
        <Modal label={selected.name} onClose={() => setSelected(null)}>
          <div className="modal-art" aria-hidden="true">
            {selected.emoji}
          </div>
          <div>
            <span className="badge">{selected.category}</span>
            <h2 style={{ marginTop: 8, fontSize: 21 }}>{selected.name}</h2>
            <p className="muted" style={{ marginTop: 4 }}>
              {selected.description}
            </p>
          </div>
          <div className="price-row">
            <div>
              <div className="price" style={{ fontSize: 20 }}>
                {formatPrice(selected.price * modalQty)}
              </div>
              {selected.oldPrice && (
                <div className="old-price">{formatPrice(selected.oldPrice * modalQty)}</div>
              )}
            </div>
            <div className="stepper">
              <button
                type="button"
                className="icon-btn"
                onClick={() => setModalQty((q) => Math.max(1, q - 1))}
                aria-label="Kamaytirish"
              >
                <Icon name="minus" size={16} />
              </button>
              <output aria-live="polite">{modalQty}</output>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setModalQty((q) => q + 1)}
                aria-label="Ko‘paytirish"
              >
                <Icon name="plus" size={16} />
              </button>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-block"
            onClick={() => {
              add(selected.id, modalQty);
              setSelected(null);
            }}
          >
            <Icon name="cart" size={18} /> Savatga qo‘shish
          </button>
        </Modal>
      )}

      {ordered && (
        <Modal
          label="Buyurtma qabul qilindi"
          onClose={() => {
            setOrdered(false);
            setCart({});
            setPromo('');
            setTab('home');
          }}
        >
          <div className="modal-art" aria-hidden="true">
            🎉
          </div>
          <div style={{ textAlign: 'center' }}>
            <h2 style={{ fontSize: 21 }}>Buyurtma qabul qilindi</h2>
            <p className="muted" style={{ marginTop: 4 }}>
              Bu DEMO versiya — haqiqiy buyurtma yuborilmadi.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-block"
            onClick={() => {
              setOrdered(false);
              setCart({});
              setPromo('');
              setTab('home');
            }}
          >
            Yaxshi
          </button>
        </Modal>
      )}
    </main>
  );
}
