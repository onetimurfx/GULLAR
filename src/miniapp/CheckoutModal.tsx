import { useState } from 'react';
import { Icon } from '../components/Icon';
import { Modal } from '../components/Modal';
import { formatDeliveryFee, formatPrice } from '../lib/format';
import { isAddressOk, isNameOk, isPhoneOk } from '../lib/validate';
import { calcTotals, findActivePromo, ORDER_TYPE_LABELS } from '../store/selectors';
import type { OrderInfo, OrderItem, Profile, PromoCode, Settings } from '../store/types';
import { FulfillmentPicker, type DeliveryDraft } from './FulfillmentPicker';

interface Props {
  items: OrderItem[];
  profile: Profile;
  promos: PromoCode[];
  initialPromo?: string;
  nextId: string;
  settings: Settings;
  draft: DeliveryDraft;
  onDraft: (patch: Partial<DeliveryDraft>) => void;
  onSubmit: (info: OrderInfo, promoCode?: string) => void;
  onClose: (placed: boolean) => void;
}

/** Savatdagi buyurtmani rasmiylashtirish: olib ketish yoki yetkazib berish. */
export function CheckoutModal({
  items,
  profile,
  promos,
  initialPromo = '',
  nextId,
  settings,
  draft,
  onDraft,
  onSubmit,
  onClose,
}: Props) {
  const [name, setName] = useState(profile.name);
  const [promo, setPromo] = useState(initialPromo);
  const [tried, setTried] = useState(false);
  // Qabul qilingan buyurtma (null — hali yuborilmagan). Yuborilgach savat va keyingi raqam o‘zgaradi,
  // shuning uchun raqam va tur yuborish paytida eslab qolinadi.
  const [done, setDone] = useState<{ id: string; type: 'pickup' | 'delivery' } | null>(null);

  const phone = draft.phone ?? profile.phone;
  const delivery = settings.deliveryEnabled && draft.method === 'delivery';
  const active = findActivePromo(promos, promo);
  const { subtotal, discount, total } = calcTotals(items, active, delivery ? settings.deliveryPrice : 0);
  const nameOk = isNameOk(name);
  const phoneOk = isPhoneOk(phone);

  const submit = () => {
    setTried(true);
    if (items.length === 0 || !nameOk || !phoneOk || (delivery && !isAddressOk(draft.address))) return;
    const fulfillment = delivery ? 'delivery' : 'pickup';
    setDone({ id: nextId, type: fulfillment });
    onSubmit(
      { customer: name.trim(), phone: phone.trim(), address: delivery ? draft.address.trim() : '', fulfillment },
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
            Rahmat, {name.trim()}! Operator tez orada bog‘lanadi.
          </p>
          <p className="badge" style={{ marginTop: 8 }}>
            {ORDER_TYPE_LABELS[done.type]}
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
      {settings.deliveryEnabled ? (
        <FulfillmentPicker
          draft={draft}
          price={settings.deliveryPrice}
          phone={phone}
          onChange={onDraft}
          showErrors={tried}
        />
      ) : (
        draft.method === 'delivery' && (
          <p className="err" role="status">
            Yetkazib berish hozircha mavjud emas — buyurtmani do‘kondan olib ketasiz.
          </p>
        )
      )}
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
              onChange={(e) => onDraft({ phone: e.target.value })}
              autoComplete="tel"
              placeholder="+998 90 123 45 67"
            />
          </span>
          {tried && !phoneOk && <small className="err">Telefon raqamni to‘g‘ri kiriting</small>}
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
      {delivery && (
        <div className="summary-row">
          <span>Yetkazib berish</span>
          <span>{formatDeliveryFee(settings.deliveryPrice)}</span>
        </div>
      )}
      <div className="summary-row summary-total">
        <span>Jami</span>
        <span>{formatPrice(total)}</span>
      </div>
      {items.length === 0 && (
        <p className="err" role="alert">
          Savat bo‘sh — mahsulotlar o‘chirilgan yoki tugagan.
        </p>
      )}
      <button type="button" className="btn btn-block" onClick={submit} disabled={items.length === 0}>
        Buyurtmani tasdiqlash
      </button>
    </Modal>
  );
}
