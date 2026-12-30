import { useEffect, useState } from 'react';

/**
 * "mm.ss" since the order was placed. It ticks while the order waits and
 * freezes at the moment a partner accepted, so the client sees how long they
 * were kept waiting (the web's `useWaitingTime`).
 */
export function useWaitingTime(since: string, stoppedAt: string | null): string {
  const [now, setNow] = useState(() => Date.now());
  const ticking = !stoppedAt;

  useEffect(() => {
    if (!ticking) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [ticking]);

  const end = stoppedAt ? new Date(stoppedAt).getTime() : now;
  const seconds = Math.max(0, Math.floor((end - new Date(since).getTime()) / 1000));
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${pad(Math.floor(seconds / 60))}.${pad(seconds % 60)}`;
}
