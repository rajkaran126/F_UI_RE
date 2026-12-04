import { useEffect, useState } from 'react';

const split = (ms) => {
  const total = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
    expired: total === 0,
  };
};

/** Ticks once per second, aligned to the wall-clock second boundary. */
export function useCountdown(expiresAt) {
  const [left, setLeft] = useState(() => split(expiresAt - Date.now()));
  useEffect(() => {
    let timer;
    const tick = () => {
      const remaining = expiresAt - Date.now();
      setLeft(split(remaining));
      if (remaining > 0) timer = setTimeout(tick, 1000 - (Date.now() % 1000) + 5);
    };
    tick();
    return () => clearTimeout(timer);
  }, [expiresAt]);
  return left;
}
