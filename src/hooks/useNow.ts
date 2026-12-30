import { useEffect, useState } from 'react';

/**
 * The time, refreshed on its own, so a card that says "2 hr late" or
 * "45 min left" keeps moving without a pull-to-refresh. One minute is the
 * step for anything written in minutes.
 */
export function useNow(everyMs = 60_000): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), everyMs);
    return () => clearInterval(timer);
  }, [everyMs]);

  return now;
}
