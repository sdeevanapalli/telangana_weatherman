"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import AdminForecastForm, { ParsedForecastData } from "@/components/AdminForecastForm";
import { CloudSun, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function NewForecastPage() {
  const [isSaving, setIsSaving] = useState(false);
  const router = useRouter();

  const handleSaveForecast = async (
    parsedData: ParsedForecastData,
    rawText: string,
    isPublished: boolean
  ) => {
    setIsSaving(true);
    try {
      const response = await fetch("/api/admin/forecasts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rawText,
          parsedData,
          isPublished,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to save forecast.");
      }

      router.push("/admin");
      router.refresh();
    } catch (error: any) {
      console.error("Save forecast error:", error);
      alert(error.message || "Failed to save forecast bulletin.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Navigation Row */}
      <div className="flex items-center space-x-3">
        <Link
          href="/admin"
          className="p-2 rounded-xl border border-slate-900 bg-slate-950/50 hover:bg-slate-900 text-slate-400 hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-xl md:text-2xl font-black text-white tracking-tight">
            Create Weather Bulletin
          </h1>
          <p className="text-xs text-white/50 font-light mt-1">
            Generate structures forecasts using Gemini 2.0 Flash and publish updates instantly.
          </p>
        </div>
      </div>

      {/* Embedded Forecast Form */}
      <AdminForecastForm onSave={handleSaveForecast} isSaving={isSaving} />

    </div>
  );
}
