// Saves and reads each visitor's search history in Postgres.
// A "session id" is a random ID the browser makes for itself (no login). Whoever
// knows it can see that history, so it is never shown anywhere or shared.

import { getSql } from "./db";
import { HISTORY_LIMIT } from "./config";

// Letters, digits, - and _ only, 8 to 64 long. A browser UUID fits.
export const SESSION_RE = /^[A-Za-z0-9_-]{8,64}$/;

export type SearchRecord = {
  sessionId: string;
  query: string;
  city: string;
  state: string;
  zip: string;
  lat: number;
  lon: number;
  zone: string;
};

export type HistoryItem = {
  id: string;
  query: string;
  city: string;
  state: string;
  zone: string;
  createdAt: string;
};

export async function saveSearch(r: SearchRecord): Promise<void> {
  const sql = getSql();
  await sql`
    insert into searches (session_id, query, city, state, zip, lat, lon, zone)
    values (${r.sessionId}, ${r.query}, ${r.city}, ${r.state}, ${r.zip || null},
            ${r.lat}, ${r.lon}, ${r.zone})`;
}

// Newest first, one entry per place (searching Boulder twice shows it once).
export async function listHistory(sessionId: string): Promise<HistoryItem[]> {
  const sql = getSql();
  const rows = await sql`
    select id, query, city, state, zip, lat, lon, zone, created_at from (
      select distinct on (city, state) id, query, city, state, zip, lat, lon, zone, created_at
      from searches
      where session_id = ${sessionId}
      order by city, state, created_at desc
    ) latest
    order by created_at desc
    limit ${HISTORY_LIMIT}`;
  return rows.map((row) => ({
    id: String(row.id),
    query: String(row.query),
    city: String(row.city),
    state: String(row.state),
    zip: row.zip == null ? undefined : String(row.zip),
    lat: row.lat == null ? undefined : Number(row.lat),
    lon: row.lon == null ? undefined : Number(row.lon),
    zone: String(row.zone ?? ""),
    createdAt: new Date(row.created_at as string).toISOString(),
  }));
}

export async function clearHistory(sessionId: string): Promise<void> {
  const sql = getSql();
  await sql`delete from searches where session_id = ${sessionId}`;
}