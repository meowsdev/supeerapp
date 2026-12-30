import { useEffect, useRef, useState } from 'react';

/** "01:56": what a waiting clock reads. */
export const formatCountdown = (seconds: number) =>
  `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;

/**
 * A clock that counts down to zero, for a resend wait or a code's own life.
 * `start(seconds)` restarts it; it stops itself at zero.
 */
export function useCountdown() {
  const [secondsLeft, setSecondsLeft] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (secondsLeft <= 0) {
      if (timer.current) clearInterval(timer.current);
      timer.current = null;
      return;
    }

    timer.current ??= setInterval(() => setSecondsLeft((left) => Math.max(0, left - 1)), 1000);
    return () => {
      if (timer.current) clearInterval(timer.current);
      timer.current = null;
    };
  }, [secondsLeft]);

  return {
    secondsLeft,
    isRunning: secondsLeft > 0,
    label: formatCountdown(secondsLeft),
    start: (seconds: number) => setSecondsLeft(Math.max(0, Math.round(seconds))),
  };
}
