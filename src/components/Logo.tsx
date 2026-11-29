import type { Brand } from '../store/types';

export function Logo({ brand }: { brand: Brand }) {
  return (
    <div className="brand-logo" aria-hidden="true">
      {brand.logoImage ? <img src={brand.logoImage} alt="" draggable={false} /> : brand.logoEmoji}
    </div>
  );
}
