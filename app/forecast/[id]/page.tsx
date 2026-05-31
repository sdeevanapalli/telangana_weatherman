import type { Metadata } from "next";
import Link from "next/link";
import dynamic from "next/dynamic";
import { Inter } from "next/font/google";
import { ArrowLeft, AlertTriangle } from "lucide-react";
import { supabase } from "@/lib/supabase";
import SeverityBadge from "@/components/SeverityBadge";
import PhaseCard from "@/components/PhaseCard";
import CountdownTimer from "@/components/CountdownTimer";
import ForecastRawTextViewer from "@/components/ForecastRawTextViewer";
import DistrictTable from "@/components/DistrictTable";

const TelanganaMap = dynamic(() => import("@/components/TelanganaMap"), { ssr: false });

const inter = Inter({ subsets: ["latin"] });

export const dynamic = "force-dynamic";

type ForecastPhase = {
  label: string;
  date_range: string;
  description: string;
  temp_range: string;
  conditions: "EXTREME_HEAT" | "HEAT" | "STORM" | "RAIN" | "HUMID" | "NORMAL";
};

type ForecastDistrict = {
  name: string;
  high_temp: number | null;
  low_temp: number | null;
  conditions: "EXTREME_HEAT" | "HEAT" | "STORM" | "RAIN" | "HUMID" | "NORMAL";
  severity: "EXTREME" | "HIGH" | "MODERATE" | "LOW";
};

type ForecastParsedJson = {
  severity: "EXTREME" | "HIGH" | "MODERATE" | "LOW" | string;
  alert_title: string;
  countdown_target?: string | null;
  phases?: ForecastPhase[];
  districts?: ForecastDistrict[];
  warnings?: string[];
  valid_from?: string | null;
  valid_until?: string | null;
};

type ForecastRow = {
  id: string;
  raw_text: string;
  parsed_json: ForecastParsedJson;
};

interface ForecastDetailPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: ForecastDetailPageProps): Promise<Metadata> {
  const { id } = await Promise.resolve(params);
  return {
    title: `Forecast ${id} | Telangana Weatherman`,
  };
}

function formatReadableDate(isoString: string | null | undefined) {
  if (!isoString) return "Unknown";

  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "Unknown";

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export default async function ForecastDetailPage({ params }: ForecastDetailPageProps) {
  const { id } = await Promise.resolve(params);

  const { data, error } = await supabase
    .from("forecasts")
    .select("id, raw_text, parsed_json")
    .eq("id", id)
    .eq("is_published", true)
    .maybeSingle<ForecastRow>();

  if (error || !data?.parsed_json) {
    return (
      <main className={`${inter.className} min-h-screen bg-[#0a0a0f] text-slate-100`}>
        <div className="mx-auto flex min-h-screen w-full max-w-4xl items-center justify-center px-4 py-16">
          <div className="w-full rounded-3xl border border-slate-800 bg-[#0e0e15] p-8 text-center shadow-2xl shadow-black/30">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-red-500/20 bg-red-500/10 text-red-400">
              <AlertTriangle className="h-7 w-7" />
            </div>
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-white/45">404 Forecast Not Found</p>
            <h1 className="mt-4 text-2xl font-black tracking-tight text-white sm:text-3xl">
              This forecast is unavailable or not published yet.
            </h1>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-white/55">
              The link may be incorrect, or the bulletin has not been published for public viewing.
            </p>
            <div className="mt-8">
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-2.5 text-sm font-semibold text-white/80 transition-colors hover:border-cyan-500/20 hover:text-cyan-300"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Home
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  const forecast = data.parsed_json;
  const phases = forecast.phases ?? [];
  const districts = forecast.districts ?? [];
  const warnings = forecast.warnings ?? [];

  return (
    <main className={`${inter.className} min-h-screen bg-[#0a0a0f] text-slate-100`}>
      <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="space-y-8">
          <div className="flex items-center justify-between gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm font-semibold text-white/70 transition-colors hover:text-cyan-300"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Link>
          </div>

          <section className="rounded-3xl border border-slate-800/80 bg-[#0e0e15] p-6 shadow-2xl shadow-black/20 sm:p-8">
            <div className="flex flex-wrap items-start gap-3">
              <SeverityBadge severity={forecast.severity} />
            </div>

            <div className="mt-5 space-y-4">
              <h1 className="max-w-4xl text-3xl font-black tracking-tight text-white sm:text-5xl">
                {forecast.alert_title}
              </h1>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-white/60">
                <span>
                  Valid from {formatReadableDate(forecast.valid_from)} to {formatReadableDate(forecast.valid_until)}
                </span>
                {forecast.countdown_target ? <CountdownTimer targetDate={forecast.countdown_target} /> : null}
              </div>

              <div>
                <ForecastRawTextViewer rawText={data.raw_text} alertTitle={forecast.alert_title} />
              </div>
            </div>
          </section>

          {phases.length > 0 ? (
            <section className="space-y-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.3em] text-white/45">Forecast Phases</p>
              </div>
              <div className="-mx-1 overflow-x-auto pb-2 px-1">
                <div className="flex gap-4 min-w-max">
                  {phases.map((phase, index) => (
                    <div key={`${phase.label}-${index}`} className="min-w-[280px] sm:min-w-[320px]">
                      <PhaseCard
                        label={phase.label}
                        dateRange={phase.date_range}
                        description={phase.description}
                        tempRange={phase.temp_range}
                        conditions={phase.conditions}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </section>
          ) : null}

          {warnings.length > 0 ? (
            <section className="space-y-4 rounded-3xl border border-amber-500/10 bg-[#0e0e15] p-6 sm:p-8">
              <h2 className="text-lg font-bold text-white">⚠️ Warnings</h2>
              <ul className="space-y-3">
                {warnings.map((warning, index) => (
                  <li
                    key={`${index}-${warning}`}
                    className="border-l-4 border-amber-400/80 bg-amber-500/5 px-4 py-3 text-sm leading-relaxed text-amber-100/90"
                  >
                    {warning}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.3em] text-white/45">District Map</p>
                <h2 className="mt-2 text-xl font-bold text-white">Telangana Impact View</h2>
              </div>
            </div>
            <TelanganaMap districtsData={districts} />
          </section>

          <section className="space-y-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-white/45">District Table</p>
              <h2 className="mt-2 text-xl font-bold text-white">Conditions by District</h2>
            </div>
            <DistrictTable
              districts={districts}
              initialSortField="high_temp"
              initialSortOrder="desc"
              maxHeightClass="max-h-[620px]"
            />
          </section>
        </div>
      </div>
    </main>
  );
}