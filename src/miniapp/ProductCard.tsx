import { Icon } from '../components/Icon';
import { formatPrice, type Product } from '../data/products';

interface ProductCardProps {
  product: Product;
  onOpen: (p: Product) => void;
  onAdd: (p: Product) => void;
}

export function ProductCard({ product, onOpen, onAdd }: ProductCardProps) {
  const discount = product.oldPrice
    ? Math.round((1 - product.price / product.oldPrice) * 100)
    : 0;

  return (
    <article className="product-card glass">
      <button
        type="button"
        className="product-art"
        onClick={() => onOpen(product)}
        aria-label={`${product.name} — batafsil`}
        style={{ cursor: 'pointer' }}
      >
        {discount > 0 && <span className="badge">−{discount}%</span>}
        <span aria-hidden="true">{product.emoji}</span>
      </button>
      <h3 className="product-name">{product.name}</h3>
      <div className="price-row">
        <div>
          <div className="price">{formatPrice(product.price)}</div>
          {product.oldPrice && <div className="old-price">{formatPrice(product.oldPrice)}</div>}
        </div>
        <button
          type="button"
          className="add-btn"
          onClick={() => onAdd(product)}
          aria-label={`${product.name} savatga qo‘shish`}
        >
          <Icon name="plus" size={18} />
        </button>
      </div>
    </article>
  );
}
