"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import SeverityBadge from "@/components/SeverityBadge";
import { 
  Plus, 
  Edit, 
  Trash2, 
  EyeOff, 
  Eye, 
  Calendar,
  Sparkles,
  RefreshCw,
  Search,
  FileText
} from "lucide-react";

interface ForecastRow {
  id: string;
  created_at: string;
  published_at: string | null;
  raw_text: string;
  parsed_json: any;
  is_published: boolean;
}

export default function AdminDashboard() {
  const [forecasts, setForecasts] = useState<ForecastRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [actionId, setActionId] = useState<string | null>(null);

  const fetchForecasts = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/forecasts");
      if (!res.ok) throw new Error("Failed to load forecasts.");
      const data = await res.json();
      setForecasts(data);
    } catch (err) {
      console.error("Fetch forecasts error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchForecasts();
  }, []);

  // Handle Publish/Unpublish toggle
  const handleTogglePublish = async (forecast: ForecastRow) => {
    setActionId(forecast.id);
    const nextPublishedState = !forecast.is_published;
    
    try {
      const res = await fetch(`/api/admin/forecasts/${forecast.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rawText: forecast.raw_text,
          parsedData: forecast.parsed_json,
          isPublished: nextPublishedState,
        }),
      });

      if (!res.ok) throw new Error("Failed to update status.");
      
      const updated = await res.json();
      setForecasts(prev => prev.map(f => f.id === forecast.id ? updated : f));
    } catch (err) {
      console.error("Toggle publish status error:", err);
      alert("Failed to update forecast publication status.");
    } finally {
      setActionId(null);
    }
  };

  // Handle Delete Forecast
  const handleDelete = async (id: string) => {
    if (!confirm("Are you absolutely sure you want to delete this forecast? This action is irreversible!")) {
      return;
    }
    
    setActionId(id);
    try {
      const res = await fetch(`/api/admin/forecasts/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Failed to delete forecast.");
      
      setForecasts(prev => prev.filter(f => f.id !== id));
    } catch (err) {
      console.error("Delete forecast error:", err);
      alert("Failed to delete forecast.");
    } finally {
      setActionId(null);
    }
  };

  // Filter list by search term
  const filteredForecasts = forecasts.filter(f => {
    const title = f.parsed_json?.alert_title || "";
    const raw = f.raw_text || "";
    const query = searchTerm.toLowerCase();
    return title.toLowerCase().includes(query) || raw.toLowerCase().includes(query);
  });

  const formatDate = (isoString: string | null) => {
    if (!isoString) return "Not Published";
    return new Date(isoString).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  return (
    <div className="space-y-6">
      
      {/* Dashboard Top bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-black text-white tracking-tight">
            Weather Bulletins Dashboard
          </h1>
          <p className="text-xs text-white/50 font-light mt-1">
            Manage, parse, edit, and publish weather forecasts to the public website.
          </p>
        </div>
        
        <div className="flex items-center space-x-3 self-end sm:self-auto">
          <button
            onClick={fetchForecasts}
            disabled={loading}
            className="p-2.5 rounded-xl border border-slate-900 bg-slate-950/60 hover:bg-slate-900 text-slate-400 hover:text-white transition-colors disabled:opacity-40 cursor-pointer"
            title="Refresh List"
          >
            <RefreshCw className={`w-4.5 h-4.5 ${loading ? "animate-spin" : ""}`} />
          </button>
          
          <Link
            href="/admin/new"
            className="flex items-center space-x-2 px-5 py-2.5 bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold transition-all active:scale-[0.98] shadow-lg shadow-indigo-950/20 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Forecast</span>
          </Link>
        </div>
      </div>

      {/* Search and Filters Bar */}
      <div className="flex items-center space-x-4 bg-slate-950/40 border border-slate-900 p-4 rounded-2xl backdrop-blur-md">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
            <Search className="h-4 w-4" />
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search forecasts by headline or raw text keywords..."
            className="block w-full pl-10 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-colors"
          />
        </div>
      </div>

      {/* Main Bulletins Grid */}
      {loading && forecasts.length === 0 ? (
        <div className="h-[300px] flex items-center justify-center bg-slate-950/20 border border-slate-900 rounded-2xl">
          <div className="flex flex-col items-center space-y-3">
            <div className="w-8 h-8 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin" />
            <span className="text-xs text-white/50 tracking-wider uppercase font-semibold">
              Loading Forecasts...
            </span>
          </div>
        </div>
      ) : filteredForecasts.length === 0 ? (
        <div className="h-[250px] flex flex-col items-center justify-center bg-slate-950/20 border border-dashed border-slate-900 rounded-2xl text-center p-6">
          <FileText className="w-12 h-12 text-slate-700 mb-3" />
          <h3 className="font-bold text-sm text-white/50 uppercase tracking-widest">
            No Bulletins Found
          </h3>
          <p className="text-xs text-white/30 font-light mt-1 max-w-xs">
            {searchTerm ? "No forecasts matched your search criteria." : "Get started by generating your first weather bulletin!"}
          </p>
        </div>
      ) : (
        <div className="bg-slate-950/40 border border-slate-900 rounded-2xl overflow-hidden shadow-xl backdrop-blur-md">
          <div className="overflow-x-auto scrollbar-thin">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-900 bg-slate-950/80 text-[10px] font-bold uppercase tracking-wider text-white/50">
                  <th className="px-6 py-4">Title / Headline</th>
                  <th className="px-6 py-4">Severity</th>
                  <th className="px-6 py-4">Created At</th>
                  <th className="px-6 py-4">Published At</th>
                  <th className="px-6 py-4 text-center">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900 text-xs text-slate-300">
                {filteredForecasts.map((row, index) => {
                  const title = row.parsed_json?.alert_title || "Weather Bulletin";
                  const severity = row.parsed_json?.severity || "LOW";
                  const isActionActive = actionId === row.id;

                  return (
                    <tr
                      key={row.id}
                      className={`hover:bg-[#0d0d14]/60 transition-colors duration-150 ${
                        index % 2 === 0 ? "bg-black/10" : "bg-transparent"
                      }`}
                    >
                      <td className="px-6 py-4.5 font-bold text-white max-w-xs truncate">
                        {title}
                      </td>
                      <td className="px-6 py-4.5">
                        <SeverityBadge severity={severity} />
                      </td>
                      <td className="px-6 py-4.5 font-mono text-white/50">
                        {formatDate(row.created_at)}
                      </td>
                      <td className="px-6 py-4.5 font-mono text-white/50">
                        {row.is_published ? formatDate(row.published_at) : "Draft Mode"}
                      </td>
                      <td className="px-6 py-4.5 text-center">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${
                            row.is_published
                              ? "bg-emerald-950/30 text-emerald-400 border-emerald-500/20"
                              : "bg-amber-950/30 text-amber-500 border-amber-500/20"
                          }`}
                        >
                          {row.is_published ? "Published" : "Draft"}
                        </span>
                      </td>
                      <td className="px-6 py-4.5 text-right">
                        <div className="flex items-center justify-end space-x-1.5">
                          
                          {/* Toggle Publish button */}
                          <button
                            onClick={() => handleTogglePublish(row)}
                            disabled={isActionActive}
                            className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                              row.is_published
                                ? "border-slate-800 bg-slate-900/50 text-slate-400 hover:text-white hover:bg-slate-850"
                                : "border-emerald-950/40 bg-emerald-950/20 text-emerald-400 hover:bg-emerald-900/30"
                            }`}
                            title={row.is_published ? "Unpublish Forecast" : "Publish Forecast"}
                          >
                            {row.is_published ? (
                              <EyeOff className="w-3.5 h-3.5" />
                            ) : (
                              <Eye className="w-3.5 h-3.5" />
                            )}
                          </button>

                          {/* Edit button */}
                          <Link
                            href={`/admin/edit/${row.id}`}
                            className="p-1.5 rounded-lg border border-slate-800 bg-slate-900/50 text-slate-400 hover:text-cyan-400 hover:bg-slate-850 transition-colors cursor-pointer"
                            title="Edit Forecast"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </Link>

                          {/* Delete button */}
                          <button
                            onClick={() => handleDelete(row.id)}
                            disabled={isActionActive}
                            className="p-1.5 rounded-lg border border-slate-800 bg-slate-900/50 text-slate-400 hover:text-red-400 hover:bg-slate-850 transition-colors disabled:opacity-40 cursor-pointer"
                            title="Delete Forecast"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>

                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
}
