"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import AlertBanner from "@/components/AlertBanner";
import PhaseCard from "@/components/PhaseCard";
import { supabase } from "@/lib/supabase";
import { 
  CloudSun, 
  Map, 
  Table, 
  History, 
  Bell, 
  ShieldAlert,
  Calendar,
  Layers,
  ThermometerSun,
  MapPin,
  ChevronRight
} from "lucide-react";

// Import Leaflet map with SSR disabled
const TelanganaMap = dynamic(() => import("@/components/TelanganaMap"), { ssr: false });

export default function HomeDashboard() {
  const [forecast, setForecast] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState<"map" | "table">("map");

  const fetchLatestPublishedForecast = async () => {
    try {
      const { data, error } = await supabase
        .from("forecasts")
        .select("*")
        .eq("is_published", true)
        .order("published_at", { ascending: false })
        .limit(1);

      if (error) throw error;
      
      if (data && data.length > 0) {
        setForecast(data[0]);
      } else {
        setForecast(null);
      }
    } catch (err) {
      console.error("Fetch latest forecast error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLatestPublishedForecast();

    // Subscribe to realtime updates on forecasts table
    // Re-fetches ONLY the latest forecast on insert/update/delete
    const channel = supabase
      .channel("forecasts_public_realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "forecasts" },
        (payload) => {
          console.log("Realtime DB change caught, updating homepage...", payload);
          fetchLatestPublishedForecast();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // Format date helper
  const formatDate = (isoString: string | null) => {
    if (!isoString) return "";
    return new Date(isoString).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  };

  // Find Hyderabad's weather specifically from districts array
  const getHyderabadWeather = () => {
    if (!forecast?.parsed_json?.districts) return null;
    return forecast.parsed_json.districts.find(
      (d: any) => d.name.toLowerCase() === "hyderabad"
    );
  };

  const hydWeather = getHyderabadWeather();

  return (
    <div className="min-h-screen bg-[#06060c] text-slate-100 flex flex-col font-sans">
      
      {/* Global Public Navigation Header */}
      <header className="sticky top-0 bg-[#06060c]/90 border-b border-slate-900 z-50 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-2 text-cyan-400 font-bold group">
            <CloudSun className="w-7 h-7 animate-pulse" />
            <span className="text-white tracking-tight group-hover:text-cyan-300 transition-colors">
              Telangana Weatherman
            </span>
          </Link>
          
          <nav className="flex items-center space-x-6 text-xs uppercase tracking-wider font-semibold">
            <Link href="/history" className="text-white/60 hover:text-white flex items-center space-x-1.5 transition-colors cursor-pointer">
              <History className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Bulletin History</span>
            </Link>
            <Link href="/alerts" className="text-white/60 hover:text-white flex items-center space-x-1.5 transition-colors cursor-pointer">
              <Bell className="w-3.5 h-3.5 text-cyan-400 animate-swing" />
              <span>Get Alerts</span>
            </Link>
            <Link
              href="/admin"
              className="px-3 py-1.5 rounded-lg bg-slate-900 text-white/70 hover:text-white border border-slate-800 hover:border-slate-700 text-[10px] font-bold tracking-widest uppercase transition-all cursor-pointer"
            >
              Admin
            </Link>
          </nav>
        </div>
      </header>

      {/* Main Core Content Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {loading ? (
          <div className="h-[400px] flex items-center justify-center">
            <div className="flex flex-col items-center space-y-3">
              <div className="w-8 h-8 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin" />
              <span className="text-xs text-white/40 uppercase tracking-widest font-semibold">
                Loading Visual Dashboard...
              </span>
            </div>
          </div>
        ) : !forecast ? (
          <div className="h-[400px] flex flex-col items-center justify-center border border-dashed border-slate-800 bg-[#07070b]/20 rounded-3xl p-6 text-center max-w-lg mx-auto">
            <CloudSun className="w-16 h-16 mb-4 text-slate-800 animate-pulse" />
            <h3 className="font-black text-lg text-white/50 uppercase tracking-widest">
              No Forecast Published
            </h3>
            <p className="text-sm text-white/30 font-light mt-2 max-w-sm">
              The Telangana Weatherman blogger hasn't published any visual forecast bulletins yet. Check back shortly or log in as Admin to post!
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            
            {/* Top Alert Banner */}
            <AlertBanner
              severity={forecast.parsed_json.severity}
              alertTitle={forecast.parsed_json.alert_title}
              countdownTarget={forecast.parsed_json.countdown_target}
            />

            {/* Weather Phases timeline */}
            {forecast.parsed_json.phases && forecast.parsed_json.phases.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center space-x-2 text-white/60">
                  <Layers className="w-4 h-4 text-cyan-400" />
                  <h3 className="text-xs font-bold uppercase tracking-wider">
                    Forecast Timeline & Phases
                  </h3>
                </div>
                
                {/* Responsive grid: stacks on mobile, columns on desktop */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {forecast.parsed_json.phases.map((phase: any, index: number) => (
                    <PhaseCard
                      key={index}
                      label={phase.label}
                      dateRange={phase.date_range}
                      description={phase.description}
                      tempRange={phase.temp_range}
                      conditions={phase.conditions}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Capital & Map Grid Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Map & Visualization Column (Full Width on mobile) */}
              <div className="lg:col-span-8 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-900 pb-3">
                  <div className="flex items-center space-x-2 text-white/60">
                    <Map className="w-4.5 h-4.5 text-cyan-400" />
                    <h3 className="text-xs font-bold uppercase tracking-wider">
                      Telangana Severity Visualization Map
                    </h3>
                  </div>
                  
                  {/* Floating Action Button */}
                  <Link
                    href={`/forecast/${forecast.id}`}
                    className="flex items-center space-x-1 text-cyan-400 hover:text-cyan-300 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    <span>View Details</span>
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>

                <div className="rounded-2xl border border-slate-900 overflow-hidden shadow-2xl">
                  <TelanganaMap districtsData={forecast.parsed_json.districts} />
                </div>
              </div>

              {/* Capital City Hyderabad Weather Widget Column */}
              <div className="lg:col-span-4 space-y-6">
                
                {/* Hyderabad Weather Widget */}
                {hydWeather && (
                  <div className="relative p-6 rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-950 via-[#0e0e15] to-[#121220]/60 shadow-xl overflow-hidden group">
                    <div className="absolute top-0 right-0 w-28 h-28 bg-cyan-500/5 rounded-full filter blur-xl group-hover:bg-cyan-500/10 transition-all duration-300 pointer-events-none" />
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2 text-cyan-400 text-xs font-bold uppercase tracking-widest">
                        <MapPin className="w-3.5 h-3.5 text-red-500" />
                        <span>Capital Forecast</span>
                      </div>
                      <span className="text-2xl filter drop-shadow-[0_2px_4px_rgba(255,255,255,0.1)]">
                        {hydWeather.conditions === "EXTREME_HEAT" && "☀️"}
                        {hydWeather.conditions === "HEAT" && "🌤️"}
                        {hydWeather.conditions === "STORM" && "⛈️"}
                        {hydWeather.conditions === "RAIN" && "🌧️"}
                        {hydWeather.conditions === "HUMID" && "💧"}
                        {hydWeather.conditions === "NORMAL" && "🌥️"}
                      </span>
                    </div>

                    <div className="mt-5">
                      <h2 className="text-xl font-black text-white tracking-tight">
                        Hyderabad City Today
                      </h2>
                      <div className="flex items-baseline space-x-2 mt-1">
                        <span className="text-4xl font-extrabold text-white tracking-tight">
                          {hydWeather.high_temp !== null ? `${hydWeather.high_temp}°C` : "N/A"}
                        </span>
                        {hydWeather.low_temp !== null && (
                          <span className="text-base text-white/40 font-medium">
                            / {hydWeather.low_temp}°C low
                          </span>
                        )}
                      </div>

                      <div className="mt-4 flex flex-wrap gap-2 text-[10px] uppercase font-semibold">
                        <span className="px-2.5 py-1 rounded bg-white/5 border border-white/10 text-white/80">
                          {hydWeather.conditions}
                        </span>
                        <span className={`px-2.5 py-1 rounded border ${
                          hydWeather.severity === "EXTREME" ? "bg-red-950/20 text-red-400 border-red-500/20" :
                          hydWeather.severity === "HIGH" ? "bg-orange-950/20 text-orange-400 border-orange-500/20" :
                          hydWeather.severity === "MODERATE" ? "bg-amber-950/20 text-amber-400 border-amber-500/20" :
                          "bg-slate-900 text-slate-400 border-slate-800"
                        }`}>
                          {hydWeather.severity} Severity
                        </span>
                      </div>
                      
                      <p className="text-xs text-white/50 font-light leading-relaxed mt-4">
                        Today's localized alert status for Hyderabad is evaluated as <span className="font-semibold text-white/80">{hydWeather.severity.toLowerCase()} risk</span>, presenting <span className="font-semibold text-white/80">{hydWeather.conditions.toLowerCase().replace("_", " ")}</span> conditions across the metro area.
                      </p>
                    </div>
                  </div>
                )}

                {/* Advisories Advisory list widget */}
                {forecast.parsed_json.warnings && forecast.parsed_json.warnings.length > 0 && (
                  <div className="p-6 rounded-3xl border border-slate-900 bg-slate-950/40 backdrop-blur-md shadow-lg space-y-4">
                    <div className="flex items-center space-x-2 text-white/60 pb-2.5 border-b border-slate-900">
                      <ShieldAlert className="w-4.5 h-4.5 text-red-500 animate-pulse" />
                      <h3 className="text-xs font-bold uppercase tracking-wider">
                        Blogger advisories & Warnings
                      </h3>
                    </div>
                    
                    <ul className="space-y-3.5 text-xs text-slate-300 font-light leading-relaxed">
                      {forecast.parsed_json.warnings.map((warning: string, index: number) => (
                        <li key={index} className="flex items-start space-x-2.5">
                          <span className="text-cyan-400 font-bold font-mono mt-0.5">•</span>
                          <span>{warning}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                
                {/* View Details Redirect widget */}
                <div className="p-5 rounded-2xl border border-slate-900 bg-[#0d0d15]/50 flex flex-col space-y-3.5">
                  <div className="flex items-center space-x-2 text-white/50 text-xs">
                    <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Forecast Bulletin Published {formatDate(forecast.published_at)}</span>
                  </div>
                  
                  <Link
                    href={`/forecast/${forecast.id}`}
                    className="w-full flex items-center justify-center space-x-1.5 py-3 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-white rounded-xl text-xs font-bold transition-all active:scale-[0.98] cursor-pointer"
                  >
                    <span>View Full Forecast Detail</span>
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>

              </div>

            </div>

          </div>
        )}

      </main>

      {/* FOOTER */}
      <footer className="border-t border-slate-900 bg-[#040408] py-8 text-center text-xs text-white/40 space-y-2">
        <p className="font-light tracking-wide">
          Forecasts by <span className="font-semibold text-white/80">Telangana Weatherman</span> | Visualized by <span className="font-semibold text-white/80">Antigravity AI</span>
        </p>
        <p className="text-[10px] text-white/25">
          Realtime database synced with Supabase Postgres. Boundaries matching the 2016 administrative reorganization.
        </p>
      </footer>

    </div>
  );
}
