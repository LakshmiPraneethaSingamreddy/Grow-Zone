// Picks the plants that suit a place and works out when to plant each one.
// Input: the crop table plus the place's zone and frost dates. Output: the "plants"
// list the frontend shows. Nothing here talks to the network.

export type Window = { from: number; to: number };

export type Crop = {
  id: string;
  name: string;
  scientificName: string;
  category: "vegetable" | "fruit" | "herb" | "tree" | "flower";
  lifecycle: "annual" | "perennial";
  season?: "cool" | "warm"; // annuals only
  minZone?: number; // hardiness range. Required for perennials, optional for annuals
  maxZone?: number;
  springPlant?: Window; // weeks from the last spring frost (negative = before)
  fallPlant?: Window; // weeks from the first fall frost (negative = before)
  frostFreePlant?: Window; // calendar months 1 to 12, used where it never freezes (can wrap, e.g. 10 to 2)
  daysToHarvest: number | null;
  yearsToFirstHarvest: number | null;
  notes: string;
  source: string;
  verified: boolean;
};

export type Plant = {
  id: string;
  name: string;
  scientificName: string;
  category: Crop["category"];
  plantingWindow: string;
  plantingStart: string;
  plantingEnd: string;
  daysToHarvest: number | null;
  yearsToFirstHarvest: number | null;
  plantNow: boolean;
  notes: string;
};

export type PlanContext = {
  zone: string; // "5a"
  frost: { lastSpring: string | null; firstFall: string | null; growingSeasonDays: number; frostFree: boolean };
  today: Date;
};

const DAY = 86400000;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const utc = (y: number, m: number, d: number) => new Date(Date.UTC(y, m, d));
const addDays = (d: Date, n: number) => new Date(d.getTime() + n * DAY);
const isoDate = (d: Date) => d.toISOString().slice(0, 10);
const parseIso = (s: string) => new Date(`${s}T00:00:00Z`);
const shiftYear = (d: Date, n: number) => utc(d.getUTCFullYear() + n, d.getUTCMonth(), d.getUTCDate());

const wk = (n: number) => `${n} ${n === 1 ? "week" : "weeks"}`;

// 1 to 3 weeks after last frost / 4 weeks before ... and so on, in plain words.
function weeksText(w: Window, ref: string): string {
  const { from, to } = w;
  if (from === to) return from === 0 ? `At ${ref}` : `${wk(Math.abs(from))} ${from < 0 ? "before" : "after"} ${ref}`;
  if (to <= 0) return from < 0 && to === 0 ? `Up to ${wk(-from)} before ${ref}` : `${-to}–${wk(-from)} before ${ref}`;
  if (from < 0) return `${wk(-from)} before to ${wk(to)} after ${ref}`;
  if (from === 0) return `Up to ${wk(to)} after ${ref}`;
  return `${from}–${wk(to)} after ${ref}`;
}

type Win = { start: Date; end: Date; label: string };

function windowsFor(crop: Crop, ctx: PlanContext): Win[] {
  const out: Win[] = [];
  const year = ctx.today.getUTCFullYear();

  if (ctx.frost.frostFree) {
    const w = crop.frostFreePlant;
    if (!w) return out;
    for (const k of [-1, 0, 1]) {
      const y = year + k;
      out.push({
        start: utc(y, w.from - 1, 1),
        end: utc(w.to >= w.from ? y : y + 1, w.to, 0), // last day of month "to"
        label: w.from === w.to ? MONTHS[w.from - 1] : `${MONTHS[w.from - 1]}–${MONTHS[w.to - 1]}`,
      });
    }
    return out;
  }

  const last = ctx.frost.lastSpring ? parseIso(ctx.frost.lastSpring) : null;
  const first = ctx.frost.firstFall ? parseIso(ctx.frost.firstFall) : null;
  for (const k of [-1, 0, 1]) {
    if (crop.springPlant && last) {
      const base = shiftYear(last, k);
      out.push({
        start: addDays(base, crop.springPlant.from * 7),
        end: addDays(base, crop.springPlant.to * 7),
        label: `Spring: ${weeksText(crop.springPlant, "last frost")}`,
      });
    }
    if (crop.fallPlant && first) {
      const base = shiftYear(first, k);
      out.push({
        start: addDays(base, crop.fallPlant.from * 7),
        end: addDays(base, crop.fallPlant.to * 7),
        label: `Fall: ${weeksText(crop.fallPlant, "first fall frost")}`,
      });
    }
  }
  return out;
}

function eligible(crop: Crop, ctx: PlanContext): boolean {
  const z = parseInt(ctx.zone, 10); // "5a" -> 5
  if (Number.isNaN(z)) return false;
  if (crop.minZone != null && z < crop.minZone) return false;
  if (crop.maxZone != null && z > crop.maxZone) return false;
  if (ctx.frost.frostFree) return Boolean(crop.frostFreePlant);
  if (!crop.springPlant && !crop.fallPlant) return false;
  // A warm-season crop needs a frost-free stretch at least as long as its time to harvest.
  if (crop.lifecycle === "annual" && crop.season === "warm" && crop.daysToHarvest != null) {
    if (ctx.frost.growingSeasonDays < crop.daysToHarvest) return false;
  }
  return true;
}

export function recommend(crops: Crop[], ctx: PlanContext): Plant[] {
  const today = utc(ctx.today.getUTCFullYear(), ctx.today.getUTCMonth(), ctx.today.getUTCDate());
  const plants: (Plant & { startMs: number })[] = [];

  for (const crop of crops) {
    if (!eligible(crop, ctx)) continue;
    // The window we are in now, or the next one to open.
    const next = windowsFor(crop, ctx)
      .filter((w) => w.end >= today)
      .sort((a, b) => a.start.getTime() - b.start.getTime())[0];
    if (!next) continue;

    plants.push({
      id: crop.id,
      name: crop.name,
      scientificName: crop.scientificName,
      category: crop.category,
      plantingWindow: next.label,
      plantingStart: isoDate(next.start),
      plantingEnd: isoDate(next.end),
      daysToHarvest: crop.daysToHarvest,
      yearsToFirstHarvest: crop.yearsToFirstHarvest,
      plantNow: next.start <= today,
      notes: crop.notes,
      startMs: next.start.getTime(),
    });
  }

  // Things to plant now come first, then whatever opens soonest.
  plants.sort((a, b) => Number(b.plantNow) - Number(a.plantNow) || a.startMs - b.startMs);
  return plants.map(({ startMs, ...plant }) => plant);
}