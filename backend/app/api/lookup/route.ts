import { parseQuery } from "@/lib/query";
import { geocode, geocodeZip, type Place } from "@/lib/geocode";
import { usdaZoneForZip, zoneFromMinF } from "@/lib/zone";
import { doyToIso } from "@/lib/frost";
import { getClimate } from "@/lib/climateCache";
import { UpstreamError } from "@/lib/http";
import { recommend, type Crop } from "@/lib/plan";
import { SESSION_RE, saveSearch } from "@/lib/history";
import { MAX_QUERY_LENGTH } from "@/lib/config";
import { stateAbbr } from "@/lib/states";
import cropData from "@/data/crops.json";

const crops = cropData as unknown as Crop[];

export const dynamic = "force-dynamic";

const fail = (status: number, error: string) => Response.json({ error }, { status });
const round4 = (n: number) => Math.round(n * 1e4) / 1e4;

const NOT_US = "Please enter a US location. GrowZone covers the United States only.";
const NOT_FOUND = "We couldn't find that place. Try a US ZIP code or a city like Boulder, CO.";

function selectedPlaceFrom(value: string | null): Place | null {
  if (!value) return null;
  try {
    const candidate = JSON.parse(value) as Record<string, unknown>;
    const state = typeof candidate.state === "string" ? stateAbbr(candidate.state) : undefined;
    const zip = candidate.zip === undefined ? "" : candidate.zip;
    if (
      typeof candidate.city !== "string" ||
      !candidate.city.trim() ||
      candidate.city.length > MAX_QUERY_LENGTH ||
      !state ||
      typeof candidate.lat !== "number" ||
      !Number.isFinite(candidate.lat) ||
      candidate.lat < -90 ||
      candidate.lat > 90 ||
      typeof candidate.lon !== "number" ||
      !Number.isFinite(candidate.lon) ||
      candidate.lon < -180 ||
      candidate.lon > 180 ||
      typeof zip !== "string" ||
      (zip !== "" && !/^\d{5}(?:-\d{4})?$/.test(zip))
    ) {
      return null;
    }
    return {
      city: candidate.city.trim(),
      state,
      lat: candidate.lat,
      lon: candidate.lon,
      zip: zip || undefined,
    };
  } catch {
    return null;
  }
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const q = params.get("q") ?? "";
  const selectedPlaceParam = params.get("place");
  const selectedPlace = selectedPlaceFrom(selectedPlaceParam);
  if (selectedPlaceParam && !selectedPlace) return fail(400, "Enter a valid selected location");
  if (q.trim().length > MAX_QUERY_LENGTH) return fail(400, "Enter a valid US ZIP code or city");
  const parsed = selectedPlace ? null : parseQuery(q);
  if (parsed?.kind === "invalid") return fail(400, "Enter a valid US ZIP code or city");
  if (parsed?.kind === "not_us") return fail(404, NOT_US);

  try {
    let zip = "";
    let city: string;
    let state: string;
    let lat: number;
    let lon: number;
    let usdaZone: string | null = null;

    if (selectedPlace) {
      city = selectedPlace.city;
      state = selectedPlace.state;
      lat = selectedPlace.lat;
      lon = selectedPlace.lon;
      zip = selectedPlace.zip ?? "";
    } else if (parsed?.kind === "zip") {
      // Ask both services at the same time.
      const [zoneInfo, place] = await Promise.all([usdaZoneForZip(parsed.zip), geocodeZip(parsed.zip)]);
      if (!place) return fail(404, NOT_FOUND);
      zip = parsed.zip;
      city = place.city;
      state = place.state;
      usdaZone = zoneInfo?.zone ?? null;
      // The ZIP's own coordinates are a little more exact than the city centre.
      lat = zoneInfo?.lat ?? place.lat;
      lon = zoneInfo?.lon ?? place.lon;
    } else if (parsed?.kind === "place") {
      const place = await geocode(parsed.name, parsed.state);
      if (!place) return fail(404, NOT_FOUND);
      city = place.city;
      state = place.state;
      lat = place.lat;
      lon = place.lon;
      zip = place.zip ?? "";
    } else {
      return fail(400, "Enter a valid US ZIP code or city");
    }

    // For a city search the zone lookup and the history download do not depend on
    // each other, so run them at the same time.
    const needZone = (selectedPlace !== null || parsed?.kind === "place") && zip !== "";
    const [zoneForCity, climate] = await Promise.all([
      needZone ? usdaZoneForZip(zip) : Promise.resolve(null),
      getClimate(lat, lon),
    ]);
    if (zoneForCity) usdaZone = zoneForCity.zone;
    const year = new Date().getUTCFullYear();
    const lastSpring = climate.lastSpringDoy ? doyToIso(year, climate.lastSpringDoy) : null;
    const firstFall = climate.firstFallDoy ? doyToIso(year, climate.firstFallDoy) : null;
    const growingSeasonDays =
      climate.lastSpringDoy && climate.firstFallDoy ? climate.firstFallDoy - climate.lastSpringDoy : 365;

    const zone = usdaZone ?? zoneFromMinF(climate.avgAnnualMinF);
    const frost = { lastSpring, firstFall, growingSeasonDays, frostFree: climate.frostFree };

    // Remember this search for the visitor's history. Only when the browser sends a
    // session id, and a database hiccup must never break the lookup itself.
    const sessionId = new URL(request.url).searchParams.get("sessionId") ?? "";
    if (SESSION_RE.test(sessionId)) {
      try {
        await saveSearch({
          sessionId,
          query: q.trim().slice(0, MAX_QUERY_LENGTH),
          city,
          state,
          zip,
          lat,
          lon,
          zone,
        });
      } catch (e) {
        console.error("saving search failed:", e);
      }
    }

    return Response.json({
      location: { zip, city, state, lat: round4(lat), lon: round4(lon) },
      zone,
      zoneSource: usdaZone ? "usda" : "estimated",
      frost,
      plants: recommend(crops, { zone, frost, today: new Date() }),
    });
  } catch (e) {
    console.error("lookup failed:", e);
    if (e instanceof UpstreamError) return fail(502, "The garden data service is temporarily unavailable");
    return fail(500, "Something went wrong while loading your garden guide");
  }
}