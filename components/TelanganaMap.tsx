"use client";

import React, { useState, useEffect } from "react";
import L from "leaflet";
import { MapContainer, TileLayer, GeoJSON } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { getMapColor } from "@/lib/mapColors";
import { getCanonicalDistrictName } from "@/lib/districts";

interface MapDistrictData {
  name: string;
  high_temp: number | null;
  low_temp: number | null;
  conditions: "EXTREME_HEAT" | "HEAT" | "STORM" | "RAIN" | "HUMID" | "NORMAL";
  severity: "EXTREME" | "HIGH" | "MODERATE" | "LOW";
}

interface TelanganaMapProps {
  districtsData: MapDistrictData[];
  interactive?: boolean;
}

export default function TelanganaMap({ districtsData, interactive = true }: TelanganaMapProps) {
  const [geoJsonData, setGeoJsonData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Load geojson file client-side
  useEffect(() => {
    fetch("/telangana.geojson")
      .then((res) => {
        if (!res.ok) {
          throw new Error("Failed to load map boundaries");
        }
        return res.json();
      })
      .then((data) => {
        setGeoJsonData(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("GeoJSON load error:", err);
        setLoading(false);
      });
  }, []);

  // District styler
  const styleFeature = (feature: any) => {
    const districtName = feature.properties.district;
    
    // Match with normalized names
    const districtInfo = districtsData.find(
      (d) => getCanonicalDistrictName(d.name) === getCanonicalDistrictName(districtName)
    );

    const fillColor = getMapColor(
      districtInfo ? districtInfo.severity : null,
      districtInfo ? districtInfo.conditions : null
    );

    return {
      fillColor: fillColor,
      weight: 1.5,
      opacity: 1,
      color: "#1e293b", // slate-800 borders between districts
      fillOpacity: 0.8,
    };
  };

  // Hover animations & Popups
  const onEachFeature = (feature: any, layer: L.Layer) => {
    const districtName = feature.properties.district;
    const districtInfo = districtsData.find(
      (d) => getCanonicalDistrictName(d.name) === getCanonicalDistrictName(districtName)
    );

    const highTempStr = districtInfo && districtInfo.high_temp !== null ? `${districtInfo.high_temp}°C` : "N/A";
    const lowTempStr = districtInfo && districtInfo.low_temp !== null ? `${districtInfo.low_temp}°C` : "N/A";
    const condition = districtInfo ? districtInfo.conditions : "NORMAL";
    const severity = districtInfo ? districtInfo.severity : "LOW";

    const popupContent = `
      <div style="font-family: sans-serif; color: #1e293b; padding: 4px; font-size: 12px; line-height: 1.5;">
        <h4 style="margin: 0 0 6px 0; font-weight: 700; font-size: 13px; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px; color: #0f172a;">
          ${districtName}
        </h4>
        <div style="display: grid; grid-template-columns: auto auto; gap: 4px 12px;">
          <strong>High Temp:</strong> <span>${highTempStr}</span>
          <strong>Low Temp:</strong> <span>${lowTempStr}</span>
          <strong>Condition:</strong> <span style="font-weight: 600;">${condition}</span>
          <strong>Severity:</strong> <span style="font-weight: 600;">${severity}</span>
        </div>
      </div>
    `;

    layer.bindPopup(popupContent, {
      closeButton: false,
      minWidth: 150,
      className: "custom-leaflet-popup",
    });

    if (interactive) {
      layer.on({
        mouseover: (e) => {
          const l = e.target;
          l.setStyle({
            weight: 2.5,
            color: "#ffffff", // white glowing border on hover
            fillOpacity: 0.9,
          });
          if (!L.Browser.ie && !L.Browser.opera && !L.Browser.edge) {
            l.bringToFront();
          }
        },
        mouseout: (e) => {
          const l = e.target;
          l.setStyle(styleFeature(feature));
        },
        click: (e) => {
          e.target.openPopup();
        },
      });
    }
  };

  if (loading) {
    return (
      <div className="w-full h-[400px] flex items-center justify-center bg-slate-950 border border-slate-900 rounded-2xl">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-8 h-8 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs text-white/50 tracking-wider uppercase font-semibold">
            Loading Interactive Boundaries...
          </p>
        </div>
      </div>
    );
  }

  if (!geoJsonData) {
    return (
      <div className="w-full h-[400px] flex items-center justify-center bg-slate-950 border border-slate-900 rounded-2xl text-red-400 text-sm">
        Failed to load map data. Please check connection.
      </div>
    );
  }

  // Centering coordinates for Telangana, India
  const centerLat = 18.05;
  const centerLng = 79.15;

  return (
    <div className="relative w-full h-[450px] md:h-[550px] rounded-2xl overflow-hidden border border-slate-900 bg-slate-950 shadow-inner">
      <MapContainer
        center={[centerLat, centerLng]}
        zoom={7.5}
        scrollWheelZoom={false}
        className="w-full h-full"
        zoomControl={true}
        style={{ background: "#06060c" }}
      >
        <GeoJSON
          data={geoJsonData}
          style={styleFeature}
          onEachFeature={onEachFeature}
          key={JSON.stringify(districtsData)} // Force re-render on data edits (perfect for admin preview)
        />
      </MapContainer>
      
      {/* Map Legend Floating Overlay */}
      <div className="absolute bottom-4 right-4 bg-[#0a0a0f]/90 border border-slate-800 p-3.5 rounded-xl z-[1000] backdrop-blur-md shadow-lg text-[10px] text-white/80 space-y-2">
        <h5 className="font-bold uppercase tracking-wider text-white/60 mb-1 border-b border-slate-800 pb-1">
          Severity Color Codes
        </h5>
        <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 font-mono">
          <div className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#7f0000] border border-black/40" />
            <span>EXTREME</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#d73027] border border-black/40" />
            <span>HIGH</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#f46d43] border border-black/40" />
            <span>MODERATE</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#fee08b] border border-black/40" />
            <span>LOW / HEAT</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#4575b4] border border-black/40" />
            <span>RAIN / STORM</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#74add1] border border-black/40" />
            <span>HUMID</span>
          </div>
          <div className="flex items-center space-x-1.5 col-span-2">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#d3d3d3] border border-black/40" />
            <span>NORMAL / NO DATA</span>
          </div>
        </div>
      </div>
    </div>
  );
}
