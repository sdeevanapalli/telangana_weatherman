import type { Metadata } from "next";
import Link from "next/link";
import { Inter } from "next/font/google";
import { ArrowLeft, ChevronRight, History } from "lucide-react";
import SeverityBadge from "@/components/SeverityBadge";
import { supabase } from "@/lib/supabase";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Forecast History | Telangana Weatherman",
};

type ForecastHistoryRow = {
  id: string;
  published_at: string | null;
  parsed_json: {
    severity?: string;
    alert_title?: string;
  } | null;
};

function formatIstDateTime(isoString: string | null) {
  if (!isoString) return "Unknown";

  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "Unknown";

  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

export default async function ForecastHistoryPage() {
  const { data, error } = await supabase
    .from("forecasts")
    .select("id, published_at, parsed_json")
    .eq("is_published", true)
    .order("published_at", { ascending: false })
    .returns<ForecastHistoryRow[]>();

  const forecasts = !error && data ? data : [];

  return (
    <main className={`${inter.className} min-h-screen bg-[#0a0a0f] text-slate-100`}>
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <header className="flex flex-col gap-4 border-b border-slate-900 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm font-semibold text-white/70 transition-colors hover:text-cyan-300"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Link>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-cyan-500/15 bg-cyan-500/10 text-cyan-300">
                <History className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.35em] text-white/45">Public Archive</p>
                <h1 className="mt-1 text-3xl font-black tracking-tight text-white sm:text-4xl">
                  Forecast History
                </h1>
              </div>
            </div>
          </div>
        </header>

        {!error && forecasts.length > 0 ? (
          <section className="overflow-hidden rounded-3xl border border-slate-800/80 bg-[#0e0e15] shadow-2xl shadow-black/20">
            <div className="divide-y divide-slate-900/80">
              {forecasts.map((forecast) => (
                <Link
                  key={forecast.id}
                  href={`/forecast/${forecast.id}`}
                  className="grid gap-4 border-b border-slate-900/60 px-5 py-4 transition-colors hover:bg-white/3 sm:grid-cols-[220px_160px_1fr_auto] sm:items-center sm:px-6"
                >
                  <div className="text-sm font-medium text-white/70">
                    {formatIstDateTime(forecast.published_at)}
                  </div>
                  <div>
                    <SeverityBadge severity={forecast.parsed_json?.severity || "LOW"} />
                  </div>
                  <div className="text-base font-semibold tracking-tight text-white sm:pr-4">
                    {forecast.parsed_json?.alert_title || "Weather Bulletin"}
                  </div>
                  <div className="flex items-center justify-start text-white/40 sm:justify-end">
                    <ChevronRight className="h-5 w-5" />
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ) : (
          <section className="flex min-h-[50vh] items-center justify-center rounded-3xl border border-dashed border-slate-800 bg-[#0e0e15] px-6 py-16 text-center">
            <p className="text-sm font-medium text-white/55">No forecasts published yet.</p>
          </section>
        )}
      </div>
    </main>
  );
}