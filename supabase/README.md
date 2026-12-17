# Supabase backend

The `weather` Edge Function is the only place the OpenWeatherMap API key lives.
The frontend calls it with the public anon key and never talks to OpenWeatherMap
directly.

## Files

- `migrations/20261216000000_create_weather_cache.sql` — `weather_cache` table
  with RLS enabled (no anon/authenticated policies).
- `functions/weather/index.ts` — validation, per-visitor rate limiting,
  10-minute cache, stale fallback, origin checks, health route, structured
  logging.
- `functions/weather/logic.mjs` — pure validation/cache/rate-limit logic shared
  with the Node tests.
- `config.toml` — keeps JWT verification on (`verify_jwt = true`).
- `.env.functions.example` — template for the server-side secrets. Real files
  matching `.env.functions` stay gitignored.

## Setup (run these yourself; never share the real key)

1. Install and log in to the Supabase CLI, then link your project:

   ```powershell
   npx supabase login
   npx supabase link --project-ref <your-project-ref>
   ```

2. Push the migration (or run the SQL file in the Supabase SQL editor):

   ```powershell
   npx supabase db push
   ```

3. **Rotate the OpenWeatherMap key first if it was ever stored in plaintext**
   (including this repo's ignored `supabase/.env.functions` copy). Create a new
   key in OpenWeatherMap, then set the function secrets using the Supabase
   Dashboard (Project Settings → Edge Functions → Secrets) or a fresh local
   secrets file:

   ```dotenv
   OPENWEATHER_API_KEY=<your rotated OpenWeatherMap key>
   ALLOWED_ORIGINS=https://<your-frontend-domain>
   RATE_LIMIT_MAX=30
   SERVICE_VERSION=1.0.0
   ```

   Then run:

   ```powershell
   npx supabase secrets set --env-file supabase/.env.functions
   ```

   Delete any local copy containing the secret after setting it if you do not
   need it for repeat deploys. `ALLOWED_ORIGINS` is a comma-separated list of
   exact frontend origins (no trailing slash). Add every origin that should be
   allowed, for example the production domain and a fixed Vercel alias. Do not
   add wildcards or `*`. Vercel preview URLs change per deployment; add a
   specific preview origin only if you need it.

4. Deploy the function:

   ```powershell
   npx supabase functions deploy weather
   ```

5. In the frontend `.env` (gitignored), set:

   ```dotenv
   VITE_SUPABASE_FUNCTION_URL=https://<your-project-ref>.supabase.co/functions/v1/weather
   VITE_SUPABASE_ANON_KEY=<your public anon key>
   # Optional JSON error collector; leave empty to disable network reporting.
   VITE_MONITORING_ENDPOINT=
   ```

   Only the public anon key belongs in the frontend. Never put the
   `service_role` key or the OpenWeatherMap key in a `VITE_` variable.

6. Restart `npm run dev`, or rebuild/redeploy the frontend after changing
   Vercel environment variables.

## Request contract

`GET /functions/v1/weather` with the `apikey` and
`Authorization: Bearer <anon>` headers. JWT verification stays on, including
for health checks.

| `type` | Required params | Optional | Upstream |
|---|---|---|---|
| `current` | `lat`, `lon` | — | `/data/2.5/weather` (metric) |
| `forecast` | `lat`, `lon` | — | `/data/2.5/forecast` (metric) |
| `air` | `lat`, `lon` | — | `/data/2.5/air_pollution` |
| `geocode` | `q` (2–100 chars) | `limit` (1–5) | `/geo/1.0/direct` |
| `health` | — | — | none (no database or OpenWeatherMap call) |

Any other method, type, or parameter is rejected with a JSON error. The
function returns CORS headers only for origins listed in `ALLOWED_ORIGINS`.

Weather responses include `X-Weather-Cache: HIT | MISS | STALE` and
`X-Weather-Fetched-At`. When the upstream API fails and an older cached row
exists, the function returns that row with `X-Weather-Cache: STALE`; the
frontend shows a "may be outdated" notice.

`type=health` returns `{ "status": "ok", "service": "weather", ... }` with
`Cache-Control: no-store` and counts toward the same per-visitor rate limit. It
exists for uptime checks and the free-plan keep-alive job.

## Logging

The function writes one-line JSON events (`health`, `cache_hit`,
`weather_fetched`, `stale_cache_served`, `upstream_failed`,
`cache_read_failed`, `request_rejected`, `rate_limited`,
`configuration_missing`, etc.) with metadata such as request type, status,
upstream status, and duration. It does not log API keys, tokens, query text,
coordinates, IP addresses, full upstream URLs, or raw database error messages.
Keep it that way when editing.

## Tests and local type check

The pure function logic is covered by `npm test` from the repo root. Run it
after any change to `logic.mjs` or the function. If you have Deno installed, you
can also run `deno check supabase/functions/weather/index.ts` from the repo
root. Live function tests require a deployed project and real secrets; do not
run them from shared CI logs with secrets enabled.

## Keep-alive

The free Supabase plan can pause a project after a week of inactivity. The
`.github/workflows/supabase-keepalive.yml` workflow sends a daily authenticated
`type=health` request. Add these GitHub repository secrets:

- `SUPABASE_HEALTH_URL` — `https://<project-ref>.supabase.co/functions/v1/weather?type=health`
- `SUPABASE_ANON_KEY` — the public anon key (not the service-role key)

Alternatively, use a scheduler such as cron-job.org with the same two headers.
Manual deploy and external scheduler setup are user actions; they are not run
by this repo's tests.
