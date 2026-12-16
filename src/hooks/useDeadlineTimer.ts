import { useEffect, useState } from 'react';

export function formatCountdown(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function getRemainingSeconds(expiresAt?: string | null): number {
  if (!expiresAt) return 0;
  const target = new Date(expiresAt).getTime();
  if (!Number.isFinite(target)) return 0;
  return Math.max(0, Math.floor((target - Date.now()) / 1000));
}

export function useDeadlineTimer(expiresAt?: string | null) {
  const [secondsLeft, setSecondsLeft] = useState<number>(() =>
    getRemainingSeconds(expiresAt),
  );

  useEffect(() => {
    setSecondsLeft(getRemainingSeconds(expiresAt));

    if (!expiresAt) return;

    const timer = setInterval(() => {
      setSecondsLeft(getRemainingSeconds(expiresAt));
    }, 1000);

    return () => clearInterval(timer);
  }, [expiresAt]);

  return {
    secondsLeft,
    formatted: formatCountdown(secondsLeft),
    expired: Boolean(expiresAt) && secondsLeft <= 0,
  };
}
