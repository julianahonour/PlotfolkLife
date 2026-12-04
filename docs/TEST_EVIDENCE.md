# Test evidence

## Executed December 4, 2026

- `npm test` passed 10 tests. Coverage includes all backgrounds, the three job paths, loans excluded, banking and spending, home needs and possessions, branching rental consequences, UTC voter outcomes, 1/7/30-day absence, rate limit behavior, deletion and restart persistence.
- The concurrency test runs through two simultaneous Request objects against the actual local HTTP request handler and verifies that only one purchase survives. It uses two simulated identities in separate cookie sessions.
- `node --check` passed for source modules.
- Hallmark static lint reported no failures after fixes. The render tier could not run without Puppeteer. The static social cover PNG was inspected and FFprobe reported 960 × 680.

## Attempted and blocked

- `npm install --fetch-retries=0 --fetch-timeout=3000` failed with npm EAI_AGAIN resolving registry.npmjs.org. `npm run build` could not locate Vite.
- `npm run dev` reached the listen call and returned EPERM for 127.0.0.1.
- Playwright checks were authored and wired into CI. They were not executed here. No real browser screenshots, frame timings, mobile device results, Devvit Redis test, authenticated Reddit playtest or gameplay video were captured.
