"use client";

import React, { useState, useEffect } from "react";
import { Clock } from "lucide-react";

interface CountdownTimerProps {
  targetDate: string | null;
}

export default function CountdownTimer({ targetDate }: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
    isOver: boolean;
  }>({ days: 0, hours: 0, minutes: 0, seconds: 0, isOver: true });

  useEffect(() => {
    if (!targetDate) {
      setTimeLeft(prev => ({ ...prev, isOver: true }));
      return;
    }

    const calculateTime = () => {
      const targetTime = new Date(targetDate).getTime();
      const now = new Date().getTime();
      const difference = targetTime - now;

      if (isNaN(targetTime) || difference <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, isOver: true });
        return;
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);

      setTimeLeft({ days, hours, minutes, seconds, isOver: false });
    };

    calculateTime();
    const interval = setInterval(calculateTime, 1000);

    return () => clearInterval(interval);
  }, [targetDate]);

  if (!targetDate || timeLeft.isOver) {
    return (
      <div className="flex items-center text-xs font-semibold uppercase tracking-wider text-white/60 bg-white/5 border border-white/10 px-3 py-1.5 rounded-lg backdrop-blur-sm">
        <Clock className="w-3.5 h-3.5 mr-1.5 text-amber-500 animate-pulse" />
        Forecast Active
      </div>
    );
  }

  const formatDigit = (num: number) => String(num).padStart(2, "0");

  return (
    <div className="flex items-center space-x-2.5">
      <div className="flex items-center text-xs text-white/70 font-medium tracking-wide mr-1.5 uppercase">
        <Clock className="w-4 h-4 mr-1 text-white/80 animate-spin-slow" />
        Impact In:
      </div>
      <div className="flex space-x-1 font-mono text-sm font-bold">
        {timeLeft.days > 0 && (
          <>
            <div className="flex flex-col items-center">
              <span className="bg-black/40 text-white border border-white/10 rounded px-1.5 py-0.5 min-w-[24px] text-center shadow-inner">
                {formatDigit(timeLeft.days)}
              </span>
              <span className="text-[9px] uppercase font-sans text-white/50 mt-0.5">d</span>
            </div>
            <span className="text-white/60 self-start mt-0.5 font-sans">:</span>
          </>
        )}
        <div className="flex flex-col items-center">
          <span className="bg-black/40 text-white border border-white/10 rounded px-1.5 py-0.5 min-w-[24px] text-center shadow-inner">
            {formatDigit(timeLeft.hours)}
          </span>
          <span className="text-[9px] uppercase font-sans text-white/50 mt-0.5">h</span>
        </div>
        <span className="text-white/60 self-start mt-0.5 font-sans">:</span>
        <div className="flex flex-col items-center">
          <span className="bg-black/40 text-white border border-white/10 rounded px-1.5 py-0.5 min-w-[24px] text-center shadow-inner">
            {formatDigit(timeLeft.minutes)}
          </span>
          <span className="text-[9px] uppercase font-sans text-white/50 mt-0.5">m</span>
        </div>
        <span className="text-white/60 self-start mt-0.5 font-sans">:</span>
        <div className="flex flex-col items-center">
          <span className="bg-black/40 text-white border border-white/10 rounded px-1.5 py-0.5 min-w-[24px] text-center shadow-inner text-amber-400">
            {formatDigit(timeLeft.seconds)}
          </span>
          <span className="text-[9px] uppercase font-sans text-white/50 mt-0.5">s</span>
        </div>
      </div>
    </div>
  );
}
