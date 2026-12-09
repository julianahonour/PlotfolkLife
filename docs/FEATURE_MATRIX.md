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

## Post-hackathon acceptance audit

Each item below has a separate acceptance target. Use **Not implemented**, **Partial**, **Implemented**, **Locally tested**, **Browser verified**, **Native Reddit verified**, **External verification pending** and **Optional** as evidence levels. Browser verification refers to the stated build and flow only. The v0.0.4 installation confirms the version and post, while direct gameplay evidence on Reddit is still limited to previously reported v0.0.3 entry and reload. The post-hackathon branch is a local/browser candidate.

| Area | Acceptance target | Evidence level and remaining proof |
| --- | --- | --- |
| Identity | Create, randomize and rename without changing save identity | Browser verified on v0.0.4 source, native pending |
| Identity | Expanded curated name catalogue or moderated player-defined aliases | Browser verified on the development branch for 96 × 64 curated combinations and save/reload |
| Identity | Skin, outfit, hair and live 3D preview | Browser verified on v0.0.4 source for starter options |
| Identity | Faces, accessories, more hairstyles, wardrobe changes and unlocks | Partial, three faces, six hairstyles, seven outfits and four accessories are locally tested. Preview verified at five widths. The physical wardrobe path passed at 1280px. |
| Identity | Background advantages, disadvantages, personalities, aspirations and opportunities | Partial, resource and aspiration data exist, dedicated story hooks and effects pending |
| Identity | Evolving or combined social roles | Partial, one active role can switch with skills retained |
| Fake Life | Public persona and private finances, truthful and aspirational play | Locally tested through persona actions |
| Fake Life | Rental agreement, deadlines and visible possessions | Partial, jacket renewal and apartment rent work |
| Fake Life | Scheduled debt, loans, repayments, private obligation ledger | Locally tested through venue actions, due date, repayment, replay and private projection. Browser verified at 1280px through opening, full repayment and reload. |
| Fake Life | Conflicting claims, fictional evidence, suspicion, confession, recovery | Partial, evidence checks and Nia reconciliation tested |
| Fake Life | Fictional following and community or NPC reactions beyond Nia | Not implemented |
| Fake Stories | Sixteen categories, composition, preview, safe anonymous attribution | Browser verified for selected Workshop publication and response |
| Fake Stories | Multiple endings, contradictory retellings, predictions, participant motives | Partial, structured components, framings and author twists exist |
| Fake Stories | Reactions, advice, questions, theory, challenge and verdict | Locally tested for existing structured responses |
| Fake Stories | Physical evidence discovery and credible verdicts for Workshop stories | Partial, server evidence and fact-checking exist, richer case paths pending |
| Story engine | 38 recovered stories, ten recovered arcs and every reachable ending | Locally tested across 136 action paths with seeded prerequisites; selected browser journeys only |
| Story engine | Original jacket and route arcs and their four outcomes | Locally tested through both resolutions of each arc |
| Story engine | Prerequisites, location gates, evidence, cooldown, replay and save round-trip | Locally tested, end-to-end acquisition of every prerequisite pending |
| Story engine | Cross-story follow-ups, next UTC day effects and corrections | Locally tested for linked offer and scheduler; authored economic, NPC and relationship outcomes are partial |
| Roles | Moderator, Investigator, Memelord, Debater, Advice Giver, Gamer, Organizer, Collector, Lurker, Fact Checker | Locally tested for ten distinct loops; some loops have browser checks |
| Roles | Storyteller, Confessor, Theory Builder and Journalist | Locally tested distinct roles built on authenticated authored/collected evidence and actual next-day dispatch. Browser coverage pending |
| Roles | Celebrity, Karma Farmer, Drama Detective, Wholesome Contributor, Niche Expert and AMA Host | Not implemented as distinct roles |
| Roles | Fake Millionaire, Content Creator, Researcher, Plot Twist Creator, Relationship Enthusiast, Revenge Storyteller and Hustler | Partial as background or related gameplay for some; distinct loops pending |
| Districts | Thread Square plaza and public debates | Partial, functional café, plaza and story clues |
| Districts | Persona Hills luxury rentals and celebrity life | Partial, functional market and Persona Booth |
| Districts | Mystery District interviews and evidence offices | Partial, depot and physical investigation clues |
| Districts | Story Quarter confession venue, workshop and archive | Partial, workshop and archive exist at the Chronicle |
| Districts | Drama Court hearings and evidence-based verdicts | Partial, Civic Hall voting and moderator/debate tasks |
| Districts | Meme and Gaming competitions and cooperative play | Partial, browser verified arcade interior and one activity |
| Districts | Lurker Village home storage and quieter social progression | Partial, working private home, needs and observation role |
| Districts | Community District clubhouses, studios and social events | Partial, browser verified Commons and existing club controls |
| Navigation | Eight usable venues, collision, paths and landmarks | Locally tested all eight rooms, selected browser routes; progressive districts pending |
| NPCs | Original NPC personalities, occupations, interests, goals and routines | Locally tested. Six NPCs have original dialogue, biographies, interests and two venue shifts |
| NPCs | Physical routes, schedules and memories | Locally tested for authored venue routes and player-private memories; Nia conversation and reload browser verified at 1280px |
| NPCs | Trust, betrayal, rivalries, promises and reconciliation | Locally tested friendship, promises, missed promise repair and story recall. Rivalry and betrayal histories pending |
| NPCs | NPC romance, consent, shared activities and relationship histories | Partial, one authored romance arc and Kit’s optional fictional coffee invitation. Broader relationship paths pending |
| Communities | Create, join, leave, roles, promotion, reports and consent | Locally tested server paths and partial client support |
| Communities | Client invitations, role changes and review queue | Locally tested invite-only creation, opt-in invite, decline and organizer transfer. Client controls implemented; two-session browser verification pending. |
| Communities | Cooperative investigations/gaming, elections, social events and shared projects | Partial, evidenced contribution goals and improvement ballots |
| Multiplayer | Realtime presence, interpolation, budgets and zone cleanup | Locally tested; two authenticated Reddit accounts and latency pending |
| Multiplayer | Independent saves, friendships, home consent and blocking | Locally tested consent and data projection; physical client visiting and native isolation pending |
| Archive | Completed fictional histories and related authored experiences | Locally tested in actual story outcomes |
| Archive | Categories, alternate endings, advice, lessons and consented sharing | Partial, authored recommendations and permissions exist; wider sharing and previews pending |
| Feed | Fiction, confessions and persona data with provenance | Browser verified for workshop feed response; remaining categories and notifications pending |
| Chronicle | Ballot prices/wages, route correction and scheduled story developments | Locally tested historical edition data and aggregate publication counts. Browser navigation and broader coverage pending |
| Returning play | Daily stories, votes, role challenges, goals and achievements | Partial, selected local and browser journeys |
| Returning play | Daily confessions, moral dilemmas, debates, meme competitions and events | Partial rotation and role tasks; dedicated competitions and events pending |
| Returning play | Weekly challenges, rankings, non-punitive streaks and cooperative events | Partial, UTC weekly challenge, once-only rewards and permanent badges locally tested. Rankings and cooperative events pending |
| Returning play | First meaningful experience in approximately 3–5 minutes | External verification pending, needs timed player checks |
| Lifestyle | Banking, needs, work, housing, named inventory and visible furniture | Locally tested, selected browser journeys; native acceptance pending |
| Lifestyle | Home storage, wardrobe, stress, private goals and broader metrics | Partial, core needs and role progression exist |
| Security | Context auth, bounded writes, replay, Redis conflicts and migration | Locally tested; per-advisory dependency exposure and live transaction verification pending |
| Security | Private projections, consent, deletion, moderation and anti-abuse | Partial, tested community checks; review across all feed and visibility surfaces pending |
| Visuals | Character models, original environments, HUD, minimap and responsive input | Browser verified on baseline; richer geometry, motion, lighting, feedback, audio and interaction UI pending |
| Performance | Bundle size, WebGL recovery, adaptive graphics, reduced motion | Browser verified on baseline; device FPS, memory, draw calls, network and load benchmarks pending |
| Native acceptance | Existing v0.0.4 account/save, physical devices, judges and two-account checks | External verification pending, use consolidated checklist |
| Trailer | Authentic footage, narration, captions, rendered and checked MP4 | Not implemented, storyboard exists |
| Release | Verified source, asset provenance, README, rollback and handoff | Partial, immutable judging release history preserved; future candidate pending |
| Conventional simulation | Full vehicles, schools and generic businesses | Optional |
