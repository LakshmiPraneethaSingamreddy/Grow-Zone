// Remembers each place's frost summary in Postgres, so only the first search for a
// place pays for the slow 10-year download. If the database is unavailable the
// lookup still works, just without the speed-up.

import { getSql } from "./db";
import { loadClimate, type Climate } from "./frost";

export async function getClimate(lat: number, lon: number): Promise<Climate> {
  // Two decimals is about 1 km, finer than the weather data's own grid.
  const key = `${lat.toFixed(2)},${lon.toFixed(2)}`;

  try {
    const sql = getSql();
    const rows = await sql`
      select payload from climate_cache
      where place_key = ${key} and fetched_at > now() - interval '90 days'`;
    if (rows.length > 0) return rows[0].payload as Climate;
  } catch (e) {
    console.error("climate cache read failed:", e);
  }

  const climate = await loadClimate(lat, lon);

  try {
    const sql = getSql();
    await sql`
      insert into climate_cache (place_key, payload)
      values (${key}, ${JSON.stringify(climate)}::jsonb)
      on conflict (place_key)
      do update set payload = excluded.payload, fetched_at = now()`;
  } catch (e) {
    console.error("climate cache write failed:", e);
  }

  return climate;
}