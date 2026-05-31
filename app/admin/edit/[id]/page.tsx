"use client";

import React, { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import AdminForecastForm, { ParsedForecastData } from "@/components/AdminForecastForm";
import { ArrowLeft, AlertTriangle } from "lucide-react";
import Link from "next/link";

interface EditForecastPageProps {
  params: Promise<{ id: string }>;
}

export default function EditForecastPage({ params }: EditForecastPageProps) {
  // Await the dynamic params promise in client component using React 19 use()
  const { id } = use(params);
  
  const [forecast, setForecast] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const fetchForecastData = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/admin/forecasts/${id}`);
        if (!res.ok) {
          throw new Error("Bulletin not found or unauthorized access.");
        }
        const data = await res.json();
        
        // Match state shape
        setForecast({
          id: data.id,
          raw_text: data.raw_text,
          severity: data.parsed_json.severity,
          alert_title: data.parsed_json.alert_title,
          countdown_target: data.parsed_json.countdown_target,
          phases: data.parsed_json.phases || [],
          districts: data.parsed_json.districts || [],
          warnings: data.parsed_json.warnings || [],
          valid_from: data.parsed_json.valid_from || null,
          valid_until: data.parsed_json.valid_until || null,
          show_raw_text: data.parsed_json.show_raw_text ?? true
        });
      } catch (err: any) {
        console.error("Fetch edit forecast error:", err);
        setError(err.message || "Failed to load forecast data.");
      } finally {
        setLoading(false);
      }
    };

    fetchForecastData();
  }, [id]);

  const handleUpdateForecast = async (
    parsedData: ParsedForecastData,
    rawText: string,
    isPublished: boolean
  ) => {
    setIsSaving(true);
    try {
      const response = await fetch(`/api/admin/forecasts/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rawText,
          parsedData,
          isPublished,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to update forecast.");
      }

      router.push("/admin");
      router.refresh();
    } catch (err: any) {
      console.error("Update forecast error:", err);
      alert(err.message || "Failed to update weather bulletin.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Navigation Headers */}
      <div className="flex items-center space-x-3">
        <Link
          href="/admin"
          className="p-2 rounded-xl border border-slate-900 bg-slate-950/50 hover:bg-slate-900 text-slate-400 hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-xl md:text-2xl font-black text-white tracking-tight">
            Modify Forecast Bulletin
          </h1>
          <p className="text-xs text-white/50 font-light mt-1">
            Update structures inputs, adjust district matrices, or re-parse from raw text.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="h-[400px] flex items-center justify-center bg-slate-950/20 border border-slate-900 rounded-2xl">
          <div className="flex flex-col items-center space-y-3">
            <div className="w-8 h-8 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin" />
            <span className="text-xs text-white/50 tracking-wider uppercase font-semibold">
              Loading Forecast Bulletin...
            </span>
          </div>
        </div>
      ) : error ? (
        <div className="h-[250px] flex flex-col items-center justify-center bg-red-950/10 border border-red-500/20 rounded-2xl p-6 text-center max-w-lg mx-auto">
          <AlertTriangle className="w-12 h-12 text-red-500 mb-3" />
          <h3 className="font-bold text-sm text-white uppercase tracking-widest">
            Error Accessing Forecast
          </h3>
          <p className="text-xs text-slate-400 mt-1">{error}</p>
          <Link
            href="/admin"
            className="mt-4 px-4 py-2 rounded-xl bg-slate-800 text-white border border-slate-750 hover:bg-slate-700 text-xs font-semibold transition-colors cursor-pointer"
          >
            Return to Dashboard
          </Link>
        </div>
      ) : (
        <AdminForecastForm 
          initialData={forecast} 
          onSave={handleUpdateForecast} 
          isSaving={isSaving} 
        />
      )}

    </div>
  );
}
