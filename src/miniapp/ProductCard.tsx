import { Icon } from '../components/Icon';
import { ProductImage } from '../components/ProductImage';
import { formatPrice } from '../lib/format';
import { discountPercent } from '../store/selectors';
import type { Product } from '../store/types';

interface ProductCardProps {
  product: Product;
  onOpen: (p: Product) => void;
  onAdd: (p: Product) => void;
  /** Bo'lim belgisi (masalan, "#1", "Yangi", "Maxsus"). Berilmasa — chegirma yoki "Yangi" belgisi. */
  tag?: string | undefined;
  /** Lentadagi takroriy nusxa: bosiladi, lekin klaviatura fokusi va o‘qish texnologiyasidan yashirin */
  duplicate?: boolean;
}

export function ProductCard({ product, onOpen, onAdd, tag, duplicate = false }: ProductCardProps) {
  const hidden = duplicate ? -1 : undefined;
  const discount = discountPercent(product);

  return (
    <article className={`product-card glass${product.inStock ? '' : ' is-out'}`} aria-hidden={duplicate || undefined}>
      <button
        type="button"
        tabIndex={hidden}
        className="product-art"
        onClick={() => onOpen(product)}
        aria-label={`${product.name} — batafsil`}
      >
        <ProductImage product={product} />
        {tag ? (
          <span className="badge">{tag}</span>
        ) : (
          <>
            {discount > 0 && <span className="badge">−{discount}%</span>}
            {product.isNew && discount === 0 && <span className="badge">Yangi</span>}
          </>
        )}
        {!product.inStock && <span className="out-tag">Tugagan</span>}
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
          tabIndex={hidden}
          disabled={!product.inStock}
          onClick={() => onAdd(product)}
          aria-label={`${product.name} savatga qo‘shish`}
        >
          <Icon name="plus" size={18} />
        </button>
      </div>
    </article>
  );
}
