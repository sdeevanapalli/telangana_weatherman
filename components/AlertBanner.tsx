import React from "react";
import { Severity, SEVERITY_COLORS } from "@/lib/mapColors";
import CountdownTimer from "./CountdownTimer";
import { AlertTriangle, ShieldAlert } from "lucide-react";

interface AlertBannerProps {
  severity: Severity | string;
  alertTitle: string;
  countdownTarget: string | null;
  validFrom?: string | null;
  validUntil?: string | null;
}

function formatReadableDate(isoString: string | null | undefined) {
  if (!isoString) return null;

  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return null;

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export default function AlertBanner({ severity, alertTitle, countdownTarget, validFrom, validUntil }: AlertBannerProps) {
  const upperSeverity = String(severity).toUpperCase() as Severity;
  const colorConfig = SEVERITY_COLORS[upperSeverity] || SEVERITY_COLORS.DEFAULT;
  const readableValidFrom = formatReadableDate(validFrom);
  const readableValidUntil = formatReadableDate(validUntil);

  return (
    <div
      className={`relative w-full rounded-2xl overflow-hidden border ${colorConfig.borderClass} ${colorConfig.bgClass} shadow-lg shadow-black/40`}
    >
      {/* Background Micro-Animation Pattern */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/20 via-transparent to-black/20 pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,white/5,transparent_50%)] pointer-events-none" />

      <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-4 px-6 py-4.5 z-10">
        <div className="flex items-center space-x-3.5">
          <div className="flex-shrink-0 bg-white/15 p-2 rounded-xl border border-white/10 shadow-sm backdrop-blur-sm">
            {upperSeverity === "EXTREME" || upperSeverity === "HIGH" ? (
              <ShieldAlert className="w-6 h-6 text-white animate-bounce-slow" />
            ) : (
              <AlertTriangle className={`w-6 h-6 ${upperSeverity === "LOW" ? "text-slate-900" : "text-white"}`} />
            )}
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded bg-black/25 ${upperSeverity === "LOW" ? "text-slate-800" : "text-white/90"} border border-white/5`}>
                {severity} ALERT
              </span>
            </div>
            <h1 className={`text-lg md:text-xl font-bold tracking-tight mt-1 ${colorConfig.textClass}`}>
              {alertTitle}
            </h1>
            {readableValidFrom || readableValidUntil ? (
              <p className="mt-1 text-[11px] uppercase tracking-[0.22em] text-white/60">
                {readableValidFrom ? `Valid from ${readableValidFrom}` : "Valid period"}
                {readableValidFrom && readableValidUntil ? " to " : readableValidUntil ? ": " : ""}
                {readableValidUntil ? readableValidUntil : ""}
              </p>
            ) : null}
          </div>
        </div>

        {/* Countdown Timer Wrapper */}
        <div className="flex-shrink-0 self-end md:self-auto bg-black/15 border border-white/5 rounded-xl px-4 py-2.5 backdrop-blur-sm">
          <CountdownTimer targetDate={countdownTarget} />
        </div>
      </div>
    </div>
  );
}
