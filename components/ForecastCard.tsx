import React from "react";
import Link from "next/link";
import SeverityBadge from "./SeverityBadge";
import { Severity } from "@/lib/mapColors";
import { Calendar, ChevronRight } from "lucide-react";

interface ForecastCardProps {
  id: string;
  publishedAt: string | null;
  createdAt: string;
  alertTitle: string;
  severity: Severity | string;
  phasesCount: number;
  warningsCount: number;
}

export default function ForecastCard({
  id,
  publishedAt,
  createdAt,
  alertTitle,
  severity,
  phasesCount,
  warningsCount
}: ForecastCardProps) {
  const dateStr = new Date(publishedAt || createdAt).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });

  return (
    <Link href={`/forecast/${id}`} className="block group">
      <div className="relative p-5 rounded-2xl border border-slate-800 bg-[#0d0d14]/70 hover:bg-[#12121c]/90 hover:border-slate-700/60 shadow-md transition-all duration-300 hover:shadow-cyan-950/10">
        <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-transparent via-cyan-500/0 to-transparent group-hover:via-cyan-500/20 transition-all duration-300 rounded-b-2xl" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center space-x-2 text-xs text-white/50">
            <Calendar className="w-3.5 h-3.5 text-cyan-400" />
            <span>{dateStr}</span>
            {(!publishedAt) && (
              <span className="ml-2 px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-500 text-[10px] font-bold uppercase">
                Draft
              </span>
            )}
          </div>
          <div>
            <SeverityBadge severity={severity} />
          </div>
        </div>

        <div className="mt-3.5 flex items-start justify-between gap-4">
          <div>
            <h3 className="text-base md:text-lg font-bold text-white tracking-tight group-hover:text-cyan-300 transition-colors duration-300">
              {alertTitle}
            </h3>
            
            <div className="mt-2.5 flex items-center space-x-4 text-xs text-white/40 font-light">
              <span>{phasesCount} Weather Phase{phasesCount !== 1 ? "s" : ""}</span>
              <span className="w-1 h-1 rounded-full bg-slate-800" />
              <span>{warningsCount} Advisory Warning{warningsCount !== 1 ? "s" : ""}</span>
            </div>
          </div>
          
          <div className="flex-shrink-0 self-center text-slate-500 group-hover:text-cyan-400 transform group-hover:translate-x-1.5 transition-all duration-300">
            <ChevronRight className="w-5 h-5" />
          </div>
        </div>
      </div>
    </Link>
  );
}
