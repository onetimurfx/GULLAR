import { Icon } from '../components/Icon';
import { formatPrice } from '../lib/format';
import { useData } from '../store/DataProvider';

const dateFmt = (iso: string): string => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? ''
    : d.toLocaleString('uz-UZ', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
};

export function ProfilePage() {
  const { data, actions } = useData();
  const { profile, orders, brand } = data;
  const mine = orders.filter((o) => o.fromApp);

  return (
    <>
      <div className="section-title">
        <span>Profil</span>
      </div>
      <div className="glass panel">
        <div className="row-main">
          <div className="brand-logo" aria-hidden="true">
            {(profile.name.trim()[0] ?? '🌸').toUpperCase()}
          </div>
          <div>
            <h3>{profile.name.trim() || 'Mehmon'}</h3>
            <p className="muted">Mijoz profili</p>
          </div>
        </div>
        <label className="field-label">
          Ism
          <span className="field">
            <Icon name="user" size={18} />
            <input value={profile.name} onChange={(e) => actions.updateProfile({ name: e.target.value })} placeholder="Ismingiz" />
          </span>
        </label>
        <label className="field-label">
          Telefon
          <span className="field">
            <Icon name="phone" size={18} />
            <input type="tel" value={profile.phone} onChange={(e) => actions.updateProfile({ phone: e.target.value })} placeholder="+998 90 123 45 67" />
          </span>
        </label>
        <a className="btn btn-ghost" href={`tel:${brand.phone.replace(/[^+\d]/g, '')}`} style={{ textDecoration: 'none' }}>
          <Icon name="phone" size={18} /> Do‘kon: {brand.phone}
        </a>
      </div>

      <div className="section-title">
        <span>Buyurtmalar tarixi</span>
      </div>
      {mine.length === 0 ? (
        <div className="empty glass muted">Hali buyurtma bermagansiz 🌷</div>
      ) : (
        <div className="rows">
          {mine.map((o) => (
            <div className="order-card glass" key={o.id}>
              <div className="row-main" style={{ justifyContent: 'space-between', width: '100%' }}>
                <strong>{o.id}</strong>
                <span className="badge">{o.status}</span>
              </div>
              <div className="muted" style={{ fontSize: 13 }}>
                {o.items.map((i) => `${i.name} × ${i.qty}`).join(', ')}
              </div>
              <div className="summary-row">
                <span className="muted">{dateFmt(o.createdAt)}</span>
                <strong className="price">{formatPrice(o.total)}</strong>
              </div>
            </div>
          ))}
        </div>
      )}

      <a className="btn btn-ghost" href="#/admin" style={{ textDecoration: 'none' }}>
        <Icon name="settings" size={18} /> Admin Panelni ochish
      </a>
    </>
  );
}
