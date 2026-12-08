# Development checkpoint and shutdown recovery

## Main-PC integration checkpoint, December 8, 2026

Fetched `origin/checkpoint/plotfolk-development` at `9e7b034b9fbe962196e10772c36ff0964b77e665`; `origin/main` remains `3e183a2`. The seven pre-existing main-PC edits were preserved in Git stash `main-PC uncommitted work before checkpoint recovery`. Restored its CI and café browser corrections on the checkpoint branch; the Redis correction already existed there. The stash remains available for review and was not dropped.

The current worktree connects `src/story-engine.mjs`, `src/role-activities.mjs`, and `src/communities.mjs` to `src/game.mjs` actions and snapshots. The client now offers local story scenes and evidence, ten role activities, and virtual club membership/goals/proposals/reporting. Completed story and role outcomes enter the Experience Archive. The existing Redis world key persists the state; the native v0.0.3 installation has **not** been changed. `npm test` passed 58/58 and `npm run build` passed after replacing the community module's Node-only UUID import with `globalThis.crypto.randomUUID()`. Focused desktop-1440, desktop-1920 and tablet browser projects passed 10 applicable tests, five intentionally skipped in 5.3 minutes. An additional story/community browser journey is running at 1280 and 390 widths. Do not promote or deploy this checkpoint until the remaining checks and native preflight pass.

Pushed checkpoint `6586d01a70557fe347d772c4527107bcea84e3d3` and verified the same remote SHA. Subsequent local changes add opt-in neighbor discovery, friend/home invitations, blocking, private club reports, stable migration handles, and a focused integration browser test. Those subsequent files need the next pushed checkpoint after their browser result.

The added story/community browser journey passed at desktop-1280 and mobile-390 (2/2, 1.7 minutes). It started a fictional story in the 3D world, saved physical evidence, changed opt-in discoverability and confirmed both after reload. Screenshots were inspected at both widths. The story controls are readable, but the phone tab set occupied too much vertical space on mobile; compact tabs and a selected state were added afterward and need fresh visual verification. The full final-code matrix is still pending. A presence validation bug was found while reviewing renaming: public presence accepted only original first names; it now accepts every curated fictional first/surname combination, pending focused test and full build.

After that correction, `npm test` passed 59/59 and `npm run build` passed. The renamed-avatar presence regression test checks both a curated surname and rejection of unsupported text. The final built client is 84,750 bytes raw for its main game chunk plus the separately loaded Three.js chunk; this is bundle size, not device performance. The full browser matrix remains pending on this exact build.

Remote checkpoint `aff9e48` was pushed after the 59-test/build pass. The following full browser run was interrupted after its built assets were changed by a parallel build for new venues, so it is **not** a final-code matrix result. Before interruption, the pre-change 1280 café/compatibility/WebGL cases passed; the story/privacy case exceeded its 60-second whole-test budget while clicking an enabled tab, and the next case was interrupted. The integrated journey had passed separately at 1280/390 in 1.7 minutes. Its case budget is now 120 seconds, preserving its assertions. Rerun the matrix after final build without modifying `dist` during the run.

New work after `aff9e48`: the existing six venues are preserved; `Meme Arcade` and `Community Commons` add unique 3D interiors and actual role/community actions. Eight distinct district labels now map to eight usable city venues. The gamer, memelord and organizer role loops use the new venues. A focused Node test traversed all eight server-approved locations and checked interior objects. `npm test` passed 60/60, `npm run build` passed and `git diff --check` passed. Two new 3D browser venue journeys are authored and pending.

Checkpoint `b01f212c2856f30ba1072518c98bdf45da78b26f` was pushed. Focused browser verification of that built source passed four applicable tests at desktop-1280/mobile-390; the two new venue interiors were physically entered on desktop. Devvit CLI confirmed `u/juliesop`, the original app ID `ab7a64f3-f3ff-47a5-bd64-865a49f89158`, and v0.0.3 still installed in `plotfolk_life_dev`. The official rules were rechecked December 8: deadline remains 6:00 PM PST; app listing, detailed root README, test subreddit and working post are required, video is optional and private subreddit access can be provided through Devvit Admin Helper. README and submission draft were updated with candidate versus installed status.

CI run [48153453489](https://github.com/julianahonour/PlotfolkLife/actions/runs/48153453489) on `b01f212` failed one browser case: desktop-1280 could not reach the Meme Arcade entrance within 30 seconds after clicking its map marker. The same case passed locally in the focused run. CI reported 33 passed, 30 intentionally skipped, one failed. Trace download and a frozen-build full local matrix are underway to diagnose actual navigation behavior; do not promote this checkpoint. `npm run report:bundle` measured 746,832 client bytes raw / 305,664 gzip and 3,379,342 server bytes raw / 381,073 gzip. This is transfer size, not FPS or latency.

The CI trace's last screenshot showed the avatar at the starting square, consistent with an early map command being ignored while the renderer was still initializing. The test now waits for `data-renderer="three"` before navigation, and the client shows a loading message instead of ignoring an early map tap silently. The full local matrix attempt was stopped at the same test so the corrected build can be verified; it did not produce a final result. `npm test` passed 61/61 and `npm run build` passed after the correction. The focused arcade test is repeating three times before another full matrix. A new regression verifies that all 38 formerly manifest-only story definitions can become real location-based opportunities when their prerequisites are met.

The corrected arcade journey passed three consecutive Chromium runs at desktop-1280 (3/3, 1.6 minutes total). The full final-code browser matrix remains outstanding.

Security audit: `npm audit --omit=dev --json` found 20 moderate, zero high, zero critical dependency advisories. Most are transitive under the installed Devvit SDK; npm's suggested fix is a downgrade to `@devvit/web` 0.13.5. No incompatible downgrade was applied. See `docs/TEST_EVIDENCE.md`.

Outstanding: finish browser coverage, test community privacy/authorization through the game API, review story triggers and save migration, verify genuine two-account multiplayer, expand the six-location map toward eight functional districts, and prepare submission evidence. The current story runtime can start the 38 previously manifest-only definitions from valid in-world locations; actual end-to-end browser counts remain unverified.

Updated 2026-12-08, after the first pushed recovery checkpoint. Read this with `PROJECT_STATE.md`, `NEXT_SESSION.md` and the complete `REDDIT_FIRST_MASTER_DIRECTIVE.md` before new edits.

## Interruption recovery update

The latest fetched `origin/checkpoint/plotfolk-development` and local HEAD both equal `b513f030b82c92f2b1da16cb7cc9e2221ca1a1ed`; `origin/main` remains `3e183a2e00acdecb6097403d7fc015346e2e3c70`. The tree had no staged/unstaged tracked changes, no stashes, and five legitimate untracked files: `src/story-engine.mjs`, `tests/story-engine.test.mjs`, `src/role-activities.mjs`, `tests/role-activities.test.mjs`, and `src/communities.mjs`. The first four implement and test isolated domain behavior; the community source is syntactically valid but has no recovered tests yet. `npm test` passed 53/53. Preserve these files on this checkpoint branch before integration; they are not deployed or linked to the game yet.

Latest CI run [48143568245](https://github.com/julianahonour/PlotfolkLife/actions/runs/48143568245) failed only in Playwright: 29 passed, 1 failed, 10 skipped. Its desktop-1920 café test exceeded the 30-second default while clicking cheese. The workflow still uses `npm install` and Playwright's two default workers. The earlier run at `15ae270` succeeded; CI correction and final-code confirmation remain open. Current native installation remains the user-tested v0.0.3 and must not be overwritten by this checkpoint.

| Field | Current fact |
| --- | --- |
| Phase | P0 Redis recovery locally verified; P1 naming/preview and P2 structured Fake Stories partially integrated |
| Active branch | `checkpoint/plotfolk-development`; latest verified remote checkpoint `15ae2709b3c6334fe51e7ba4f93782e25560c7ec` |
| Latest verified remote | `origin/checkpoint/plotfolk-development` `15ae2709b3c6334fe51e7ba4f93782e25560c7ec`; `origin/main` remains `3e183a2` |
| Last successful fast tests | `npm test`: 44 passed, 0 failed, 0 skipped after Archive and Chronicle updates |
| Last build | `npm run build` passed on checkpoint `15ae270`; Archive/Chronicle changes afterward need final rebuild |
| Browser evidence | `.last-run.json` says passed for the prior eight-layout run; its bundle predated the final source edits and its command output was interrupted by shutdown, so final-code browser confirmation remains pending |
| Installed Reddit version | CLI confirmed `plotfolk-life v0.0.3` on `plotfolk_life_dev`, with Devvit Admin Helper v0.0.6. User confirmed creation, 3D entry and refresh on desktop and physical phone. Do not replace or reset it until improved build passes preflight. |
| Deployment safety | Current uncommitted integration is **not safe for deployment**; it has no final browser or native smoke result. |

## Recovered files and state

The checkout had no staged changes or stashes. Git reflog ended at the fast-forward to diagnostic `3e183a2`; local `694f6ea` remains in ancestry. The legitimate uncommitted files include `src/redis-state.mjs`, `src/devvit.mjs`, `src/persistence.mjs`, `src/presence-server.mjs` and their regression test; `src/map.mjs`, `src/play.mjs`, `src/avatar-preview.mjs`, `src/style.css` and a naming test; `src/fake-stories.mjs`, its domain test and a partial `src/game.mjs` integration; plus README/project documentation and the complete recovered consolidated directive. `dist/`, `test-results/`, `node_modules/` and `.threadville-save.json` are ignored local artifacts and must not be committed. The session history was accessible under `/home/angela/.codex/sessions/2026/12/08/`; it supplied the exact 734-line user directive now saved in `docs/REDDIT_FIRST_MASTER_DIRECTIVE.md`.

## Known defects and unfinished work

- Fake Stories domain has 16 categories and safe curated parts. `src/game.mjs` now has server actions and public snapshots, and `src/play.mjs` has a Chronicle workshop plus in-game phone feed. Domain and integration Node tests pass; focused browser journey, visual audit and native deployment are still pending.
- The local unbundled preview intentionally falls back to text; bundled Devvit 3D preview needs browser inspection after final build.
- `browser/reddit-first.spec.mjs` first passed the identity/Chronicle/workshop/response/rename/reload journey. After the visual adjustment, a rerun reached the feed and failed only because a repeated local story title matched two headings; the assertion is now scoped to the newest article, and confirmation is pending. The improved desktop preview screenshot was inspected and shows a readable avatar plus visible Move in action.
- The naming catalogue, rename and story state are backward compatible with old version-1 saves in source, but migration must be tested on an old save and live upgrade must not be inferred from local tests.
- Genuine two-account Realtime, independent saves, votes, same-account cross-device persistence, public judging access and complete physical mobile acceptance are still unverified.
- `src/story-manifest.mjs` now authors exactly 40 definitions and 12 linked three-stage arcs with a validator. Only the two existing jacket and route stories have live engines; the other 38 definitions remain manifest-only, so the playable Living Story Engine target is incomplete.
- `src/fake-life.mjs` is now connected to market persona presentation, Chronicle game-record checking and café reconciliation; public and private projections are separated. Node integration test passed, while browser/native checks are pending. Role loops, wider feed/Archive, communities, eight districts, security/privacy features and video remain incomplete.
- `src/archive.mjs` now derives only completed outcomes from a player's own game state and labels related authored alternatives. Chronicle headlines are source-labelled and its new story count comes from the actual in-game feed. These changes passed 44 Node tests; full browser run underway on the preceding build.

## Next exact steps

1. First remote recovery checkpoint is confirmed at `2312ac31e03b3089c65a9fd08cf4c56debe95592` on `checkpoint/plotfolk-development`; `main` remains `3e183a2`. Push the next checked story-workshop milestone now and verify SHA.
2. Add a focused Chromium journey for name preview/rename and the Chronicle workshop/feed; inspect screenshots. Check public projection for Reddit IDs and private finances; server derives author and evidence.
3. Run bundle report and eight-layout Chromium suite after final build. Fix failures, then merge checked work into stable main and push. Verify final main CI SHA.
4. Continue P2 onward in short milestones, using the same checkpoint cadence. Keep v0.0.3 installed until a newer release passes preflight and native smoke tests. No Git reset, force push, Redis clear or duplicate app/post.

Reproduce: `npm ci --no-audit --no-fund`, `npm test`, `npm run build`, `npm run report:bundle`, `PLOTFOLK_BROWSER_BUILD=1 npm run test:browser -- --workers=1 --timeout=60000`. Sandbox loopback or binary execution may require normal command escalation. Check `git status -sb`, `git log -1 --oneline`, `git rev-parse origin/main` and `git ls-remote origin refs/heads/checkpoint/plotfolk-development` after a switch of PCs.
