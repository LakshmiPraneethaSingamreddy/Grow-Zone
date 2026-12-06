// Finds a US place by ZIP code or name using Open-Meteo's free geocoding service.

import { fetchJson } from "./http";
import { stateAbbr } from "./states";
import { GEOCODING_RESULT_LIMIT, OPEN_METEO_GEOCODING_URL, ZIP_LOOKUP_API_BASE_URL } from "./config";

type OpenMeteoResult = {
  id: number;
  name: string;
  admin1?: string; // the state's full name, e.g. "Minnesota"
  admin2?: string; // county or other second-level administrative area
  latitude: number;
  longitude: number;
  postcodes?: string[];
};

export type PlaceSuggestion = {
  id: number;
  city: string;
  state: string;
  county?: string;
  lat: number;
  lon: number;
  zip?: string;
};

export type Place = {
  city: string;
  state: string; // 2-letter code
  lat: number;
  lon: number;
  zip?: string; // first ZIP code the service lists for the place
};

async function geocodingResults(name: string): Promise<OpenMeteoResult[]> {
  const url =
    `${OPEN_METEO_GEOCODING_URL}?name=${encodeURIComponent(name)}&count=${GEOCODING_RESULT_LIMIT}&countryCode=US&language=en&format=json`;
  const data = await fetchJson<{ results?: OpenMeteoResult[] }>(url);
  return data?.results ?? [];
}

export async function geocode(name: string, stateFilter?: string): Promise<Place | null> {
  for (const r of await geocodingResults(name)) {
    const state = r.admin1 ? stateAbbr(r.admin1) : undefined;
    if (!state) continue;
    if (stateFilter && state !== stateFilter) continue;
    return { city: r.name, state, lat: r.latitude, lon: r.longitude, zip: r.postcodes?.[0] };
  }
  return null;
}

export async function suggestPlaces(query: string): Promise<PlaceSuggestion[]> {
  const seen = new Set<number>();
  const suggestions: PlaceSuggestion[] = [];
  for (const result of await geocodingResults(query)) {
    const state = result.admin1 ? stateAbbr(result.admin1) : undefined;
    if (!state || seen.has(result.id)) continue;
    seen.add(result.id);
    suggestions.push({
      id: result.id,
      city: result.name,
      state,
      county: result.admin2,
      lat: result.latitude,
      lon: result.longitude,
      zip: result.postcodes?.[0],
    });
  }
  return suggestions;
}

// ZIP lookup. Open-Meteo does not know every ZIP code, so ask it first and fall back
// to Zippopotam.us (free, built on GeoNames data) when it comes back empty.
type ZippoResponse = {
  places?: {
    "place name": string;
    "state abbreviation": string;
    latitude: string;
    longitude: string;
  }[];
};

export async function geocodeZip(zip: string): Promise<Place | null> {
  const viaOpenMeteo = await geocode(zip);
  if (viaOpenMeteo) return { ...viaOpenMeteo, zip };

  const data = await fetchJson<ZippoResponse>(`${ZIP_LOOKUP_API_BASE_URL}${zip}`);
  const p = data?.places?.[0];
  if (!p) return null;
  const lat = Number(p.latitude);
  const lon = Number(p.longitude);
  if (!p["state abbreviation"] || Number.isNaN(lat) || Number.isNaN(lon)) return null;
  return { city: p["place name"], state: p["state abbreviation"], lat, lon, zip };
}
