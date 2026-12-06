import { getSql } from "@/lib/db";
import { nativesFor, type NativePlant } from "@/lib/flora";
import { UpstreamError } from "@/lib/http";
import { NATIVES_CACHE_DURATION_DAYS } from "@/lib/config";

export const dynamic = "force-dynamic";

const fail = (status: number, error: string) => Response.json({ error }, { status });

// GET /api/natives?state=OH&zone=6a  ->  { natives: [...] }
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const state = (params.get("state") ?? "").toUpperCase();
  const zone = (params.get("zone") ?? "").toLowerCase();
  if (!/^[A-Z]{2}$/.test(state) || !/^\d{1,2}[ab]?$/.test(zone)) {
    return fail(400, "Enter a valid state and hardiness zone");
  }

  // A state and zone only needs fetching once a month.
  try {
    const sql = getSql();
    const rows = await sql`
      select payload from natives_cache
      where state = ${state} and zone = ${zone}
        and fetched_at > now() - (${NATIVES_CACHE_DURATION_DAYS} * interval '1 day')`;
    if (rows.length > 0) return Response.json({ natives: rows[0].payload as NativePlant[] });
  } catch (e) {
    console.error("natives cache read failed:", e);
  }

  try {
    const natives = await nativesFor(state, zone);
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
    return Response.json({ natives });
  } catch (e) {
    console.error("natives failed:", e);
    if (e instanceof UpstreamError) return fail(502, "The native plant data service is temporarily unavailable");
    return fail(500, "Something went wrong while loading native plants");
  }
}