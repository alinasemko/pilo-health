# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## Artifacts

### Pilo Website (React + Vite)
- **Location**: `artifacts/website/`
- **Type**: React + Vite (web, preview at `/website/`)
- **Purpose**: Premium marketing + checkout website for Pilo brand
- **Pages**: `/` (landing page), `/login`, `/account`, `/confirmation`
- **Auth**: JWT-based (token stored in localStorage as `pilo_token`); users table in `pilo_users`
- **Payments**: Stripe Checkout (requires Stripe integration to be connected via Integrations tab)
- **Images**: `public/images/` — app-mockup.png, hero-device.png, macro-follicle.png

### HairIQ (Expo Mobile App)
- **Location**: `artifacts/hairiq/`
- **Type**: Expo (React Native)
- **Storage**: AsyncStorage (local only, no backend)
- **Purpose**: Hair health companion app

### Features
1. **Onboarding** (`app/onboarding.tsx`): 4-step profile setup (name, hair type, scalp type, concerns)
2. **Home Dashboard** (`app/(tabs)/index.tsx`): Hair Score card, weather-driven forecast, streak banner, milestone toasts, quick actions
3. **Hair Analysis** (`app/analysis.tsx`): Photo upload, simulated AI analysis with 5 sub-scores (scalp, hydration, strength, damage, consistency)
4. **Weekly Routine** (`app/(tabs)/routine.tsx`): Personalized steps by frequency, completion tracking, feedback modal when 100% complete
5. **Progress** (`app/(tabs)/progress.tsx`): Score history chart, AdvancedScoreBreakdown rings, streaks panel, milestone chips, analysis history
6. **Shop** (`app/(tabs)/shop.tsx`): Products + Professionals segments; both ranked by relevance to user's profile and latest scan
7. **Insights** (`app/(tabs)/insights.tsx`): AI-style pattern recognition, feedback frequency charts, score trend analysis
8. **Profile** (`app/(tabs)/profile.tsx`): User profile, stats, reset functionality

### Key Components
- `components/ScoreRing.tsx` — Animated SVG score ring
- `components/HairMetricBar.tsx` — Animated progress bar for metrics
- `components/RoutineStepCard.tsx` — Checkable step cards with haptic feedback
- `components/ForecastCard.tsx` — Weather-integrated hair forecast (Open-Meteo API + expo-location)
- `components/FeedbackModal.tsx` — Post-routine feedback modal (9 feeling chips + freetext note)
- `components/MilestoneToast.tsx` — Animated achievement banner
- `components/AdvancedScoreBreakdown.tsx` — 5 sub-score rings (scalp, hydration, strength, damage, consistency)
- `components/ScoreHistoryChart.tsx` — SVG line chart for score history

### Context
- `context/AppContext.tsx` — Extended app state: profile, analyses, routine, score history, feedback log, milestones (12 predefined), streaks (check-in + routine), weather (Open-Meteo, 1hr cache)

### Data / APIs
- **Weather**: Open-Meteo free API (no key required), uses expo-location on native / navigator.geolocation on web, falls back to NYC coords
- **Milestones**: 12 pre-defined across scan/routine/score/streak categories; checked on every state mutation

### Color Scheme
- Deep forest green primary (#2E7D52 light / #4CAF80 dark)
- Warm gold accent (#C9A84C / #D4AF5A)
- Warm cream background (#F8F6F1 / #0F1A14 dark)

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
