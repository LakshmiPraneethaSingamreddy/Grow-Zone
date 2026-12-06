import { suggestPlaces } from "@/lib/geocode";
import { MAX_QUERY_LENGTH, MIN_SUGGESTION_QUERY_LENGTH } from "@/lib/config";
import { UpstreamError } from "@/lib/http";

export const dynamic = "force-dynamic";

const fail = (status: number, error: string) => Response.json({ error }, { status });

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get("q")?.trim() ?? "";
  if (query.length < MIN_SUGGESTION_QUERY_LENGTH) return Response.json({ suggestions: [] });
  if (query.length > MAX_QUERY_LENGTH) return fail(400, "Location query is too long");

  try {
    return Response.json({ suggestions: await suggestPlaces(query) });
  } catch (e) {
    console.error("place suggestions failed:", e);
    if (e instanceof UpstreamError) return fail(502, "Location suggestions are temporarily unavailable");
    return fail(500, "Something went wrong while finding locations");
  }
}
