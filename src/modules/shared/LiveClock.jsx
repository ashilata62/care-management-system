import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

const LiveClock = () => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-lg text-xs font-semibold font-mono border border-slate-200 dark:border-slate-700 shadow-inner shrink-0" title="Live Timestamp recorded on save">
      <Clock className="h-3.5 w-3.5 text-brand-500 animate-pulse" />
      {time.toLocaleTimeString('en-US', { hour12: false })}
    </div>
  );
};

export default LiveClock;
