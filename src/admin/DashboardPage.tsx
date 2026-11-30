import { Icon, type IconName } from '../components/Icon';
import { formatPrice } from '../lib/format';
import { useData } from '../store/DataProvider';
import { orderTypeLabel } from '../store/selectors';
import { ORDER_STATUSES } from '../store/types';
import { fmtDate } from './OrdersPage';

export function DashboardPage() {
  const { data } = useData();
  const { orders, products } = data;
  const valid = orders.filter((o) => o.status !== 'Bekor qilingan');
  const revenue = valid.reduce((n, o) => n + o.total, 0);
  const avg = valid.length ? Math.round(revenue / valid.length) : 0;
  const top = [...products].sort((a, b) => b.sold - a.sold).slice(0, 5);
  const maxSold = Math.max(1, ...top.map((p) => p.sold));
  const stats: { label: string; value: string; icon: IconName }[] = [
    { label: 'Buyurtmalar', value: String(orders.length), icon: 'cart' },
    { label: 'Daromad', value: formatPrice(revenue), icon: 'chart' },
    { label: 'O‘rtacha chek', value: formatPrice(avg), icon: 'tag' },
    { label: 'Mahsulotlar', value: String(products.length), icon: 'box' },
  ];

  return (
    <>
      <div className="stats">
        {stats.map((s) => (
          <div className="stat glass" key={s.label}>
            <span className="stat-icon">
              <Icon name={s.icon} size={20} />
            </span>
            <span className="muted">{s.label}</span>
            <strong>{s.value}</strong>
          </div>
        ))}
      </div>

      <section className="panel glass">
        <h3>Eng ko‘p sotilganlar</h3>
        <div className="bars">
          {top.map((p) => (
            <div className="bar-row" key={p.id}>
              <span className="truncate">{p.name}</span>
              <span className="bar">
                <i style={{ width: `${Math.round((p.sold / maxSold) * 100)}%` }} />
              </span>
              <b>{p.sold}</b>
            </div>
          ))}
        </div>
      </section>

      <section className="panel glass">
        <h3>Buyurtmalar holati</h3>
        <div className="tag-row">
          {ORDER_STATUSES.map((s) => (
            <span className="badge" key={s}>
              {s}: {orders.filter((o) => o.status === s).length}
            </span>
          ))}
        </div>
      </section>

      <section className="panel glass">
        <h3>So‘nggi buyurtmalar</h3>
        <div className="rows">
          {orders.slice(0, 5).map((o) => (
            <div className="row" key={o.id}>
              <div style={{ minWidth: 0 }}>
                <strong>{o.id}</strong> · {o.customer}
                <div className="muted" style={{ fontSize: 13 }}>
                  {fmtDate(o.createdAt)} · {formatPrice(o.total)}
                </div>
                <span className="order-type">{orderTypeLabel(o.type)}</span>
              </div>
              <span className="badge">{o.status}</span>
            </div>
          ))}
          {orders.length === 0 && <p className="muted">Buyurtmalar hali yo‘q</p>}
        </div>
      </section>
    </>
  );
}
