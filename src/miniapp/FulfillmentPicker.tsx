import { useId } from 'react';
import { formatDeliveryFee } from '../lib/format';
import { isAddressOk, isPhoneOk } from '../lib/validate';
import type { Fulfillment } from '../store/types';

/** Savat va rasmiylashtirish oynasi uchun umumiy qoralama. phone === null — profildagi raqam. */
export interface DeliveryDraft {
  method: Fulfillment;
  address: string;
  phone: string | null;
}

export const EMPTY_DRAFT: DeliveryDraft = { method: 'pickup', address: '', phone: null };

interface Props {
  draft: DeliveryDraft;
  price: number;
  phone: string;
  onChange: (patch: Partial<DeliveryDraft>) => void;
  /** Rasmiylashtirish oynasida telefon maydoni alohida turadi */
  showPhone?: boolean;
  showErrors?: boolean;
}

const OPTIONS: { id: Fulfillment; label: string }[] = [
  { id: 'pickup', label: 'Do‘kondan olib ketish' },
  { id: 'delivery', label: 'Yetkazib berish' },
];

/** Faqat yetkazib berish yoqilganda ko‘rsatiladi. */
export function FulfillmentPicker({ draft, price, phone, onChange, showPhone = false, showErrors = false }: Props) {
  // Savat va oynadagi tanlov bir vaqtda chiziladi — har biri alohida radio guruhi bo‘lishi shart
  const group = useId();
  return (
    <fieldset className="fulfillment">
      <legend>Yetkazib berish</legend>
      <p className="muted">Buyurtmani qanday olishni tanlang</p>
      <div className="choice-list">
        {OPTIONS.map((o) => (
          <label className="choice" key={o.id}>
            <input
              type="radio"
              name={group}
              value={o.id}
              checked={draft.method === o.id}
              onChange={() => onChange({ method: o.id })}
            />
            <span>{o.label}</span>
            {o.id === 'delivery' && <strong>{formatDeliveryFee(price)}</strong>}
          </label>
        ))}
      </div>
      {draft.method === 'delivery' && (
        <div className="form-col">
          <label className="field-label">
            Yetkazib berish manzili
            <span className="field">
              <input
                value={draft.address}
                onChange={(e) => onChange({ address: e.target.value })}
                autoComplete="street-address"
                placeholder="Tuman, ko‘cha, uy"
              />
            </span>
            {showErrors && !isAddressOk(draft.address) && <small className="err">Manzilni to‘liq kiriting</small>}
          </label>
          {showPhone && (
            <label className="field-label">
              Telefon raqam
              <span className="field">
                <input
                  type="tel"
                  inputMode="tel"
                  value={phone}
                  onChange={(e) => onChange({ phone: e.target.value })}
                  autoComplete="tel"
                  placeholder="+998 90 123 45 67"
                />
              </span>
              {showErrors && !isPhoneOk(phone) && <small className="err">Telefon raqamni to‘g‘ri kiriting</small>}
            </label>
          )}
        </div>
      )}
    </fieldset>
  );
}
