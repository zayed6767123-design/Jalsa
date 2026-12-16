import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { AppLanguage } from '../types/game';

interface OfflineIndicatorProps {
  language?: AppLanguage;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({ language = 'ar' }) => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-6 z-40 flex items-center justify-center gap-2 rounded-2xl border border-[var(--border-card)] bg-[var(--bg-card)] px-4 py-2.5 text-xs font-semibold text-[var(--text-main)] shadow-lg"
    >
      <WifiOff className="w-4 h-4 text-[var(--accent)] shrink-0" />
      <span>
        {language === 'en'
          ? 'Offline — All games work without internet'
          : 'أوفلاين — كل الألعاب شغالة بدون إنترنت'}
      </span>
    </div>
  );
};
