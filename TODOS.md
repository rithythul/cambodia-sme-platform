# Deferred Items

These are features deferred for post-launch or when partnerships are available.

## Blocked by Partnerships

1. **ABA/Wing Bank API Integration**
   - Need formal partnership agreement
   - Would enable automatic transaction import
   - KHQR payment generation

2. **TikTok/Instagram API Access**
   - Need developer account approval
   - Would enable social commerce features

## Post-Launch Features

3. **CSV/PDF Bank Statement Import**
   - Parse uploaded bank statements
   - Auto-categorize transactions

4. **Multi-Organization Support**
   - User belongs to multiple orgs
   - Switch between businesses

5. **Admin Dashboard**
   - Platform-wide metrics
   - User management
   - Support tools

6. **Product Analytics (PostHog)**
   - Feature usage tracking
   - Funnel analysis
   - A/B testing

## Known Issues

- **30 unit tests failing** — `vi.mocked()` compatibility issue in test files
  - Tests mock Prisma but use wrong syntax
  - Fix: replace `vi.mocked(prisma.x.y)` with `(prisma.x.y as any)`
