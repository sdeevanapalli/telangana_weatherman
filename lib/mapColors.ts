export type Severity = "EXTREME" | "HIGH" | "MODERATE" | "LOW";

export interface ColorDetails {
  bgClass: string;
  textClass: string;
  hex: string;
  borderClass: string;
}

export const SEVERITY_COLORS: Record<Severity | "DEFAULT", ColorDetails> = {
  EXTREME: {
    bgClass: "bg-[#7f0000]",
    textClass: "text-white",
    hex: "#7f0000",
    borderClass: "border-[#7f0000]"
  },
  HIGH: {
    bgClass: "bg-[#d73027]",
    textClass: "text-white",
    hex: "#d73027",
    borderClass: "border-[#d73027]"
  },
  MODERATE: {
    bgClass: "bg-[#f46d43]",
    textClass: "text-white",
    hex: "#f46d43",
    borderClass: "border-[#f46d43]"
  },
  LOW: {
    bgClass: "bg-[#fee08b]",
    textClass: "text-slate-900",
    hex: "#fee08b",
    borderClass: "border-[#fee08b]"
  },
  DEFAULT: {
    bgClass: "bg-[#1e293b]",
    textClass: "text-white",
    hex: "#1e293b",
    borderClass: "border-[#1e293b]"
  }
};

export const CONDITION_COLORS: Record<string, string> = {
  EXTREME_HEAT: "#7f0000",
  HEAT: "#fee08b",
  STORM: "#4575b4",
  RAIN: "#4575b4",
  HUMID: "#74add1",
  NORMAL: "#d3d3d3"
};

// Returns Leaflet-friendly coloring based on severity or conditions
export function getMapColor(severity: Severity | string | null, conditions?: string | null): string {
  if (!severity) return "#d3d3d3";
  
  const normalizedSeverity = String(severity).toUpperCase();
  
  if (normalizedSeverity === "EXTREME") return "#7f0000";
  if (normalizedSeverity === "HIGH") return "#d73027";
  if (normalizedSeverity === "MODERATE") return "#f46d43";
  
  // Under LOW severity, prioritize condition coloring
  if (normalizedSeverity === "LOW") {
    if (conditions) {
      const cond = String(conditions).toUpperCase();
      if (cond === "RAIN" || cond === "STORM") return "#4575b4";
      if (cond === "HUMID") return "#74add1";
      if (cond === "HEAT" || cond === "EXTREME_HEAT") return "#fee08b";
    }
    return "#fee08b";
  }
  
  // Fallbacks if only condition is provided or if severity matches LOW/HEAT
  if (conditions) {
    const cond = String(conditions).toUpperCase();
    if (cond === "EXTREME_HEAT") return "#7f0000";
    if (cond === "HEAT") return "#fee08b";
    if (cond === "STORM" || cond === "RAIN") return "#4575b4";
    if (cond === "HUMID") return "#74add1";
    if (cond === "NORMAL") return "#d3d3d3";
  }

  return "#d3d3d3";
}
