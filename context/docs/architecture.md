# Architecture

## Stack
| Layer | Choice | Role |
|---|---|---|
| Frontend | React + Vite | App framework and tooling |
| Styling | Tailwind CSS | Responsive, consistent design |
| Data fetching | Axios + TanStack Query | Requests, caching, loading and error states |
| Charts | Recharts | Temperature and rain graphs |
| Backend | Supabase Edge Functions | Proxy that holds the API key |
| Database | Supabase Postgres | Weather cache, optional trending cities |
| Weather data | OpenWeatherMap free plan | Weather, forecast, air quality, geocoding |
| Local storage | Browser localStorage | Favorites, units, theme |
| Hosting | Vercel (frontend), Supabase (backend) | Free tiers |
| PWA | vite-plugin-pwa | Installable, offline-friendly |

## Data flow (production)
1. The user searches a city or allows location access.
2. The frontend calls the Supabase Edge Function, never OpenWeatherMap.
3. The function checks the cache table. Data under about 10 minutes old is
   returned.
4. Otherwise the function adds the secret key, calls OpenWeatherMap, stores
   the result, and returns it.
5. The frontend renders the data and saves favorites and settings in
   localStorage.

## Development exception
During Phases 1 and 2 the frontend may call OpenWeatherMap directly using a
local, gitignored .env key. All calls must stay inside one service file so the
Phase 3 switch to the Edge Function is a single change. This setup must never
be deployed. Phase 3 removes the key from the frontend completely.

## Storage

### localStorage (per device)
- Saved locations
- Recent searches
- Unit and theme preferences
- Last viewed location

### Supabase tables
- weather_cache: rounded coordinates, response type, response data, fetched
  time
- city_searches (optional): city name, coordinates, search count

No personal data is stored.

## Caching and quota rules
- Round coordinates to 2 decimals so nearby searches share one cache entry
- Cache responses for about 10 minutes
- Rate limit requests per visitor in the Edge Function
- Debounce search input so typing does not fire a call per keystroke
- Fetch only the fields each screen needs
- The free plan is roughly 60 calls per minute and about 1M per month.
  Confirm on the OpenWeatherMap pricing page, since plans change.

## Security rules
- The API key is stored only as a Supabase secret in production
- Never place it in frontend environment variables in a deployed build,
  because they are bundled publicly
- The frontend uses only the public anon key
- Only the Edge Function writes to the cache table
- Allow only expected request types and parameters, and restrict allowed
  origins to the frontend domains
- Keep keys out of Git. Rotate the key if it ever leaks.
- Use only the official api.openweathermap.org domain
- Never print or log secrets

## Folder structure

### Frontend (inside src)
- components: search, cards, lists, charts
- hooks: weather, geolocation, favorites
- services: the single file that talks to the API (later the Edge Function)
- utils: formatters, unit conversion, icon mapping, tip logic

### Supabase
- functions: weather and geocode proxy
- migrations: cache table setup

## Risks and mitigations
| Risk | Mitigation |
|---|---|
| New API key not active yet | Wait before debugging, keys can take a while to activate |
| API downtime | Serve cached data with a "may be outdated" notice |
| Free quota exhausted | Caching, coordinate rounding, rate limiting |
| Key leaked | Keep it server-side only, rotate if exposed |
| Geolocation denied | Fall back to search or a default city |
| Supabase free project pausing after inactivity | Keep-alive ping or upgrade before launch |
| Slow mobile networks | Fetch only needed fields, use skeleton loaders |
| Plan or terms change | Recheck pricing and commercial use before launch |