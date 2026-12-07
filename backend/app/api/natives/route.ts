import { loadNativePlants } from "@/lib/nativeData";
import { UpstreamError } from "@/lib/http";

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

  try {
    const natives = await loadNativePlants(state, zone);
    return Response.json({ natives });
  } catch (e) {
    console.error("natives failed:", e);
    if (e instanceof UpstreamError) return fail(502, "The native plant data service is temporarily unavailable");
    return fail(500, "Something went wrong while loading native plants");
  }
}