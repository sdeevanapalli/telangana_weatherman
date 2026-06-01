"use client";

import dynamic from "next/dynamic";

const TelanganaMap = dynamic(() => import("@/components/TelanganaMap"), {
  ssr: false,
});

export default TelanganaMap;