import { Icon, type IconName } from '../components/Icon';

export type Tab = 'home' | 'catalog' | 'cart' | 'profile';

const ITEMS: { id: Tab; label: string; icon: IconName }[] = [
  { id: 'home', label: 'Bosh sahifa', icon: 'home' },
  { id: 'catalog', label: 'Katalog', icon: 'grid' },
  { id: 'cart', label: 'Savat', icon: 'cart' },
  { id: 'profile', label: 'Profil', icon: 'user' },
];

interface BottomNavProps {
  tab: Tab;
  cartCount: number;
  onChange: (t: Tab) => void;
}

export function BottomNav({ tab, cartCount, onChange }: BottomNavProps) {
  return (
    <nav className="navbar glass" aria-label="Asosiy navigatsiya">
      {ITEMS.map((item) => (
        <button
          key={item.id}
          type="button"
          className="nav-item"
          aria-current={tab === item.id ? 'page' : undefined}
          onClick={() => onChange(item.id)}
        >
          <Icon name={item.icon} />
          <span>{item.label}</span>
          {item.id === 'cart' && cartCount > 0 && <span className="nav-count">{cartCount}</span>}
        </button>
      ))}
    </nav>
  );
}
