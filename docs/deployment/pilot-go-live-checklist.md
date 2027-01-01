# Stage 10 — Pilot Deployment & Production Go-Live Checklist

## 1. Engineering & Infrastructure Gates
- [ ] `backend/.env` provisioned from `.env.production.example` with `APP_ENV=production`, `APP_DEBUG=false`, `SESSION_SECURE_COOKIE=true`, `HASH_DRIVER=argon2id`.
- [ ] HTTPS/TLS termination active; HSTS header verified; Nginx Brotli + Gzip compression enabled.
- [ ] Multi-node stateless parity verified: `CACHE_STORE=redis`, `SESSION_DRIVER=redis`, `QUEUE_CONNECTION=redis`, `FILESYSTEM_DISK=s3`.
- [ ] `php artisan migrate --force` and `php artisan db:seed --class=RoleSeeder --force` completed (demo seeders NOT run in production).
- [ ] `GET /api/v1/health/live` and `GET /api/v1/health/ready` return `200 OK`; `composer audit` clean; full CI suite passes.
- [ ] Automated daily encrypted backup (`backup_and_restore.sh`) scheduled and **one full restore drill** documented.
- [ ] OpenTelemetry collector (`infrastructure/monitoring/otel-collector.yaml`) pointed to staging/prod OTLP backend.

## 2. Security, Privacy & Legal Gates (India)
- [ ] Tighten `/api/v1/ux/*` routes from `auth.token:optional` to required `auth.token` before public launch.
- [ ] Enable mandatory MFA (TOTP) for all privileged admin accounts (`super_admin`, `platform_admin`, `finance_operator`, etc.).
- [ ] Indian legal counsel sign-off on DPDP Act 2023 privacy notice, data retention schedule, grievance officer details, GST/invoicing, and emergency/healthcare disclaimers.
- [ ] External API vendor DPAs & training opt-out confirmed (OTP/SMS, WhatsApp Business, Payment Gateway, AI/STT/TTS, Video).
- [ ] Independent penetration test completed and critical/high findings remediated.

## 3. Senior Usability & Pilot Rollout Gates
- [ ] Low-cost Android & 3G/offline matrix (`docs/testing/low-network-device-matrix.md`) executed with representative senior testers (Hindi + English, large font, TalkBack).
- [ ] Feature flags configured to enable pilot cohort progressively: Foundation → Family Care Circle → Talent Marketplace → Sathi AI.
- [ ] Sign-off obtained from: **Product Owner**, **Technical Lead**, **QA Lead**, **Security/Privacy Lead**, **Operations Lead**, and **Finance/Legal**.
