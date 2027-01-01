# Automated Rollback, Backup & Recovery Runbook (Stage 5 Items #37 & #42)

## 1. Release & Automated Rollback Policy
1. Every production release is tagged with an immutable artifact/image version (`sathi-api:vX.Y.Z`).
2. **Pre-deploy gate:** Run encrypted MySQL backup (`infrastructure/scripts/backup_and_restore.sh backup`) before any schema migration.
3. **Expand-and-contract migrations:**
   - All schema migrations MUST be backward-compatible with the currently running release (`N-1`).
   - Add nullable columns/new tables first; never drop or rename live columns in the same release.
   - **Never automatically run `migrate:rollback` on destructive migrations in production.**
4. **Post-deploy health gate:**
   - Poll `GET /api/v1/health/live` and `GET /api/v1/health/ready` for 60 seconds after shifting canary traffic.
   - Verify 5xx error rate `< 1%` and `p95` within SLO via `GET /api/v1/admin/observability/metrics`.
   - If health checks fail, immediately re-point the load balancer / orchestrator to image `N-1` and disable new feature flags.

## 2. Backup Schedule & Restoration Drill
- **Daily automated encrypted full MySQL 8 dump** (AES-256-CBC + PBKDF2 + SHA-256 checksum) stored in a separate DR region (`ap-south-2`).
- **Uploaded media:** Object storage versioning + cross-region replication.
- **Retention:** 30 days daily + 12 months monthly (confirm legal/tax retention with counsel before Stage 10).
- **Quarterly restore drill:** Execute `backup_and_restore.sh restore <file>` into an isolated `sathi_restore_drill` database, verify row counts on `users`, `consents`, `audit_logs`, and financial ledgers, and log drill evidence.
