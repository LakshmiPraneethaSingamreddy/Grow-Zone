// Frost dates from about 10 years of daily lowest temperatures (Open-Meteo history).

import { fetchJson, UpstreamError } from "./http";
import {
  CLIMATE_ARCHIVE_API_URL,
  CLIMATE_API_COORDINATE_DECIMALS,
  CLIMATE_HISTORY_YEARS,
  CLIMATE_HTTP_TIMEOUT_MS,
  CLIMATE_MIN_DAYS_PER_YEAR,
} from "./config";

export const FREEZE_F = 32; // a day counts as a frost day when the low is 32°F or colder

export type Climate = {
  years: number;
  frostFree: boolean; // fewer than half of the years had a spring or fall freeze
  lastSpringDoy: number | null; // median day of the year of the last spring freeze
  firstFallDoy: number | null; // median day of the year of the first fall freeze
  avgAnnualMinF: number; // average of each year's single coldest day
};

function median(nums: number[]): number {
  const s = [...nums].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

function dayOfYear(iso: string): number {
  const [y, m, d] = iso.split("-").map(Number);
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 0)) / 86400000);
}

// Day number in a year -> "YYYY-MM-DD". Day 1 is January 1.
export function doyToIso(year: number, doy: number): string {
  return new Date(Date.UTC(year, 0, doy)).toISOString().slice(0, 10);
}

// days: "YYYY-MM-DD" in order. minsF: the day's lowest temperature in °F.
export function summarizeClimate(days: string[], minsF: (number | null)[]): Climate {
  const perYear = new Map<number, { lastSpring: number | null; firstFall: number | null; min: number; n: number }>();

  days.forEach((day, i) => {
    const t = minsF[i];
    if (t == null) return;
    const year = Number(day.slice(0, 4));
    const month = Number(day.slice(5, 7));
    let y = perYear.get(year);
    if (!y) {
      y = { lastSpring: null, firstFall: null, min: t, n: 0 };
      perYear.set(year, y);
    }
    y.n++;
    y.min = Math.min(y.min, t);
    if (t <= FREEZE_F) {
      const doy = dayOfYear(day);
      if (month <= 6) y.lastSpring = doy; // days arrive in order, so the latest one wins
      else if (y.firstFall === null) y.firstFall = doy; // the first one wins
    }
  });

  const full = [...perYear.values()].filter((y) => y.n >= CLIMATE_MIN_DAYS_PER_YEAR); // ignore partial years
  if (full.length === 0) throw new UpstreamError("Not enough temperature history");

  const springs = full.map((y) => y.lastSpring).filter((v): v is number => v !== null);
  const falls = full.map((y) => y.firstFall).filter((v): v is number => v !== null);
  const frostFree = springs.length < full.length / 2 || falls.length < full.length / 2;

  return {
    years: full.length,
    frostFree,
    lastSpringDoy: frostFree ? null : Math.round(median(springs)),
    firstFallDoy: frostFree ? null : Math.round(median(falls)),
    avgAnnualMinF: full.reduce((sum, y) => sum + y.min, 0) / full.length,
  };
}

// Downloads the last 10 full years of daily lows for a spot and summarizes them.
export async function loadClimate(lat: number, lon: number): Promise<Climate> {
  const endYear = new Date().getUTCFullYear() - 1;
  const startYear = endYear - (CLIMATE_HISTORY_YEARS - 1);
  const url =
    CLIMATE_ARCHIVE_API_URL +
    `?latitude=${lat.toFixed(CLIMATE_API_COORDINATE_DECIMALS)}&longitude=${lon.toFixed(CLIMATE_API_COORDINATE_DECIMALS)}` +
    `&start_date=${startYear}-01-01&end_date=${endYear}-12-31` +
    "&daily=temperature_2m_min&temperature_unit=fahrenheit&timezone=auto";
  const d = await fetchJson<{ daily?: { time: string[]; temperature_2m_min: (number | null)[] } }>(
    url,
    CLIMATE_HTTP_TIMEOUT_MS,
  );
  if (!d?.daily) throw new UpstreamError("No temperature history for that location");
  return summarizeClimate(d.daily.time, d.daily.temperature_2m_min);
}