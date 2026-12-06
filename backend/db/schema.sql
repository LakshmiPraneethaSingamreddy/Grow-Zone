drop table if exists searches;
create table searches (
  id uuid primary key default gen_random_uuid(),
  session_id text not null,
  query text not null,
  city text not null,
  state text not null,
  zip text,
  lat double precision,
  lon double precision,
  zone text,
  created_at timestamptz not null default now()
);
create index searches_session_idx on searches (session_id, created_at desc);

create table if not exists natives_cache (
  state text not null,
  zone text not null,
  payload jsonb not null,
  fetched_at timestamptz not null default now(),
  primary key (state, zone)
);

create table if not exists climate_cache (
  place_key text primary key,
  payload jsonb not null,
  fetched_at timestamptz not null default now()
);