# Phase Prompts

## How to use this file
Read CLAUDE-style rules in skill.md first. Then find the phase marked
"Current phase" in context/docs/task.md and follow only that section below.
Do not start the next phase until I confirm the current one is done.

Every phase ends the same way:
- Tick finished items in context/docs/task.md
- Add a short changelog note
- List anything you were unsure about

---

## Phase 1: Foundation (Week 1)

### Goal
Set up the project and show real current weather for a searched or detected
location.

### Read first
skill.md, context/docs/overview.md, context/docs/architecture.md,
context/docs/task.md (Week 1)

### Tasks
1. Create a React + Vite project with Tailwind CSS configured.
2. Create the folder structure: components, hooks, services, utils.
3. Create one weather service file as the only place the app talks to the
   weather API.
4. Build city search with debounced autocomplete using OpenWeatherMap
   geocoding.
5. Build a "use my location" button using browser geolocation.
6. Build a current weather card: temperature, feels-like, humidity, wind,
   pressure.
7. Wire data fetching through TanStack Query hooks.
8. Add basic loading, error, and empty states.

### Requirements
- The key may sit in a local .env file listed in .gitignore, for development
  only. Tell me the variable name and I will add the value myself. Never ask
  me to paste the key into chat.
- Keep all API calls inside the one service file so the Phase 3 switch is a
  single change.
- This direct-call setup must never be deployed.
- Large temperature text, one font, mobile-first.

### Out of scope
Forecast views, charts, dark mode, saved locations, Supabase, caching, PWA.

### Done when
- Searching a city shows its current weather
- The location button works, and denying permission falls back to search
- No API key appears in any committed file
- Loading and error states are visible when tested

---

## Phase 2: Core Features (Week 2)

### Goal
Complete the main experience using the free OpenWeatherMap endpoints.

### Read first
skill.md, context/docs/overview.md (Features and Screens),
context/docs/task.md (Week 2)

### Tasks
1. Add the 3-hourly forecast strip for the next 24 hours.
2. Add the 5-day forecast with highs, lows, and rain chance, derived from
   the 3-hour data.
3. Add temperature (C/F) and wind speed (km/h or mph) toggles.
4. Add dark and light mode following the system setting, with a manual
   override.
5. Add saved locations and recent searches in localStorage with quick
   switching.
6. Remember the last viewed city and units on reload.
7. Improve loading, error, and empty states with skeleton loaders.

### Requirements
- Wrap every localStorage read and write so bad or missing data never
  crashes the app.
- Keep unit conversion in the utils folder.
- Reuse cached query results when switching between saved cities.

### Out of scope
Charts, air quality, sunrise/sunset, Supabase, the proxy, One Call.

### Done when
- Forecast views render correctly for at least three cities
- Toggles update every value on screen
- Saved locations and settings survive a reload
- Dark mode works in system and manual modes

---

## Phase 3: Secure Backend (Week 3)

### Goal
Move all weather API calls behind a Supabase Edge Function so the key is
never in the browser, and add caching.

### Read first
skill.md, context/docs/architecture.md (all sections),
context/docs/task.md (Week 3)

### Tasks
1. Set up the Supabase project structure in the repo.
2. Create a migration for the weather_cache table: rounded coordinates,
   response type, response data, fetched time.
3. Create an Edge Function that handles weather, forecast, air quality, and
   geocoding requests.
4. In the function: check the cache, return data younger than 10 minutes,
   otherwise call OpenWeatherMap, store the result, and return it.
5. Round coordinates to 2 decimals before building cache keys.
6. Add per-visitor rate limiting and input validation.
7. Return clear errors, and serve stale cached data when the weather API
   fails.
8. Change the frontend service file to call only the Edge Function.
9. Remove the key and its environment variable from the frontend completely.

### Requirements
- Never ask me to paste the real key anywhere. Give me the exact steps to set
  it as a Supabase secret myself.
- Only the Edge Function writes to the cache table.
- The frontend uses only the public anon key and the function URL.
- Allow only expected request types and parameters. Reject everything else.
- Restrict allowed origins to my frontend domains.

### Out of scope
Authentication, trending cities, One Call, UI changes beyond a "may be
outdated" notice.

### Done when
- The browser network tab shows no OpenWeatherMap URL and no key
- Repeated searches for the same city come from cache
- Rapid repeated requests get rate limited
- A simulated API failure shows cached data with a notice
- The old frontend key variable is gone

---

## Phase 4: Extras and Polish (Week 4)

### Goal
Add standout features and make the app installable, accessible, and
resilient.

### Read first
skill.md, context/docs/overview.md (Extras and Polish),
context/docs/task.md (Week 4)

### Tasks
1. Add air quality with a color-coded index and plain-language meaning.
2. Add temperature trend and rain probability charts with Recharts.
3. Add the sunrise/sunset arc.
4. Add "what to wear" and "umbrella needed" tips.
5. Add condition-based icons and backgrounds that react to time of day.
6. Add PWA support: install prompt, icons, offline view of last data, and an
   offline banner.
7. Show a "last updated" timestamp.
8. Run an accessibility pass: keyboard navigation, focus states, labels,
   contrast, and screen reader text for icons and charts.

### Requirements
- New data goes through the existing Edge Function and cache. No direct API
  calls from the frontend.
- Charts must stay readable on small phones.
- Color is never the only signal for air quality.
- Respect the "reduce motion" system setting.
- Ask before adding any new dependency.

### Out of scope
Trending cities, map layers, multiple languages, One Call.

### Done when
- The app installs on a phone and opens offline with the last data
- All screens work with keyboard only
- Charts and tips update when changing city or units
- A basic accessibility audit (such as Lighthouse) shows no major issues

---

## Phase 5: Launch (Week 5)

### Goal
Deploy safely, add monitoring and tests, and decide on optional extras.

### Read first
skill.md, context/docs/architecture.md (Security rules and Risks),
context/docs/task.md (Week 5)

### Tasks
1. Review the whole repo for leaked secrets, hardcoded URLs, and unused
   environment variables. Report findings before changing anything.
2. Add tests for unit conversion, tip logic, and the Edge Function's cache
   and validation behavior.
3. Add error monitoring for the frontend and basic logging in the function.
4. Prepare production settings and give me a deployment checklist for Vercel
   and Supabase.
5. Confirm allowed origins and rate limits for the production domain.
6. Plan a keep-alive approach for the free Supabase project pausing, or
   explain the trade-offs of upgrading.
7. Run a performance check and fix the biggest issues.
8. Write a short README.

### Requirements
- Do not deploy or run commands that change my accounts without telling me
  first.
- Never print or log secrets.
- Check the OpenWeatherMap pricing page and terms before launch, especially
  commercial use, and tell me what to verify.
- Keep optional features separate from required launch tasks.

### Optional (only if I say yes)
Trending cities from a city_searches table, and the One Call upgrade.

### Done when
- The production app loads in under two seconds on a normal connection
- No secrets in the repo history or the built frontend
- Tests pass
- The deployment checklist is complete and in the README