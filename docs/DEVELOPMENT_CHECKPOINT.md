# Development checkpoint and shutdown recovery

Updated 2026-12-08, second-PC recovery after reported shutdown. Read this with `PROJECT_STATE.md`, `NEXT_SESSION.md` and the complete `REDDIT_FIRST_MASTER_DIRECTIVE.md` before new edits.

| Field | Current fact |
| --- | --- |
| Phase | P0 Redis recovery locally verified; P1 naming/preview and P2 structured Fake Stories partially integrated |
| Active branch at inventory | `main` at `3e183a2e00acdecb6097403d7fc015346e2e3c70` with uncommitted work; move to `checkpoint/plotfolk-development` for preservation |
| Latest verified remote | `origin/main` `3e183a2e00acdecb6097403d7fc015346e2e3c70` after fresh fetch; no newer remote work |
| Last successful fast tests | `npm test`: 31 passed, 0 failed, 0 skipped on the recovered working tree |
| Last build | `npm run build` passed after P1 avatar preview, before final source adjustments and full Fake Stories integration; final build pending |
| Browser evidence | `.last-run.json` says passed for the prior eight-layout run; its bundle predated the final source edits and its command output was interrupted by shutdown, so final-code browser confirmation remains pending |
| Installed Reddit version | CLI confirmed `plotfolk-life v0.0.3` on `plotfolk_life_dev`, with Devvit Admin Helper v0.0.6. User confirmed creation, 3D entry and refresh on desktop and physical phone. Do not replace or reset it until improved build passes preflight. |
| Deployment safety | Current uncommitted integration is **not safe for deployment**; it has no final browser or native smoke result. |

## Recovered files and state

The checkout had no staged changes or stashes. Git reflog ended at the fast-forward to diagnostic `3e183a2`; local `694f6ea` remains in ancestry. The legitimate uncommitted files include `src/redis-state.mjs`, `src/devvit.mjs`, `src/persistence.mjs`, `src/presence-server.mjs` and their regression test; `src/map.mjs`, `src/play.mjs`, `src/avatar-preview.mjs`, `src/style.css` and a naming test; `src/fake-stories.mjs`, its domain test and a partial `src/game.mjs` integration; plus README/project documentation and the complete recovered consolidated directive. `dist/`, `test-results/`, `node_modules/` and `.threadville-save.json` are ignored local artifacts and must not be committed. The session history was accessible under `/home/angela/.codex/sessions/2026/12/08/`; it supplied the exact 734-line user directive now saved in `docs/REDDIT_FIRST_MASTER_DIRECTIVE.md`.

## Known defects and unfinished work

- Fake Stories domain has 16 categories and safe curated parts, but the client workshop/feed controls and integration tests are unfinished. `src/game.mjs` adds actions and public snapshots; inspect and finish these before main integration.
- The local unbundled preview intentionally falls back to text; bundled Devvit 3D preview needs browser inspection after final build.
- The naming catalogue, rename and story state are backward compatible with old version-1 saves in source, but migration must be tested on an old save and live upgrade must not be inferred from local tests.
- Genuine two-account Realtime, independent saves, votes, same-account cross-device persistence, public judging access and complete physical mobile acceptance are still unverified.
- The 40-definition/12-arc story target, role loops, Fake Life, feed/Archive, communities, eight districts, security/privacy features and video remain incomplete.

## Next exact steps

1. Create `checkpoint/plotfolk-development`, commit the complete directive, recovery docs and current recoverable source, push and compare local/remote SHA. Keep `main` unchanged until full checks pass.
2. Complete Fake Stories server/client integration and tests. Check that all public projections hide Reddit user IDs and private finances; server derives author and evidence.
3. Build once after integration, run Node tests, bundle report and eight-layout Chromium suite. Inspect actual onboarding and city captures; fix failures, then merge or fast-forward checked work into stable main and push. Verify final main CI SHA.
4. Continue P2 onward in short milestones, using the same checkpoint cadence. Keep v0.0.3 installed until a newer release passes preflight and native smoke tests. No Git reset, force push, Redis clear or duplicate app/post.

Reproduce: `npm ci --no-audit --no-fund`, `npm test`, `npm run build`, `npm run report:bundle`, `PLOTFOLK_BROWSER_BUILD=1 npm run test:browser -- --workers=1 --timeout=60000`. Sandbox loopback or binary execution may require normal command escalation. Check `git status -sb`, `git log -1 --oneline`, `git rev-parse origin/main` and `git ls-remote origin refs/heads/checkpoint/plotfolk-development` after a switch of PCs.
