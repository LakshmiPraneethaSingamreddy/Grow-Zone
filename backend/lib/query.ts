// Turns whatever the user typed into something the rest of the code can use.

import { stateAbbr } from "./states";
import { MAX_QUERY_LENGTH } from "./config";

export type ParsedQuery =
  | { kind: "zip"; zip: string }
  | { kind: "place"; name: string; state?: string }
  | { kind: "not_us" }
  | { kind: "invalid" };

// "Boulder CO", "Portland Oregon" -> name + state. Needs a place name left over.
function splitTrailingState(q: string): { name: string; state?: string } {
  const tokens = q.split(" ");
  for (const n of [2, 1]) {
    if (tokens.length <= n) continue;
    const state = stateAbbr(tokens.slice(-n).join(" "));
    if (state) return { name: tokens.slice(0, -n).join(" "), state };
  }
  return { name: q };
}

export function parseQuery(input: string): ParsedQuery {
  const q = input.trim().replace(/\s+/g, " ");
  if (!q || q.length > MAX_QUERY_LENGTH) return { kind: "invalid" };

  if (/^\d{5}(-\d{4})?$/.test(q)) return { kind: "zip", zip: q.slice(0, 5) };
  if (/\d/.test(q)) return { kind: "invalid" }; // digits that are not a 5-digit ZIP
  // letters (including accented ones such as ñ), spaces, . ' - and commas only
  if (!/^[A-Za-z\u00C0-\u024F .'\-,]+$/.test(q)) return { kind: "invalid" };

  // "Boulder, CO" or "Boulder, Colorado". A second part that is not a US state
  // (for example "London, UK") means the place is outside the US.
  if (q.includes(",")) {
    const parts = q.split(",").map((s) => s.trim()).filter(Boolean);
    if (parts.length === 0) return { kind: "invalid" };
    if (parts.length === 1) return { kind: "place", name: parts[0] };
    const state = stateAbbr(parts[1]);
    if (!state) return { kind: "not_us" };
    return { kind: "place", name: parts[0], state };
  }

  return { kind: "place", ...splitTrailingState(q) };
}