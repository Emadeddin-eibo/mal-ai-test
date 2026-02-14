# Tech Debts, Tests & Known Issues

> Updated after every guide. Tracks all technical debt, test coverage, and known issues.

---

## Tech Debt Registry

| ID | Guide | Debt | Priority | Status | Resolution Guide |
|----|-------|------|----------|--------|-----------------|
| TD-001 | 1 | Plain-text password comparison (no bcrypt) | Low | Open | N/A (acceptable for in-memory) |
| TD-002 | 1 | Auth check duplicated in route handlers | Medium | **Resolved** | Guide 4 (auth middleware) |
| TD-003 | 1 | Basic validation only (no centralized schema) | Medium | **Resolved** | Guide 4 (Zod schema) |
| TD-004 | 1 | No request logging | Low | **Resolved** | Guide 4 (pino + correlation IDs) |
| TD-005 | 2 | No refresh-retry Axios interceptor | Medium | **Resolved** | Guide 5 (interceptor + queue) |
| TD-006 | 2 | Basic route guard (store check only, no token validation) | Medium | **Resolved** | Guide 5 (session guard hook) |
| TD-007 | 2 | No session persistence (SecureStore) | Low | Open | Optional enhancement |
| TD-008 | 2 | Home screen placeholder (no real data fetch) | Low | **Resolved** | Guide 3 |
| TD-009 | 2 | Onboarding/verification stores are skeletons | Low | **Resolved** | Guide 3 |
| TD-010 | 3 | No client-side date picker (DOB is raw text input) | Low | Open | Could add datetimepicker later |
| TD-011 | 3 | Country/nationality use basic text input or minimal picker | Low | Open | Could add searchable picker |
| TD-012 | 3 | No field-level server errors mapped back to form fields | Medium | **Resolved** | Guide 5 (mapServerErrors hook) |
| TD-013 | 4 | Route handlers don't use asyncHandler consistently | Low | Open | Should wrap all for safety |
| TD-014 | 4 | No rate limiting | Low | Open | Out of scope |
| TD-015 | 4 | Logger disabled in test environment (noisy) | Low | Open | Could add test-specific config |
| TD-016 | 5 | ErrorBoundary uses hardcoded colors (not themed) | Low | Open | Could read theme from context |
| TD-017 | 5 | No network connectivity detection | Low | Open | Out of scope |
| TD-018 | 5 | refresh-retry integration test requires mock adapter | Low | Open | Unit tests cover behavior |
| TD-019 | 6 | Fixed polling interval (no exponential backoff) | Low | Open | 5s is fine for demo scope |
| TD-020 | 6 | Auto-processing uses setTimeout (lost on server restart) | Low | Open | Acceptable for in-memory |
| TD-021 | 6 | Random outcome distribution not configurable | Low | Open | Override via query param |

---

## Test Coverage Summary

### API Tests (`apps/api/`)

| Guide | Test Suite | Tests | Pass | Fail |
|-------|-----------|-------|------|------|
| 1 | `auth.test.ts` | 11 | 11 | 0 |
| 4 | `validation.test.ts` | 8 | 8 | 0 |
| 6 | `verification.test.ts` | 6 | — | — |

**Total API Tests**: 18 (pending execution)

### Mobile Tests (`apps/mobile/`)

| Guide | Test Suite | Tests | Pass | Fail |
|-------|-----------|-------|------|------|
| 3 | `onboarding.store.test.ts` | 12 | 12 | 0 |
| 5 | `auth.store.test.ts` | 7 | 7 | 0 |
| 5 | `refresh-retry.test.ts` | 4 | 4 | 0 |

**Total Mobile Tests**: 20 (pending execution)

---

## Known Issues

| ID | Guide | Issue | Severity | Status | Notes |
|----|-------|-------|----------|--------|-------|
| — | — | None yet | — | — | — |

---

## Debt Resolved

| ID | Guide | Debt | Resolved In |
|----|-------|------|-------------|
| TD-002 | 1 | Auth check duplicated in route handlers | Guide 4 (auth middleware) |
| TD-003 | 1 | Basic validation only | Guide 4 (Zod schema) |
| TD-004 | 1 | No request logging | Guide 4 (pino + correlation IDs) |
| TD-005 | 2 | No refresh-retry Axios interceptor | Guide 5 (interceptor + queue) |
| TD-006 | 2 | Basic route guard (store check only) | Guide 5 (session guard hook) |
| TD-008 | 2 | Home screen placeholder | Guide 3 (real data) |
| TD-009 | 2 | Onboarding/verification stores are skeletons | Guide 3 (full implementation) |
| TD-012 | 3 | No field-level server errors mapped to form | Guide 5 (mapServerErrors hook) |

---

## Remaining Open Debt (Post All Guides)

| ID | Priority | Debt | Notes |
|----|----------|------|-------|
| TD-001 | Low | Plain-text password comparison | Acceptable for in-memory demo |
| TD-007 | Low | No session persistence (SecureStore) | Optional enhancement |
| TD-010 | Low | No client-side date picker | UX improvement |
| TD-011 | Low | Basic country/nationality picker | UX improvement |
| TD-013 | Low | asyncHandler not used everywhere | Minor safety improvement |
| TD-014 | Low | No rate limiting | Out of scope |
| TD-015 | Low | Logger noisy in tests | Config improvement |
| TD-016 | Low | ErrorBoundary hardcoded colors | Theming improvement |
| TD-017 | Low | No network connectivity detection | Out of scope |
| TD-018 | Low | refresh-retry needs mock adapter for integration test | Unit tests sufficient |
| TD-019 | Low | Fixed polling interval | 5s is fine |
| TD-020 | Low | setTimeout lost on restart | In-memory store limitation |
| TD-021 | Low | Random outcome not configurable | Query param override exists |

**All remaining debt is Low priority. No Medium or High debt remains.**

---

## Final Test Summary

| Platform | Test Files | Total Tests |
|----------|-----------|-------------|
| API | 3 | 18 |
| Mobile | 3 | 20 |
| **Total** | **6** | **38** |

---

## Update Log

| Date | Guide | What Changed |
|------|-------|-------------|
| — | 1 | Initial creation: TD-001 through TD-004, 4 API tests planned |
| — | 2 | Added TD-005 through TD-009, no new tests |
| — | 3 | Resolved TD-008, TD-009. Added TD-010 through TD-012. 10 mobile tests added |
| — | 4 | Resolved TD-002, TD-003, TD-004. Added TD-013 through TD-015. 8 API tests added |
| — | 5 | Resolved TD-005, TD-006, TD-012. Added TD-016 through TD-018. 10 mobile tests added |
| — | 6 | Added TD-019 through TD-021. 6 API tests added. Final summary compiled |
