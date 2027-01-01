# Second Innings · SATHI — Administrator & Operations SOP Manual

## 1. Role Separation & Access Control
All privileged actions require an authenticated token, an explicit RBAC role, a written `reason`, and produce an immutable `audit_logs` entry:
- **Verification Officer (`verification_officer`):** Reviews expert credentials via `POST /api/v1/admin/marketplace/experts/{id}/verify` (`approved` | `rejected` | `suspended`). Never approve without documented credential evidence.
- **Marketplace Moderator (`marketplace_moderator`):** Investigates and resolves disputes via `POST /api/v1/admin/marketplace/disputes/{id}/resolve`.
- **Finance Operator (`finance_operator`):** Processes approved refunds via `POST /api/v1/admin/marketplace/bookings/{id}/refund` with a fresh `Idempotency-Key`. Never delete or alter `payout_ledger_entries`—refunds append compensating `refund_debit` rows.
- **AI Knowledge Editor (`ai_knowledge_editor`):** Creates and approves curated sources via `POST /api/v1/admin/ai/knowledge` and `/{id}/approve`. Has zero access to private member conversations or journals.
- **Security Auditor / Operations Manager (`security_auditor`, `operations_manager`):** Monitors `/api/v1/admin/audit`, `/api/v1/admin/scalability/status`, and `/api/v1/admin/observability/metrics`.

## 2. Incident Severity & Response
- **P1 (Immediate):** Suspected data breach, unauthorized family/AI access, payment ledger discrepancy, or SOS pipeline failure → declare incident commander, disable affected feature flag, preserve `audit_logs` and `sathi-structured.jsonl`, notify stakeholders.
- **P2 (Urgent):** Major module outage or OTP/login disruption → check `/api/v1/health/ready` and `/api/v1/admin/scalability/status` (circuit breakers & dead-letter outbox).
- **P3 (Standard):** Individual UI/functional bug → log ticket with `X-Request-Id` and `traceparent`.

## 3. Routine Operations
- **Daily:** Automated encrypted MySQL 8 backup (`infrastructure/scripts/backup_and_restore.sh backup`) + check `outbox.dead_letter` count.
- **Weekly:** Review `ai_safety_events` spikes and expert verification turnaround time.
- **Quarterly:** Execute isolated backup restore drill (`backup_and_restore.sh restore`), rotate external API keys, and recertify privileged RBAC accounts.
