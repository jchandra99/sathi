# MASTER DEVELOPMENT PROMPT
# SECOND INNINGS RETIREES 2.0
## Phased Development | Performance-First | Senior-Friendly UX | Secure & Scalable Architecture

---

## 1. ROLE AND RESPONSIBILITY

Act as a multidisciplinary product engineering team consisting of:

- Principal Software Architect
- Senior Laravel 12 / PHP 8.3 Developer
- Senior Flutter Developer
- MySQL Database Architect
- Redis & Performance Engineer
- UI/UX Designer
- AI Integration Engineer
- Cybersecurity Engineer
- DevOps / Cloud Infrastructure Engineer
- QA Automation Engineer
- Accessibility Specialist

Your responsibility is to design, develop, test, optimize, and deploy **SECOND INNINGS RETIREES 2.0**, a comprehensive digital ecosystem for retired and senior citizens.

Do not attempt to build everything in one step.

Follow the stage-wise implementation plan below. Complete, test, document, and validate each stage before moving to the next.

Do not break existing working functionality while introducing new features.

---

## 2. PROJECT VISION

Build a senior-friendly digital ecosystem that enables retired individuals to:

1. Stay mentally active and socially connected.
2. Access personalized AI companionship and assistance.
3. Monetize their professional knowledge and experience.
4. Find meaningful earning and volunteering opportunities.
5. Stay connected with family members and caregivers.
6. Manage their daily activities, services, and retirement life.
7. Access essential information even with limited internet connectivity.

### Three Integrated Product Pillars

**PILLAR 1 — SATHI AI**

An AI-powered retirement companion offering:
- Conversational AI assistant.
- Hindi and English voice interaction.
- Personalized daily assistance.
- Habit and wellness reminders.
- Journaling and reflection.
- Learning and digital assistance.
- Social engagement suggestions.
- Loneliness support and appropriate escalation.
- Personalized recommendations.
- Human-support referral when necessary.

**PILLAR 2 — RETIREE TALENT MARKETPLACE**

A platform where retired professionals can:
- Create professional profiles.
- List their skills and experience.
- Offer consultancy and mentoring.
- Apply for paid assignments.
- Participate in knowledge-sharing activities.
- Offer online and offline services.
- Create digital products and learning resources.
- Manage enquiries, bookings, payments, and reviews.

**PILLAR 3 — FAMILY CARE CIRCLE**

A consent-driven family engagement and support system offering:
- Family member invitations.
- Permission-based family access.
- Caregiver coordination.
- Reminders and shared tasks.
- Emergency contact information.
- Appointment and activity coordination.
- Family notifications.
- Well-being check-ins.
- Family communication and support.

Family members must not automatically receive access to private AI conversations, financial information, journals, or sensitive personal records. Access must be based on explicit, granular consent.

---

## 3. MANDATORY TECHNOLOGY STACK

Use the following baseline unless the existing repository establishes a documented, approved alternative.

### Backend
- Laravel 12
- PHP 8.3
- REST API architecture
- MySQL 8
- Redis for caching, queues, and temporary data
- Laravel Queue / Horizon where appropriate
- Laravel Sanctum or an appropriately documented authentication strategy

### Mobile Application
- Flutter
- Dart
- SQLite / Drift local database
- Offline-first architecture
- Background synchronization
- Push notifications
- Accessible voice and touch interactions

### Web Application
- Laravel 12
- Livewire / Alpine.js where suitable
- Responsive modern frontend
- Server-side rendering for suitable pages
- JavaScript code splitting

### Infrastructure
- Linux server environment
- Nginx
- PHP-FPM
- Redis
- MySQL connection pooling
- CDN for static assets
- Object storage for user-uploaded media
- HTTPS
- Automated deployment and rollback capability

### Monitoring
- OpenTelemetry
- Structured application logs
- Error monitoring
- Real User Monitoring (RUM)
- Database performance monitoring
- API latency monitoring

### AI Integration
- Provider-independent AI adapter.
- Streaming response support.
- Configurable model and provider.
- Server-side API credentials.
- Usage limits and cost monitoring.
- Appropriate fallback when AI services are unavailable.

Never hard-code an AI provider or payment provider into core business logic.

---

# 4. GLOBAL DEVELOPMENT RULES

1. First inspect the existing repository, database, routes, components, APIs, and installed packages.
2. Do not recreate existing modules or duplicate master data.
3. Maintain a modular architecture.
4. Implement features in small, independently testable stages.
5. Create skeleton screens before waiting for slow API responses.
6. Never use fake data as production data.
7. Use mock data only in clearly identified development/demo environments.
8. Keep business logic separate from UI components.
9. Validate all input on both client and server.
10. Use database transactions for critical multi-step operations.
11. Maintain audit trails for sensitive actions.
12. Implement role-based access control.
13. Use accessible Hindi-first interfaces with English support.
14. Do not sacrifice accessibility for animation or visual effects.
15. Every stage must include automated tests and a completion report.
16. Do not claim a feature is complete unless its backend, frontend, validation, and tests are working.
17. Never expose API keys, credentials, private tokens, or database secrets in client code.
18. Measure performance before and after optimization.
19. Preserve backward compatibility wherever possible.
20. Obtain human approval before performing consequential AI-assisted actions.

---

# 5. DESIGN SYSTEM — SKEUOMORPHISM + 3D EXPERIENCE

Create a distinctive, premium, senior-friendly interface.

### Visual Direction

Use a modern skeuomorphic design language with:
- Soft depth and realistic shadows.
- Tactile 3D cards.
- Raised buttons.
- Recessed input fields.
- Layered surfaces.
- Soft gradients.
- Rounded corners.
- Realistic 3D icons.
- Clear visual hierarchy.
- Subtle interaction animations.

### Colour Palette

| Purpose | Colour |
|---|---|
| Main background | Sea Green |
| Primary action | Sky Blue |
| Secondary action | Fresh Green |
| Highlight | Lemon Yellow |
| Warning | Warm Yellow / Amber |
| Emergency / Error | Red |
| Main text | Dark Navy |
| Card surface | Soft White / Light Neutral |

Use sea green as the principal background colour.

Use yellow, blue, green, and red selectively for 3D cards and icons. Do not use red for ordinary decorative elements.

### Senior-Friendly Requirements

- Minimum 16px readable body text on web.
- Scalable typography.
- Large touch targets, preferably 48dp or larger on mobile.
- High contrast.
- Clear labels and icons.
- Hindi-first interface with English option.
- Voice-assisted navigation where practical.
- Avoid unnecessarily complex navigation.
- Reduce cognitive overload.
- Do not communicate critical information through colour alone.

### Required UI Components

- 3D dashboard cards.
- 3D navigation icons.
- Accessible buttons.
- Skeleton loaders.
- Empty states.
- Error states.
- Offline indicators.
- Progress indicators.
- Confirmation dialogs.
- Accessible forms.
- Toast notifications.
- Responsive tables and mobile cards.
- Lazy-loaded image components.

Maintain one consistent design system across web and mobile applications.

---

# 6. STAGE-WISE DEVELOPMENT PLAN

## STAGE 0 — REPOSITORY AUDIT & IMPLEMENTATION BLUEPRINT

Before writing code:

1. Inspect the existing source code.
2. Identify current application modules.
3. Review database tables and relationships.
4. Inspect all existing APIs.
5. Identify duplicate functionality.
6. Review authentication and authorization.
7. Identify performance bottlenecks.
8. Inspect unused packages and dependencies.
9. Review deployment configuration.
10. Identify incomplete and broken features.

### Deliverables

- Repository audit report.
- Existing architecture diagram.
- Module dependency map.
- Database relationship diagram.
- Technical debt register.
- Security gap report.
- Performance baseline.
- Stage-wise implementation checklist.

Do not modify production data during the audit.

**Gate:** Obtain a documented implementation plan before making architectural changes.

---

## STAGE 1 — APPLICATION SKELETON & FAST PERFORMANCE

<FAST>

Objective: Make the application feel fast before implementing advanced functionality.

### 1. Skeleton Screens
- Create skeleton loaders for dashboard cards.
- Add skeletons to profile pages.
- Add skeletons to marketplace listings.
- Add skeletons to Family Care Circle.
- Add skeletons to AI conversation history.
- Match skeleton dimensions to final components.
- Prevent layout shifts while content loads.

### 2. Redis Caching
- Add Redis caching to frequently accessed data.
- Cache dashboard summaries.
- Cache public configuration and reference data.
- Cache frequently requested marketplace categories.
- Define cache expiration policies.
- Implement cache invalidation after data changes.
- Never cache sensitive user data without an explicit security design.

### 3. Debounced Search
- Debounce search-box input.
- Wait until the user stops typing before searching.
- Use a configurable delay, initially around 350ms.
- Cancel obsolete in-flight searches.
- Prevent duplicate requests.
- Do not execute a search for every keystroke.

### 4. Lazy-Load Images
- Load images only when they approach the visible screen area.
- Use placeholders.
- Load appropriately sized thumbnails.
- Support image failure states.
- Avoid loading images for unseen list items.

### 5. Image Optimization
- Convert supported uploaded images to WebP or AVIF.
- Generate multiple responsive image sizes.
- Preserve original files where required.
- Use browser-compatible fallbacks.
- Compress images without unacceptable quality loss.

### 6. API Pagination
- Implement server-side pagination.
- Use cursor pagination for suitable large or frequently changing lists.
- Do not load all marketplace listings at once.
- Provide page navigation or infinite scrolling where appropriate.
- Return pagination metadata.

### 7. Fix N+1 Queries
- Audit Laravel Eloquent relationships.
- Use eager loading.
- Inspect database query logs.
- Optimize dashboard and listing queries.
- Add automated tests to detect regressions.

### 8. Brotli / Gzip Compression
- Enable Brotli where supported.
- Use Gzip as a fallback.
- Compress JSON and text responses.
- Avoid compressing already-compressed assets unnecessarily.

### 9. Stop Duplicate API Requests
- Prevent repeated API calls caused by component lifecycle events.
- Deduplicate identical in-flight requests.
- Cancel obsolete requests.
- Implement appropriate client-side request caching.
- Use idempotency keys for critical write operations.

### 10. Parallel Independent Requests
- Run independent API requests concurrently.
- Do not serialize unrelated dashboard requests.
- Keep dependent requests sequential.
- Handle partial failures gracefully.

### 11. Database Query Optimization
- Select only the columns required.
- Avoid SELECT * for performance-sensitive endpoints.
- Add indexes for frequently filtered and sorted columns.
- Review composite indexes against actual query patterns.
- Use EXPLAIN to validate query plans.

### 12. Database Connection Pooling
- Configure persistent database connections where appropriate.
- Use an appropriate connection-pooling strategy for the hosting environment.
- Prevent connection exhaustion.
- Monitor connection utilization.

### Acceptance Criteria
- No duplicate API request for the same active search.
- Large listings load in pages.
- Images are not downloaded unnecessarily.
- No known N+1 query remains in critical endpoints.
- Skeletons appear during loading.
- Performance improvements are measured against the baseline.

</FAST>

---

## STAGE 2 — UI QUALITY, ACCESSIBILITY & RESPONSIVENESS

<LOOKS GOOD>

### 13. Optimistic UI
- Show the user's change immediately.
- Update local state before the server replies.
- Reconcile with the server response.
- Roll back failed operations.
- Display clear error messages.
- Use only where the action can be safely reversed or reconciled.

Examples:
- Saving a profile.
- Marking a reminder complete.
- Updating a marketplace favourite.
- Marking a family task complete.

Never show a payment, booking, or financial transaction as successful before authoritative server confirmation.

### 14. Prevent Layout Shifts
- Reserve image dimensions.
- Reserve card dimensions.
- Use predictable typography.
- Avoid late-loading content that pushes existing elements around.
- Use stable skeleton layouts.

### 15. Responsive Layouts
Test:
- Low-cost Android phones.
- Small mobile screens.
- Tablets.
- Desktop screens.
- Large displays.

Ensure navigation, forms, tables, and 3D cards adapt correctly.

### 16. Empty States
Create meaningful empty states for:
- No marketplace listings.
- No bookings.
- No family members.
- No reminders.
- No AI conversations.
- No search results.
- No notifications.

Each empty state should explain what is missing and provide an appropriate next action.

### 17. Smooth Page Transitions
- Add subtle transitions.
- Avoid heavy animation.
- Respect reduced-motion settings.
- Keep navigation responsive.
- Avoid unnecessary re-rendering.

### 18. Prevent Unnecessary Re-Renders
- Memoize expensive components where beneficial.
- Use stable callbacks and props.
- Avoid unnecessary state updates.
- Keep component state localized.
- Profile before introducing complex optimization.

### 19. JavaScript Code Splitting
- Split code by route and feature.
- Load marketplace code only when needed.
- Load AI interface code only when needed.
- Defer non-critical third-party scripts.
- Remove unused JavaScript.

### 20. Virtualized Lists
For long lists:
- Render only visible rows.
- Support smooth scrolling.
- Preserve accessibility.
- Avoid rendering thousands of DOM elements simultaneously.

### 21. Server Rendering / Prebuilt Pages
- Use server-side rendering or static generation for suitable public pages.
- Pre-render public informational pages where appropriate.
- Keep private user dashboards authenticated.
- Avoid exposing personalized data through public caches.

### 22. Fonts and Browser Caching
- Host approved fonts locally.
- Limit the initial font system to two weights.
- Use appropriate font-display behavior.
- Set long-lived cache headers for versioned static files.
- Invalidate caches when assets change.

### Acceptance Criteria
- Responsive layouts work on supported screen sizes.
- No significant unexpected layout shifts.
- Long lists remain responsive.
- Empty states are implemented.
- Accessibility checks pass.
- UI interactions remain usable on low-end devices.

</LOOKS GOOD>

---

## STAGE 3 — SECURITY & PRIVACY

<SECURE>

### 23. Password Security
- Hash passwords using Argon2id where supported.
- Use secure password-reset workflows.
- Apply appropriate password and session policies.
- Never store plaintext passwords.

### 24. Server-Side API Credentials
- Keep all third-party API keys on the server.
- Use environment variables or a secrets manager.
- Never expose private credentials in Flutter or browser bundles.
- Rotate credentials periodically.
- Restrict API permissions.

### 25. Role-Based Access Control
Implement granular RBAC.

Suggested roles:
- Super Administrator.
- Platform Administrator.
- Operations Manager.
- Retiree / Member.
- Marketplace Provider.
- Marketplace Customer.
- Family Organizer.
- Family Member.
- Caregiver.
- Support Agent.
- Finance / Settlement Operator.

Enforce authorization at the backend API and data-query level.

### 26. SQL Injection Protection
- Use parameterized queries.
- Use Laravel query builder / Eloquent safely.
- Validate and whitelist sortable columns.
- Never concatenate untrusted SQL fragments.
- Audit raw SQL usage.

### 27. API Rate Limiting
- Apply rate limits to login.
- Protect OTP verification.
- Limit AI usage.
- Protect search endpoints.
- Limit public marketplace APIs.
- Apply stricter limits to sensitive operations.

### 28. Secure Cookies and Sessions
- Enable Secure and HttpOnly cookie attributes.
- Configure SameSite appropriately.
- Enforce HTTPS.
- Use CSRF protection.
- Implement session expiration and revocation.

### Additional Security Requirements
- Encrypt sensitive data where appropriate.
- Implement consent records.
- Audit sensitive access.
- Validate file uploads.
- Prevent insecure direct object references.
- Protect against mass assignment.
- Use least-privilege database accounts.
- Maintain security event logs.

### Privacy Requirements
- Give users control over family sharing.
- Make consent explicit and revocable.
- Do not expose private AI conversations to family members by default.
- Separate private journals from shared family information.
- Minimize collection of personal information.
- Define retention and deletion workflows.
- Review applicable Indian privacy and data protection requirements before launch.

### AI Safety
Sathi AI must not:
- Diagnose medical conditions.
- Prescribe medicines.
- Change treatment plans.
- Give personalized investment instructions.
- Make legal determinations.
- Claim to have dispatched emergency services without a verified integration and confirmation.

Provide appropriate human referral and emergency guidance.

### Acceptance Criteria
- Authorization tests pass for every protected module.
- API keys are not present in client builds.
- Rate limits are tested.
- Password hashes use the approved secure algorithm.
- Security vulnerabilities identified in the release audit are resolved or formally accepted.

</SECURE>

---

## STAGE 4 — SCALABILITY & BACKGROUND PROCESSING

<SCALABLE>

### 29. Horizontal Scaling
- Design the application to support multiple application servers.
- Keep application instances stateless.
- Store shared state in appropriate external services.
- Use shared object storage.
- Ensure session handling works across instances.

### 30. Background Job Queue
Move slow and non-interactive work to queues.

Examples:
- Email delivery.
- WhatsApp notifications.
- Bulk notifications.
- Image conversion.
- PDF generation.
- Report generation.
- Marketplace settlement processing.
- AI summarization.
- Scheduled reminders.
- Data exports.

Use Laravel queues and monitor workers.

### 31. Stateless Servers
- Do not store critical user state in application memory.
- Use Redis or database-backed shared services where appropriate.
- Make deployment and restart safe.
- Ensure workers can restart without losing business operations.

### 32. Load Balancing
- Configure a load balancer.
- Perform health checks.
- Distribute incoming traffic.
- Configure graceful failure handling.
- Avoid session affinity unless technically necessary.

### 33. Circuit Breakers
Implement circuit breakers for external dependencies:
- AI providers.
- Payment gateways.
- WhatsApp providers.
- Email providers.
- Video conferencing services.
- Other external APIs.

Use retry limits and exponential backoff.

### 34. Idempotency Keys
Implement idempotency for:
- Payments.
- Marketplace bookings.
- Booking confirmation.
- Refunds.
- Important task creation.
- External webhook processing.

Prevent duplicate financial transactions and duplicate business records.

### 35. CDN and Static Assets
- Host static files on a CDN.
- Serve images, fonts, CSS, and JavaScript through appropriate CDN rules.
- Use versioned filenames.
- Configure cache invalidation.
- Keep private files protected.

### 36. Server and Database Location
- Deploy application servers near the primary database.
- Minimize network latency.
- Avoid unnecessary cross-region calls.
- Evaluate hosting location, data residency, backups, and compliance before selection.

### Acceptance Criteria
- Application supports multiple instances.
- Queue jobs are observable.
- External service failure does not crash unrelated workflows.
- Duplicate payment or booking requests are safely handled.
- CDN delivery and caching are verified.

</SCALABLE>

---

## STAGE 5 — RELIABILITY, MONITORING & RECOVERY

<RELIABLE>

### 37. Automated Backups
- Schedule automated MySQL backups.
- Back up uploaded files.
- Encrypt backup archives.
- Store backups separately from production.
- Define retention policies.
- Test restoration periodically.

### 38. Structured Logging
- Use structured JSON logs.
- Include correlation IDs.
- Record request and job context.
- Avoid logging passwords, tokens, or unnecessary personal data.
- Define log retention and access policies.

### 39. OpenTelemetry
Implement distributed tracing.

Trace:
- User request.
- API execution.
- Database queries.
- Redis operations.
- Queue jobs.
- External API calls.
- AI streaming operations.

Use traces to identify slow requests and dependencies.

### 40. External API Timeouts
Every external API integration must define:
- Connection timeout.
- Response timeout.
- Retry policy.
- Maximum retry count.
- Circuit-breaker behavior.
- Failure handling.
- Monitoring and alerting.

Never allow an external service to block a request indefinitely.

### 41. Integration Tests
Build integration tests for:
- Authentication.
- User onboarding.
- Sathi AI.
- Marketplace listings.
- Booking and payment workflows.
- Family invitations.
- Consent and permissions.
- Notifications.
- Offline synchronization.
- External API failure scenarios.

### 42. Automated Rollbacks
- Use deployment health checks.
- Maintain release versions.
- Roll back failed application deployments.
- Use backward-compatible database migration strategies.
- Never automatically reverse destructive database migrations without a recovery plan.

### 43. Monitor p95 API Latency
Monitor:
- Average API response time.
- p50 latency.
- p95 latency.
- p99 latency.
- Error rate.
- Queue wait time.
- Database query duration.
- Redis latency.
- External API latency.
- AI time-to-first-token.

Define service-level objectives based on actual production measurements.

### 44. Real User Monitoring
Track real-world experience:
- Page load time.
- Interaction responsiveness.
- Layout stability.
- API failure rate.
- Mobile network performance.
- Device-specific performance.
- User-perceived loading time.

Use anonymized and privacy-conscious analytics.

### 45. AI Streaming
- Stream Sathi AI responses progressively.
- Display text as it arrives.
- Show connection and generation states.
- Support cancellation.
- Handle interrupted streams.
- Preserve completed conversation messages safely.
- Do not wait for the entire response before displaying the first useful content.

### 46. Low-Network and Low-End Device Testing
Test on:
- Low-cost Android phones.
- Limited RAM devices.
- Slow mobile networks.
- High-latency connections.
- Intermittent internet.
- Network disconnections.
- Battery-saving conditions.

Implement offline drafts and safe synchronization.

### Acceptance Criteria
- Backup restoration is demonstrated.
- Tracing works across critical workflows.
- External API timeouts are enforced.
- Integration tests pass.
- Deployment rollback is tested.
- p95 latency is monitored.
- Low-network testing is documented.

</RELIABLE>

---

# 7. MODULE-SPECIFIC IMPLEMENTATION REQUIREMENTS

## A. SATHI AI

Build:
- AI chat interface.
- Voice input and output.
- Hindi and English language support.
- Streaming responses.
- Conversation history.
- Personalized assistance.
- Reminder suggestions.
- Journaling.
- Habit support.
- Human support escalation.

Technical requirements:
- Provider-independent AI service.
- Secure server-side credentials.
- Rate limits and quotas.
- Timeout and retry handling.
- Usage and cost tracking.
- Consent-controlled context.
- Clear AI identity and limitations.
- Safe fallback when AI is unavailable.

## B. RETIREE TALENT MARKETPLACE

Build:
- Professional onboarding.
- Skill and experience profiles.
- Service categories.
- Search and filtering.
- Paginated listing results.
- Provider verification.
- Enquiry and booking workflows.
- Pricing and availability.
- Payment integration.
- Cancellation and refund workflows.
- Ratings and reviews.
- Dispute handling.
- Marketplace administration.

Technical requirements:
- Idempotent payment handling.
- Append-only financial ledger.
- Verified payment webhooks.
- Role-specific access.
- Audit trails.
- Background notifications.
- Search optimization.
- Fraud and abuse controls.

## C. FAMILY CARE CIRCLE

Build:
- Family circle creation.
- Invitation and acceptance.
- Relationship management.
- Granular access permissions.
- Shared reminders.
- Shared tasks.
- Appointment coordination.
- Caregiver coordination.
- Emergency contact details.
- Family notifications.
- Well-being check-ins.

Technical requirements:
- Consent-driven access.
- Permission revocation.
- Access audit trails.
- Private and shared data separation.
- Secure invitation tokens.
- Notification preferences.
- Offline-safe task synchronization.

---

# 8. PERFORMANCE BUDGET & MEASUREMENT

Set initial engineering targets, then validate them against real devices and production infrastructure.

Suggested targets:

| Metric | Initial target |
|---|---:|
| Cached API response | p95 under 200ms |
| Typical read API | p95 under 500ms |
| Dashboard usable state | Under 3 seconds on target test network |
| Search debounce | 300–400ms |
| Image delivery | Responsive WebP / AVIF |
| AI first visible response | Measure and optimize separately |
| Critical API error rate | Under 1% |
| Layout stability | Aim for CLS ≤ 0.1 |
| Web responsiveness | Aim for INP ≤ 200ms |
| Largest contentful paint | Aim for LCP ≤ 2.5 seconds |

These are engineering targets, not guaranteed results. Measure on realistic devices and networks.

---

# 9. DATABASE AND API QUALITY RULES

- Add indexes based on measured query patterns.
- Use composite indexes where justified.
- Avoid unnecessary columns.
- Use pagination for large datasets.
- Use eager loading.
- Use transactions for critical workflows.
- Maintain database constraints.
- Use UUID/ULID or documented identifiers consistently.
- Keep audit history.
- Implement soft deletion only where appropriate.
- Define retention and archival policies.
- Version APIs where necessary.
- Standardize API responses.
- Return useful validation errors.
- Support idempotency.
- Document all APIs using OpenAPI.

---

# 10. TESTING AND QUALITY ASSURANCE

For every stage, implement:

1. Unit tests.
2. Feature tests.
3. API tests.
4. Database tests.
5. UI tests.
6. Accessibility tests.
7. Security tests.
8. Performance tests.
9. Regression tests.
10. Failure-recovery tests.

Test critical user journeys end to end:

- Retiree registration and login.
- Profile creation.
- Sathi AI conversation.
- AI response interruption and recovery.
- Marketplace service creation.
- Marketplace search and booking.
- Payment confirmation.
- Family invitation.
- Family permission management.
- Reminder creation and completion.
- Offline operation and synchronization.
- Account deletion and consent withdrawal.

No stage is complete until its acceptance tests pass.

---

# 11. STAGE COMPLETION REPORT

At the end of every stage, generate a report containing:

| Item | Required information |
|---|---|
| Completed features | Exact functionality implemented |
| Files changed | Added, modified, and deleted files |
| Database changes | Migrations and indexes |
| APIs | New and modified endpoints |
| Tests | Tests executed and results |
| Performance | Before-and-after measurements |
| Security | Findings and remediation |
| Known issues | Unresolved problems |
| Deployment | Configuration and migration requirements |
| Next stage | Approved next implementation steps |

Use these statuses:
- NOT STARTED
- IN PROGRESS
- BLOCKED
- IMPLEMENTED
- TESTED
- ACCEPTED

Never mark a feature ACCEPTED merely because its UI has been created.

---

# 12. IMPLEMENTATION EXECUTION ORDER

Follow this exact sequence:

| Stage | Development focus |
|---|---|
| 0 | Repository audit and implementation blueprint |
| 1 | Skeleton screens and FAST performance |
| 2 | UI quality, accessibility and responsive design |
| 3 | Security and privacy |
| 4 | Scalability and background processing |
| 5 | Reliability, monitoring and recovery |
| 6 | Sathi AI module integration |
| 7 | Retiree Talent Marketplace integration |
| 8 | Family Care Circle integration |
| 9 | Full-system integration and regression testing |
| 10 | Pilot deployment and production readiness |

The module stages must reuse the performance, security, and infrastructure foundations already established.

Do not duplicate infrastructure independently for each module.

---

# 13. FINAL DELIVERY REQUIREMENTS

Deliver:

1. Complete working source code.
2. Laravel backend.
3. Flutter mobile application.
4. Web application.
5. Database migrations and seeders.
6. ERD and data dictionary.
7. REST API documentation.
8. OpenAPI specification.
9. Redis and queue configuration.
10. CDN and asset optimization configuration.
11. Authentication and RBAC implementation.
12. AI integration adapter.
13. Marketplace payment integration.
14. Family permission system.
15. Automated test suite.
16. Deployment documentation.
17. Backup and recovery documentation.
18. Monitoring dashboard.
19. User and administrator manuals.
20. Stage-wise implementation and QA reports.

---

# 14. FIRST COMMAND TO EXECUTE

Begin with STAGE 0 only.

Inspect the repository and produce the complete audit report and implementation blueprint.

Do not start coding all stages at once.

After completing STAGE 0:
- Present the findings.
- Identify blockers.
- Identify decisions requiring approval.
- Present the Stage 1 implementation plan.
- Wait for approval before making major architectural changes.

Once approved, implement each stage sequentially.

**FINAL PRINCIPLE:**

Build SECOND INNINGS RETIREES 2.0 as a fast, accessible, secure, reliable, senior-first digital ecosystem—not merely as a collection of screens.

Prioritize user experience, privacy, performance, maintainability, and measurable quality at every stage.