import { useState } from 'react';
import { Icon } from '../components/Icon';
import { Modal } from '../components/Modal';
import { ProductImage } from '../components/ProductImage';
import { formatPrice } from '../lib/format';
import { formatPickup, isPast, isValidDate, isValidTime, toDateValue } from '../lib/pickup';
import { isNameOk, isPhoneOk } from '../lib/validate';
import { calcTotals, findActivePromo, itemsFromLines } from '../store/selectors';
import type { OrderInfo, OrderLine, Product, Profile, PromoCode } from '../store/types';

interface Props {
  products: Product[];
  profile: Profile;
  promos: PromoCode[];
  nextId: string;
  /** Mahsulot oynasidan ochilganda oldindan tanlangan qator */
  initial?: OrderLine | undefined;
  onSubmit: (lines: OrderLine[], info: OrderInfo, promoCode?: string) => void;
  onClose: (placed: boolean) => void;
}

/** Tezkor buyurtma: mahsulot tanlash, aloqa ma’lumotlari va olib ketish vaqti. Savatga tegmaydi. */
export function QuickOrderPanel({ products, profile, promos, nextId, initial, onSubmit, onClose }: Props) {
  const [qty, setQty] = useState<Record<string, number>>(() => (initial ? { [initial.productId]: initial.qty } : {}));
  const [query, setQuery] = useState('');
  const [name, setName] = useState(profile.name);
  const [phone, setPhone] = useState(profile.phone);
  const [note, setNote] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [promo, setPromo] = useState('');
  const [error, setError] = useState<{ now: Date } | null>(null);
  const [done, setDone] = useState<{ id: string; when: string } | null>(null);

  const items = itemsFromLines(
    products,
    Object.entries(qty).map(([productId, n]) => ({ productId, qty: n })),
  );
  // Tanlangandan keyin tugagan yoki o‘chirilgan mahsulot buyurtmaga kirmaydi — mijozga aytamiz
  const dropped = Object.entries(qty).some(([id, n]) => n > 0 && !items.some((i) => i.productId === id));
  const active = findActivePromo(promos, promo);
  const { subtotal, discount, total } = calcTotals(items, active);

  // Oldindan tanlangan mahsulot ro‘yxat boshida turadi
  const q = query.trim().toLowerCase();
  const list = products
    .filter((p) => p.inStock && (q === '' || p.name.toLowerCase().includes(q)))
    .sort((a, b) => Number(b.id === initial?.productId) - Number(a.id === initial?.productId));

  const problems = (now: Date) => ({
    items: items.length === 0 ? 'Kamida bitta mahsulot tanlang' : '',
    name: isNameOk(name) ? '' : 'Ismni kiriting',
    phone: isPhoneOk(phone) ? '' : 'Telefon raqamni to‘g‘ri kiriting',
    date: !isValidDate(date) ? 'Olib ketish sanasini tanlang' : date < toDateValue(now) ? 'Sana o‘tib ketgan' : '',
    time: !isValidTime(time)
      ? 'Olib ketish vaqtini tanlang'
      : date === toDateValue(now) && isPast(date, time, now)
        ? 'Vaqt o‘tib ketgan'
        : '',
  });
  const shown = error ? problems(error.now) : null;
  const messages = shown ? Object.values(shown).filter(Boolean) : [];

  const change = (id: string, delta: number) =>
    setQty((prev) => ({ ...prev, [id]: Math.max(0, (prev[id] ?? 0) + delta) }));

  const submit = () => {
    const now = new Date();
    if (Object.values(problems(now)).some(Boolean)) {
      setError({ now });
      return;
    }
    setDone({ id: nextId, when: formatPickup(date, time) });
    onSubmit(
      items.map((i) => ({ productId: i.productId, qty: i.qty })),
      {
        customer: name.trim(),
        phone: phone.trim(),
        address: '',
        pickupDate: date,
        pickupTime: time,
        note: note.trim(),
      },
      active?.code,
    );
  };

  if (done) {
    return (
      <Modal label="Buyurtma qabul qilindi" onClose={() => onClose(true)}>
        <div className="modal-art" aria-hidden="true">
          🎉
        </div>
        <div style={{ textAlign: 'center' }}>
          <h2 style={{ fontSize: 21 }}>Buyurtma {done.id} qabul qilindi</h2>
          <p className="muted" style={{ marginTop: 4 }}>
            Olib ketish: {done.when}
          </p>
        </div>
        <button type="button" className="btn btn-block" onClick={() => onClose(true)}>
          Yaxshi
        </button>
      </Modal>
    );
  }

  return (
    <Modal label="Tezkor buyurtma" onClose={() => onClose(false)}>
      <div>
        <h2 style={{ fontSize: 20 }}>Tezkor buyurtma</h2>
        <p className="muted">Do‘kondan olib ketish</p>
      </div>

      <label className="field">
        <Icon name="search" size={18} />
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Gul qidirish…" aria-label="Mahsulot qidirish" />
      </label>
      <ul className="quick-list" aria-label="Mahsulotlar">
        {list.map((p) => {
          const n = qty[p.id] ?? 0;
          return (
            <li className="quick-item" key={p.id} data-selected={n > 0}>
              <div className="product-art">
                <ProductImage product={p} />
              </div>
              <div className="quick-info">
                <div className="clamp2">{p.name}</div>
                <div className="price">{formatPrice(p.price)}</div>
              </div>
              <div className="stepper">
                {n > 0 && (
                  <>
                    <button type="button" className="icon-btn" onClick={() => change(p.id, -1)} aria-label={`Kamaytirish: ${p.name}`}>
                      <Icon name="minus" size={16} />
                    </button>
                    <output aria-live="polite">{n}</output>
                  </>
                )}
                <button type="button" className="icon-btn" onClick={() => change(p.id, 1)} aria-label={`Qo‘shish: ${p.name}`}>
                  <Icon name="plus" size={16} />
                </button>
              </div>
            </li>
          );
        })}
        {list.length === 0 && <li className="muted">Hech narsa topilmadi 🌱</li>}
      </ul>
      {dropped && (
        <p className="err" role="status">
          Tanlangan ba’zi mahsulotlar endi mavjud emas — ular buyurtmaga qo‘shilmaydi.
        </p>
      )}
      {items.length > 0 && (
        <div className="co-items" aria-label="Tanlangan mahsulotlar">
          {items.map((i) => (
            <div className="summary-row" key={i.productId}>
              <span>
                {i.name} × {i.qty}
              </span>
              <span className="price">{formatPrice(i.price * i.qty)}</span>
            </div>
          ))}
        </div>
      )}

      <div className="form-col">
        <label className="field-label">
          Ismingiz
          <span className="field">
            <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="Masalan, Dilnoza" />
          </span>
        </label>
        <label className="field-label">
          Telefon raqam
          <span className="field">
            <input type="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" placeholder="+998 90 123 45 67" />
          </span>
        </label>
        <div className="form-2 pickup-row">
          <label className="field-label">
            Olib ketish sanasi
            <span className="field">
              <input type="date" value={date} min={toDateValue(new Date())} onChange={(e) => setDate(e.target.value)} />
            </span>
          </label>
          <label className="field-label">
            Olib ketish vaqti
            <span className="field">
              <input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
            </span>
          </label>
        </div>
        <label className="field-label">
          Izoh (ixtiyoriy)
          <span className="field">
            <textarea rows={2} maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Masalan, tabriknoma qo‘shing" />
          </span>
        </label>
        <label className="field-label">
          Promokod
          <span className="field">
            <Icon name="tag" size={18} />
            <input value={promo} onChange={(e) => setPromo(e.target.value)} placeholder="GULLAR20" />
            {active && <Icon name="check" size={18} />}
          </span>
        </label>
      </div>

      <div className="summary-row muted">
        <span>Mahsulotlar</span>
        <span>{formatPrice(subtotal)}</span>
      </div>
      {active && (
        <div className="summary-row">
          <span className="badge">Chegirma −{active.percent}%</span>
          <span>−{formatPrice(discount)}</span>
        </div>
      )}
      <div className="summary-row summary-total">
        <span>Jami</span>
        <span>{formatPrice(total)}</span>
      </div>
      {messages.length > 0 && (
        <ul className="err form-errors" role="alert">
          {messages.map((m) => (
            <li key={m}>{m}</li>
          ))}
        </ul>
      )}
      <button type="button" className="btn btn-block" onClick={submit}>
        Buyurtmani tasdiqlash
      </button>
    </Modal>
  );
}
