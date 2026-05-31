"use client";

import React, { useState } from "react";

export default function BookmarkButton() {
  const [showTip, setShowTip] = useState(false);

  return (
    <div className="relative flex flex-col items-start gap-2">
      <button
        type="button"
        onClick={() => setShowTip((current) => !current)}
        className="inline-flex items-center justify-center rounded-xl border border-cyan-500/20 bg-cyan-500/10 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-cyan-300 transition-colors hover:bg-cyan-500/15 hover:text-cyan-200"
      >
        Set as Homepage
      </button>

      {showTip ? (
        <div className="rounded-lg border border-slate-800 bg-[#0a0a0f] px-3 py-2 text-xs text-white/70 shadow-lg shadow-black/30">
          Press Ctrl+D (or Cmd+D on Mac) to bookmark this page
        </div>
      ) : null}
    </div>
  );
}