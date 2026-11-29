import { useEffect, useMemo, useState } from 'react';
import { Icon } from '../components/Icon';
import { Logo } from '../components/Logo';
import { ProductImage } from '../components/ProductImage';
import { formatPrice } from '../lib/format';
import { useData } from '../store/DataProvider';
import {
  ALL_CATEGORIES,
  calcTotals,
  findActivePromo,
  getCategories,
  homeSections,
  itemsFromCart,
  nextOrderId,
} from '../store/selectors';
import type { Product } from '../store/types';
import { BottomNav, type Tab } from './BottomNav';
import { CheckoutModal } from './CheckoutModal';
import { ProductCard } from './ProductCard';
import { ProductModal } from './ProductModal';
import { ProfilePage } from './ProfilePage';
import { Rail } from './Rail';

export function MiniApp() {
  const { data, actions } = useData();
  const { products, promos, brand, cart } = data;

  const [tab, setTab] = useState<Tab>('home');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>(ALL_CATEGORIES);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [promo, setPromo] = useState('');
  const [checkout, setCheckout] = useState<{ productId: string; qty: number } | 'cart' | null>(null);

  useEffect(() => {
    document.title = brand.name || 'Gullar';
  }, [brand.name]);

  const categories = useMemo(() => getCategories(products), [products]);
  // Admin kategoriyani o'chirib yuborgan bo'lsa, "Hammasi"ga qaytamiz
  const activeCategory = categories.includes(category) ? category : ALL_CATEGORIES;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter(
      (p) =>
        (activeCategory === ALL_CATEGORIES || p.category === activeCategory) &&
        (q === '' || p.name.toLowerCase().includes(q)),
    );
  }, [products, query, activeCategory]);

  const selected = products.find((p) => p.id === selectedId) ?? null;
  const sections = useMemo(() => homeSections(products), [products]);

  const changeQty = (id: string, delta: number) => actions.setCartQty(id, (cart[id] ?? 0) + delta);

  const cartLines = products
    .filter((p) => (cart[p.id] ?? 0) > 0 && p.inStock)
    .map((p) => ({ product: p, qty: cart[p.id] ?? 0 }));
  const cartCount = cartLines.reduce((n, l) => n + l.qty, 0);
  const activePromo = findActivePromo(promos, promo);
  const promoActive = activePromo !== undefined;
  const { subtotal, discount, total } = calcTotals(itemsFromCart(products, cart), activePromo);
  const bannerPromo = promos.find((p) => p.active);

  const openProduct = (p: Product) => setSelectedId(p.id);
  const addOne = (p: Product) => actions.addToCart(p.id);

  const checkoutItems = (() => {
    if (checkout === 'cart') return itemsFromCart(products, cart);
    const p = checkout ? products.find((x) => x.id === checkout.productId) : undefined;
    return checkout && p ? [{ productId: p.id, name: p.name, price: p.price, qty: checkout.qty }] : [];
  })();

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
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            className="chip"
            aria-pressed={activeCategory === c}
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
            <ProductCard key={p.id} product={p} onOpen={openProduct} onAdd={addOne} />
          ))}
        </div>
      )}
    </>
  );

  return (
    <main className="miniapp">
      <header className="topbar">
        <div className="brand">
          <Logo brand={brand} />
          <div>
            <h1>{brand.name || 'Gullar'}</h1>
            <p className="muted">{brand.tagline}</p>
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
          {bannerPromo && (
            <section className="banner" aria-label="Chegirma">
              <h2>−{bannerPromo.percent}% chegirma</h2>
              <p>Birinchi buyurtmangizga yangi uzilgan gullar uchun</p>
              <span className="promo">{bannerPromo.code}</span>
              <span className="banner-emoji" aria-hidden="true">
                💐
              </span>
            </section>
          )}
          {sections.map((sec) => (
            <section className={`rail-section rail-${sec.id}`} key={sec.id} aria-label={sec.title}>
              <div className="section-title">
                <span>
                  <span aria-hidden="true">{sec.icon}</span> {sec.title}
                </span>
              </div>
              <Rail
                items={sec.items}
                speed={sec.speed}
                variant={sec.id}
                onOpen={openProduct}
                onAdd={addOne}
                tagFor={(_p, i) =>
                  sec.tag === 'rank' ? `#${i + 1}` : sec.tag === 'new' ? 'Yangi' : sec.tag === 'special' ? 'Maxsus' : undefined
                }
              />
            </section>
          ))}
          <button type="button" className="btn btn-ghost btn-block" onClick={() => setTab('catalog')}>
            <Icon name="grid" size={18} /> Barcha gullarni ko‘rish
          </button>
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
                    <div className="product-art">
                      <ProductImage product={product} />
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
                    placeholder={bannerPromo ? `Promokod (${bannerPromo.code})` : 'Promokod'}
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
                    <span className="badge">Chegirma −{activePromo?.percent}%</span>
                    <span>−{formatPrice(discount)}</span>
                  </div>
                )}
                <div className="summary-row summary-total">
                  <span>Jami</span>
                  <span>{formatPrice(total)}</span>
                </div>
                <button type="button" className="btn btn-block" onClick={() => setCheckout('cart')}>
                  Buyurtma berish
                </button>
              </div>
            </>
          )}
        </>
      )}

      {tab === 'profile' && <ProfilePage />}

      <BottomNav tab={tab} cartCount={cartCount} onChange={setTab} />

      {selected && (
        <ProductModal
          key={selected.id}
          product={selected}
          onClose={() => setSelectedId(null)}
          onAdd={(qty) => {
            actions.addToCart(selected.id, qty);
            setSelectedId(null);
          }}
          onQuick={(qty) => {
            setSelectedId(null);
            setCheckout({ productId: selected.id, qty });
          }}
        />
      )}

      {checkout && (
        <CheckoutModal
          items={checkoutItems}
          profile={data.profile}
          promos={promos}
          initialPromo={checkout === 'cart' ? promo : ''}
          nextId={nextOrderId(data.orders)}
          onSubmit={(info, code) =>
            checkout === 'cart'
              ? actions.placeOrder(info, code)
              : actions.quickOrder(checkout.productId, checkout.qty, info, code)
          }
          onClose={(placed) => {
            const wasCart = checkout === 'cart';
            setCheckout(null);
            if (placed) {
              if (wasCart) setPromo('');
              setTab('profile');
            }
          }}
        />
      )}
    </main>
  );
}
