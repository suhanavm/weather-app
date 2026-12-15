# Weather App

## Summary
A no-login weather web app. Users search a city or use their location and see
current weather, a short forecast, air quality, and sunrise/sunset. Favorites
and settings live in the browser. A small Supabase backend holds the
OpenWeatherMap API key, caches responses, and rate limits requests.

## Read first
- context/docs/overview.md for features, screens, and design
- context/docs/architecture.md for stack, data flow, and security rules
- context/docs/task.md for current status and next steps
- context/prompt.md for phase instructions. Follow only the phase marked
  as current in context/docs/task.md.

## Stack
React + Vite, Tailwind CSS, Axios, TanStack Query, Recharts,
Supabase Edge Functions and Postgres, OpenWeatherMap (free plan),
localStorage, Vercel for hosting.

## Hard rules
1. The frontend never calls OpenWeatherMap directly in production. It only
   calls the Supabase Edge Function.
   Exception: Phases 1 and 2 may use a local, gitignored .env key for
   development only. Phase 3 removes it completely.
2. The OpenWeatherMap key must never appear in source files, docs, chat, or
   Git. In production it exists only as a Supabase secret.
3. Never put the key in frontend environment variables in a deployed build,
   because they are bundled publicly.
4. The frontend uses only the public Supabase anon key.
5. No authentication, no user accounts, no personal data stored.
6. Every screen needs loading, error, and empty states.

## Conventions
- Functional components and hooks only
- API calls live in the services folder, never inside components
- Data fetching goes through TanStack Query hooks
- Unit conversion and formatting live in the utils folder
- One font, a small palette, mobile-first layouts
- Keep components small and name files after what they render

## Do
- Update context/docs/task.md after finishing work
- Ask before adding a new dependency
- Show cached data with a "may be outdated" notice when the API fails
- Report anything you are unsure about

## Don't
- Don't add login or user tracking
- Don't hardcode keys or URLs
- Don't skip error handling
- Don't change the stack without asking
- Don't start work from a later phase