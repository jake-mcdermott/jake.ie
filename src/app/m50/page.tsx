'use client';

import { useEffect, useState } from 'react';
import Header from '@/components/common/Header';

export default function M50TrafficPage() {
  const [isBusy, setIsBusy] = useState<boolean | null>(null);
  const [dublinTime, setDublinTime] = useState('');

  useEffect(() => {
    const checkTime = () => {
      const now = new Date();

      const timeFormatter = new Intl.DateTimeFormat('en-IE', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
        timeZone: 'Europe/Dublin',
      });

      const hourFormatter = new Intl.DateTimeFormat('en-IE', {
        hour: 'numeric',
        hour12: false,
        timeZone: 'Europe/Dublin',
      });

      const hour = Number(hourFormatter.format(now));

      setIsBusy(hour >= 5 && hour < 22);
      setDublinTime(timeFormatter.format(now));
    };

    checkTime();
    const interval = setInterval(checkTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Prevent render until we know
  if (isBusy === null) return null;

  const bgColor = isBusy ? 'bg-red-900' : 'bg-green-700';
  const text = isBusy ? "IT'S BUSY" : "NOT BUSY";

  return (
    <div className="flex flex-col h-screen">
      <Header breadcrumb={{ label: 'M50' }} />
    <main className={`${bgColor} relative flex-1 flex items-center justify-center transition-colors duration-500`}>
      <h1
        className="text-white text-[12vw] md:text-[15vw] font-extrabold uppercase"
        style={{
          textShadow: `
            3px 3px 0 #000,
            6px 6px 0 #222,
            9px 9px 0 #444,
            12px 12px 15px rgba(0,0,0,0.5)
          `
        }}
      >
        {text}
      </h1>

      <div className="absolute bottom-4 right-6 text-white/60 text-xs tracking-widest">
        Time: {dublinTime}
      </div>
    </main>
    </div>
  );
}