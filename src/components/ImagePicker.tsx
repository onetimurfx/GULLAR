import { useRef, useState } from 'react';
import { Icon } from './Icon';

/** Faylni canvas orqali kichraytirib data URL qiladi (localStorage to'lib ketmasligi uchun). */
export function readImage(file: File, max: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(img.width * k));
      c.height = Math.max(1, Math.round(img.height * k));
      const ctx = c.getContext('2d');
      if (!ctx) {
        reject(new Error('canvas'));
        return;
      }
      // Shaffof PNG JPEG'ga aylanganda qora bo‘lib qolmasin
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', 0.82));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('image'));
    };
    img.src = url;
  });
}

interface Props {
  value: string;
  onChange: (dataUrl: string) => void;
  size?: number;
  label?: string;
}

export function ImagePicker({ value, onChange, size = 720, label = 'Rasm yuklash' }: Props) {
  const ref = useRef<HTMLInputElement>(null);
  const [error, setError] = useState('');
  return (
    <div className="picker">
      <input
        ref={ref}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (!file) return;
          readImage(file, size).then(
            (v) => {
              setError('');
              onChange(v);
            },
            () => setError('Rasmni o‘qib bo‘lmadi. JPG, PNG yoki WebP fayl tanlang.'),
          );
        }}
      />
      <button type="button" className="btn btn-ghost" onClick={() => ref.current?.click()}>
        <Icon name="image" size={18} /> {label}
      </button>
      {value.startsWith('data:') && (
        <button type="button" className="btn btn-ghost" onClick={() => onChange('')}>
          Olib tashlash
        </button>
      )}
      {error && (
        <small className="err" role="alert" style={{ width: '100%' }}>
          {error}
        </small>
      )}
    </div>
  );
}
