import React from "react";

interface PhaseCardProps {
  label: string;
  dateRange: string;
  description: string;
  tempRange: string;
  conditions: "EXTREME_HEAT" | "HEAT" | "STORM" | "RAIN" | "HUMID" | "NORMAL";
}

const CONDITION_EMOJIS = {
  EXTREME_HEAT: "☀️",
  HEAT: "🌤️",
  STORM: "⛈️",
  RAIN: "🌧️",
  HUMID: "💧",
  NORMAL: "🌥️"
};

const CONDITION_LABELS = {
  EXTREME_HEAT: "Extreme Heat",
  HEAT: "High Heat",
  STORM: "Severe Storms",
  RAIN: "Monsoon Rain",
  HUMID: "Humid & Muggy",
  NORMAL: "Normal Weather"
};

const CONDITION_GRADIENTS = {
  EXTREME_HEAT: "from-red-600/10 to-amber-600/10 border-red-500/20 hover:border-red-500/40 hover:shadow-red-900/10",
  HEAT: "from-amber-500/10 to-orange-500/10 border-amber-500/20 hover:border-amber-500/40 hover:shadow-amber-900/10",
  STORM: "from-purple-600/10 to-blue-700/10 border-purple-500/20 hover:border-purple-500/40 hover:shadow-purple-900/10",
  RAIN: "from-blue-600/10 to-cyan-600/10 border-blue-500/20 hover:border-blue-500/40 hover:shadow-blue-900/10",
  HUMID: "from-teal-600/10 to-blue-500/10 border-teal-500/20 hover:border-teal-500/40 hover:shadow-teal-900/10",
  NORMAL: "from-slate-700/10 to-slate-800/10 border-slate-700/30 hover:border-slate-600/40 hover:shadow-black/20"
};

export default function PhaseCard({ label, dateRange, description, tempRange, conditions }: PhaseCardProps) {
  const emoji = CONDITION_EMOJIS[conditions] || "🌥️";
  const condName = CONDITION_LABELS[conditions] || conditions;
  const gradientStyles = CONDITION_GRADIENTS[conditions] || CONDITION_GRADIENTS.NORMAL;

  return (
    <div
      className={`group relative flex flex-col justify-between p-5 rounded-2xl border bg-slate-900/40 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl shadow-md ${gradientStyles}`}
    >
      {/* Decorative top lighting */}
      <div className="absolute top-0 left-6 right-6 h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent group-hover:via-white/20 transition-all duration-300" />
      
      <div>
        <div className="flex items-start justify-between">
          <div>
            <span className="text-[10px] font-semibold text-cyan-400/90 uppercase tracking-widest block">
              {label}
            </span>
            <span className="text-xs text-white/50 font-medium block mt-0.5">
              {dateRange}
            </span>
          </div>
          <div className="text-3xl filter drop-shadow-[0_2px_8px_rgba(255,255,255,0.15)] group-hover:scale-110 transition-transform duration-300">
            {emoji}
          </div>
        </div>

        <div className="mt-4.5">
          <div className="flex items-baseline space-x-2">
            <span className="text-xl font-bold tracking-tight text-white group-hover:text-cyan-300 transition-colors duration-300">
              {tempRange}
            </span>
            <span className="text-[10px] text-white/40 uppercase font-semibold">
              {condName}
            </span>
          </div>
          <p className="text-sm text-white/70 leading-relaxed font-light mt-2 line-clamp-3 group-hover:line-clamp-none transition-all duration-300">
            {description}
          </p>
        </div>
      </div>
      
      {/* Active hover footer decoration */}
      <div className="w-full h-1 bg-gradient-to-r from-transparent via-cyan-500/0 to-transparent group-hover:via-cyan-500/20 transition-all duration-300 rounded-b-full mt-4" />
    </div>
  );
}
