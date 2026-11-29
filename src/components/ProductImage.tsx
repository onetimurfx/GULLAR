import { useEffect, useState } from 'react';
import type { Product } from '../store/types';

/** Rasm bo'lsa — rasm, bo'lmasa yoki yuklanmasa — emoji ko'rinishi (offline ham chiroyli turadi). */
export function ProductImage({ product }: { product: Pick<Product, 'image' | 'emoji' | 'name'> }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [product.image]);

  if (!product.image || failed) {
    return (
      <span className="art-fallback" aria-hidden="true">
        {product.emoji}
      </span>
    );
  }
  return (
    <img
      className="art-img"
      src={product.image}
      alt={product.name}
      loading="lazy"
      draggable={false}
      onError={() => setFailed(true)}
    />
  );
}
