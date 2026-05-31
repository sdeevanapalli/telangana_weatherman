import type { Metadata } from "next";
import Link from "next/link";
import { Inter } from "next/font/google";
import { ArrowLeft } from "lucide-react";
import BookmarkButton from "@/components/BookmarkButton";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Alerts | Telangana Weatherman",
};

export default function AlertsPage() {
  return (
    <main className={`${inter.className} min-h-screen bg-[#0a0a0f] text-slate-100`}>
      <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-white/70 transition-colors hover:text-cyan-300"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>

        <section className="flex flex-1 flex-col items-center justify-center py-14 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-500/15 bg-cyan-500/10 text-3xl shadow-lg shadow-cyan-950/10">
            🔔
          </div>
          <h1 className="mt-6 text-3xl font-black tracking-tight text-white sm:text-5xl">
            Stay Updated
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/60 sm:text-base">
            Get the latest Telangana weather alerts as soon as they&apos;re published.
          </p>

          <div className="mt-12 grid w-full max-w-4xl grid-cols-1 gap-4 md:grid-cols-2">
            <article className="rounded-3xl border border-slate-800/80 bg-[#0e0e15] p-6 text-left shadow-2xl shadow-black/20">
              <div className="text-2xl font-black text-white">𝕏</div>
              <h2 className="mt-4 text-xl font-bold text-white">Follow on X</h2>
              <p className="mt-2 text-sm leading-relaxed text-white/60">
                Get forecasts directly in your feed
              </p>
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                className="mt-6 inline-flex items-center rounded-xl border border-cyan-500/20 bg-cyan-500/10 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-cyan-300 transition-colors hover:bg-cyan-500/15 hover:text-cyan-200"
              >
                Follow @TelanganaWeatherman
              </a>
            </article>

            <article className="rounded-3xl border border-slate-800/80 bg-[#0e0e15] p-6 text-left shadow-2xl shadow-black/20">
              <div className="text-2xl font-black text-white">🔖</div>
              <h2 className="mt-4 text-xl font-bold text-white">Bookmark this site</h2>
              <p className="mt-2 text-sm leading-relaxed text-white/60">
                Check back here for the latest visual forecast
              </p>
              <div className="mt-6">
                <BookmarkButton />
              </div>
            </article>
          </div>

          <p className="mt-8 text-xs uppercase tracking-[0.3em] text-white/35">
            Push notifications coming soon.
          </p>
        </section>
      </div>
    </main>
  );
}