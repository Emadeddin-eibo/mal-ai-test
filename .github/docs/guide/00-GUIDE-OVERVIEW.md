# eKYC Onboarding — Implementation Guide Overview

## Project Summary

Mobile eKYC onboarding flow (Expo React Native) + backend API (Node.js/Express), both TypeScript. A user logs in, completes a 5-step onboarding form, submits for verification, and views status on the Home screen.

## Tech Stack (Confirmed)

| Layer | Technology |
|-------|-----------|
| Mobile | Expo (React Native) + TypeScript |
| Backend | Node.js + Express + TypeScript |
| Navigation | Expo Router (file-based) |
| State Management | Zustand (with persist middleware) |
| HTTP Client | Axios (with interceptors for refresh-retry) |
| Forms | React Hook Form |
| Theming | Token-based (light/dark), persisted via AsyncStorage |
| API Testing | Jest + Supertest |
| Mobile Testing | Jest + React Native Testing Library |
| Storage | AsyncStorage (theme, draft), expo-secure-store (session — optional) |

## Repo Structure

```
/
├── apps/
│   ├── api/          # Express + TypeScript backend
│   └── mobile/       # Expo React Native + TypeScript
└── package.json      # Root (workspace or scripts)
```

## Guide Map

| # | Guide | Milestone | Est. Time | Status |
|---|-------|-----------|-----------|--------|
| 1 | [Project Scaffolding + Backend API](./01-SCAFFOLDING-AND-BACKEND-API.md) | M1 | ~12 min | ⬜ |
| 2 | [Mobile Foundation: Auth, Nav, Theming, Settings](./02-MOBILE-FOUNDATION.md) | M1 | ~12 min | ⬜ |
| 3 | [Mobile Onboarding + Home: Core E2E Flow](./03-MOBILE-ONBOARDING-AND-HOME.md) | M1 | ~12 min | ⬜ |
| 4 | [Backend Production Hardening](./04-BACKEND-HARDENING.md) | M2 | ~8 min | ⬜ |
| 5 | [Mobile Session Lifecycle + Error Handling](./05-MOBILE-SESSION-LIFECYCLE.md) | M2 | ~8 min | ⬜ |
| 6 | [Async Verification + Polling](./06-ASYNC-VERIFICATION-POLLING.md) | M3 | ~8 min | ⬜ |

**Total estimated: ~60 min**

## Milestone → Guide Mapping

### Milestone 1: Core End-to-End Flow (Guides 1–3)
- Backend running with all 5 endpoints
- Mobile app with login → home → onboarding → submit → status flow
- Theme toggle, persistence of draft + theme

### Milestone 2: Production-Ready Essentials (Guides 4–5)
- Centralized validation with fieldErrors
- Auth middleware, structured logging, correlation IDs
- Refresh-then-retry, route guards, error boundaries
- Tests for auth state machine and validation

### Milestone 3: Advanced Feature (Guide 6)
- Async verification processing endpoint
- Status transitions (IN_PROGRESS → APPROVED/REJECTED/MANUAL_REVIEW)
- Mobile polling with intervals + cancellation

## Workflow

1. Build guides in batches of 2–3, review after each batch
2. Pre-flight before each guide (read spec, list assumptions, ask decision questions)
3. Run tests after each guide, confirm passing
4. Track all debts/tests/issues in [tech-debts-and-tests.md](./tech-debts-and-tests.md)
5. One guide = one commit (independently committable, project stays working)

## Key Architecture Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| State management | Zustand | Lightweight, minimal boilerplate, perfect for 4 stores |
| Navigation | Expo Router | File-based routing, built-in Expo support, modern |
| HTTP client | Axios | Interceptors essential for refresh-retry pattern |
| Forms | React Hook Form | Performant, minimal re-renders, great validation |
| Theming | Token-based (custom) | Flexible, no heavy dep, clean design system |
| Storage | AsyncStorage + optional SecureStore | Theme/draft in AsyncStorage, session optionally secure |
| No DB | In-memory Map | Spec says no DB required, keeps it simple |
| Validation | Zod | TypeScript-native, great error mapping to fieldErrors |
| Logging | Pino | Fast, JSON structured, built-in redaction |

## Final Test Coverage

| Platform | Test Files | Total Tests |
|----------|-----------|-------------|
| API (`apps/api/`) | 3 (`auth`, `validation`, `verification`) | 18 |
| Mobile (`apps/mobile/`) | 3 (`onboarding.store`, `auth.store`, `refresh-retry`) | 20 |
| **Total** | **6** | **38** |

## Tech Debt Summary

- **21 total items** tracked across all guides
- **8 resolved** during development (Guides 3, 4, 5)
- **13 remaining** — all Low priority, no blockers
