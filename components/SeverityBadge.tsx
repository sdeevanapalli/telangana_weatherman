import React from "react";
import { Severity, SEVERITY_COLORS } from "@/lib/mapColors";

interface SeverityBadgeProps {
  severity: Severity | string;
}

export default function SeverityBadge({ severity }: SeverityBadgeProps) {
  const upperSeverity = String(severity).toUpperCase() as Severity;
  const colorConfig = SEVERITY_COLORS[upperSeverity] || SEVERITY_COLORS.DEFAULT;

  return (
    <span
      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider shadow-sm border ${colorConfig.bgClass} ${colorConfig.textClass} border-slate-700/30`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-white/70 mr-1.5 animate-pulse" />
      {severity}
    </span>
  );
}
