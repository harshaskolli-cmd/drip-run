import { useEffect, useState } from 'react';

export function useCountdown(targetEpochMs: number) {
  const [remaining, setRemaining] = useState(() => Math.max(0, targetEpochMs - Date.now()));

  useEffect(() => {
    const tick = () => {
      setRemaining(Math.max(0, targetEpochMs - Date.now()));
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [targetEpochMs]);

  const totalSec = Math.floor(remaining / 1000);
  const hours = Math.floor(totalSec / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  const pad = (n: number) => String(n).padStart(2, '0');

  return {
    remaining,
    formatted: `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`,
    isExpired: remaining <= 0,
  };
}
