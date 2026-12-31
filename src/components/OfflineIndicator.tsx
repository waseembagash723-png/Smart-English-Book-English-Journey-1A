import { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';
import type { Lang } from '../types';

export default function OfflineIndicator({ lang }: { lang: Lang }) {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isOnline) return null;

  return (
    <div className="no-print fixed bottom-4 start-4 z-50 flex items-center gap-2 rounded-lg bg-[#071A38] border border-[#C89B2B] px-3.5 py-2 text-xs font-semibold text-[#ECD078] shadow-xl">
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>
        {lang === 'ar'
          ? 'وضع عدم الاتصال — يتم استخدام النسخة المحفوظة.'
          : 'Offline mode — using saved app data.'}
      </span>
    </div>
  );
}
