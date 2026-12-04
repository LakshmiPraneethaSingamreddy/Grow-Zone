// Finds a US place by ZIP code or name using Open-Meteo's free geocoding service.

import { fetchJson } from "./http";
import { stateAbbr } from "./states";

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
    "https://geocoding-api.open-meteo.com/v1/search" +
    `?name=${encodeURIComponent(name)}&count=10&countryCode=US&language=en&format=json`;
  const data = await fetchJson<{ results?: OpenMeteoResult[] }>(url);

  for (const r of data?.results ?? []) {
    const state = r.admin1 ? stateAbbr(r.admin1) : undefined;
    if (!state) continue;
    if (stateFilter && state !== stateFilter) continue;
    return { city: r.name, state, lat: r.latitude, lon: r.longitude, zip: r.postcodes?.[0] };
  }
  return null;
}