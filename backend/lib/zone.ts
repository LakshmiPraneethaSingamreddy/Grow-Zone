// USDA hardiness zone: looked up by ZIP code, with an estimate as a backup.

import { fetchJson } from "./http";
import { HARDINESS_ZONE_API_BASE_URL } from "./config";

type PhzResponse = {
  zone: string; // e.g. "5a"
  temperature_range: string;
  coordinates: { lat: string; lon: string };
};

// Returns null when phzmapi.org does not know the ZIP code (it answers 404).
export async function usdaZoneForZip(zip: string) {
  const d = await fetchJson<PhzResponse>(`${HARDINESS_ZONE_API_BASE_URL}${zip}.json`);
  if (!d) return null;
  return { zone: d.zone, lat: Number(d.coordinates.lat), lon: Number(d.coordinates.lon) };
}

// Backup when we have no ZIP: estimate the zone from the average yearly lowest
// temperature in °F. Each half-zone is 5°F wide and zone 1a starts at -60°F.
export function zoneFromMinF(avgAnnualMinF: number): string {
  const i = Math.max(0, Math.min(25, Math.floor((avgAnnualMinF + 60) / 5)));
  return `${Math.floor(i / 2) + 1}${i % 2 === 0 ? "a" : "b"}`;
}