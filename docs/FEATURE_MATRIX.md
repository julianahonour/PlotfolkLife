# Reddit-first feature acceptance matrix

Statuses refer to evidence, not intent. **Implemented** means source exists without a complete test; **tested locally** means an automated local test passed; **verified on Reddit** requires an authenticated native test; **manual check pending** needs a real account or device; **blocked** has an external dependency; **optional** is supporting scope. Each row is a separate acceptance target. Historical details remain in `PROJECT_STATE.md` and `docs/TEST_EVIDENCE.md`.

| Requirement | Implementation / evidence | Status | Remaining acceptance |
| --- | --- | --- | --- |
| Existing app, post and save keys | `devvit.json`, `src/devvit.mjs`; user v0.0.3 report and CLI installation check | verified on Reddit | Verify the upgraded candidate preserves the app, post and saves |
| Character creation and 3D entry | `src/game.mjs`, `src/play.mjs`; user desktop/phone report | verified on Reddit | Full onboarding, rename and cross-device check |
| Redis watched creation and reload correction | `src/redis-state.mjs`, `tests/redis-state.test.mjs`; local regression and installed v0.0.3 report | tested locally | Verify the integrated candidate after upgrade |
| Redis presence, retry and corrupt data guards | `src/redis-state.mjs`, `tests/redis-state.test.mjs` | tested locally | Real two-account presence and fault inspection |
| Distinct fictional names and renaming | `src/map.mjs`, `src/game.mjs`, `src/play.mjs`; 48 first names × 32 surname choices, randomization and rename | tested locally | Browser inspect preview/rename, old-save migration and native check |
| Appearance, backgrounds and aspirations | `src/play.mjs`, `src/game.mjs`; ten backgrounds | tested locally | Preview, accessories, role effects and mobile UX |
| Fake Life public/private split | `src/fake-life.mjs`, `src/game.mjs`, `src/play.mjs`; market claim, Chronicle check, café reconciliation and private phone reality | tested locally | Focused browser/native path, fuller loans and recovery |
| Fake Stories workshop and safe creation | `src/fake-stories.mjs`, `src/game.mjs`, `src/play.mjs`; 16 curated categories, nine slots, four framings, six response types | tested locally | Focused browser and native validation; richer evidence-driven verdict consequences |
| Living Story Engine catalogue | `src/story-manifest.mjs`, `src/story-engine.mjs`, `src/game.mjs`, `src/play.mjs`: 40 authored definitions, 12 linked arcs; the 38 formerly manifest-only definitions now have server actions and location-based client choices | tested locally | Complete browser journeys for each trigger family and native outcomes; verify all 40 individually |
| Existing paid role loops | `src/game.mjs`; café, sorting, delivery | tested locally | Native journey on phone and desktop |
| Reddit-inspired role loops | `src/role-activities.mjs`, `src/game.mjs`, `src/play.mjs`: 10 structured role activities with persistent skills and daily limits | tested locally | Browser/native completion of each; expand beyond the ten current roles |
| Six-location 3D neighborhood | `src/map.mjs`, `src/three.mjs`, browser screenshots | tested locally | Native door and activity coverage |
| Eight Reddit-inspired districts | `src/map.mjs` and `src/scene.mjs`: eight named venue districts, with new Meme Arcade and Community Commons interiors and role/community interactions; original six retained | tested locally | Focused desktop browser navigation passed for both new venues; broader district environments and NPC routines remain |
| Experience Archive | `src/archive.mjs`, `src/game.mjs`, `src/play.mjs`; completed own outcomes plus clearly authored related paths | tested locally | Browser/native journey, consent-based sharing and broader outcomes |
| Chronicle and civic consequences | `src/game.mjs`, `src/play.mjs`; source-labelled headline, actual story/shift counts and ballot result | tested locally | Two-account live vote and next-day change |
| Fictional community feed | Story feed in `src/play.mjs`, public projection in `src/game.mjs` | tested locally | Browser/native check, more actual game-state entries and privacy controls |
| Virtual communities and permissions | `src/communities.mjs`, `src/game.mjs`, `src/play.mjs`: eight topics, membership, opt-in discovery, friendship/home invitations, goals, proposals, privacy, blocking and reports; server integration tests | tested locally | Complete browser/native multi-account acceptance; expose club member invitations and role changes in client |
| Public live avatars | `src/presence-client.mjs`, `src/presence-server.mjs`; local mock | tested locally | Two authenticated users, relay/latency/reconnection measurements |
| Private home isolation | Protocol excludes homes; local tests | tested locally | Real two-account isolated verification and visits |
| NPC relationships and routines | Nia trust and jacket response in `src/game.mjs` | tested locally | Multiple NPC memories, routines, consent and branching dialogue |
| Economy and daily goals | `src/game.mjs`, `src/progression.mjs`; Node tests | tested locally | Native persistence, stress/aspirations, weekly content |
| Desktop and touch controls | `src/controls.mjs`, `src/play.mjs`; browser suite | tested locally | Physical phone, same save and performance |
| Reporting, blocking and deletion | `src/communities.mjs`, `src/game.mjs`: server-enforced club reports, friendship blocks, opt-in discovery, privacy and player erase; local integration tests | tested locally | Native two-account authorization and deletion verification |
| README, demo, submission | `README.md`, `docs/SUBMISSION_DRAFT.md`, storyboard | implemented | Update verified claims; authentic MP4 and manual approval |
| Conventional vehicles, schooling, business | Historical directive only | optional | Add only when they strengthen Reddit-first loops |
