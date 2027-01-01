# ADR-0001: Stage 0 Baseline Architecture Decisions

**Date:** 2026-12-25  
**Status:** Accepted (Approved by Project Owner)

## Decisions

| ID | Topic | Decision | Rationale |
|---|---|---|---|
| D1 | Runtime & Parity | Docker Compose (`PHP 8.3-FPM` + `Nginx` + `MySQL 8.0` + `Redis 7.2` + Queue Worker) | Matches production Linux parity including `pcntl` (Horizon), `ext-redis`, and MySQL 8.0. Local XAMPP PHP 8.2.12 remains usable for unit tests with SQLite. |
| D2 | Visual Design System | Hybrid: Sea Green / Teal calm base + soft tactile 3D skeuomorphic cards + WCAG-minded contrast + 18px/18sp target body | Combines `Prompt_SATHI.md` §5 identity with `.docx` Doc 13 accessibility standards. |
| D3 | Domain Module Order | Stages 6–8: `Family Care Circle → Retiree Talent Marketplace → Sathi AI` | Lower regulatory/AI risk first; proves the consent engine before AI context integration. |
| D4 | Repository Structure | Monorepo: `backend/` (Laravel 12 API + Admin/Web SSR), `mobile_flutter/`, `infrastructure/`, `openapi/`, `docs/` | Eliminates duplicated models, policies, and migrations between API and Admin web portal. |
| D5 | Primary Keys | `ULID` strings | Non-enumerable identifiers and safe offline-first client mutation generation. |
| D6 | Flutter State Management | `Riverpod` (with MVVM + Repository layered architecture) | Predictable async/skeleton loading states, clean DI, and testable ViewModels. |

## Consequences

- All new Laravel modules live under `backend/app/Modules/<Domain>/`.
- API uses `/api/v1` with standardized envelope `{ data, meta, request_id }` and `{ error: { code, message, field_errors }, request_id }`.
- Money is stored strictly in integer minor units (paise) + ISO 4217 currency code.
- Timestamps are stored in UTC (`+00:00`) and localized at presentation (`Asia/Kolkata`).
