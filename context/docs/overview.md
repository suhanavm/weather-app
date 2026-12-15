# Project Overview

## Summary
A fast, clean weather app with no login. Users search for a city or use their
current location and see current conditions, a 5-day forecast, and extras like
air quality and sunrise/sunset. Favorites and settings are saved on the
device. A small Supabase backend holds the OpenWeatherMap API key, caches
responses, and protects the free quota.

## Goals
- Show weather in under two seconds
- Minimal interface with the temperature as the focal point
- Work well on mobile and desktop
- Need no sign-up
- Stay within free tiers
- Never expose the API key in the browser

## Target users
People who want a quick, uncluttered forecast, such as commuters, travelers,
and anyone planning their day, without ads or accounts.

## Data source
Default: free OpenWeatherMap endpoints
- Current weather
- 5-day forecast in 3-hour steps
- Air pollution
- Geocoding for city search

Optional later: One Call for true hourly and 7-day views. It is a separate
subscription, so check its terms and billing requirements first. Until then,
the UI shows a 3-hourly strip and a 5-day summary.

## Features

### Core (MVP)
- City search with debounced autocomplete
- "Use my location" via browser geolocation
- Current temperature, feels-like, humidity, wind, pressure
- 3-hourly forecast strip for the next 24 hours
- 5-day forecast with highs, lows, and rain chance
- Temperature (C/F) and wind speed (km/h, mph) toggles

### Extras
- Dark and light mode following the system setting
- Icons and backgrounds that change with conditions and time of day
- Saved locations with quick switching
- Temperature trend and rain probability charts
- Air quality index with a color scale
- Sunrise/sunset arc
- "What to wear" and "umbrella needed" tips
- Recent searches
- Trending cities (optional)

### Polish and reliability
- Installable PWA with offline view of last-fetched data
- Skeleton loaders, friendly error and empty states
- Keyboard and screen reader accessibility
- "Last updated" timestamp and offline banner

## Screens
- Home: search bar, current weather card, 3-hourly strip, daily list
- Details: charts, air quality, sunrise/sunset, wind and humidity detail
- Locations: saved cities with a small weather preview each
- Settings: units, theme, clear data

## Design guidelines
- One font (Inter or similar) and a small color palette
- Large temperature text as the focal point
- Rounded cards and generous whitespace
- Meaningful color: warm tones for heat, cool tones for rain
- Color is never the only signal for important information
- Mobile-first layouts

## Future ideas
- One Call upgrade for hourly and 7-day views
- Weather map layers (rain, wind, clouds)
- Compare two cities side by side
- Multiple languages
- In-app severe weather notices
- React Native version with home screen widgets

## Success checklist
- Loads in under two seconds on a normal connection
- API key is not visible anywhere in the browser
- Works on phones, tablets, and desktops
- Handles errors without crashing
- Installable as a PWA
- Runs entirely on free tiers