# Tasks and Status

## Current phase
Phase 5: Launch (Week 5) — code-side work complete; user deployment, key rotation, and live verification pending

## Roadmap

### Week 1: Foundation
- [ ] Get OpenWeatherMap free API key (set it yourself as the Supabase secret OPENWEATHER_API_KEY; never in the frontend)
- [x] Set up Vite and Tailwind
- [x] Create folder structure (components, hooks, services, utils)
- [x] City search with debounced autocomplete
- [x] Geolocation button
- [x] Current weather card
- [x] Loading, error, and empty states

### Week 2: Core features
- [x] 3-hourly forecast strip
- [x] 5-day forecast list
- [x] Temperature and wind unit toggles
- [x] Dark and light mode
- [x] Saved locations and recent searches
- [x] Remember last city and units
- [x] Skeleton loaders

### Week 3: Secure backend
- [ ] Create Supabase project and cache table migration (migration file ready; project link and deploy are user steps)
- [x] Edge Function proxy with secret key
- [x] Caching with coordinate rounding
- [x] Rate limiting and input validation
- [x] Stale-cache fallback on API failure
- [x] Switch frontend to the proxy
- [x] Remove frontend key completely

### Week 4: Extras and polish
- [x] Air quality
- [x] Charts (temperature trend, rain probability)
- [x] Sunrise/sunset arc
- [x] "What to wear" and umbrella tips
- [x] Condition-based icons and backgrounds
- [x] PWA and offline support (implemented; install-on-phone verification pending user/live deploy)
- [x] Last updated timestamp
- [x] Accessibility pass (code-level pass; run Lighthouse against a deployed build)

### Week 5: Launch
- [x] Secret and repo review (findings reported; rotate the locally exposed OWM key before launch)
- [x] Tests (`npm test`: units, tips, validation, cache TTL/keys, rate limit, origins)
- [x] Monitoring and logging (ErrorBoundary, global handlers, scrubbed optional collector, structured function logs)
- [ ] Deployment checklist and deploy (checklist complete in README; actual deploy is a user action)
- [x] Production origins and rate limits (exact-origin config and 30/min guidance documented; update ALLOWED_ORIGINS for the production domain)
- [x] Supabase keep-alive plan (daily `type=health` workflow added; repository secrets and schedule run are user actions)
- [x] Performance check (code-side build review, lazy charts, preconnect; live Lighthouse pending deploy)
- [x] README
- [ ] Optional: trending cities, One Call upgrade (not approved; skipped)

## Open decisions
- Free 5-day forecast or One Call for hourly and 7-day views?
  Default: start free, upgrade later if needed.
- Trending cities feature: include or skip?

## Notes and changelog
- (2026-12-18) Phase 5 complete on the code side: audited repo/history/dist for secrets, hardcoded URLs, and env usage (no secret in Git history or production bundle; a plaintext OWM key exists only in ignored `supabase/.env.functions` and should be rotated). Extracted pure Edge Function validation/cache/rate-limit/origin logic to `functions/weather/logic.mjs` and added 23 Node tests (`npm test`). Added scrubbed, rate-limited frontend error monitoring with optional `VITE_MONITORING_ENDPOINT`, `ErrorBoundary`, global handlers, and weather-service reporting; added structured JSON metadata logging and a no-upstream/no-DB `type=health` route to the Edge Function. Added keep-alive workflow, `vercel.json` security/cache headers, build-time Supabase preconnect, and OWM ODbL attribution footer. Rewrote README with launch checklist, OWM pricing verification notes (free: 60/min, 1M/month, commercial allowed with attribution; One Call: 1,000 free/day then ~$0.0015/call), keep-alive/upgrade trade-offs, and optional-feature separation. Build verified; initial bundle about 115 kB gzip plus lazy 125 kB charts. Actual deploy, key rotation, production ALLOWED_ORIGINS, GitHub secrets, and live Lighthouse/phone checks remain user actions.
- (2026-12-16) Phase 1 scaffolded: React + Vite + Tailwind v4, Axios + TanStack Query. All weather/geocoding calls live in src/services/weatherService.js (direct OpenWeatherMap dev-only setup with a local gitignored key; removed in Phase 3). Added debounced city autocomplete, geolocation hook with permission-denied fallback to search, current weather card, and loading/error/empty states. Production build verified.
- (2026-12-16) Phase 2 complete: added getForecast to the single weather service, 24h 3-hourly strip and 5-day summary derived from /forecast in utils/forecast.js, C/F and km/h/mph toggles with conversions in utils/units.js, system/light/dark theme with class-based dark styling, saved locations and recent searches, persisted last viewed location and settings via wrapped localStorage helpers in utils/storage.js, and skeleton loaders for current weather and forecast. TanStack Query staleTime set to 10 minutes so switching between cached cities reuses results. Build verified; utility and storage logic sanity-checked with Node.
- (2026-12-16) Phase 3 complete on the code side: added supabase/ project structure (config.toml, weather_cache migration with RLS, weather Edge Function, supabase/README.md). Edge Function validates GET/type/params, rate limits per visitor, caches in weather_cache with coordinates rounded to 2 decimals for 10 minutes, serves stale cached data with X-Weather-Cache: STALE on upstream failure, and restricts CORS origins via ALLOWED_ORIGINS. Frontend weatherService.js now calls only VITE_SUPABASE_FUNCTION_URL with VITE_SUPABASE_ANON_KEY, old frontend key variable removed from code/.env/.env.example, and a "may be outdated" notice is shown when stale data is returned. Build verified. Supabase project creation, secrets, migration push, function deploy, and live testing are pending user steps documented in supabase/README.md.
- (2026-12-17) Phase 4 complete on the code side (dependencies recharts and vite-plugin-pwa installed with user approval): air quality card using the existing Edge Function `type=air` with color-coded index, text label, description, PM2.5/PM10; lazy-loaded Recharts temperature trend and rain probability charts with sr-only data tables and reduced-motion handling; sunrise/sunset arc with local sunrise/sunset times; "what to wear" and umbrella tips in utils/tips.js; condition/time-of-day icon and gradient background mapping in utils/weather.js; PWA via vite-plugin-pwa (manifest, generated PNG icons, install prompt with persisted dismissal, offline banner, Workbox app-shell precache + NetworkFirst runtime cache for the weather function); "Updated" timestamp from X-Weather-Fetched-At; accessibility pass (skip link, focus-visible states, labels, contrast tweaks, reduced-motion CSS, screen reader chart table). Build verified; changed utility logic sanity-checked with Node. Phone install/offline and Lighthouse audit pending a deployed backend and phone test.

## Unsure / notes for user
- OpenWeatherMap keys can take a while to become active after creation; a 401 shows as an invalid/not-yet-active key message.
- No app-level automated UI test was run against the live API (no key available in the repo); manual test steps are in the handoff message.
- Phase 4 PWA install prompt only appears in browsers that fire `beforeinstallprompt` (Chromium-based, over HTTPS/localhost) and after the service worker is active. Offline API data relies on the Workbox `weather-api` runtime cache (24h, populated after an online fetch) plus the `weather_cache` table server-side.
- Rate limiting in the Edge Function remains in-memory per instance (Phase 3 note).
- Lighthouse/real-device audit could not be run in this environment (no browser/Lighthouse tooling installed).
- Phase 5: the production-loads-under-2-seconds criterion was checked only against the local production build (bundle sizes and preconnect), not a live Vercel/Supabase cold start. Measure with Lighthouse after deploy.
- Phase 5: `type=health` requires the normal Supabase anon JWT headers because `verify_jwt = true` remains set. The keep-alive workflow expects `SUPABASE_HEALTH_URL` and `SUPABASE_ANON_KEY` GitHub secrets.
- Phase 5: `vercel.json` CSP allows `https://*.supabase.co`; add any custom Supabase domain or external monitoring collector origin to `connect-src` before deploying if used.
- Phase 5: rotating the OpenWeatherMap key and checking current OWM plan/terms and Supabase pricing are user actions; the README lists these in the launch checklist.
- Phase 5: rate limiting remains in-memory per Edge Function instance; it is not a global quota across instances. Optional trending cities and One Call upgrade were not implemented because the user has not approved them.