"use client";

import React, { useState } from "react";
import SeverityBadge from "./SeverityBadge";
import { ArrowUpDown, ChevronDown, ChevronUp } from "lucide-react";
import { getMapColor } from "@/lib/mapColors";

interface TableDistrict {
  name: string;
  high_temp: number | null;
  low_temp: number | null;
  conditions: "EXTREME_HEAT" | "HEAT" | "STORM" | "RAIN" | "HUMID" | "NORMAL";
  severity: "EXTREME" | "HIGH" | "MODERATE" | "LOW";
}

interface DistrictTableProps {
  districts: TableDistrict[];
  maxHeightClass?: string;
  initialSortField?: SortField;
  initialSortOrder?: SortOrder;
}

type SortField = "name" | "high_temp" | "low_temp";
type SortOrder = "asc" | "desc" | null;

export default function DistrictTable({
  districts,
  maxHeightClass = "max-h-[500px]",
  initialSortField = "name",
  initialSortOrder = "asc",
}: DistrictTableProps) {
  const [sortField, setSortField] = useState<SortField>(initialSortField);
  const [sortOrder, setSortOrder] = useState<SortOrder>(initialSortOrder);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      // Toggle order
      setSortOrder((prev) => (prev === "asc" ? "desc" : prev === "desc" ? null : "asc"));
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  // Sort logic
  const sortedDistricts = [...districts].sort((a, b) => {
    if (sortOrder === null) return 0;

    let aValue: any = a[sortField];
    let bValue: any = b[sortField];

    // Handle null values in sorting
    if (aValue === null) return sortOrder === "asc" ? 1 : -1;
    if (bValue === null) return sortOrder === "asc" ? -1 : 1;

    if (typeof aValue === "string") {
      return sortOrder === "asc"
        ? aValue.localeCompare(bValue)
        : bValue.localeCompare(aValue);
    } else {
      return sortOrder === "asc" ? aValue - bValue : bValue - aValue;
    }
  });

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field || sortOrder === null) {
      return <ArrowUpDown className="w-3.5 h-3.5 ml-1.5 opacity-40 group-hover:opacity-70 transition-opacity" />;
    }
    return sortOrder === "asc" ? (
      <ChevronUp className="w-3.5 h-3.5 ml-1.5 text-cyan-400" />
    ) : (
      <ChevronDown className="w-3.5 h-3.5 ml-1.5 text-cyan-400" />
    );
  };

  return (
    <div className="w-full rounded-2xl border border-slate-900 bg-slate-950/40 backdrop-blur-md overflow-hidden shadow-lg">
      {/* Table Header Wrapper */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-900 bg-slate-950/80 text-xs font-bold uppercase tracking-wider text-white/50">
              <th className="px-6 py-4.5">
                <button
                  onClick={() => handleSort("name")}
                  className="flex items-center group hover:text-white transition-colors cursor-pointer"
                >
                  District
                  <SortIcon field="name" />
                </button>
              </th>
              <th className="px-6 py-4.5 text-center">
                <button
                  onClick={() => handleSort("high_temp")}
                  className="flex items-center justify-center mx-auto group hover:text-white transition-colors cursor-pointer"
                >
                  High Temp
                  <SortIcon field="high_temp" />
                </button>
              </th>
              <th className="px-6 py-4.5 text-center">
                <button
                  onClick={() => handleSort("low_temp")}
                  className="flex items-center justify-center mx-auto group hover:text-white transition-colors cursor-pointer"
                >
                  Low Temp
                  <SortIcon field="low_temp" />
                </button>
              </th>
              <th className="px-6 py-4.5 text-center">Conditions</th>
              <th className="px-6 py-4.5 text-center">Severity</th>
            </tr>
          </thead>
        </table>
      </div>

      {/* Table Body (Scrollable container) */}
      <div className={`overflow-y-auto ${maxHeightClass} scrollbar-thin`}>
        <table className="w-full text-left border-collapse">
          <tbody className="divide-y divide-slate-900 text-sm text-slate-300">
            {sortedDistricts.map((d, index) => {
              const hexColor = getMapColor(d.severity, d.conditions);
              return (
                <tr
                  key={d.name}
                  className={`hover:bg-[#0e0e15]/80 transition-colors duration-150 ${
                    index % 2 === 0 ? "bg-black/10" : "bg-transparent"
                  }`}
                >
                  <td className="px-6 py-3.5 font-semibold text-white flex items-center space-x-3">
                    <span
                      className="w-2.5 h-2.5 rounded-full shadow-sm"
                      style={{ backgroundColor: hexColor }}
                    />
                    <span>{d.name}</span>
                  </td>
                  <td className="px-6 py-3.5 text-center font-mono">
                    {d.high_temp !== null ? (
                      <span className="text-white font-bold">{d.high_temp}°C</span>
                    ) : (
                      <span className="text-white/20">—</span>
                    )}
                  </td>
                  <td className="px-6 py-3.5 text-center font-mono">
                    {d.low_temp !== null ? (
                      <span className="text-white/70">{d.low_temp}°C</span>
                    ) : (
                      <span className="text-white/20">—</span>
                    )}
                  </td>
                  <td className="px-6 py-3.5 text-center font-medium">
                    <span className="inline-flex items-center text-xs px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-white/80">
                      {d.conditions}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 text-center">
                    <SeverityBadge severity={d.severity} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
