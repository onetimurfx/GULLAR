import { useEffect, useRef } from 'react';
import type { Product } from '../store/types';
import { ProductCard } from './ProductCard';

interface RailProps {
  items: Product[];
  /** px/soniya */
  speed: number;
  onOpen: (p: Product) => void;
  onAdd: (p: Product) => void;
  /** Har bir karta uchun belgi */
  tagFor?: (p: Product, index: number) => string | undefined;
  /** CSS uchun bo'lim nomi (har bir bo'lim o'ziga xos ko'rinadi) */
  variant?: string;
}

/**
 * O'ngdan chapga avtomatik suriladigan gorizontal lenta. Barmoq/sichqoncha bilan qo'lda
 * surish mumkin (to'xtab, 2 soniyadan keyin davom etadi). Aylana bo'lishi uchun ro'yxat ikki marta chiziladi.
 */
export function Rail({ items, speed, onOpen, onAdd, tagFor, variant }: RailProps) {
  const ref = useRef<HTMLDivElement>(null);
  const loop = items.length >= 3;
  const list = loop ? [...items, ...items] : items;

  useEffect(() => {
    const el = ref.current;
    if (!el || !loop) return;
    const period = () => {
      const a = el.children[0] as HTMLElement | undefined;
      const b = el.children[items.length] as HTMLElement | undefined;
      return a && b ? b.offsetLeft - a.offsetLeft : 0;
    };
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let last = performance.now();
    let pos = el.scrollLeft;
    let hold = reduced ? Infinity : 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const p = period();
      if (now < hold || document.hidden || p === 0) {
        pos = el.scrollLeft;
      } else {
        pos += speed * dt;
        if (pos >= p) pos -= p;
        el.scrollLeft = pos;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const press = () => (hold = Infinity);
    const release = () => (hold = reduced ? Infinity : performance.now() + 2000);
    const wheel = () => (hold = reduced ? Infinity : performance.now() + 2000);
    const onScroll = () => {
      const p = period();
      if (p > 0 && el.scrollLeft >= p) el.scrollLeft -= p;
    };
    el.addEventListener('pointerdown', press);
    el.addEventListener('pointerup', release);
    el.addEventListener('pointercancel', release);
    el.addEventListener('touchstart', press, { passive: true });
    el.addEventListener('touchend', release);
    el.addEventListener('touchcancel', release);
    el.addEventListener('wheel', wheel, { passive: true });
    el.addEventListener('mouseenter', press);
    el.addEventListener('mouseleave', release);
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener('pointerdown', press);
      el.removeEventListener('pointerup', release);
      el.removeEventListener('pointercancel', release);
      el.removeEventListener('touchstart', press);
      el.removeEventListener('touchend', release);
      el.removeEventListener('touchcancel', release);
      el.removeEventListener('wheel', wheel);
      el.removeEventListener('mouseenter', press);
      el.removeEventListener('mouseleave', release);
      el.removeEventListener('scroll', onScroll);
    };
  }, [loop, items.length, speed]);

  return (
    <div className="rail" data-variant={variant} ref={ref}>
      {list.map((p, i) => (
        <div className="rail-item" key={`${p.id}-${i}`}>
          <ProductCard
            product={p}
            onOpen={onOpen}
            onAdd={onAdd}
            tag={tagFor?.(p, i % items.length)}
            duplicate={i >= items.length}
          />
        </div>
      ))}
    </div>
  );
}
