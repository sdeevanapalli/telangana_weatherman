// Canonical list of all 33 Telangana districts matching the GeoJSON naming exactly
export const CANONICAL_DISTRICTS = [
  "Adilabad",
  "Bhadradri Kothagudem",
  "Hyderabad",
  "Jagtial",
  "Jangaon",
  "Jayashankar Bhupalapally",
  "Jogulamba Gadwal",
  "Kamareddy",
  "Karimnagar",
  "Khammam",
  "Komaram Bheem",
  "Mahabubabad",
  "Mahabubnagar",
  "Mancherial",
  "Medak",
  "Medchal Malkajgiri",
  "Mulugu",
  "Nagarkurnool",
  "Nalgonda",
  "Narayanpet",
  "Nirmal",
  "Nizamabad",
  "Peddapalli",
  "Rajanna Sircilla",
  "Ranga Reddy",
  "Sangareddy",
  "Siddipet",
  "Suryapet",
  "Vikarabad",
  "Wanaparthy",
  "Warangal Rural",
  "Warangal Urban",
  "Yadadri Bhuvanagiri"
] as const;

export type CanonicalDistrict = typeof CANONICAL_DISTRICTS[number];

// Regional groupings as specified in the prompt
export const REGION_GROUPS = {
  "North TG": [
    "Nizamabad",
    "Jagtial",
    "Rajanna Sircilla",
    "Kamareddy",
    "Nirmal",
    "Adilabad",
    "Mancherial",
    "Komaram Bheem"
  ],
  "East TG": [
    "Karimnagar",
    "Peddapalli",
    "Jayashankar Bhupalapally",
    "Mulugu",
    "Bhadradri Kothagudem",
    "Khammam",
    "Mahabubabad",
    "Warangal Urban",
    "Warangal Rural",
    "Jangaon"
  ],
  "South TG": [
    "Nalgonda",
    "Suryapet",
    "Yadadri Bhuvanagiri"
  ],
  "West TG": [
    "Mahabubnagar",
    "Nagarkurnool",
    "Wanaparthy",
    "Jogulamba Gadwal",
    "Narayanpet"
  ],
  "Central/Hyderabad": [
    "Hyderabad",
    "Ranga Reddy",
    "Medchal Malkajgiri",
    "Sangareddy",
    "Medak",
    "Vikarabad",
    "Siddipet"
  ]
};

// Maps any input district string to our 33 canonical district names
export function getCanonicalDistrictName(rawName: string): CanonicalDistrict | null {
  if (!rawName) return null;

  const normalized = rawName
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]/g, ""); // strip spaces, hyphens, punctuation

  // Check direct matches first
  for (const district of CANONICAL_DISTRICTS) {
    const canonicalNormalized = district.toLowerCase().replace(/[^a-z0-9]/g, "");
    if (normalized === canonicalNormalized) {
      return district;
    }
  }

  // Synonym / alternate names mapping
  const synonyms: Record<string, CanonicalDistrict> = {
    // North TG
    "kumurambheem": "Komaram Bheem",
    "komarambheem": "Komaram Bheem",
    "kumurambheemasifabad": "Komaram Bheem",
    "komarambheemasifabad": "Komaram Bheem",
    "asifabad": "Komaram Bheem",
    
    // East TG
    "jayashankarbhupalpally": "Jayashankar Bhupalapally",
    "bhupalpally": "Jayashankar Bhupalapally",
    "bhupalapally": "Jayashankar Bhupalapally",
    "bhadradri": "Bhadradri Kothagudem",
    "kothagudem": "Bhadradri Kothagudem",
    "hanamkonda": "Warangal Urban", // Hanamkonda was Warangal Urban
    "warangal": "Warangal Urban", // Fallback Warangal to Warangal Urban
    
    // South TG
    "yadadri": "Yadadri Bhuvanagiri",
    "bhuvanagiri": "Yadadri Bhuvanagiri",
    "yadadribhongir": "Yadadri Bhuvanagiri",
    "bhongir": "Yadadri Bhuvanagiri",
    "miryalaguda": "Nalgonda", // Map Miryalaguda town/division to Nalgonda district
    
    // West TG
    "gadwal": "Jogulamba Gadwal",
    "jogulamba": "Jogulamba Gadwal",
    
    // Central
    "rangareddy": "Ranga Reddy",
    "medchal": "Medchal Malkajgiri",
    "malkajgiri": "Medchal Malkajgiri",
    "medchalmalkajgiri": "Medchal Malkajgiri"
  };

  return synonyms[normalized] || null;
}

// Maps regional tokens to our canonical list (useful for parsing "North TG" etc.)
export function getDistrictsForRegion(regionName: string): CanonicalDistrict[] {
  const normalized = regionName.toLowerCase().trim().replace(/[^a-z0-9]/g, "");
  
  if (normalized === "northtg" || normalized === "northtelangana") {
    return REGION_GROUPS["North TG"] as CanonicalDistrict[];
  }
  if (normalized === "easttg" || normalized === "easttelangana") {
    return REGION_GROUPS["East TG"] as CanonicalDistrict[];
  }
  if (normalized === "southtg" || normalized === "southtelangana") {
    return REGION_GROUPS["South TG"] as CanonicalDistrict[];
  }
  if (normalized === "westtg" || normalized === "westtelangana") {
    return REGION_GROUPS["West TG"] as CanonicalDistrict[];
  }
  if (normalized === "central" || normalized === "hyderabadregion" || normalized === "centralhyderabad") {
    return REGION_GROUPS["Central/Hyderabad"] as CanonicalDistrict[];
  }
  
  return [];
}
