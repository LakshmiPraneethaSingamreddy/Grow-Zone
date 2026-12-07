import { getSql } from "@/lib/db";
import { CHAT_RATE_LIMIT_PER_HOUR } from "@/lib/config";

export class ChatRateLimitExceeded extends Error {
  constructor(public readonly retryAfterSeconds: number) {
    super("Chat request limit reached");
  }
}

export async function consumeChatRequest(sessionId: string): Promise<void> {
  const sql = getSql();
  await sql`
    delete from chat_rate_limits
    where window_started_at < now() - interval '2 hours'`;
  const rows = await sql`
    insert into chat_rate_limits (session_id, window_started_at, request_count)
    values (${sessionId}, now(), 1)
    on conflict (session_id)
    do update set
      window_started_at = case
        when chat_rate_limits.window_started_at <= now() - interval '1 hour' then now()
        else chat_rate_limits.window_started_at
      end,
      request_count = case
        when chat_rate_limits.window_started_at <= now() - interval '1 hour' then 1
        else chat_rate_limits.request_count + 1
      end
    returning request_count,
      greatest(
        1,
        ceil(extract(epoch from (window_started_at + interval '1 hour' - now())))
      )::integer as retry_after_seconds`;

  if (rows.length !== 1) throw new Error("Chat rate limit update returned no row");
  const requestCount = Number(rows[0].request_count);
  const retryAfterSeconds = Number(rows[0].retry_after_seconds);
  if (!Number.isSafeInteger(requestCount) || !Number.isFinite(retryAfterSeconds)) {
    throw new Error("Chat rate limit update returned invalid values");
  }
  if (requestCount > CHAT_RATE_LIMIT_PER_HOUR) {
    throw new ChatRateLimitExceeded(Math.max(1, Math.ceil(retryAfterSeconds)));
  }
}
