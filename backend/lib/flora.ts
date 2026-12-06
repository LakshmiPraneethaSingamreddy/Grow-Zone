// Native plants for a state, from the Flora API (floraapi.com).
// The search says WHICH plants are native to the state and suit the zone; a second
// call per plant adds its type, bloom months and description. The route caches the
// result, so a state and zone is only fetched once.

import { UpstreamError } from "./http";

const BASE = "https://api.floraapi.com";

export type NativePlant = {
  id: string;
  name: string;
  scientificName: string;
  category: "native";
  type: "wildflower" | "shrub" | "tree" | "grass";
  bloomSeason: string;
  notes: string;
};

type SearchHit = {
  scientific_name: string;
  common_names?: string[];
  nativity?: string;
  usda_symbol?: string;
  taxonomic_rank?: string;
  invasive_alert?: boolean;
};

type SearchPage = { results?: SearchHit[]; total_count?: number };

type Detail = SearchHit & {
  description?: string | null;
  bloom_months?: string[];
  flowering_seasons?: string[];
  plant_habits?: string[];
  hardiness_zone_min?: string | null;
  hardiness_zone_max?: string | null;
};

async function flora<T>(path: string, params: Record<string, string | number | boolean>): Promise<T | null> {
  const key = process.env.FLORA_API_KEY;
  if (!key) throw new UpstreamError("FLORA_API_KEY is not set");
  const url = new URL(path, BASE);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, String(v));
  let res: Response;
  try {
    res = await fetch(url, {
      headers: { Authorization: `Bearer ${key}`, "User-Agent": "growzone-hackathon" },
      signal: AbortSignal.timeout(20000),
      cache: "no-store",
    });
  } catch {
    throw new UpstreamError("Could not reach floraapi.com");
  }
  if (res.status === 404) return null;
  if (!res.ok) throw new UpstreamError(`floraapi.com answered ${res.status}`);
  return (await res.json()) as T;
}

// "5a" -> 5, "5b" -> 5.5, so zones can be compared as numbers.
export function zoneValue(z: string | null | undefined): number | null {
  const m = /^(\d{1,2})([ab])?$/i.exec((z ?? "").trim());
  if (!m) return null;
  return Number(m[1]) + (m[2]?.toLowerCase() === "b" ? 0.5 : 0);
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export function bloomText(months: string[] | undefined, seasons: string[] | undefined): string {
  const idx = (months ?? []).map((m) => MONTHS.indexOf(m)).filter((i) => i >= 0).sort((a, b) => a - b);
  if (idx.length === 1) return MONTHS[idx[0]];
  if (idx.length > 1) return `${MONTHS[idx[0]]} to ${MONTHS[idx[idx.length - 1]]}`;
  if (seasons && seasons.length > 0) return seasons[0];
  return "Varies";
}

export function plantType(habits: string[] | undefined): NativePlant["type"] {
  const h = (habits ?? []).join(" ").toLowerCase();
  if (/tree/.test(h)) return "tree";
  if (/shrub/.test(h)) return "shrub";
  if (/graminoid|grass|sedge|rush/.test(h)) return "grass";
  return "wildflower";
}

// Whole numbers of results are too many to show, so take species spread evenly across the list.
export function spread<T>(items: T[], count: number): T[] {
  if (items.length <= count) return items;
  const out: T[] = [];
  for (let i = 0; i < count; i++) out.push(items[Math.floor((i * items.length) / count)]);
  return out;
}

function firstSentence(text: string): string {
  const t = text.trim();
  const m = /^(.+?[.!?])(\s|$)/.exec(t);
  return (m ? m[1] : t).slice(0, 220);
}

export async function nativesFor(state: string, zone: string): Promise<NativePlant[]> {
  // The same query that worked in testing: the state's natives, nothing extra.
  // Flora lists plants alphabetically, so one page only ever shows the start of the alphabet.
  // Take small pages from four different points in the list to get a real mix.
  const PAGE = 8;
  const first = await flora<SearchPage>("/v1/search", { state, native: true, limit: PAGE, offset: 0 });
  const total = first?.total_count ?? 0;
  const pages: (SearchPage | null)[] = [first];
  if (total > PAGE * 4) {
    const span = total - PAGE;
    const offsets = [0.3, 0.6, 0.85].map((f) => Math.floor(span * f));
    pages.push(
      ...(await Promise.all(
        offsets.map((offset) =>
          flora<SearchPage>("/v1/search", { state, native: true, limit: PAGE, offset }).catch(() => null),
        ),
      )),
    );
  }
  const seen = new Set<string>();
  const results = pages
    .flatMap((pg) => pg?.results ?? [])
    .filter((r) => (r.usda_symbol && !seen.has(r.usda_symbol) ? (seen.add(r.usda_symbol), true) : false));

  // Keep real species only. Check the "Native" label ourselves, whatever the filter did.
  const candidates = results.filter(
    (r) =>
      r.taxonomic_rank === "species" &&
      r.nativity === "Native" &&
      (r.common_names?.length ?? 0) > 0 &&
      r.usda_symbol &&
      !r.invasive_alert,
  );

  const picked = spread(candidates, 14);
  const zoneNum = zoneValue(zone);
  const details = await Promise.all(
    picked.map((p) => flora<Detail>(`/v1/species/${encodeURIComponent(p.usda_symbol!)}`, {}).catch(() => null)),
  );

  const toPlant = (d: Detail): NativePlant => {
    const range = d.hardiness_zone_min && d.hardiness_zone_max ? ` Hardy in zones ${d.hardiness_zone_min} to ${d.hardiness_zone_max}.` : "";
    return {
      id: `native-${d.usda_symbol!.toLowerCase()}`,
      name: d.common_names?.[0] ?? d.scientific_name,
      scientificName: d.scientific_name,
      category: "native",
      type: plantType(d.plant_habits),
      bloomSeason: bloomText(d.bloom_months, d.flowering_seasons),
      notes: `${d.description ? firstSentence(d.description) : `Native to ${state}.`}${range}`,
    };
  };

  // Prefer plants whose listed hardiness range includes the user's zone.
  const inZone: NativePlant[] = [];
  const others: NativePlant[] = [];
  for (const d of details) {
    if (!d || !d.usda_symbol) continue;
    const lo = zoneValue(d.hardiness_zone_min);
    const hi = zoneValue(d.hardiness_zone_max);
    const outside = zoneNum !== null && lo !== null && hi !== null && (zoneNum < lo || zoneNum > hi);
    (outside ? others : inZone).push(toPlant(d));
  }
  // If too few match the zone, top up with other natives of the state so the tab is never empty.
  return [...inZone, ...(inZone.length < 6 ? others : [])].slice(0, 12);
}