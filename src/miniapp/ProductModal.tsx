import { useState } from 'react';
import { Icon } from '../components/Icon';
import { Modal } from '../components/Modal';
import { ProductImage } from '../components/ProductImage';
import { formatPrice } from '../lib/format';
import { discountPercent } from '../store/selectors';
import type { Product } from '../store/types';

interface Props {
  product: Product;
  onClose: () => void;
  onAdd: (qty: number) => void;
  onQuick: (qty: number) => void;
}

export function ProductModal({ product, onClose, onAdd, onQuick }: Props) {
  const [qty, setQty] = useState(1);
  const off = discountPercent(product);

  return (
    <Modal label={product.name} onClose={onClose}>
      <div className="modal-art">
        <ProductImage product={product} />
        {off > 0 && <span className="badge art-badge">−{off}%</span>}
      </div>
      <div>
        <div className="tag-row">
          <span className="badge">{product.category}</span>
          {product.isNew && <span className="badge">Yangi</span>}
          {product.special && <span className="badge">Maxsus taklif</span>}
          <span className={`badge ${product.inStock ? 'ok' : 'bad'}`}>
            {product.inStock ? 'Mavjud' : 'Tugagan'}
          </span>
        </div>
        <h2 style={{ marginTop: 8, fontSize: 21 }}>{product.name}</h2>
        <p className="muted" style={{ marginTop: 4 }}>
          {product.description}
        </p>
      </div>
      <div className="price-row">
        <div>
          <div className="price" style={{ fontSize: 20 }}>
            {formatPrice(product.price * qty)}
          </div>
          {product.oldPrice && <div className="old-price">{formatPrice(product.oldPrice * qty)}</div>}
        </div>
        <div className="stepper">
          <button type="button" className="icon-btn" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Kamaytirish">
            <Icon name="minus" size={16} />
          </button>
          <output aria-live="polite">{qty}</output>
          <button type="button" className="icon-btn" onClick={() => setQty((q) => q + 1)} aria-label="Ko‘paytirish">
            <Icon name="plus" size={16} />
          </button>
        </div>
      </div>
      <div className="btn-pair">
        <button type="button" className="btn btn-ghost" disabled={!product.inStock} onClick={() => onAdd(qty)}>
          <Icon name="cart" size={18} /> Savatga
        </button>
        <button type="button" className="btn" disabled={!product.inStock} onClick={() => onQuick(qty)}>
          <Icon name="bolt" size={18} /> Tezkor buyurtma
        </button>
      </div>
    </Modal>
  );
}
