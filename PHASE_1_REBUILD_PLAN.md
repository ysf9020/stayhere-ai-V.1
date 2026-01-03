# Phase 1 – Clean Rebuild Plan

**Project:** StayHere.ai  
**Date:** January 3, 2026  
**Document Type:** Design & Planning (No Code Changes)

---

## 1. Product Scope (V2)

### Core User
**Primary persona:** Budget-conscious solo or duo traveler (25-40 years old) planning a short trip (3-10 days) to a new city. Not a travel agency. Not group tours. Not business travel.

### Core Problem
Planning a trip is overwhelming. Users must research flights, find hotels, discover activities, build a day-by-day schedule, and track spending—all manually.

**StayHere.ai solves this in one flow:** Input → AI-generated complete itinerary → Booking links.

### Core User Journey (Single Path)

```
┌─────────────────────────────────────────────────────────────┐
│  SEARCH FORM                                                │
│  [From] → [To] [Dates] [Budget] [Styles] [Preferences]      │
└─────────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────┐
│  TRIP GENERATION                                            │
│  - Fetch real flight prices (Amadeus)                       │
│  - Fetch activities matching styles (Google Places, Viator) │
│  - Fetch restaurants (Google Places)                        │
│  - Generate AI insights (OpenAI)                            │
│  - Build day-by-day itinerary                               │
└─────────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────┐
│  TRIP RESULTS PAGE                                          │
│  - Budget breakdown                                         │
│  - Daily timeline (morning/afternoon/evening)               │
│  - Affiliate links to book (flights, hotels, activities)    │
│  - Save trip (authenticated users)                          │
│  - PDF export                                               │
└─────────────────────────────────────────────────────────────┘
```

### Core Outcome
User receives a **complete, actionable itinerary** in under 60 seconds, with **real pricing data** and **one-click booking links**.

### Explicit Non-Goals

| Category | What V2 Will NOT Do |
|----------|---------------------|
| **Booking** | No in-app booking. Users click affiliate links to book externally. |
| **Payments** | No Stripe integration. No paid subscriptions until user growth validates demand. |
| **Multi-trip compare** | No side-by-side trip comparison. One trip at a time. |
| **Group travel** | No group coordination, shared itineraries, or multi-user editing. |
| **Mobile app** | Web-only. Responsive design is sufficient for mobile browsers. |
| **Admin dashboard** | No backoffice. Logs and DB queries are sufficient. |
| **Email system** | No transactional emails, newsletters, or password reset flows. |
| **Social features** | No sharing, likes, public trip galleries, or social login. |

> [!IMPORTANT]
> **V2 is a single-purpose tool.** Users search → get an itinerary → leave. Revenue comes from affiliate clicks.

---

## 2. Architecture Overview

### High-Level Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                      PRESENTATION LAYER                      │
│  Next.js Pages (minimal logic, UI only)                      │
│  ├── index.tsx (search form)                                 │
│  ├── trip.tsx (results display)                              │
│  ├── login.tsx, signup.tsx (auth forms)                      │
│  └── my-trips.tsx (saved trips list)                         │
│  Components: Separate, reusable, dumb (props in, JSX out)    │
└──────────────────────────────────────────────────────────────┘
                              ↓ ↑
┌──────────────────────────────────────────────────────────────┐
│                       DOMAIN LAYER                           │
│  Business logic, validation, orchestration                   │
│  ├── trip/                                                   │
│  │   ├── TripService.ts (orchestrates trip generation)       │
│  │   ├── TripBuilder.ts (assembles TripData from sources)    │
│  │   ├── ItineraryEngine.ts (schedules activities by day)    │
│  │   └── InsightsGenerator.ts (AI-powered content)           │
│  ├── auth/                                                   │
│  │   └── AuthService.ts (login, signup, session)             │
│  └── tracking/                                               │
│      └── ClickTracker.ts (affiliate analytics)               │
└──────────────────────────────────────────────────────────────┘
                              ↓ ↑
┌──────────────────────────────────────────────────────────────┐
│                   INFRASTRUCTURE LAYER                       │
│  External service clients (replaceable, mockable)            │
│  ├── clients/                                                │
│  │   ├── AmadeusClient.ts (flights)                          │
│  │   ├── GooglePlacesClient.ts (activities, restaurants)     │
│  │   ├── ViatorClient.ts (activities)                        │
│  │   ├── OpenAIClient.ts (insights)                          │
│  │   └── WeatherClient.ts (forecasts)                        │
│  ├── db/                                                     │
│  │   ├── pool.ts (shared PostgreSQL pool singleton)          │
│  │   └── repositories/                                       │
│  │       ├── UserRepository.ts                               │
│  │       ├── TripRepository.ts                               │
│  │       └── ClickRepository.ts                              │
│  └── config/                                                 │
│      └── env.ts (validated environment variables)            │
└──────────────────────────────────────────────────────────────┘
```

### Key Principles

| Principle | Meaning |
|-----------|---------|
| **Simplicity** | No ORMs, no class decorators, no DI frameworks. Plain functions and objects. |
| **Isolation** | Pages call Services. Services call Clients. Dependencies flow downward only. |
| **Safety** | All API keys validated at startup. All inputs sanitized. All DB queries parameterized. |
| **Testability** | Services and Clients are plain functions. Easy to mock. No global state. |
| **Maintainability** | One file = one responsibility. Files under 300 lines. Components under 200 lines. |

---

## 3. Proposed Directory Structure

```
stayhereai/
├── components/               # Presentational React components
│   ├── trip/                 # Trip-related (TripSummaryCard, DayTimeline, ActivityCard...)
│   ├── form/                 # Search form (SearchForm, CityAutocomplete, DatePicker...)
│   ├── layout/               # Shared (Navbar, Footer, PageContainer)
│   └── ui/                   # Generic primitives (Button, Input, Modal, LoadingSpinner)
│
├── domain/                   # Business logic (pure functions)
│   ├── trip/                 # TripService, TripBuilder, ItineraryEngine, BudgetValidator
│   ├── auth/                 # AuthService, PasswordPolicy
│   └── tracking/             # ClickTracker
│
├── infra/                    # External service clients
│   ├── clients/              # AmadeusClient, GooglePlacesClient, ViatorClient, OpenAIClient...
│   ├── db/                   # pool.ts + repositories/
│   └── affiliates/           # LinkGenerator
│
├── pages/                    # Next.js pages (thin handlers)
│   ├── api/                  # API routes calling domain services
│   └── ...                   # Page components
│
├── config/                   # Environment validation
├── db/migrations/            # SQL migration files
├── scripts/                  # Dev utilities (validate-env, migrate, seed)
├── styles/                   # Tailwind + custom CSS
└── public/                   # Static assets
```

### Folder Responsibilities

| Folder | Responsibility |
|--------|---------------|
| `components/` | React UI. No API calls. No business logic. Just render props. |
| `domain/` | Business logic. Validation, orchestration. No React, no HTTP, no DB. |
| `infra/` | External world. API clients, database. Replaceable with mocks. |
| `pages/` | Next.js entry points. Thin. Call domain services, render components. |

---

## 4. Code Reuse Strategy

### Summary

| Category | Count | Percentage |
|----------|-------|------------|
| **KEEP** | ~10 files | ~15% |
| **REFACTOR** | ~15 files | ~25% |
| **DISCARD** | ~25 files | ~60% |

> [!CAUTION]
> **More than 60% of the current codebase will be discarded or completely rewritten.** This confirms a rebuild is warranted.

### KEEP (as-is)

| File | Reason |
|------|--------|
| `lib/db.ts` | Shared pool singleton. Correctly implemented. |
| `lib/rateLimit.ts` | Simple, working rate limiter. |
| `lib/weather.ts` | Clean Open-Meteo integration. |
| `lib/emergencyData.ts` | Static data mapping. Useful. |
| `components/Footer.tsx` | Minor adjustments only. |
| `components/CityAutocomplete.tsx` | Works well. Minor refactor for props. |
| `db/migrations/*.sql` | Schema is reasonable. Add migration runner. |
| `scripts/validate-env.ts` | Useful pre-flight check. |

### REFACTOR (logic good, structure bad)

| File | Action |
|------|--------|
| `lib/amadeus.ts` | Move to `infra/clients/AmadeusClient.ts`. Remove hardcoded config. |
| `lib/googlePlaces.ts` | 25KB too large. Split into client + mapper. |
| `lib/viator.ts` | Extract client. Remove inline caching. |
| `lib/rapidapi/*.ts` | Extract to client modules. |
| `lib/tripDataBuilder.ts` | Split into TripBuilder + ItineraryEngine. |
| `lib/budgetValidator.ts` | Move to `domain/trip/`. Simplify. |
| `lib/affiliateLinks.ts` | Move to `infra/affiliates/`. |
| `lib/AuthContext.tsx` | Keep hook logic. Remove localStorage token. |
| `lib/auth.ts` | Move to `domain/auth/AuthService.ts`. |
| `pages/api/generate-trip.ts` | 566 lines → thin handler calling TripService. |
| `pages/api/auth/*.ts` | Use shared pool. Call AuthService. |

### DISCARD (should not exist in V2)

| File | Reason |
|------|--------|
| `lib/pricingEngine.ts` | Duplicates budgetValidator logic. |
| `lib/hotels.ts` | Minimal usage. Inline. |
| `lib/trackingUtils.ts` | Merge into ClickTracker. |
| `lib/locationUtils.ts` | Simple utilities. Inline. |
| `lib/tripInsights.ts` | Move logic into InsightsGenerator. |
| `lib/subscription.ts` | Dead code. No payment processing. |
| `lib/rapidapi/cache.ts` | In-memory cache won't survive serverless. |
| `pages/trip.tsx` | 1,461 lines. Rewrite as 10+ components. |
| `pages/index.tsx` | 748 lines. Rewrite with SearchForm component. |
| `pages/book-flight.tsx` | 17KB unused/incomplete page. |
| `pages/deals.tsx`, `pages/deals/[id].tsx` | Not core journey. |
| `pages/pricing.tsx` | No payment system. Remove until needed. |
| `pages/api/hello.ts`, `pages/api/test-*.ts` | Development endpoints. |
| `pages/api/subscription/*` | No Stripe. Remove until needed. |

---

## 5. Development Phases After Rebuild

### Phase 2 Goals: Stable Production (2-3 weeks)

| Priority | Goal |
|----------|------|
| P0 | Working trip generation end-to-end |
| P0 | Auth system with HttpOnly cookies only |
| P0 | Rate limiting on all public endpoints |
| P1 | Error monitoring (Sentry free tier) |
| P1 | TypeScript strict mode passing |
| P1 | Basic test coverage (>50% on domain layer) |
| P2 | PDF export working |
| P2 | Saved trips CRUD |

**Exit Criteria:** Production deployment with zero critical bugs for 7 days.

### Phase 3 Goals: Growth & Optimization (High-Level)

| Area | Goal |
|------|------|
| Performance | Response caching, edge deployment |
| UX | Mobile-first redesign, loading skeletons |
| Monetization | A/B test affiliate placement |
| SEO | SSR for trip pages, blog integration |
| Scale | Connection pooling, read replicas |

---

## 6. Risks & Trade-offs

### What We Gain

| Gain | Impact |
|------|--------|
| **Maintainability** | Files under 300 lines. Clear separation. Fast onboarding. |
| **Testability** | Domain logic unit tested without servers. |
| **Safety** | All Phase 0 security issues resolved architecturally. |
| **Velocity** | Changes isolated. Flights API doesn't touch UI. |

### What We Postpone

| Postponed | Reason |
|-----------|--------|
| Subscription system | No evidence users will pay. |
| Email/notifications | Not critical for MVP. |
| Admin dashboard | Logs + Sentry sufficient. |
| Full test suite | 50% coverage enough for now. |
| Mobile app | Responsive web sufficient. |

### What Could Go Wrong

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| Rebuild takes longer than expected | High | Time-box to 3 weeks. Cut scope. |
| Team unfamiliar with new structure | Medium | Document patterns. Code reviews. |
| API clients break during migration | Medium | Keep old clients as reference. |
| Lost context from discarded code | Medium | Archive old repo. Keep audit docs. |

---

## 7. Final Recommendation

### Decision: **Rebuild is JUSTIFIED**

**Reasoning:**

1. **60%+ of code will be discarded or rewritten.** This is not a refactor—it's a rebuild with knowledge inheritance.

2. **The current architecture cannot support iteration.** A 1,461-line page file means every feature change risks breaking unrelated code.

3. **Security issues are architectural.** The localStorage token issue and per-file database pools are symptoms of missing patterns, not bugs to fix.

4. **The product is simple.** One user journey. One core feature. The architecture should reflect this simplicity.

5. **Technical debt interest is compounding.** Patching V1 will take longer than rewriting V2 cleanly.

### Recommendation

> **Proceed with Phase 2: Clean Rebuild.**
>
> Start with infrastructure (clients, DB pool, config).  
> Build domain layer (TripService, AuthService).  
> Assemble presentation (pages, components).
>
> Ship V2 in 2-3 weeks with stripped-down scope.  
> Defer subscriptions, emails, and advanced features until user demand is proven.

---

**End of Phase 1 Plan**
