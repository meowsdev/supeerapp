import { useEffect, useState } from 'react';
import { AppText } from '@/components/ui';
import { useT } from '@/lib/i18n';

/** "1:12" left on the offer, ticking down; nothing when it has no end. */
export function OfferCountdown({ expiresAt }: { expiresAt?: string | null }) {
  const t = useT();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!expiresAt) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [expiresAt]);

  if (!expiresAt) return null;

  const seconds = Math.max(0, Math.ceil((new Date(expiresAt).getTime() - now) / 1000));
  const left = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

  return (
    <AppText variant="caption" className="text-muted">
      {`${t('Answer within')} ${left}`}
    </AppText>
  );
}
