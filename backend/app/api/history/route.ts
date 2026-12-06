import { SESSION_RE, clearHistory, listHistory } from "@/lib/history";

export const dynamic = "force-dynamic";

const fail = (status: number, error: string) => Response.json({ error }, { status });

function sessionFrom(request: Request): string | null {
  const id = new URL(request.url).searchParams.get("sessionId") ?? "";
  return SESSION_RE.test(id) ? id : null;
}

// GET /api/history?sessionId=...  ->  { searches: [...] }
export async function GET(request: Request) {
  const sessionId = sessionFrom(request);
  if (!sessionId) return fail(400, "Missing or invalid session id");
  try {
    return Response.json({ searches: await listHistory(sessionId) });
  } catch (e) {
    console.error("history read failed:", e);
    return fail(500, "Could not load your search history");
  }
}

// DELETE /api/history?sessionId=...  ->  { ok: true }
export async function DELETE(request: Request) {
  const sessionId = sessionFrom(request);
  if (!sessionId) return fail(400, "Missing or invalid session id");
  try {
    await clearHistory(sessionId);
    return Response.json({ ok: true });
  } catch (e) {
    console.error("history clear failed:", e);
    return fail(500, "Could not clear your search history");
  }
}

// Answers the browser's pre-flight check for DELETE. CORS headers come from next.config.ts.
export function OPTIONS() {
  return new Response(null, { status: 204 });
}