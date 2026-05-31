"use client";

import React, { useState } from "react";
import { FileText } from "lucide-react";
import RawTextModal from "@/components/RawTextModal";

interface ForecastRawTextViewerProps {
  rawText: string;
  alertTitle: string;
}

export default function ForecastRawTextViewer({ rawText, alertTitle }: ForecastRawTextViewerProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/20 bg-cyan-500/10 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-cyan-300 transition-colors hover:bg-cyan-500/15 hover:text-cyan-200"
      >
        <FileText className="h-4 w-4" />
        View Original Forecast
      </button>

      <RawTextModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        rawText={rawText}
        alertTitle={alertTitle}
      />
    </>
  );
}