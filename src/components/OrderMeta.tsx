import { formatPickup } from '../lib/pickup';
import { formatDeliveryFee } from '../lib/format';
import { orderTypeLabel } from '../store/selectors';
import type { Order } from '../store/types';

/** Buyurtma turi va olib ketish/yetkazish ma’lumotlari — Admin va mijoz tarixida bir xil ko‘rinadi. */
export function OrderMeta({ order: o }: { order: Order }) {
  return (
    <dl className="order-meta">
      <div>
        <dt>Turi</dt>
        <dd>{orderTypeLabel(o.type)}</dd>
      </div>
      {o.pickupDate && o.pickupTime && (
        <div>
          <dt>Olib ketish</dt>
          <dd>{formatPickup(o.pickupDate, o.pickupTime)}</dd>
        </div>
      )}
      {o.address && (
        <div>
          <dt>Manzil</dt>
          <dd>{o.address}</dd>
        </div>
      )}
      {o.deliveryFee !== undefined && (
        <div>
          <dt>Yetkazib berish narxi</dt>
          <dd>{formatDeliveryFee(o.deliveryFee)}</dd>
        </div>
      )}
      {o.note && (
        <div>
          <dt>Izoh</dt>
          <dd>{o.note}</dd>
        </div>
      )}
    </dl>
  );
}
