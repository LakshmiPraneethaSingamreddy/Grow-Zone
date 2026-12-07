import { getSql } from "@/lib/db";
import { NATIVES_CACHE_DURATION_DAYS } from "@/lib/config";
import { nativesFor, type NativePlant, zoneValue } from "@/lib/flora";

const HARDINESS_RANGE_RE = /zones?\s*(\d{1,2}[ab]?)\s*(?:to|[-–])\s*(\d{1,2}[ab]?)/i;

function withLocationMetadata(plant: NativePlant, zone: string): NativePlant {
  const range = HARDINESS_RANGE_RE.exec(plant.notes);
  const hardinessZoneMin = plant.hardinessZoneMin ?? range?.[1] ?? null;
  const hardinessZoneMax = plant.hardinessZoneMax ?? range?.[2] ?? null;
  const zoneNum = zoneValue(zone);
  const minZone = zoneValue(hardinessZoneMin);
  const maxZone = zoneValue(hardinessZoneMax);
  const zoneFit: NativePlant["zoneFit"] =
    zoneNum === null || minZone === null || maxZone === null
      ? "unknown"
      : zoneNum >= minZone && zoneNum <= maxZone
        ? "in-range"
        : "outside-range";
  const existingHabitats = Array.isArray(plant.habitats)
    ? plant.habitats.filter((habit) => typeof habit === "string").slice(0, 8)
    : [];
  const aquatic = /aquatic|submerged|floating|emergent|water plant/i.test(
    `${plant.type} ${plant.notes} ${existingHabitats.join(" ")}`,
  );
  const habitats =
    existingHabitats.length > 0
      ? existingHabitats
      : aquatic
        ? ["aquatic"]
        : [];

  return {
    ...plant,
    type: aquatic ? "aquatic" : plant.type,
    habitats,
    hardinessZoneMin,
    hardinessZoneMax,
    zoneFit,
  };
}

export async function loadNativePlants(state: string, zone: string): Promise<NativePlant[]> {
  try {
    const sql = getSql();
    const rows = await sql`
      select payload from natives_cache
      where state = ${state} and zone = ${zone}
        and fetched_at > now() - (${NATIVES_CACHE_DURATION_DAYS} * interval '1 day')`;
    if (rows.length > 0) {
      const cached = rows[0].payload;
      if (!Array.isArray(cached)) throw new Error("Native-plant cache payload is not an array");
      return (cached as NativePlant[]).map((plant) => withLocationMetadata(plant, zone));
    }
  } catch (e) {
    console.error("natives cache read failed:", e);
  }

  const natives = (await nativesFor(state, zone)).map((plant) => withLocationMetadata(plant, zone));
  if (natives.length > 0) {
    try {
      const sql = getSql();
      await sql`
        insert into natives_cache (state, zone, payload)
        values (${state}, ${zone}, ${JSON.stringify(natives)}::jsonb)
        on conflict (state, zone)
        do update set payload = excluded.payload, fetched_at = now()`;
    } catch (e) {
      console.error("natives cache write failed:", e);
    }
  }
  return natives;
}
