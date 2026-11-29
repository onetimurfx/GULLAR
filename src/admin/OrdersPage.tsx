import { useState } from 'react';
import { Icon } from '../components/Icon';
import { formatPrice } from '../lib/format';
import { useData } from '../store/DataProvider';
import { ORDER_STATUSES, type Order, type OrderStatus } from '../store/types';

export const fmtDate = (iso: string): string => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? ''
    : d.toLocaleString('uz-UZ', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
};

export function OrdersPage() {
  const { data, actions } = useData();
  const [filter, setFilter] = useState<OrderStatus | 'all'>('all');
  const [open, setOpen] = useState<string | null>(null);
  const list = data.orders.filter((o) => filter === 'all' || o.status === filter);

  return (
    <section className="panel glass">
      <div className="chips" role="group" aria-label="Status filtri">
        <button type="button" className="chip" aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>
          Hammasi ({data.orders.length})
        </button>
        {ORDER_STATUSES.map((s) => (
          <button key={s} type="button" className="chip" aria-pressed={filter === s} onClick={() => setFilter(s)}>
            {s} ({data.orders.filter((o) => o.status === s).length})
          </button>
        ))}
      </div>
      {list.length === 0 && <p className="muted">Buyurtmalar yo‘q</p>}
      <div className="rows">
        {list.map((o) => (
          <OrderRow
            key={o.id}
            order={o}
            expanded={open === o.id}
            onToggle={() => setOpen(open === o.id ? null : o.id)}
            onStatus={(s) => actions.setOrderStatus(o.id, s)}
            onRemove={() => actions.removeOrder(o.id)}
          />
        ))}
      </div>
    </section>
  );
}

function OrderRow({
  order: o,
  expanded,
  onToggle,
  onStatus,
  onRemove,
}: {
  order: Order;
  expanded: boolean;
  onToggle: () => void;
  onStatus: (s: OrderStatus) => void;
  onRemove: () => void;
}) {
  return (
    <div className="row order-row">
      <button type="button" className="order-head" onClick={onToggle} aria-expanded={expanded}>
        <div style={{ minWidth: 0 }}>
          <strong>{o.id}</strong> · {o.customer}
          <div className="muted" style={{ fontSize: 13 }}>
            {fmtDate(o.createdAt)} · {formatPrice(o.total)}
          </div>
        </div>
        <span className="badge">{o.status}</span>
      </button>
      {expanded && (
        <div className="order-body">
          <div className="muted">
            📞 {o.phone || '—'}
            {o.address && <> · 📍 {o.address}</>}
          </div>
          {o.items.map((i) => (
            <div className="summary-row" key={i.productId}>
              <span>
                {i.name} × {i.qty}
              </span>
              <span>{formatPrice(i.price * i.qty)}</span>
            </div>
          ))}
          {o.discount > 0 && (
            <div className="summary-row muted">
              <span>Promokod {o.promoCode}</span>
              <span>−{formatPrice(o.discount)}</span>
            </div>
          )}
          <div className="order-actions">
            <label className="field select">
              <select value={o.status} onChange={(e) => onStatus(e.target.value as OrderStatus)} aria-label="Status">
                {ORDER_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
            <button type="button" className="icon-btn" onClick={onRemove} aria-label="Buyurtmani o‘chirish">
              <Icon name="trash" size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
