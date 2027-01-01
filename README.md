# SECOND INNINGS RETIREES 2.0 (`SATHI`)

A fast, senior-friendly, secure, and scalable digital ecosystem for retired and senior citizens combining three integrated pillars:
1. **Family Care Circle** — Consent-driven family coordination, granular revocable permissions, check-ins, offline-safe shared tasks, emergency contacts, and SOS alerts (`112` disclaimer).
2. **Retiree Talent Marketplace** — Verified retiree expert profiles, cached cursor-paginated listings, enquiries, explicit booking workflows, HMAC-verified idempotent payments, append-only integer-paise financial ledger, refunds, reviews, and dispute moderation.
3. **Sathi AI** — Provider-independent AI companion with automatic safe fallback, curated versioned knowledge citations, medical/financial/legal/prompt-injection safety guardrails, confirmation-gated actions, SSE streaming, daily quotas, and strictly private senior journals.

## Repository Structure
- `backend/` — Laravel 12 modular monolith (`app/Modules/{Catalog,Media,Platform,Ux,Security,Infrastructure,Observability,FamilyCareCircle,TalentMarketplace,SathiAI}`)
- `mobile_flutter/` — Flutter + Riverpod senior-first offline-first mobile shell
- `openapi/openapi.yaml` — OpenAPI 3.1 specification (78 `/api/v1` routes)
- `infrastructure/` — Docker (PHP 8.3-FPM, Nginx Brotli/Gzip, MySQL 8, Redis 7), LB config, CDN rules, OTel collector, backup/restore & benchmark scripts
- `docs/` — ADRs, deployment topology, rollback runbook, low-network device matrix, Hindi/English user manual, admin SOP, and pilot go-live checklist
- `.github/workflows/ci.yml` — Automated CI pipeline (PHP 8.3, `composer audit`, PHPUnit, route check, client secret scan)

## Quick Start
### Option A: Docker Compose (Recommended — PHP 8.3 + MySQL 8 + Redis 7 + Nginx)
```bash
cp backend/.env.example backend/.env
# Update DB/Redis values per docs/stage-1-docker-env.md
docker compose up -d --build
docker compose exec app php artisan migrate --force
docker compose exec app php artisan db:seed --class=RoleSeeder --force
```

### Option B: Local PHP / SQLite Dev & Tests
```bash
cd backend
php artisan migrate --force
php artisan db:seed --force
php artisan test
php artisan serve
```

### Flutter Mobile Shell
```bash
cd mobile_flutter
flutter pub get
flutter test
```
