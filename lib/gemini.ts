import { GoogleGenerativeAI } from "@google/generative-ai";
import { CANONICAL_DISTRICTS, getCanonicalDistrictName } from "./districts";

const apiKey = process.env.GEMINI_API_KEY || "";

// Initialize Gemini Client
const genAI = new GoogleGenerativeAI(apiKey);

export interface WeatherPhase {
  label: string;
  date_range: string;
  description: string;
  temp_range: string;
  conditions: "EXTREME_HEAT" | "HEAT" | "STORM" | "RAIN" | "HUMID" | "NORMAL";
}

export interface WeatherDistrict {
  name: string;
  high_temp: number | null;
  low_temp: number | null;
  conditions: "EXTREME_HEAT" | "HEAT" | "STORM" | "RAIN" | "HUMID" | "NORMAL";
  severity: "EXTREME" | "HIGH" | "MODERATE" | "LOW";
}

export interface ParsedForecast {
  severity: "EXTREME" | "HIGH" | "MODERATE" | "LOW";
  alert_title: string;
  countdown_target: string | null; // ISO 8601 string or null
  phases: WeatherPhase[];
  districts: WeatherDistrict[];
  warnings: string[];
  valid_from: string | null;
  valid_until: string | null;
  show_raw_text: boolean;
}

const SYSTEM_PROMPT = `
You are a weather data parser. Extract structured forecast data from the given Telangana weather forecast text and return ONLY valid JSON matching the schema provided. No explanation, no markdown, no preamble.

Telangana has 33 districts grouped into regions:
- North TG: Nizamabad, Jagtial, Rajanna Sircilla, Kamareddy, Nirmal, Adilabad, Mancherial, Kumuram Bheem
- East TG: Karimnagar, Peddapalli, Jayashankar Bhupalpally, Mulugu, Bhadradri Kothagudem, Khammam, Mahabubabad, Warangal Urban, Warangal Rural, Hanamkonda, Jangaon
- South TG: Nalgonda, Suryapet, Yadadri, Miryalaguda
- West TG: Mahbubnagar, Nagarkurnool, Wanaparthy, Gadwal, Narayanpet
- Central/Hyderabad: Hyderabad, Rangareddy, Medchal-Malkajgiri, Sangareddy, Medak, Vikarabad, Siddipet

When the forecast says "North TG", map it to all districts in that group.
When it says "Hyderabad", only map to Hyderabad district.

Temperature severity rules:
- 45°C+ → EXTREME
- 42-45°C → HIGH  
- 39-42°C → MODERATE
- below 39°C → LOW

For districts not mentioned in the forecast, still include them in the array with null temps and conditions: "NORMAL".

Always include all 33 districts in the output.
`;

const SCHEMA_INSTRUCTION = `
You must return a valid JSON object matching this structure EXACTLY:
{
  "severity": "EXTREME" | "HIGH" | "MODERATE" | "LOW",
  "alert_title": "string — short headline",
  "countdown_target": "ISO 8601 datetime string or null",
  "phases": [
    {
      "label": "string e.g. Till May 31",
      "date_range": "string",
      "description": "string",
      "temp_range": "string e.g. 42-45°C",
      "conditions": "EXTREME_HEAT" | "HEAT" | "STORM" | "RAIN" | "HUMID" | "NORMAL"
    }
  ],
  "districts": [
    {
      "name": "exact district name from canonical list",
      "high_temp": number or null,
      "low_temp": number or null,
      "conditions": "EXTREME_HEAT" | "HEAT" | "STORM" | "RAIN" | "HUMID" | "NORMAL",
      "severity": "EXTREME" | "HIGH" | "MODERATE" | "LOW"
    }
  ],
  "warnings": ["string"],
  "valid_from": "ISO 8601 or null",
  "valid_until": "ISO 8601 or null",
  "show_raw_text": true
}

Use these EXACT district names:
${CANONICAL_DISTRICTS.join(", ")}
`;

export async function parseForecastWithGemini(rawText: string): Promise<ParsedForecast> {
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not defined. Please set this environment variable.");
  }

  const model = genAI.getGenerativeModel({
    model: "gemini-2.0-flash",
    systemInstruction: SYSTEM_PROMPT,
  });

  const prompt = `
Please parse this Telangana weather forecast text:
---
${rawText}
---

${SCHEMA_INSTRUCTION}
`;

  const result = await model.generateContent({
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    generationConfig: {
      responseMimeType: "application/json",
      temperature: 0.1,
    },
  });

  const responseText = result.response.text();
  
  // Clean markdown fencing if any
  let cleanedText = responseText.trim();
  if (cleanedText.startsWith("```")) {
    cleanedText = cleanedText.replace(/^```json\s*/i, "").replace(/```$/, "").trim();
  }

  const parsed = JSON.parse(cleanedText) as ParsedForecast;

  // Post-process the parsed districts to enforce exact 33 canonical district schema alignment
  const normalizedDistricts: WeatherDistrict[] = [];
  const existingMap = new Map<string, WeatherDistrict>();

  // Populate map with parsed districts, mapping names to their canonical forms
  if (Array.isArray(parsed.districts)) {
    for (const d of parsed.districts) {
      if (!d || !d.name) continue;
      const canonicalName = getCanonicalDistrictName(d.name);
      if (canonicalName) {
        existingMap.set(canonicalName, {
          name: canonicalName,
          high_temp: typeof d.high_temp === "number" ? d.high_temp : null,
          low_temp: typeof d.low_temp === "number" ? d.low_temp : null,
          conditions: d.conditions || "NORMAL",
          severity: d.severity || "LOW",
        });
      }
    }
  }

  // Iterate over all 33 canonical districts to guarantee they are all present
  for (const canonicalName of CANONICAL_DISTRICTS) {
    if (existingMap.has(canonicalName)) {
      normalizedDistricts.push(existingMap.get(canonicalName)!);
    } else {
      // Missing district: initialize with default "NORMAL" conditions
      normalizedDistricts.push({
        name: canonicalName,
        high_temp: null,
        low_temp: null,
        conditions: "NORMAL",
        severity: "LOW",
      });
    }
  }

  parsed.districts = normalizedDistricts;

  // Default values check
  if (!parsed.severity) parsed.severity = "LOW";
  if (!parsed.alert_title) parsed.alert_title = "Weather Update";
  if (parsed.show_raw_text === undefined) parsed.show_raw_text = true;
  if (!Array.isArray(parsed.phases)) parsed.phases = [];
  if (!Array.isArray(parsed.warnings)) parsed.warnings = [];

  return parsed;
}
