# Tasks and Status

## Current phase
Phase 1: Foundation (Week 1)
Instructions: see "Phase 1" in context/prompt.md

## Roadmap

### Week 1: Foundation
- [ ] Get OpenWeatherMap free API key
- [ ] Set up Vite and Tailwind
- [ ] Create folder structure (components, hooks, services, utils)
- [ ] City search with debounced autocomplete
- [ ] Geolocation button
- [ ] Current weather card
- [ ] Loading, error, and empty states

### Week 2: Core features
- [ ] 3-hourly forecast strip
- [ ] 5-day forecast list
- [ ] Temperature and wind unit toggles
- [ ] Dark and light mode
- [ ] Saved locations and recent searches
- [ ] Remember last city and units
- [ ] Skeleton loaders

### Week 3: Secure backend
- [ ] Create Supabase project and cache table migration
- [ ] Edge Function proxy with secret key
- [ ] Caching with coordinate rounding
- [ ] Rate limiting and input validation
- [ ] Stale-cache fallback on API failure
- [ ] Switch frontend to the proxy
- [ ] Remove frontend key completely

### Week 4: Extras and polish
- [ ] Air quality
- [ ] Charts (temperature trend, rain probability)
- [ ] Sunrise/sunset arc
- [ ] "What to wear" and umbrella tips
- [ ] Condition-based icons and backgrounds
- [ ] PWA and offline support
- [ ] Last updated timestamp
- [ ] Accessibility pass

### Week 5: Launch
- [ ] Secret and repo review
- [ ] Tests
- [ ] Monitoring and logging
- [ ] Deployment checklist and deploy
- [ ] Production origins and rate limits
- [ ] Supabase keep-alive plan
- [ ] Performance check
- [ ] README
- [ ] Optional: trending cities, One Call upgrade

## Open decisions
- Free 5-day forecast or One Call for hourly and 7-day views?
  Default: start free, upgrade later if needed.
- Trending cities feature: include or skip?

## Notes and changelog
- (date) What was done, what changed, and why