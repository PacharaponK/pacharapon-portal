import { useEffect, useState } from 'react';

function formatTimes(date: Date): { menuBarTime: string; statusBarTime: string } {
  const weekday = date.toLocaleDateString('en-US', { weekday: 'short' });
  const month = date.toLocaleDateString('en-US', { month: 'short' });
  const day = date.getDate();
  const time = date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  return {
    menuBarTime: `${weekday} ${month} ${day}  ${time}`,
    statusBarTime: time,
  };
}

export function useClock(): { menuBarTime: string; statusBarTime: string } {
  const [clock, setClock] = useState(() => formatTimes(new Date()));

  useEffect(() => {
    const interval = window.setInterval(() => {
      setClock(formatTimes(new Date()));
    }, 15_000);

    return () => window.clearInterval(interval);
  }, []);

  return clock;
}
