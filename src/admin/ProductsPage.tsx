import { useState } from 'react';
import { Icon } from '../components/Icon';
import { ImagePicker } from '../components/ImagePicker';
import { Modal } from '../components/Modal';
import { ProductImage } from '../components/ProductImage';
import { formatPrice } from '../lib/format';
import { useData } from '../store/DataProvider';
import { basePrice, discountPercent, emojiForCategory, withDiscount } from '../store/selectors';
import type { Product } from '../store/types';

interface Draft {
  name: string;
  category: string;
  price: string;
  discount: string;
  description: string;
  emoji: string;
  image: string;
  inStock: boolean;
  isNew: boolean;
  special: boolean;
}

const toDraft = (p?: Product): Draft => ({
  name: p?.name ?? '',
  category: p?.category ?? 'Buketlar',
  price: p ? String(basePrice(p)) : '',
  discount: p ? String(discountPercent(p)) : '0',
  description: p?.description ?? '',
  emoji: p?.emoji ?? '💐',
  image: p?.image ?? '',
  inStock: p?.inStock ?? true,
  isNew: p?.isNew ?? true,
  special: p?.special ?? false,
});

export function ProductsPage() {
  const { data, actions } = useData();
  const { products } = data;
  const [editing, setEditing] = useState<{ product?: Product } | null>(null);
  const [removing, setRemoving] = useState<string | null>(null);
  const categories = [...new Set(products.map((p) => p.category))];

  return (
    <section className="panel glass">
      <div className="panel-head">
        <h3>Mahsulotlar ({products.length})</h3>
        <button type="button" className="btn" onClick={() => setEditing({})}>
          <Icon name="plus" size={18} /> Qo‘shish
        </button>
      </div>
      <div className="rows">
        {products.map((p) => (
          <div className="row" key={p.id}>
            <div className="row-main">
              <span className="row-thumb">
                <ProductImage product={p} />
              </span>
              <div style={{ minWidth: 0 }}>
                <strong className="clamp2">{p.name}</strong>
                <div className="muted" style={{ fontSize: 13 }}>
                  {p.category} · {formatPrice(p.price)}
                </div>
                <div className="tag-row">
                  <span className={`badge ${p.inStock ? 'ok' : 'bad'}`}>{p.inStock ? 'Mavjud' : 'Tugagan'}</span>
                  {discountPercent(p) > 0 && <span className="badge">−{discountPercent(p)}%</span>}
                </div>
              </div>
            </div>
            <div className="row-actions">
              <button type="button" className="icon-btn" aria-label={`${p.name} — tahrirlash`} onClick={() => setEditing({ product: p })}>
                <Icon name="edit" size={18} />
              </button>
              {removing === p.id ? (
                <button
                  type="button"
                  className="btn btn-ghost btn-danger"
                  onClick={() => {
                    actions.removeProduct(p.id);
                    setRemoving(null);
                  }}
                >
                  O‘chirish?
                </button>
              ) : (
                <button type="button" className="icon-btn" aria-label={`${p.name} — o‘chirish`} onClick={() => setRemoving(p.id)}>
                  <Icon name="trash" size={18} />
                </button>
              )}
            </div>
          </div>
        ))}
        {products.length === 0 && <p className="muted">Mahsulotlar yo‘q. “Qo‘shish” tugmasini bosing.</p>}
      </div>

      {editing && (
        <ProductForm
          product={editing.product}
          categories={categories}
          onClose={() => setEditing(null)}
          onSave={(p) => {
            actions.upsertProduct(p);
            setEditing(null);
          }}
        />
      )}
    </section>
  );
}

function ProductForm({
  product,
  categories,
  onClose,
  onSave,
}: {
  product?: Product;
  categories: string[];
  onClose: () => void;
  onSave: (p: Product) => void;
}) {
  const [d, setD] = useState(() => toDraft(product));
  const [tried, setTried] = useState(false);
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }));

  const price = Number(d.price.replace(/\s/g, ''));
  const valid = d.name.trim() !== '' && Number.isFinite(price) && price > 0 && d.category.trim() !== '';

  const save = () => {
    setTried(true);
    if (!valid) return;
    const category = d.category.trim();
    const base: Product = {
      id: product?.id ?? `p-${Date.now().toString(36)}`,
      name: d.name.trim(),
      category,
      price: Math.round(price),
      emoji: d.emoji.trim() || emojiForCategory(category),
      description: d.description.trim(),
      image: d.image.trim(),
      inStock: d.inStock,
      isNew: d.isNew,
      special: d.special,
      sold: product?.sold ?? 0,
    };
    const pct = Number(d.discount) || 0;
    // Narx/chegirma tegilmagan bo'lsa, mavjud narxlar yaxlitlashda o'zgarib ketmasin
    const untouched = product && pct === discountPercent(product) && base.price === basePrice(product);
    onSave(untouched ? { ...base, price: product.price, ...(product.oldPrice ? { oldPrice: product.oldPrice } : {}) } : withDiscount(base, pct));
  };

  const preview = { image: d.image, emoji: d.emoji || '🌸', name: d.name };

  return (
    <Modal label={product ? 'Mahsulotni tahrirlash' : 'Yangi mahsulot'} onClose={onClose}>
      <h2 style={{ fontSize: 20 }}>{product ? 'Mahsulotni tahrirlash' : 'Yangi mahsulot'}</h2>
      <div className="form-col">
        <div className="form-photo">
          <span className="row-thumb big">
            <ProductImage product={preview} />
          </span>
          <div className="form-col" style={{ flex: 1, minWidth: 0 }}>
            <ImagePicker value={d.image} onChange={(v) => set('image', v)} />
            <label className="field">
              <input
                value={d.image.startsWith('data:') ? '' : d.image}
                placeholder="yoki rasm havolasi (https://…)"
                onChange={(e) => set('image', e.target.value)}
                aria-label="Rasm havolasi"
              />
            </label>
          </div>
        </div>
        <label className="field-label">
          Nomi
          <span className="field">
            <input value={d.name} onChange={(e) => set('name', e.target.value)} />
          </span>
          {tried && d.name.trim() === '' && <small className="err">Nomini kiriting</small>}
        </label>
        <div className="form-2">
          <label className="field-label">
            Narxi (so‘m)
            <span className="field">
              <input inputMode="numeric" value={d.price} onChange={(e) => set('price', e.target.value.replace(/[^\d]/g, ''))} />
            </span>
            {tried && !(price > 0) && <small className="err">Narxni kiriting</small>}
          </label>
          <label className="field-label">
            Chegirma (%)
            <span className="field">
              <input inputMode="numeric" value={d.discount} onChange={(e) => set('discount', e.target.value.replace(/[^\d]/g, '').slice(0, 2))} />
            </span>
          </label>
        </div>
        <div className="form-2">
          <label className="field-label">
            Kategoriya
            <span className="field">
              <input list="cat-list" value={d.category} onChange={(e) => set('category', e.target.value)} />
            </span>
            <datalist id="cat-list">
              {categories.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </label>
          <label className="field-label">
            Emoji
            <span className="field">
              <input value={d.emoji} onChange={(e) => set('emoji', e.target.value)} maxLength={4} />
            </span>
          </label>
        </div>
        <label className="field-label">
          Tavsif
          <span className="field">
            <textarea rows={3} value={d.description} onChange={(e) => set('description', e.target.value)} />
          </span>
        </label>
        <label className="switch">
          <span>Mavjud (sotuvda)</span>
          <input type="checkbox" checked={d.inStock} onChange={(e) => set('inStock', e.target.checked)} />
        </label>
        <label className="switch">
          <span>“Yangi kelgan” deb belgilash</span>
          <input type="checkbox" checked={d.isNew} onChange={(e) => set('isNew', e.target.checked)} />
        </label>
        <label className="switch">
          <span>“Maxsus taklif” deb belgilash</span>
          <input type="checkbox" checked={d.special} onChange={(e) => set('special', e.target.checked)} />
        </label>
      </div>
      <button type="button" className="btn btn-block" onClick={save}>
        Saqlash
      </button>
    </Modal>
  );
}
