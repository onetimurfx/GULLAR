import { useData } from '../store/DataProvider';

/** Ma’lumot qurilmada saqlanmasa, mijozga va adminga bildiriladi. */
export function StorageNotice() {
  const { storageError } = useData();
  if (!storageError) return null;
  return (
    <div className="notice glass" role="alert">
      Ma’lumot saqlanmadi: qurilma xotirasi to‘lgan yoki yozish o‘chirilgan. So‘nggi o‘zgarish yo‘qolishi mumkin.
    </div>
  );
}
