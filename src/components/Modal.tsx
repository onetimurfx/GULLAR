import { useEffect, useRef, type ReactNode } from 'react';
import { Icon } from './Icon';

interface ModalProps {
  label: string;
  onClose: () => void;
  children: ReactNode;
}

export function Modal({ label, onClose, children }: ModalProps) {
  // Har doim eng so‘nggi onClose — effektlar uni qayta bog‘lamasligi uchun
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Oyna ochiq paytida orqa sahifa skroll bo‘lmaydi
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('modal-open');
    return () => root.classList.remove('modal-open');
  }, []);

  // Telegram: "Orqaga" tugmasi oynani yopadi (ilova yopilmaydi); pastga surish oynani yopmaydi
  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    if (!tg?.isVersionAtLeast?.('7.7')) return;
    const back = () => closeRef.current();
    tg.BackButton?.show();
    tg.BackButton?.onClick(back);
    tg.disableVerticalSwipes?.();
    return () => {
      tg.BackButton?.offClick(back);
      tg.BackButton?.hide();
      tg.enableVerticalSwipes?.();
    };
  }, []);

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeRef.current();
      }}
    >
      <div className="modal glass" role="dialog" aria-modal="true" aria-label={label}>
        <button className="icon-btn modal-close" onClick={() => closeRef.current()} aria-label="Yopish">
          <Icon name="close" size={18} />
        </button>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}
