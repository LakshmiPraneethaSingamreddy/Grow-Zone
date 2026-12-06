// Finds a US place by ZIP code or name using Open-Meteo's free geocoding service.

import { fetchJson } from "./http";
import { stateAbbr } from "./states";
import { GEOCODING_RESULT_LIMIT, OPEN_METEO_GEOCODING_URL, ZIP_LOOKUP_API_BASE_URL } from "./config";

type OpenMeteoResult = {
  name: string;
  admin1?: string; // the state's full name, e.g. "Minnesota"
  latitude: number;
  longitude: number;
  postcodes?: string[];
};

export type Place = {
  city: string;
  state: string; // 2-letter code
  lat: number;
  lon: number;
  zip?: string; // first ZIP code the service lists for the place
};

export async function geocode(name: string, stateFilter?: string): Promise<Place | null> {
  const url =
    `${OPEN_METEO_GEOCODING_URL}?name=${encodeURIComponent(name)}&count=${GEOCODING_RESULT_LIMIT}&countryCode=US&language=en&format=json`;
  const data = await fetchJson<{ results?: OpenMeteoResult[] }>(url);

  for (const r of data?.results ?? []) {
    const state = r.admin1 ? stateAbbr(r.admin1) : undefined;
    if (!state) continue;
    if (stateFilter && state !== stateFilter) continue;
    return { city: r.name, state, lat: r.latitude, lon: r.longitude, zip: r.postcodes?.[0] };
  }
  return null;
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
