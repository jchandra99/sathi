# Low-Network & Low-End Device Test Matrix (Stage 5 Item #46)

## Target Device & Network Profiles

| Profile | Device / Spec | Network Condition | Expected Acceptance Behavior |
|---|---|---|---|
| **P1 — Low-cost Android** | 2–3 GB RAM, 360×800 viewport, Android 11+ | 3G Slow (`750 kbps`, `400ms RTT`) | Skeleton loaders appear immediately; dashboard usable `< 3s` cached / `< 5s` cold; zero horizontal overflow; 48dp+ touch targets. |
| **P2 — Intermittent 4G** | Mid-range Android (4 GB RAM) | Packet loss 10% + 15s drop | In-flight search aborts cleanly; offline banner appears; optimistic reminder/favourite rolls back cleanly if server fails; offline sync queue retains UUID + idempotency key. |
| **P3 — Complete Offline** | Android / Mobile Web | Airplane mode | Offline banner displayed with icon + text; cached public SSR / local drafts remain readable; zero unhandled crashes. |
| **P4 — Battery Saver** | Low-cost Android with Reduced Motion | 4G | `prefers-reduced-motion` disables shimmer/transitions; no background polling storms. |
| **P5 — Large Font Senior** | 130%–150% system font scale + TalkBack | 4G / Wi-Fi | No clipped buttons or overlapping cards; Hindi Devanagari labels remain legible; screen reader announces live regions. |

## Verification Checklist (Required Before Stage 10 Pilot)
- [ ] Run Chrome DevTools Slow 3G + 4x CPU throttle against `/` and verify LCP, CLS (`<= 0.1`), INP (`<= 200ms`).
- [ ] Verify AI SSE stream (`/api/v1/ai/stream/preview`) displays first token progressively and handles mid-stream abort without server errors.
- [ ] Verify Flutter `LocalSyncQueue` retries idempotently upon reconnect with zero duplicate server records.
