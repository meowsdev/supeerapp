import { useEffect, useState } from 'react';
import { useCallStore } from '@/store/useCallStore';

const two = (value: number) => String(value).padStart(2, '0');

/**
 * mm:ss (h:mm:ss past an hour) since the call started, by the **server's**
 * clock — so everyone in the call sees the same time, whatever their phone says.
 */
export function useCallClock(startedAt: string | null | undefined): string | null {
  const clockSkew = useCallStore((state) => state.clockSkew);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!startedAt) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [startedAt]);

  if (!startedAt) return null;
  const total = Math.max(0, Math.floor((now + clockSkew - Date.parse(startedAt)) / 1000));
  const hours = Math.floor(total / 3600);
  return hours > 0
    ? `${hours}:${two(Math.floor((total % 3600) / 60))}:${two(total % 60)}`
    : `${two(Math.floor(total / 60))}:${two(total % 60)}`;
}
