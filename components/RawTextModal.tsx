"use client";

import React from "react";
import { X, FileText } from "lucide-react";

interface RawTextModalProps {
  isOpen: boolean;
  onClose: () => void;
  rawText: string;
  alertTitle: string;
}

export default function RawTextModal({ isOpen, onClose, rawText, alertTitle }: RawTextModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm transition-opacity duration-300"
        onClick={onClose}
      />

      {/* Modal Container */}
      <div className="relative w-full max-w-2xl bg-[#0e0e15] border border-slate-800 rounded-2xl shadow-2xl shadow-black overflow-hidden z-10 max-h-[85vh] flex flex-col transform animate-in fade-in zoom-in-95 duration-200">
        
        {/* Top Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-[#0a0a0f]">
          <div className="flex items-center space-x-2 text-cyan-400">
            <FileText className="w-5 h-5" />
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Original Forecast Text
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white bg-slate-850 hover:bg-slate-800 p-1.5 rounded-lg border border-slate-700/30 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 text-slate-300">
          <p className="text-xs text-white/40 uppercase tracking-widest font-semibold mb-3">
            Source forecast for: {alertTitle}
          </p>
          
          <div className="bg-black/35 rounded-xl border border-slate-800/80 p-5 font-mono text-sm leading-relaxed whitespace-pre-wrap select-all">
            {rawText}
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="px-6 py-4 border-t border-slate-850 bg-[#0a0a0f] flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-semibold rounded-xl bg-slate-800 text-white border border-slate-750 hover:bg-slate-700 transition-colors cursor-pointer"
          >
            Close Viewer
          </button>
        </div>
      </div>
    </div>
  );
}
