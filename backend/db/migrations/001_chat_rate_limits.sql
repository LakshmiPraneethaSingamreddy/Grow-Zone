create table if not exists chat_rate_limits (
  session_id text primary key,
  window_started_at timestamptz not null default now(),
  request_count integer not null check (request_count > 0)
);

create index if not exists chat_rate_limits_window_idx
  on chat_rate_limits (window_started_at);
