# Project state

## Phase and status

P0 vertical slice implemented in source. Domain and local request-handler verification passed. Browser rendering, the Devvit bundle and Reddit playtest remain unverified. Phase 12 and the final acceptance journey remain open.

## Implemented and verified in automated tests

- Character creation for all ten backgrounds, version checks and isolated persisted saves.
- Location-gated meals, rest, hygiene, housing, inventory, banking and the three bounded earning activities.
- Jacket rental triggers an overdue story with alternate trust and credibility outcomes.
- Separate player saves contribute to the same UTC ballot. The winning proposal changes real prices or wages the next day. Scheduled rollover can run repeatedly.
- Duplicate reward safeguards, concurrent purchase serialization in the file adapter, user-initiated save deletion and 1/7/30-day absence checks.

## Implemented in source, awaiting runtime verification

- Inline Devvit post, expanded launch, moderator menu, Redis optimistic transactions, scheduler and Reddit identity.
- Six explorable locations with physical entrances and interiors. Three.js primary renderer for Devvit, native WebGL for dependency-free local preview, and a 2D compatibility mode.
- Avatar animation, day/night, map, camera, keyboard and pointer controls, reduced motion and HUD.
- Phone, Chronicle, short authored archive, private journal, and voluntary sharing preview for Reddit comments.
- Browser tests for desktop, tablet, mobile and compatibility mode.

## Incomplete

- Account authentication, app handle reservation, dedicated subreddit, upload, installation and actual judging post.
- Browser execution, mobile Reddit controls and FPS, real two-account verification, visual audit and Reddit comment-sharing verification.
- The other districts, wider careers and promotions, loans, home purchase and visits, businesses, richer property inventory, drivable vehicles and visible remote characters.
- The full Living Story Engine, 40 definitions, 12 arcs, authored and consented archive at scale, NPC romance and consensual player friendships, clubs, moderation tools and blocking.
- Broader daily and weekly progression, mystery, individual objectives, achievements, leaderboards, scheduled posts, Realtime, flair and Journeys.
- Remotion capture and finished MP4, demo screenshots, external links and submitted entry.

## Architecture and open risks

Reddit requests use Devvit context, Redis compare-and-swap and UTC lazy rollover. Compatibility uses the same simulation. The local file adapter is single-process and is excluded from the production build. The Redis snapshot uses a whole-installation key and needs partitioning for scale. Movement is client-side. The server verifies building transitions, location gating, timed shifts and progression, but does not verify the walked path. The background bonuses currently affect starting resources only. A single stable post shows the current day and the scheduler does not create posts.

During the original development session, npm failed with EAI_AGAIN and loopback listening returned EPERM. No Devvit CLI or auth directory was found, and the developer portal redirected to Reddit login. These platform steps remain unverified. The authorized Git remote for the migration is https://github.com/julianahonour/PlotfolkLife.git.

## Last working checkpoint

`694f6ea` is the latest recovered game implementation checkpoint; `ccdc690` and the initial `baab151` also remain in its ancestry. Later migration commits preserve that ancestry. No deployable build has been verified. See the Git log and docs/TEST_EVIDENCE.md.

## Next concrete tasks

Restore npm and loopback access, build, run browser tests, fix runtime issues, authenticate a dedicated Devvit identity, playtest the independent install, and capture genuine gameplay. Continue expanded systems after the Reddit slice is stable.

## Amendment checkpoint

Plotfolk Life is the public title in the existing Threadville repository. Implemented since the original checkpoint are keyboard and touch parity in source, joystick, pathfinding, camera gestures, adaptive Three.js graphics, a graphics retry path, live public-zone avatar source, daily goals and achievements. The Node suite passes 22 tests. Rendered browser behavior, Redis and Realtime under Devvit, and physical device behavior remain pending. The Codex process denied independent socket operations. The direct package and authentication steps are in docs/WORKSPACE_ACCESS.md.

Asynchronous civic voting remains the independently tested multiplayer loop. Friendships, home visits, shared investigations, reporting and blocking, the fuller narrative catalogue, advanced vehicles, businesses and other expansion features remain open. No Devvit installation, judge-accessible post, remote push or verified gameplay video exists at this checkpoint.

The latest story checkpoint adds a second arc, The Duplicated Route. It starts after a paid delivery, requires two records from different locations, and can produce a verified cross-player Chronicle correction on the next UTC day. The current suite passes 23 tests. The larger story catalogue remains open.

## Repository recovery and migration, December 8, 2026

Feature development is paused. The existing repository was recovered at `/home/angela/threadville` with a clean `main` at `694f6ea`, five local development commits and no uncommitted work. Its reflog shows no later local work. The previously named public game remains Plotfolk Life, a continuation of Threadville and Switchyard Stories. The source, procedural assets, browser tests, Devvit manifest and original directives were present. No package lockfile exists in the recovered history; dependency installation is still pending.

The destination `julianahonour/PlotfolkLife` had three independent setup commits, ending at `8ecbead`, with a README, `.gitignore` and MIT license. The histories are being merged without force or squash. GitHub CLI authentication was verified as `julianahonour` through both `gh auth status` and `gh api user --jq .login`. The project-local ignore file retains `.threadville*` because the local save filename is a compatibility detail. `devvit.json` keeps the unregistered `plotfolk-life` app slug pending authenticated Devvit setup.

The migration source scan and patch-history scan found no credential values matching common token, key, password or cookie patterns; references to these words in the directives and documentation are instructional text. No tracked file or working-tree file exceeds 10 MB. The Node suite passed 23 of 23 tests on December 8. Production build, browser rendering, physical devices and Devvit remain unverified.

The two-parent merge `d730485` was pushed to the public `main` branch. `git ls-remote`, a fresh `git fetch`, local/remote SHA comparison, remote tree listing and GitHub CLI repository inspection independently verified the transfer. The remote tree contains 68 tracked files, including the game modules, procedural assets, Devvit manifest, tests, documentation and both original master directives. `694f6ea` and `8ecbead` are ancestors of the remote branch. This verification record was added after that first confirmed push.
