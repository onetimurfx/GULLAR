import { useEffect, useState } from 'react';
import { AdminApp } from './admin/AdminApp';
import { MiniApp } from './miniapp/MiniApp';

function useIsAdminRoute(): boolean {
  const [hash, setHash] = useState(() => window.location.hash);
  useEffect(() => {
    const onChange = () => setHash(window.location.hash);
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return hash.startsWith('#/admin');
}

export default function App() {
  const isAdmin = useIsAdminRoute();

  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    tg?.ready();
    tg?.expand();
  }, []);

  return isAdmin ? <AdminApp /> : <MiniApp />;
}
