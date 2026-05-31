import Groq from "groq-sdk";
import { CANONICAL_DISTRICTS, getCanonicalDistrictName } from "./districts";

const apiKey = process.env.GROQ_API_KEY || "";

const groq = new Groq({ apiKey });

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
  countdown_target: string | null;
  phases: WeatherPhase[];
  districts: WeatherDistrict[];
  warnings: string[];
  valid_from: string | null;
  valid_until: string | null;
  show_raw_text: boolean;
}

const SYSTEM_PROMPT = `You are a JSON-only weather data parser. You must return ONLY a single valid JSON object. No explanation. No markdown. No extra keys. The root object must have exactly these keys: severity, alert_title, countdown_target, phases, districts, warnings, valid_from, valid_until, show_raw_text.

Each district in the districts array must have exactly these keys: name, high_temp, low_temp, conditions, severity.
- name: string (exact canonical name)
- high_temp: number or null
- low_temp: number or null
- conditions: one of "EXTREME_HEAT", "HEAT", "STORM", "RAIN", "HUMID", "NORMAL"
- severity: one of "EXTREME", "HIGH", "MODERATE", "LOW"

Telangana regions:
- North TG: Nizamabad, Jagtial, Rajanna Sircilla, Kamareddy, Nirmal, Adilabad, Mancherial, Kumuram Bheem
- East TG: Karimnagar, Peddapalli, Jayashankar Bhupalpally, Mulugu, Bhadradri Kothagudem, Khammam, Mahabubabad, Warangal Urban, Warangal Rural, Hanamkonda, Jangaon
- South TG: Nalgonda, Suryapet, Yadadri, Miryalaguda
- West TG: Mahbubnagar, Nagarkurnool, Wanaparthy, Gadwal, Narayanpet
- Central/Hyderabad: Hyderabad, Rangareddy, Medchal-Malkajgiri, Sangareddy, Medak, Vikarabad, Siddipet

When forecast says "North TG", map to all districts in that group. "Hyderabad" = only Hyderabad district.
Temperature severity: 45°C+ = EXTREME, 42-45°C = HIGH, 39-42°C = MODERATE, below 39°C = LOW
Always include all 33 districts. Use these exact names: ${CANONICAL_DISTRICTS.join(", ")}`;

export async function parseForecastWithGemini(rawText: string): Promise<ParsedForecast> {
  if (!apiKey) {
    throw new Error("GROQ_API_KEY is not defined.");
  }

  const completion = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    temperature: 0.1,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      {
        role: "user",
        content: `Parse this forecast. Return ONLY a JSON object with keys: severity, alert_title, countdown_target, phases, districts, warnings, valid_from, valid_until, show_raw_text.

Forecast text:
${rawText}

Example of required structure:
{
  "severity": "EXTREME",
  "alert_title": "Severe Heatwave Alert",
  "countdown_target": null,
  "phases": [{"label": "Till May 31", "date_range": "May 29-31", "description": "Extreme heat across North and East TG", "temp_range": "43-46°C", "conditions": "EXTREME_HEAT"}],
  "districts": [{"name": "Hyderabad", "high_temp": 42, "low_temp": null, "conditions": "HEAT", "severity": "HIGH"}],
  "warnings": ["Heatstroke risk"],
  "valid_from": null,
  "valid_until": null,
  "show_raw_text": true
}`,
      },
    ],
  });

  const responseText = completion.choices[0]?.message?.content || "";

  let cleanedText = responseText.trim();
  if (cleanedText.startsWith("```")) {
      cleanedText = cleanedText.replace(/^```json\s*/i, "").replace(/```$/, "").trim();
  }

  const parsed = JSON.parse(cleanedText) as ParsedForecast;

  // Normalize districts to enforce all 33
  const normalizedDistricts: WeatherDistrict[] = [];
  const existingMap = new Map<string, WeatherDistrict>();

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

  for (const canonicalName of CANONICAL_DISTRICTS) {
    if (existingMap.has(canonicalName)) {
      normalizedDistricts.push(existingMap.get(canonicalName)!);
    } else {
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

  if (!parsed.severity) parsed.severity = "LOW";
  if (!parsed.alert_title) parsed.alert_title = "Weather Update";
  if (parsed.show_raw_text === undefined) parsed.show_raw_text = true;
  if (!Array.isArray(parsed.phases)) parsed.phases = [];
  if (!Array.isArray(parsed.warnings)) parsed.warnings = [];

  return parsed;
}