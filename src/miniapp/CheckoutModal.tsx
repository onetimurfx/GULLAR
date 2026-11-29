import { useState } from 'react';
import { Icon } from '../components/Icon';
import { Modal } from '../components/Modal';
import { formatPrice } from '../lib/format';
import { calcTotals, findActivePromo } from '../store/selectors';
import type { OrderInfo, OrderItem, Profile, PromoCode } from '../store/types';

interface Props {
  items: OrderItem[];
  profile: Profile;
  promos: PromoCode[];
  initialPromo?: string;
  nextId: string;
  onSubmit: (info: OrderInfo, promoCode?: string) => void;
  onClose: (placed: boolean) => void;
}

/** Ism + telefon orqali demo buyurtma. Savatdan ham, "Tezkor buyurtma"dan ham shu oyna ochiladi. */
export function CheckoutModal({ items: itemsProp, profile, promos, initialPromo = '', nextId: nextIdProp, onSubmit, onClose }: Props) {
  // Buyurtmadan keyin savat tozalanadi — oyna o'z nusxasi bilan ishlaydi
  const [items] = useState(itemsProp);
  const [nextId] = useState(nextIdProp);
  const [name, setName] = useState(profile.name);
  const [phone, setPhone] = useState(profile.phone);
  const [address, setAddress] = useState('');
  const [promo, setPromo] = useState(initialPromo);
  const [tried, setTried] = useState(false);
  const [done, setDone] = useState(false);

  const active = findActivePromo(promos, promo);
  const { subtotal, discount, total } = calcTotals(items, active);
  const nameOk = name.trim().length >= 2;
  const phoneOk = phone.replace(/\D/g, '').length >= 9;

  const submit = () => {
    setTried(true);
    if (!nameOk || !phoneOk) return;
    onSubmit({ customer: name.trim(), phone: phone.trim(), address: address.trim() }, active?.code);
    setDone(true);
  };

  if (done) {
    return (
      <Modal label="Buyurtma qabul qilindi" onClose={() => onClose(true)}>
        <div className="modal-art" aria-hidden="true">
          🎉
        </div>
        <div style={{ textAlign: 'center' }}>
          <h2 style={{ fontSize: 21 }}>Buyurtma {nextId} qabul qilindi</h2>
          <p className="muted" style={{ marginTop: 4 }}>
            Rahmat, {name.trim()}! Operator tez orada bog‘lanadi.
          </p>
        </div>
        <button type="button" className="btn btn-block" onClick={() => onClose(true)}>
          Yaxshi
        </button>
      </Modal>
    );
  }

  return (
    <Modal label="Buyurtma berish" onClose={() => onClose(false)}>
      <h2 style={{ fontSize: 20 }}>Buyurtma berish</h2>
      <div className="co-items">
        {items.map((i) => (
          <div className="summary-row" key={i.productId}>
            <span>
              {i.name} × {i.qty}
            </span>
            <span>{formatPrice(i.price * i.qty)}</span>
          </div>
        ))}
      </div>
      <div className="form-col">
        <label className="field-label">
          Ismingiz
          <span className="field">
            <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="Masalan, Dilnoza" />
          </span>
          {tried && !nameOk && <small className="err">Ismni kiriting</small>}
        </label>
        <label className="field-label">
          Telefon raqam
          <span className="field">
            <input
              type="tel"
              inputMode="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              autoComplete="tel"
              placeholder="+998 90 123 45 67"
            />
          </span>
          {tried && !phoneOk && <small className="err">Telefon raqamni to‘g‘ri kiriting</small>}
        </label>
        <label className="field-label">
          Manzil (ixtiyoriy)
          <span className="field">
            <input value={address} onChange={(e) => setAddress(e.target.value)} autoComplete="street-address" placeholder="Tuman, ko‘cha, uy" />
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
      <button type="button" className="btn btn-block" onClick={submit}>
        Buyurtmani tasdiqlash
      </button>
    </Modal>
  );
}
