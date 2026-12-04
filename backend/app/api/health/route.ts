import { getSql } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  
  try {
    const sql = getSql();
    const rows = await sql`select now() as now`;
    return Response.json({ ok: true, db: true, time: rows[0].now });
  } catch (e) {
    console.error("health check failed:", e);
    return Response.json({ ok: false, db: false }, { status: 503 });
  }
}