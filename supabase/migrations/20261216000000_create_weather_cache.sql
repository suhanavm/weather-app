-- Cache for OpenWeatherMap responses, written and read only by the
-- `weather` Edge Function using its service role key.

create table if not exists public.weather_cache (
  cache_key text primary key,
  response_type text not null,
  lat double precision,
  lon double precision,
  query text,
  response_data jsonb not null,
  fetched_at timestamptz not null default now(),
  constraint weather_cache_response_type_check
    check (response_type in ('current', 'forecast', 'air', 'geocode')),
  constraint weather_cache_location_check
    check (
      (
        response_type = 'geocode'
        and query is not null
        and lat is null
        and lon is null
      )
      or
      (
        response_type <> 'geocode'
        and lat is not null
        and lon is not null
        and query is null
      )
    ),
  constraint weather_cache_lat_range_check
    check (lat is null or (lat >= -90 and lat <= 90)),
  constraint weather_cache_lon_range_check
    check (lon is null or (lon >= -180 and lon <= 180)),
  constraint weather_cache_coords_rounded_check
    check (
      (lat is null or lat = round(lat::numeric, 2)::double precision)
      and (lon is null or lon = round(lon::numeric, 2)::double precision)
    )
);

create index if not exists weather_cache_fetched_at_idx
  on public.weather_cache (fetched_at);

-- Lock the table down: RLS with no policies blocks anon/authenticated
-- access. The Edge Function uses the service role, which bypasses RLS.
alter table public.weather_cache enable row level security;

revoke all on table public.weather_cache from anon, authenticated;
grant select, insert, update, delete on table public.weather_cache to service_role;

comment on table public.weather_cache is
  'OpenWeatherMap response cache. Only the weather Edge Function reads/writes this table.';
