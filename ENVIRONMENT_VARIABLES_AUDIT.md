# Environment Variables Audit

**Project:** StayHere.ai  
**Audit Date:** January 3, 2026

---

## 1. Summary

| Metric | Count |
|--------|-------|
| External services detected | 7 |
| Environment variables REQUIRED | 2 |
| Environment variables OPTIONAL | 8 |
| Dead/unused variables in .env.example | 0 |

All variables listed in `.env.example` are referenced in code. No phantom variables detected.

---

## 2. External Services Detected

| Service | Purpose | Key Required |
|---------|---------|--------------|
| **PostgreSQL** | User database, trips storage, analytics | Yes |
| **OpenAI** | AI-generated trip insights and itineraries | Yes |
| **Google Places API** | Restaurant/attraction search, geocoding | Yes |
| **Amadeus API** | Flight search and pricing | Yes |
| **Viator API** | Activity/experience search | Yes |
| **RapidAPI** | Booking.com hotels, TripAdvisor reviews | Yes |
| **Open-Meteo** | Weather forecasts | **No** (free public API) |

---

## 3. Required Environment Variables

Variables that **will crash or prevent the app from starting** if missing:

### `DATABASE_URL`
- **Service:** PostgreSQL
- **Used in:**
  - `lib/db.ts:12` - shared pool initialization
  - `pages/api/trips/index.ts:6`
  - `pages/api/trips/[id].ts:6`
  - `pages/api/track-click.ts:5`
  - `pages/api/analytics/clicks.ts:5`
  - `scripts/setup-db.ts:18`
  - `scripts/check-db.ts:18`
- **What breaks:** Database connection fails, all API routes with DB access error

### `SESSION_SECRET`
- **Service:** Authentication (JWT signing)
- **Used in:** `lib/auth.ts:12`
- **What breaks:** `getJwtSecret()` throws when any auth function is called

---

## 4. Optional Environment Variables

Variables that **enable features but do not crash the app** if missing:

### `GOOGLE_PLACES_API_KEY`
- **Service:** Google Places API
- **Used in:**
  - `lib/googlePlaces.ts:149, 172, 281, 481, 555, 726`
  - `lib/viator.ts:116`
- **If missing:** Restaurant/attraction search returns empty results, falls back to cached data

### `AMADEUS_API_KEY`
- **Service:** Amadeus Flights
- **Used in:** `lib/amadeus.ts:78`
- **If missing:** Flight search disabled, trips show no flight data

### `AMADEUS_API_SECRET`
- **Service:** Amadeus Flights
- **Used in:** `lib/amadeus.ts:79`
- **If missing:** Flight search disabled (requires both key and secret)

### `VIATOR_API_KEY`
- **Service:** Viator Activities
- **Used in:** `lib/viator.ts:3, 43, 63, 132, 143`
- **If missing:** Activity search returns empty results

### `RAPIDAPI_KEY`
- **Service:** RapidAPI (Booking.com, TripAdvisor)
- **Used in:**
  - `lib/rapidapi/bookingCom.ts:3, 146, 159`
  - `lib/rapidapi/tripadvisor.ts:3, 141, 154`
- **If missing:** Hotel search and reviews return empty results

### `AI_INTEGRATIONS_OPENAI_API_KEY`
- **Service:** OpenAI
- **Used in:** `pages/api/generate-trip.ts:193`
- **If missing:** AI insights generation fails, returns fallback/empty insights

### `AI_INTEGRATIONS_OPENAI_BASE_URL`
- **Service:** OpenAI
- **Used in:** `pages/api/generate-trip.ts:194`
- **If missing:** Defaults to `undefined`, SDK uses default OpenAI endpoint

---

## 5. Unused or Dead Environment Variables

| Variable | Status |
|----------|--------|
| `REPLIT_DOMAINS` | Used in `next.config.ts:4` for dev origins - **Replit-specific, can be removed** |

All other variables in `.env.example` are actively referenced in code.

---

## 6. Environment Variable Naming Issues

| Variable | Issue | Recommendation |
|----------|-------|----------------|
| `AI_INTEGRATIONS_OPENAI_API_KEY` | Overly verbose prefix | Consider `OPENAI_API_KEY` |
| `AI_INTEGRATIONS_OPENAI_BASE_URL` | Overly verbose prefix | Consider `OPENAI_BASE_URL` |
| `SESSION_SECRET` | Generic name | OK for JWT, clear enough |

**Note:** The `AI_INTEGRATIONS_` prefix suggests this may be from a specific deployment platform. Renaming would require updating `pages/api/generate-trip.ts`.

---

## 7. Minimal .env Template (NO VALUES)

```env
# ═══════════════════════════════════════════
# REQUIRED - App will not function without these
# ═══════════════════════════════════════════

DATABASE_URL=
SESSION_SECRET=

# ═══════════════════════════════════════════
# OPTIONAL - Features degrade gracefully
# ═══════════════════════════════════════════

# Google Places (restaurants, attractions, geocoding)
GOOGLE_PLACES_API_KEY=

# Amadeus (flights)
AMADEUS_API_KEY=
AMADEUS_API_SECRET=

# Viator (activities/experiences)
VIATOR_API_KEY=

# RapidAPI (hotels via Booking.com, reviews via TripAdvisor)
RAPIDAPI_KEY=

# OpenAI (AI-generated insights)
AI_INTEGRATIONS_OPENAI_API_KEY=
AI_INTEGRATIONS_OPENAI_BASE_URL=
```

---

## 8. Final Notes

### Security Risks

| Variable | Risk | Mitigation |
|----------|------|------------|
| `DATABASE_URL` | Contains credentials | Never expose client-side, use connection pooling |
| `SESSION_SECRET` | JWT signing key | Rotate periodically, min 32 characters |
| `RAPIDAPI_KEY` | Was exposed in `.replit` | Already flagged, revoke immediately |
| All API keys | Budget/quota exposure | Set rate limits at provider level |

### Variables That MUST Stay Server-Side Only

These must **never** be exposed to the browser (no `NEXT_PUBLIC_` prefix):
- `DATABASE_URL`
- `SESSION_SECRET`
- `RAPIDAPI_KEY`
- `AI_INTEGRATIONS_OPENAI_API_KEY`
- `AMADEUS_API_KEY` / `AMADEUS_API_SECRET`
- `VIATOR_API_KEY`
- `GOOGLE_PLACES_API_KEY`

### Provider-Side Restrictions Recommended

| Service | Restriction |
|---------|-------------|
| Google Places | Restrict by HTTP referrer + IP |
| Amadeus | Use sandbox for dev, production for live |
| RapidAPI | Set monthly quota limits |
| OpenAI | Set spending limits in dashboard |

---

**End of Audit**
