"use client";

import React, { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import SeverityBadge from "./SeverityBadge";
import { Severity } from "@/lib/mapColors";
import { CANONICAL_DISTRICTS } from "@/lib/districts";
import { 
  Sparkles, 
  Plus, 
  Trash2, 
  Save, 
  CheckCircle, 
  AlertCircle, 
  Eye,
  Settings,
  MapPin,
  ClipboardList
} from "lucide-react";

// Dynamically import Leaflet map with SSR disabled
const TelanganaMap = dynamic(() => import("./TelanganaMap"), { ssr: false });

export interface WeatherPhase {
  label: string;
  date_range: string;
  description: string;
  temp_range: string;
  conditions: "EXTREME_HEAT" | "HEAT" | "STORM" | "RAIN" | "HUMID" | "NORMAL";
}

export interface WeatherDistrict {
  name: string;
  high_temp: number | null;
  low_temp: number | null;
  conditions: "EXTREME_HEAT" | "HEAT" | "STORM" | "RAIN" | "HUMID" | "NORMAL";
  severity: "EXTREME" | "HIGH" | "MODERATE" | "LOW";
}

export interface ParsedForecastData {
  severity: "EXTREME" | "HIGH" | "MODERATE" | "LOW";
  alert_title: string;
  countdown_target: string | null;
  phases: WeatherPhase[];
  districts: WeatherDistrict[];
  warnings: string[];
  valid_from: string | null;
  valid_until: string | null;
  show_raw_text: boolean;
}

interface AdminForecastFormProps {
  initialData?: ParsedForecastData & { id?: string; raw_text?: string };
  onSave: (data: ParsedForecastData, rawText: string, isPublished: boolean) => Promise<void>;
  isSaving: boolean;
}

export default function AdminForecastForm({ initialData, onSave, isSaving }: AdminForecastFormProps) {
  const [rawText, setRawText] = useState(initialData?.raw_text || "");
  const [forecast, setForecast] = useState<ParsedForecastData | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"map" | "table">("map");

  // Pre-fill if editing an existing forecast
  useEffect(() => {
    if (initialData) {
      setForecast({
        severity: initialData.severity,
        alert_title: initialData.alert_title,
        countdown_target: initialData.countdown_target,
        phases: initialData.phases || [],
        districts: initialData.districts || [],
        warnings: initialData.warnings || [],
        valid_from: initialData.valid_from || null,
        valid_until: initialData.valid_until || null,
        show_raw_text: initialData.show_raw_text ?? true
      });
    }
  }, [initialData]);

  // Convert ISO string to YYYY-MM-DDTHH:MM for datetime-local input
  const formatISOToDatetimeLocal = (isoString: string | null) => {
    if (!isoString) return "";
    try {
      const date = new Date(isoString);
      if (isNaN(date.getTime())) return "";
      const pad = (n: number) => String(n).padStart(2, "0");
      return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
    } catch {
      return "";
    }
  };

  // Convert YYYY-MM-DDTHH:MM to ISO string
  const handleDatetimeLocalChange = (val: string, field: "countdown_target" | "valid_from" | "valid_until") => {
    if (!forecast) return;
    const isoString = val ? new Date(val).toISOString() : null;
    setForecast({ ...forecast, [field]: isoString });
  };

  // AI Parser trigger
  const handleParseForecast = async () => {
    if (!rawText.trim()) {
      setParseError("Please paste some weather forecast text before parsing.");
      return;
    }

    setIsParsing(true);
    setParseError(null);

    try {
      const response = await fetch("/api/parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rawText }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "An error occurred while parsing the text.");
      }

      if (data.countdown_target && isNaN(new Date(data.countdown_target).getTime())) {
        data.countdown_target = null;
      }
      if (data.valid_from && isNaN(new Date(data.valid_from).getTime())) {
        data.valid_from = null;
      }
      if (data.valid_until && isNaN(new Date(data.valid_until).getTime())) {
        data.valid_until = null;
      }
      setForecast(data);
    } catch (err: any) {
      console.error("AI Parse error:", err);
      setParseError(err.message || "Failed to communicate with AI parsing API.");
    } finally {
      setIsParsing(false);
    }
  };

  // Field edit helpers
  const handleMetaChange = (field: keyof ParsedForecastData, val: any) => {
    if (!forecast) return;
    setForecast({ ...forecast, [field]: val });
  };

  // Warning item handlers
  const handleWarningChange = (index: number, val: string) => {
    if (!forecast) return;
    const nextWarnings = [...forecast.warnings];
    nextWarnings[index] = val;
    setForecast({ ...forecast, warnings: nextWarnings });
  };

  const addWarning = () => {
    if (!forecast) return;
    setForecast({ ...forecast, warnings: [...forecast.warnings, ""] });
  };

  const removeWarning = (index: number) => {
    if (!forecast) return;
    const nextWarnings = forecast.warnings.filter((_, i) => i !== index);
    setForecast({ ...forecast, warnings: nextWarnings });
  };

  // Phase list handlers
  const handlePhaseChange = (index: number, field: keyof WeatherPhase, val: any) => {
    if (!forecast) return;
    const nextPhases = [...forecast.phases];
    nextPhases[index] = { ...nextPhases[index], [field]: val };
    setForecast({ ...forecast, phases: nextPhases });
  };

  const addPhase = () => {
    if (!forecast) return;
    const newPhase: WeatherPhase = {
      label: "Phase Label",
      date_range: "e.g., June 1 - June 5",
      description: "",
      temp_range: "35-38°C",
      conditions: "NORMAL"
    };
    setForecast({ ...forecast, phases: [...forecast.phases, newPhase] });
  };

  const removePhase = (index: number) => {
    if (!forecast) return;
    const nextPhases = forecast.phases.filter((_, i) => i !== index);
    setForecast({ ...forecast, phases: nextPhases });
  };

  // District table cell edits
  const handleDistrictChange = (index: number, field: keyof WeatherDistrict, val: any) => {
    if (!forecast) return;
    const nextDistricts = [...forecast.districts];
    
    // Format numeric entries appropriately
    let formattedVal = val;
    if (field === "high_temp" || field === "low_temp") {
      if (val === "" || val === undefined) {
        formattedVal = null;
      } else {
        formattedVal = Number(val);
      }
    }
    
    nextDistricts[index] = { ...nextDistricts[index], [field]: formattedVal };
    setForecast({ ...forecast, districts: nextDistricts });
  };

  // Submit Handler
  const handleSubmit = (isPublished: boolean) => {
    if (!forecast) return;
    onSave(forecast, rawText, isPublished);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
      
      {/* LEFT COLUMN — Pasting input text */}
      <div className="xl:col-span-4 space-y-6">
        <div className="p-6 rounded-2xl border border-slate-900 bg-slate-950/40 backdrop-blur-md shadow-lg">
          <div className="flex items-center space-x-2 text-cyan-400 mb-4">
            <ClipboardList className="w-5 h-5" />
            <h2 className="text-base font-bold uppercase tracking-wider text-white">
              Raw Weather Forecast
            </h2>
          </div>

          <label className="block text-xs font-semibold uppercase tracking-wider text-white/50 mb-2">
            Paste Forecast Text Here
          </label>
          <textarea
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder="Type or paste the raw weather text bulletin from the blogger here..."
            className="w-full h-[400px] p-4 bg-slate-900 border border-slate-800 rounded-xl font-mono text-sm leading-relaxed text-slate-300 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-colors resize-none scrollbar-thin"
          />

          {parseError && (
            <div className="mt-4 p-3 rounded-lg bg-red-950/40 border border-red-500/30 text-red-300 text-xs flex items-start space-x-2 animate-pulse">
              <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <span>{parseError}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleParseForecast}
            disabled={isParsing || !rawText.trim()}
            className="w-full mt-4 flex items-center justify-center space-x-2 py-3 bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 disabled:opacity-40 disabled:pointer-events-none rounded-xl text-sm font-bold text-white shadow-lg shadow-indigo-950/20 active:scale-[0.98] transition-all cursor-pointer"
          >
            {isParsing ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Gemini Parsing Forecast...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4.5 h-4.5 animate-pulse" />
                <span>Parse with Gemini AI</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* RIGHT COLUMN — Forecast Preview and Form */}
      <div className="xl:col-span-8">
        {!forecast ? (
          <div className="h-[550px] flex flex-col items-center justify-center border border-dashed border-slate-800 bg-[#07070b]/20 rounded-2xl p-6 text-center text-white/40">
            <Sparkles className="w-12 h-12 mb-4 text-cyan-500/20" />
            <h3 className="font-bold text-base text-white/60 uppercase tracking-widest">
              Awaiting Forecast Parse
            </h3>
            <p className="max-w-sm text-sm text-white/30 font-light mt-2">
              Paste the raw weather report in the left box and tap "Parse with Gemini AI" to structure the forecast.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            
            {/* Top Preview Controls / Metadata Form */}
            <div className="p-6 rounded-2xl border border-slate-900 bg-slate-950/40 backdrop-blur-md shadow-lg space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-900">
                <div className="flex items-center space-x-2 text-cyan-400">
                  <Settings className="w-5 h-5" />
                  <h2 className="text-base font-bold uppercase tracking-wider text-white">
                    Edit Parsed Forecast
                  </h2>
                </div>
                
                {/* Publish & Draft Save Panel */}
                <div className="flex items-center space-x-3 self-end sm:self-auto">
                  <button
                    type="button"
                    onClick={() => handleSubmit(false)}
                    disabled={isSaving}
                    className="px-4 py-2 border border-slate-800 text-slate-300 bg-slate-900 hover:bg-slate-850 hover:text-white rounded-xl text-xs font-bold transition-all disabled:opacity-40 cursor-pointer"
                  >
                    Save Draft
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSubmit(true)}
                    disabled={isSaving}
                    className="flex items-center space-x-1.5 px-4.5 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl text-xs font-bold transition-all active:scale-[0.98] shadow-lg shadow-cyan-950/20 disabled:opacity-40 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{initialData?.id ? "Update & Publish" : "Publish Forecast"}</span>
                  </button>
                </div>
              </div>

              {/* Main Fields Form */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                <div className="md:col-span-8">
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-white/50 mb-1.5">
                    Alert headline / Title
                  </label>
                  <input
                    type="text"
                    value={forecast.alert_title}
                    onChange={(e) => handleMetaChange("alert_title", e.target.value)}
                    placeholder="Enter short, striking forecast headline..."
                    className="w-full px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-sm font-semibold text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div className="md:col-span-4">
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-white/50 mb-1.5">
                    Severity level
                  </label>
                  <div className="flex space-x-2">
                    <select
                      value={forecast.severity}
                      onChange={(e) => handleMetaChange("severity", e.target.value as Severity)}
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-sm font-bold text-white focus:outline-none focus:border-cyan-500"
                    >
                      <option value="EXTREME">EXTREME</option>
                      <option value="HIGH">HIGH</option>
                      <option value="MODERATE">MODERATE</option>
                      <option value="LOW">LOW</option>
                    </select>
                    <div className="self-center flex-shrink-0">
                      <SeverityBadge severity={forecast.severity} />
                    </div>
                  </div>
                </div>

                <div className="md:col-span-4">
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-white/50 mb-1.5">
                    Countdown target (ISO)
                  </label>
                  <input
                    type="datetime-local"
                    value={formatISOToDatetimeLocal(forecast.countdown_target)}
                    onChange={(e) => handleDatetimeLocalChange(e.target.value, "countdown_target")}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div className="md:col-span-4">
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-white/50 mb-1.5">
                    Valid From
                  </label>
                  <input
                    type="datetime-local"
                    value={formatISOToDatetimeLocal(forecast.valid_from)}
                    onChange={(e) => handleDatetimeLocalChange(e.target.value, "valid_from")}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div className="md:col-span-4">
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-white/50 mb-1.5">
                    Valid Until
                  </label>
                  <input
                    type="datetime-local"
                    value={formatISOToDatetimeLocal(forecast.valid_until)}
                    onChange={(e) => handleDatetimeLocalChange(e.target.value, "valid_until")}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>
            </div>

            {/* Weather Phases Section */}
            <div className="p-6 rounded-2xl border border-slate-900 bg-slate-950/40 backdrop-blur-md shadow-lg space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-900">
                <span className="text-xs font-bold uppercase tracking-wider text-white">
                  Weather Phases / Periods ({forecast.phases.length})
                </span>
                <button
                  type="button"
                  onClick={addPhase}
                  className="flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-cyan-950/30 text-cyan-400 hover:bg-cyan-900/40 border border-cyan-500/20 text-xs font-bold transition-all cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Phase</span>
                </button>
              </div>

              {forecast.phases.length === 0 ? (
                <div className="text-center py-6 text-white/30 text-xs font-light">
                  No weather phases generated yet. Click "Add Phase" to insert one.
                </div>
              ) : (
                <div className="space-y-4">
                  {forecast.phases.map((phase, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl border border-slate-850 bg-black/10 relative group space-y-3"
                    >
                      <button
                        type="button"
                        onClick={() => removePhase(idx)}
                        className="absolute top-4 right-4 text-slate-500 hover:text-red-400 transition-colors p-1"
                        title="Remove Phase"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>

                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4.5 pr-8">
                        <div className="sm:col-span-4">
                          <label className="block text-[9px] font-bold uppercase tracking-wider text-white/40 mb-1">
                            Phase Label
                          </label>
                          <input
                            type="text"
                            value={phase.label}
                            onChange={(e) => handlePhaseChange(idx, "label", e.target.value)}
                            placeholder="e.g., Till May 31"
                            className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs font-semibold text-white focus:outline-none"
                          />
                        </div>

                        <div className="sm:col-span-4">
                          <label className="block text-[9px] font-bold uppercase tracking-wider text-white/40 mb-1">
                            Date Range
                          </label>
                          <input
                            type="text"
                            value={phase.date_range}
                            onChange={(e) => handlePhaseChange(idx, "date_range", e.target.value)}
                            placeholder="e.g., May 28 - May 31"
                            className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white focus:outline-none"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-[9px] font-bold uppercase tracking-wider text-white/40 mb-1">
                            Temp Range
                          </label>
                          <input
                            type="text"
                            value={phase.temp_range}
                            onChange={(e) => handlePhaseChange(idx, "temp_range", e.target.value)}
                            placeholder="e.g., 42-45°C"
                            className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs font-mono text-white focus:outline-none"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label className="block text-[9px] font-bold uppercase tracking-wider text-white/40 mb-1">
                            Conditions
                          </label>
                          <select
                            value={phase.conditions}
                            onChange={(e) => handlePhaseChange(idx, "conditions", e.target.value)}
                            className="w-full px-2 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs font-semibold text-white focus:outline-none"
                          >
                            <option value="EXTREME_HEAT">EXTREME_HEAT</option>
                            <option value="HEAT">HEAT</option>
                            <option value="STORM">STORM</option>
                            <option value="RAIN">RAIN</option>
                            <option value="HUMID">HUMID</option>
                            <option value="NORMAL">NORMAL</option>
                          </select>
                        </div>

                        <div className="sm:col-span-12">
                          <label className="block text-[9px] font-bold uppercase tracking-wider text-white/40 mb-1">
                            Description
                          </label>
                          <textarea
                            value={phase.description}
                            onChange={(e) => handlePhaseChange(idx, "description", e.target.value)}
                            placeholder="Describe weather effects in this phase..."
                            className="w-full h-16 px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-300 focus:outline-none resize-none"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Warnings list section */}
            <div className="p-6 rounded-2xl border border-slate-900 bg-slate-950/40 backdrop-blur-md shadow-lg space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-900">
                <span className="text-xs font-bold uppercase tracking-wider text-white">
                  Advisory Advisory / Warnings ({forecast.warnings.length})
                </span>
                <button
                  type="button"
                  onClick={addWarning}
                  className="flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-cyan-950/30 text-cyan-400 hover:bg-cyan-900/40 border border-cyan-500/20 text-xs font-bold transition-all cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Advisory</span>
                </button>
              </div>

              {forecast.warnings.length === 0 ? (
                <div className="text-center py-6 text-white/30 text-xs font-light">
                  No warnings advisory parsed yet.
                </div>
              ) : (
                <div className="space-y-2">
                  {forecast.warnings.map((warning, idx) => (
                    <div key={idx} className="flex items-center space-x-2.5">
                      <span className="text-xs font-mono text-white/30 w-4">{idx + 1}.</span>
                      <input
                        type="text"
                        value={warning}
                        onChange={(e) => handleWarningChange(idx, e.target.value)}
                        placeholder="e.g., Avoid going outdoors between 12 PM and 4 PM..."
                        className="flex-1 px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => removeWarning(idx)}
                        className="p-2 text-slate-500 hover:text-red-400 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Map & Table Preview tabs */}
            <div className="p-6 rounded-2xl border border-slate-900 bg-slate-950/40 backdrop-blur-md shadow-lg space-y-5">
              <div className="flex items-center justify-between border-b border-slate-900 pb-3">
                <div className="flex items-center space-x-2 text-white">
                  <MapPin className="w-4.5 h-4.5 text-cyan-400" />
                  <span className="text-xs font-bold uppercase tracking-wider">
                    District Temperature Configuration ({forecast.districts.length})
                  </span>
                </div>
                
                {/* Tabs switcher */}
                <div className="flex bg-slate-900 p-0.5 rounded-lg border border-slate-800">
                  <button
                    type="button"
                    onClick={() => setActiveTab("map")}
                    className={`px-3 py-1 text-xs font-bold rounded-md transition-all cursor-pointer ${
                      activeTab === "map" ? "bg-cyan-600 text-white shadow-sm" : "text-white/50 hover:text-white"
                    }`}
                  >
                    Live Map
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("table")}
                    className={`px-3 py-1 text-xs font-bold rounded-md transition-all cursor-pointer ${
                      activeTab === "table" ? "bg-cyan-600 text-white shadow-sm" : "text-white/50 hover:text-white"
                    }`}
                  >
                    Edit Data Table
                  </button>
                </div>
              </div>

              {/* LIVE MAP PREVIEW */}
              {activeTab === "map" && (
                <div className="space-y-2">
                  <p className="text-[10px] text-white/40 uppercase tracking-widest font-semibold">
                    Interactive Map Visualizing Severity Hexes
                  </p>
                  <div className="rounded-xl overflow-hidden border border-slate-900">
                    <TelanganaMap districtsData={forecast.districts} />
                  </div>
                </div>
              )}

              {/* DISTRICTS EDIT TABLE (Fixed scrollable container of 33 rows) */}
              {activeTab === "table" && (
                <div className="space-y-2">
                  <p className="text-[10px] text-white/40 uppercase tracking-widest font-semibold">
                    Scrollable Grid Editing Temperatures and Condition Types
                  </p>
                  <div className="rounded-xl border border-slate-900 overflow-hidden bg-black/20">
                    {/* Header */}
                    <div className="grid grid-cols-12 gap-2 px-4 py-2.5 bg-slate-950 font-bold text-[10px] text-white/50 uppercase tracking-wider border-b border-slate-900">
                      <div className="col-span-3">District</div>
                      <div className="col-span-2 text-center">High (°C)</div>
                      <div className="col-span-2 text-center">Low (°C)</div>
                      <div className="col-span-3 text-center">Conditions</div>
                      <div className="col-span-2 text-center">Severity</div>
                    </div>
                    
                    {/* Rows */}
                    <div className="max-h-[350px] overflow-y-auto divide-y divide-slate-900 scrollbar-thin">
                      {forecast.districts.map((dist, idx) => (
                        <div
                          key={dist.name}
                          className="grid grid-cols-12 gap-2 px-4 py-2 items-center hover:bg-slate-900/30 transition-colors"
                        >
                          <div className="col-span-3 text-xs font-bold text-white truncate">
                            {dist.name}
                          </div>
                          
                          <div className="col-span-2 px-1">
                            <input
                              type="number"
                              value={dist.high_temp ?? ""}
                              onChange={(e) => handleDistrictChange(idx, "high_temp", e.target.value)}
                              placeholder="Null"
                              className="w-full text-center py-1 bg-slate-900 border border-slate-800 rounded font-mono text-xs text-white focus:outline-none"
                            />
                          </div>

                          <div className="col-span-2 px-1">
                            <input
                              type="number"
                              value={dist.low_temp ?? ""}
                              onChange={(e) => handleDistrictChange(idx, "low_temp", e.target.value)}
                              placeholder="Null"
                              className="w-full text-center py-1 bg-slate-900 border border-slate-800 rounded font-mono text-xs text-white focus:outline-none"
                            />
                          </div>

                          <div className="col-span-3 px-1">
                            <select
                              value={dist.conditions}
                              onChange={(e) => handleDistrictChange(idx, "conditions", e.target.value)}
                              className="w-full py-1 px-1 bg-slate-900 border border-slate-800 rounded text-[11px] font-semibold text-white focus:outline-none"
                            >
                              <option value="EXTREME_HEAT">EXTREME_HEAT</option>
                              <option value="HEAT">HEAT</option>
                              <option value="STORM">STORM</option>
                              <option value="RAIN">RAIN</option>
                              <option value="HUMID">HUMID</option>
                              <option value="NORMAL">NORMAL</option>
                            </select>
                          </div>

                          <div className="col-span-2 px-1">
                            <select
                              value={dist.severity}
                              onChange={(e) => handleDistrictChange(idx, "severity", e.target.value)}
                              className="w-full py-1 px-1 bg-slate-900 border border-slate-800 rounded text-[11px] font-bold text-white focus:outline-none"
                            >
                              <option value="EXTREME">EXTREME</option>
                              <option value="HIGH">HIGH</option>
                              <option value="MODERATE">MODERATE</option>
                              <option value="LOW">LOW</option>
                            </select>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Actions Row */}
            <div className="flex items-center justify-end space-x-3.5 p-6 rounded-2xl border border-slate-900 bg-slate-950/40 backdrop-blur-md shadow-lg">
              <span className="text-xs text-white/40 mr-auto font-light">
                * Publishing updates the live site instantly via Supabase Realtime.
              </span>
              <button
                type="button"
                onClick={() => handleSubmit(false)}
                disabled={isSaving}
                className="px-5 py-2.5 border border-slate-800 text-slate-300 bg-slate-900 hover:bg-slate-850 hover:text-white rounded-xl text-xs font-bold transition-all disabled:opacity-40 cursor-pointer"
              >
                Save Draft
              </button>
              <button
                type="button"
                onClick={() => handleSubmit(true)}
                disabled={isSaving}
                className="flex items-center space-x-1.5 px-6 py-3 bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 text-white rounded-xl text-xs font-bold transition-all active:scale-[0.98] shadow-lg shadow-cyan-950/30 disabled:opacity-40 cursor-pointer"
              >
                <CheckCircle className="w-4 h-4" />
                <span>{initialData?.id ? "Update & Publish Forecast" : "Publish Live Visuals"}</span>
              </button>
            </div>

          </div>
        )}
      </div>

    </div>
  );
}
