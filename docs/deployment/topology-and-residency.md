# Deployment Topology, Co-Location & Data Residency (Stage 4 Item #36)

## Recommended Production Region (India)
- **Primary region:** India (`ap-south-1` Mumbai or equivalent Indian sovereign region).
- **Backup / DR region:** Secondary Indian region (`ap-south-2` Hyderabad) for encrypted backups.
- **Co-location:** Place stateless PHP-FPM app servers, queue workers, primary MySQL 8, and Redis inside the **same VPC and availability zone** (with Multi-AZ failover for MySQL/Redis) to keep DB/Redis round trips `< 2ms`.

## Stateless Horizontal Scaling Checklist
1. `CACHE_STORE=redis` (shared across all app replicas — never `file`/`array` in multi-node prod).
2. `SESSION_DRIVER=redis` (zero sticky sessions required on the load balancer).
3. `QUEUE_CONNECTION=redis` (dedicated queue worker pods/containers running Horizon on Linux).
4. `FILESYSTEM_DISK=s3` (shared object storage; local disk allowed only in dev/single-node testing).
5. Database connection pooling (`ProxySQL` / managed proxy) enabled once app replicas exceed 4.

## DPDP & Residency Notes
- Keep personal data, consent ledgers, audit logs, and backups in India unless explicit cross-border compliance review approves otherwise (per Doc 26).
- Confirm final provider DPA, encryption-at-rest (AES-256), and retention schedules with counsel prior to Stage 10 pilot launch.
