PLOTFOLK LIFE — CONSOLIDATED REDDIT-FIRST MASTER DIRECTIVE
Second-PC recovery, full implementation, verification and final release
This is an implementation instruction, not a request for a plan. The previous Codex session on my main PC reached its usage limit. I am resuming on my second PC. Build the entire revised Reddit-first game, integrate all systems, run your own tests and deliver one coherent release candidate for my consolidated manual testing and feedback. Do not stop after individual features to ask whether you should continue. Do not promise completion without implementing and verifying it. Continue independent work if genuine external authorization or physical-device testing is outstanding. Never bypass account, sandbox, platform or approval protections.

This consolidated directive supersedes conflicting product-scope instructions in the older full game expansion prompt. Retain the unchanged original engineering, security, visual, testing, native Reddit deployment and documentation requirements. Conventional city-simulator expansions are optional supporting systems, not mandatory core features. No other project may be changed.
1. Important correction to our product direction
Continue development from the existing Plotfolk Life implementation.

Our previous development directive included too many conventional city simulation systems inspired by Lagos Life.

I am correcting that direction.

Plotfolk Life must primarily simulate the virtual lives, personalities, experiences, stories and communities associated with Reddit.

We are not building a generic city simulator or a replica of Lagos Life.

Lagos Life is inspiration for:
- Persistent virtual identities.
- Genuine interactive gameplay.
- Freedom of movement.
- Interconnected activities.
- Character progression.
- A living virtual world.
It is not the specification for our gameplay content.

Our central product question is:

What would Reddit be like if its culture, communities, personalities and stories existed inside a living 3D world?

Our identity is:

Plotfolk Life — Everyone has a story. Live yours.

Players should create alternative fictional identities, experience fictional lives, build reputations, discover stories, investigate claims, participate in communities and influence a shared virtual society.
2. Recover the exact current checkpoint and preserve the live fix
Public game: Plotfolk Life.
Tagline: Everyone has a story. Live yours.
Second PC repository: /home/angela/threadville (existing checkout; folder name does not need changing).
Authorized repository: https://github.com/julianahonour/PlotfolkLife.git
GitHub account: julianahonour; branch: main.
Reddit developer account: u/juliesop.
Devvit application: plotfolk-life.
Developer listing: https://developers.reddit.com/apps/plotfolk-life
Existing subreddit: https://www.reddit.com/r/plotfolk_life_dev/
Existing game: https://www.reddit.com/r/plotfolk_life_dev/comments/1yfymw9/plotfolk_life_everyone_has_a_story_live_yours/

The original game checkpoint 694f6ea was preserved during migration (3e65cc2). Build checkpoint 7df5154 added the reproducible package lockfile and browser evidence. At the time this consolidated directive was prepared, GitHub main was independently checked at 3e183a2e00acdecb6097403d7fc015346e2e3c70 (Record live Reddit creation failure and deploy diagnostics). That remote still contains txn.get() in the watched Redis transaction reads. The main PC's subsequent working source changes may be uncommitted/unpushed. Do not mistake the remote diagnostic commit for the source of the installed working version. Fetch and inspect the current remote again; preserve any newer legitimate work.
2.1 Exact previous session history and production defect
- v0.0.1 was registered, privately uploaded, installed in the dedicated subreddit and used to create the existing Interactive Post. The developer account setup and CLI authorization were completed. The game opened onboarding on desktop and phone, but Move in returned HTTP 503: The city is temporarily unavailable.
- v0.0.2 was a diagnostic upgrade of the same installation, not a new application. It added bounded parse diagnostics in src/persistence.mjs and error stack logging in src/devvit.mjs. The same 503 recurred. The diagnostic commit 3e183a2 was pushed.
- The live stack reported Redis world decode failed { type: 'object', error: '"[object Object]" is not valid JSON' } through decodeWorld() and update(). Devvit 0.15.4's @devvit/redis TxClient.get() queues a command and returns the transaction builder (this), not the stored string. The local file adapter did not exercise this SDK behavior.
- The first Codex session edited src/devvit.mjs to read via redis.get(key) after watch() instead of txn.get(key) and corrected the corresponding presence reads. It retained the optimistic transaction conflict check and queued writes. It uploaded v0.0.3 and installed plotfolk-life@0.0.3 in plotfolk_life_dev, upgrading v0.0.2 without changing the app, post or save keys. It reported passing local unit tests, build and a focused production browser creation/reload check. It edited NEXT_SESSION.md, PROJECT_STATE.md, README.md and docs/TEST_EVIDENCE.md, then reached its limit before the new source was visible on GitHub.
- I personally retested v0.0.3 successfully: the Interactive Post opens, Enter the city works, Move in succeeds, the 3D city appears, my character survives refreshing, and the game opens on desktop and a physical mobile device. This is confirmed user evidence, not independent evidence that every gameplay activity or both-device persistence has passed. Full movement, jobs, touch controls, independent two-account multiplayer, civic votes and all other complete acceptance tests remain to be verified.
2.2 Recovery procedure on the second PC — do this before any feature work
Inspect pwd, git status -sb, git remote -v, git log --graph --oneline -12, git fetch origin, and the current remote SHA. Verify 694f6ea remains in the ancestry. Check git diff and local branches before integrating; if the working tree is clean and the histories permit it, fast-forward from origin/main. Never hard-reset, force-push, discard unknown local changes, or overwrite another PC's legitimate work. If a newer correction has been pushed, inspect it and reuse it. Do not rebuild an already working system.

If the v0.0.3 source is still absent, reconstruct ONLY the proven correction from the terminal history above. Read the installed SDK implementation and existing source, including src/devvit.mjs, src/persistence.mjs, and the presence implementation. For every affected transaction, call redis.watch(...), obtain watched values with the normal Redis client's redis.get(...), decode actual stored strings/null as appropriate, retain queued txn.set(...) and txn.exec() conflict detection, bounded retries and cleanup/unwatch. Correct the world, presence and conditional player-validation reads. Inspect any other use of transaction getters. Do not infer or invent the exact remainder of a truncated terminal diff. Verify the implementation against the actual installed SDK. Do not silently treat a transaction object, corrupted JSON or an unexpected value as a new world or overwrite it with defaults. Preserve current Redis keys and save namespaces. Never clear Redis or switch production persistence to localStorage. Keep diagnostics bounded and never log raw private saves, tokens or credentials. Add a regression test using a faithful Devvit transaction mock or actual supported integration that reproduces TxClient.get() returning its builder; cover creation, reload, presence, conflict retry and corrupted data behavior.

Reproduce the baseline with the existing package lockfile (npm ci, npm test, npm run build, npm run report:bundle). Verify the focused browser creation/reload journey, update documents with the live v0.0.3 user confirmation and actual root cause, commit and push the recovered correction to julianahonour/PlotfolkLife. Compare local and remote SHAs. Record whether the reconstructed source is equivalent in behavior to v0.0.3; do not claim byte-for-byte equivalence to an unavailable build. Inspect the installed Devvit version. Do not re-upload an older diagnostic build over the working installation. Keep v0.0.3 available until an improved release has passed preflight. If a patch upload is necessary, use the next legitimate version and upgrade the same installation; verify the installed version and retain rollback information. Do not create a duplicate app, subreddit, user account or post.
2.3 Existing project and anti-drift documents
Read AGENTS.md, PROJECT_STATE.md, NEXT_SESSION.md, GAME_DESIGN.md, ARCHITECTURE.md, IMPLEMENTATION_PLAN.md, CHANGELOG.md where present, docs/MASTER_BUILD_DIRECTIVE.md, docs/MASTER_DIRECTIVE_AMENDMENT.md, docs/TEST_EVIDENCE.md, docs/HACKATHON_COMPLIANCE.md, docs/CROSS_PLATFORM_TEST.md, docs/DECISIONS.md and docs/ASSET_LICENSES.md where present. Preserve both historical directives. Save this consolidated directive as docs/REDDIT_FIRST_MASTER_DIRECTIVE.md; make AGENTS.md and NEXT_SESSION.md explicitly point to it as the current product-scope authority. Update the plan and create a feature-by-feature acceptance checklist. Preserve verified functionality, existing player data and the original development history.

Prior baseline: six explorable locations with entrances/interiors; customizable animated characters and ten original backgrounds; needs, inventory, banking and three paid work activities; apartment upgrades; branching overdue jacket rental; duplicated-delivery investigation; daily civic ballot changes meal prices or delivery wages; daily goals and achievements; City Chronicle correction; initial archive and private journal; desktop keyboard and touch controls; collision-aware tap-to-move, joystick, pinch zoom, adaptive graphics, WebGL recovery; Devvit Realtime source with private-home isolation; 23 passing local tests and eight browser layouts. Treat these as reported baseline features, not proof of current complete live behavior.

Use the existing game and native Reddit architecture. No new scaffold, Vercel deployment, duplicate Devvit registration, name changes, or changes to Faultline or my other projects. Check npx devvit whoami on this PC; the required Reddit account is u/juliesop. The developer account and application already exist, so only reauthorize this PC if necessary. Verify gh auth status and gh api user --jq .login identify julianahonour before pushing. Use the official browser authorization workflow, ask for human help only if genuinely needed, never request tokens/passwords in chat. Use official package sources and permitted command approvals; do not disable TLS or circumvent security controls.
3. New core product pillars
Plotfolk Life must focus on:
1. Fictional identities and alternative virtual lives.
2. Fake Life and public persona versus private reality.
3. Fake Stories and fictional storytelling.
4. Living Story Engine.
5. Investigations and evidence discovery.
6. Relationships and reputation.
7. Reddit-inspired community activities.
8. Experience Archive.
9. Genuine multiplayer and shared consequences.
10. Daily experiences and progression.
11. Premium interactive 3D gameplay.
12. Native Reddit integration.
These pillars are more important than conventional transportation, education and business simulation.
4. Character identity and personalities
Improve character creation.

Allow players to create distinctive fictional character names, subject to current Devvit content requirements.

Do not restrict everyone to a small nickname dropdown.

Implement safe custom names where supported, or a comprehensive name-combination catalogue if unrestricted inputs cannot be supported compliantly.

Add:
- Character renaming.
- Live 3D avatar preview.
- Customizable appearance.
- Clothing.
- Hairstyles.
- Accessories.
- Fictional personalities.
- Public persona.
- Private character circumstances.
- Aspirations.
- Character backgrounds.
- Meaningful advantages and disadvantages.
Support personalities and roles including:
- Lurker.
- Memelord.
- Fictional Storyteller.
- Fake Millionaire.
- Investigator.
- Community Moderator.
- Wholesome Contributor.
- Fictional Karma Farmer.
- Debate Enthusiast.
- Gamer.
- Advice Giver.
- Theory Builder.
- Internet Celebrity.
- Anonymous Confessor.
- Community Organizer.
- Fact Checker.
- Niche Community Expert.
Each personality should provide distinct gameplay opportunities.

Players must not be permanently locked into their starting personality.

Their identities should evolve according to their decisions.

Do not request real names or unnecessary personal information.

Include a large curated first-name/surname/nickname generator with randomization and rename capability. If allowed by current platform rules, accept custom fictional names with appropriate validation, moderation and attribution. If not, the generator must be rich enough for distinctive identities. Add skin tones, facial/hair options, outfit and accessory previews, starting resource differences, unlockable backgrounds and explanations of how each choice affects gameplay. Keep existing character IDs independent of display names and migrate saves safely. Preserve Hustler and all existing backgrounds, with roles that can be changed or combined as players progress.
5. Signature system one — Fake Life
Fake Life must be a central gameplay system.

Reddit and internet culture contain stories about appearances, exaggeration, social status, hidden struggles and alternative identities.

Represent these through fictional gameplay.

Implement two interconnected character profiles.

Public Persona:
- Claimed lifestyle.
- Apparent wealth.
- Visible possessions.
- Fictional social status.
- Claimed achievements.
- Clout.
- Public reputation.
- Community standing.
- Fictional relationships.
Private Reality:
- Actual fictional cash.
- Real in-game possessions.
- Debt.
- Obligations.
- Rented items.
- Actual achievements.
- Hidden fictional struggles.
- Private decisions.
- Personal happiness.
Allow players to construct their public persona using supported fictional actions.

Examples:
- Rent luxury possessions.
- Display expensive-looking outfits.
- Claim fictional achievements.
- Present an aspirational lifestyle.
- Build a fictional following.
- Maintain an alternative public identity.
Implement consequences when fictional claims conflict with discoverable gameplay evidence.

Include:
- Credibility changes.
- Suspicion.
- Conflicting records.
- Rental deadlines.
- NPC reactions.
- Fictional community reactions.
- Relationship effects.
- Confessions.
- Explanations.
- Reconciliation.
- Reputation recovery.
- Genuine personal improvement.
Do not automatically expose private player information.

Only use authorized, game-generated fictional evidence.

Fake Life must create entertaining stories, not facilitate real-world deception.

Connect the existing overdue jacket rental arc to this system. Implement genuine rental agreements, deadlines, fictional loans and repayment where relevant, private financial obligations, inventory ownership, truthful and exaggerated persona updates, in-world evidence and distinct consequences for honest admission versus contradiction. Give every player the choice to build genuine credibility instead of pursuing fake status. For social visibility, expose only consented or public game-generated facts; keep the full private state server-side.
6. Signature system two — Fake Stories
Introduce a dedicated fictional storytelling gameplay system.

Players should be able to create, experience, investigate and react to fictional stories.

Implement story creation using safe structured components:
- Story category.
- Fictional participants.
- Setting.
- Event.
- Claim.
- Motivation.
- Conflict.
- Consequence.
- Plot twist.
- Ending.
Provide rich combinations rather than a small repetitive list.

Support story types including:
- Love stories.
- Breakups.
- Friendship drama.
- Betrayal.
- Revenge through safe fictional consequences.
- Confessions.
- Fake wealth.
- Fictional workplace drama.
- Family disagreements.
- Mysterious experiences.
- Embarrassing situations.
- Unbelievable coincidences.
- Unexpected success.
- Inspirational experiences.
- Fictional community controversies.
- Moral dilemmas.
Distinguish:
- Stories that reflect actual fictional gameplay events.
- Deliberately invented fictional tales.
- Exaggerated accounts of fictional events.
- Incomplete accounts.
- Contradictory accounts.
- Mysteries with discoverable evidence.
Players may engage with stories through approved in-game actions.

Include:
- Reactions.
- Advice.
- Discussion.
- Theories.
- Evidence discovery.
- Fact-checking.
- Fictional verdicts.
- Predictions.
- Follow-up questions.
- Alternative outcomes.
A fictional storyteller may gain Clout but lose Credibility if their character falsely presents an invented event as a verified in-world occurrence.

Label all stories as fictional gameplay, particularly when shared outside the game.

Never encourage players to present fabricated stories as genuine real-world experiences on Reddit.

Do not publish fake stories into actual unrelated Reddit communities.

Do not scrape or copy personal stories from real Reddit users.

Add a story workshop and confession venue. Players assemble original fictional narratives, choose an in-world framing (open fiction, claim about a game event, exaggerated or incomplete account), preview them, and deliberately publish to the in-game feed. The server tracks provenance and permitted fictional evidence. Other players can choose reactions, advice, theories, structured questions, challenge claims, discover evidence in the 3D world, cast a fictional verdict, and return for a follow-up or plot twist. An explicitly fictional creative tale is not punished for being fiction. Only a character's misleading in-world factual claims have fictional credibility consequences. Anonymous confessions may hide the fictional name from ordinary players where supported, but maintain appropriate platform-required attribution and moderation access. Never simulate real Reddit engagement or accuse actual people.
7. Living Story Engine
Retain and expand the original Living Story Engine.

Complete the original target of:
- At least 40 original story definitions.
- At least 12 interconnected multi-stage story arcs.
Stories should emerge from:
- Player actions.
- Fictional claims.
- Relationships.
- Previous decisions.
- Reputation.
- Community events.
- Investigations.
- Economic circumstances.
- Broken promises.
- Character personalities.
- Daily developments.
Implement:
- Persistent branching narratives.
- Conditional triggers.
- NPC involvement.
- Delayed consequences.
- Evidence.
- Conflicting perspectives.
- Plot twists.
- Community reactions.
- Multiple resolutions.
- Story histories.
- Related experiences.
Do not reduce the entire game to a collection of story cards.

Players must explore the 3D world, interact with characters and locations, gather information and make meaningful decisions.

Preserve the existing jacket rental and duplicated-route arcs. Expand to all required story themes, including non-graphic fictional investigations, fictional accusations only, workplace conflicts, financial struggles, personal growth and surprising successes. Provide a content manifest with unique IDs, triggers, prerequisite state, stages, choices, NPCs, evidence, outcomes, cooldowns, follow-up effects and links to other arcs. Count 40 authored definitions and 12 genuinely multi-stage interconnected arcs using automated validators, not copies with renamed titles. Validate all endings, trigger reachability, persistence, replay protection, safe scheduled effects and cross-story links. At least one story should affect a community's next-day state; at least one should produce a verified correction in the Chronicle. The Experience Archive must reflect actual completed fictional outcomes rather than fabricating live user stories.
8. Reddit-inspired careers, activities and roles
Prioritize the following gameplay:
Community Moderator
Resolve fictional disputes, review simulated reports, interpret community rules and make fair decisions.

This must not perform actual Reddit moderation.
Investigator
Explore locations, discover clues, interview NPCs, compare fictional records and resolve mysteries.
Fictional Storyteller
Create original fictional narratives, develop plot twists, build a fictional audience and manage storytelling credibility.
Anonymous Confessor
Reveal fictional secrets through safe structured interactions.

Experience consequences and community reactions.
Memelord
Create memes using original templates, licensed assets and safe predefined components.

Participate in fictional competitions.
Debate Enthusiast
Participate in structured fictional debates, assess arguments and earn recognition for constructive contributions.
Advice Giver
Help NPCs and consenting players navigate fictional dilemmas.
Drama Detective
Investigate relationship disputes, broken promises and contradictory fictional claims.
Fact Checker
Compare fictional evidence and distinguish verified gameplay events from unsupported claims.
Theory Builder
Develop explanations for fictional mysteries and connect related evidence.
Lurker
Observe public activities, discover overlooked information and progress without being forced to publish content.
Wholesome Contributor
Help characters, resolve conflicts and contribute to cooperative goals.
Internet Celebrity
Build a fictional following and manage popularity, reputation and controversy.
Fictional Karma Farmer
Pursue fictional engagement and popularity while experiencing consequences for low-quality or misleading contributions.

Never manipulate actual Reddit karma.
Community Organizer
Create and manage virtual clubs, events and community goals.
Journalist
Investigate fictional events and contribute verified developments to the City Chronicle.
Gamer
Participate in mini-games, cooperative challenges and tournaments.
Collector
Collect fictional badges, rare items, memes and community memorabilia.
Niche Community Expert
Develop knowledge, answer fictional questions and gain recognition in virtual interest communities.
Ask Me Anything Host
Host fictional question-and-answer experiences through safe supported interaction mechanisms.

Implement genuinely different interactive gameplay for these roles.

Do not create twenty identical menus with different job titles.

Not every activity needs to earn LifeCoins.

Reward appropriate activities through knowledge, creativity, trust, reputation, relationships, achievements and influence.

Also preserve and refocus useful existing activities: Fake Millionaire/luxury persona, creative Content Creator, Researcher, Plot Twist Creator, Relationship Enthusiast, Revenge Storyteller, fictional freelancing/hustling, café and delivery work as supporting story hooks. Give each role a distinctive action loop, entry requirements where useful, skill progression, actual rewards and meaningful consequences; allow players to switch roles. Existing jobs must remain playable. Examples of differentiated actions: moderator resolves a report using rule/evidence selection; investigator physically collects records; storyteller assembles and publishes a structured fiction; memelord composes a safe meme; debater compares arguments; fact checker checks conflicting records; gamer completes a real skill mini-game; advice giver selects reasoned responses; organizer sets a shared goal; collector earns and displays actual inventory. No role should be a decorative button.
9. Reimagine the 3D city
The city must physically represent Reddit-inspired culture.

Retain useful existing locations and adapt them gradually.

Build and expand:
Thread Square
Central community plaza containing daily events, fictional trending stories, discussions and opportunities.
Persona Hills
Luxury lifestyles, alternative identities, fictional internet celebrities, fake wealth and public persona gameplay.
Mystery District
Investigation offices, fictional evidence locations, mystery challenges and fact-checking.
Story Quarter
Fictional stories, love, confessions, betrayal, personal experiences and storytelling activities.
Drama Court
Dispute resolution, competing perspectives, moral dilemmas, fictional community moderation and verdicts.
Meme and Gaming District
Meme competitions, gaming activities, humour, collectibles and cooperative challenges.
Lurker Village
Private homes, journals, observation and quieter social activities.
Community District
Virtual clubs, niche interests, collaborative activities, advice groups and community management.

Each location must contain actual gameplay.

Do not create buildings that exist only for visual decoration.

Allow players to physically enter meaningful locations, interact with characters and complete activities.

Use fast travel between districts where useful.

Retain the existing 3D renderer, desktop controls, mobile joystick, camera controls and adaptive graphics.

Provide distinctive 3D architecture, interiors, entrances, paths, collision, landmarks, NPCs, minimap, building labels, day/night ambience and accessible wayfinding. Reuse modular geometry and load districts progressively. Connect at least one complete role/activity, one narrative or social trigger and appropriate progression to every core district. Keep the existing apartments, café, shops, bank, work and community venues functional; adapt or extend them rather than removing a known working area. Create a registry of locations and interactive entities with tested navigation and entry on desktop and mobile. Add consent-based home visits, furniture and apartment appearance as meaningful supporting gameplay for identity/private reality.
10. Experience Archive
The Experience Archive is a central feature.

When a character experiences a fictional breakup, betrayal, embarrassment, financial struggle or personal achievement, allow them to discover characters with similar fictional experiences.

Implement:
- Related story discovery.
- Experience categories.
- Different perspectives.
- Alternative resolutions.
- Advice.
- Lessons.
- Completed story histories.
- Consent-based fictional experience sharing.
Use only game-generated and original authored fictional experiences.

Do not infer real personal struggles from a user's Reddit activity.

The Experience Archive must create the feeling that someone else has experienced a similar situation.
11. Fictional community feed
Create an in-game community feed accessible through the existing smartphone and relevant physical locations.

The feed may contain:
- Fictional trending discussions.
- Story developments.
- Confessions.
- Community debates.
- Fictional investigations.
- Advice requests.
- Memes.
- Shared achievements.
- Community announcements.
- Character persona updates.
- Daily opportunities.
Connect these entries to actual game state and original fictional content.

Allow supported reactions and participation.

Maintain clear separation between the fictional feed and actual Reddit posts.

Do not turn the game into a replacement Reddit client.

The 3D world remains the primary gameplay experience.

Expand the City Chronicle alongside the feed. Publish daily editions from actual fictional game events: votes and economic changes, fictional investigations and corrections, community achievements, major story developments, upcoming events and daily opportunities. Do not claim a fictional NPC report is a real user event; label authored content and game-generated player activity appropriately. Provide story histories, notification controls, and opt-in sharing previews using supported Reddit mechanisms. The feed supports the 3D gameplay rather than becoming a generic Reddit clone.
12. Community creation and multiplayer
Allow players to join or establish fictional interest communities.

Implement:
- Virtual community membership.
- Club roles.
- Community reputation.
- Shared goals.
- Events.
- Cooperative investigations.
- Gaming challenges.
- Story discussions.
- Elections.
- Community improvement proposals.
- Meaningful voting outcomes.
- Invitations.
- Friendships.
- Privacy settings.
- Reporting.
- Blocking.
Use genuine Devvit Realtime multiplayer.

Support synchronized presence and movement in shared public locations.

Verify two independent authenticated Reddit accounts.

Do not invent player counts or fake multiplayer activity.

Do not automatically create actual Reddit subreddits on behalf of players.

Virtual communities are part of the fictional game world.

Implement consent-based friend invitations and acceptance/rejection, private homes and authorized home visits, club roles and membership, permission checks on every shared action, collaborative challenges, asynchronous interaction, and shared civic ballots that actually modify next-day game rules such as prices/wages. Keep the already tested asynchronous loop working independently of live avatar synchronization. Separate transient presence from persistent saves. Use zone-based subscriptions, interpolation, sequence numbers, timestamps, connection recovery, stale cleanup, compact messages, rate limiting and installation-wide budgeting within current documented limits. Start from the earlier engineering target of eight players per zone and four updates per second per active player only if the verified platform budget allows it; adapt as needed. Do not send movement every frame or broadcast unrelated zones. Never display an NPC as a real online player. Measure actual latency, relay usage, reconnection and private-zone isolation. Verify two real authenticated users can see each other, keep distinct balances/inventory, contribute to the same vote and see real shared consequences. Verify one identity resumes the same save across devices. No fabricated player counts.
13. Relationships and NPC behaviour
Expand relationships around fictional community interactions and personal stories.

Implement:
- Friendships.
- Trust.
- Rivalries.
- Broken promises.
- Reconciliation.
- Betrayal.
- Appropriate fictional NPC romance.
- Shared experiences.
- Relationship memories.
- Conflicting perspectives.
- Community alliances.
NPCs should have distinct fictional personalities, routines, interests, goals and memories.

They should react to stories, player decisions, investigations, reputation and shared community events.

Do not impersonate real Reddit users.

Do not use personal information from Reddit profiles to generate NPC personalities.

Use original characters and authored or procedural narrative systems.

Add relationship progression, fictional dialogue choices, invitations, parties, shared activities, memory and event-driven reactions. Appropriate fictional romance is with NPCs; no coercive interactions or inappropriate content. Provide privacy controls, consent, reporting and blocking, and enforce them server-side. Give NPCs occupations, schedules, routes, personal goals, memories and branching dialogue; use authored/seeded systems rather than paid AI services. Make NPCs appear physically in appropriate locations and participate in linked fictional stories.
14. Economy and virtual lifestyle
Keep LifeCoins, basic needs, housing, clothing, possessions, savings and debt.

These systems should support virtual identity, personal progression and story consequences.

Do not make conventional employment, wealth accumulation or transportation the entire gameplay loop.

LifeCoins remain fictional, non-purchasable and non-redeemable.

Expand progression metrics:
- LifeCoins.
- Clout.
- Credibility.
- Trust.
- Reputation.
- Creativity.
- Knowledge.
- Connections.
- Influence.
- Happiness.
Players should be able to succeed through different paths.

A respected investigator, creative storyteller, helpful community member or popular memelord should have meaningful progression even without owning luxury possessions.

Retain working hunger, energy, hygiene, rest, food, housing, wardrobe, inventory, banking, paid activities, upgrades and transactions. Add social needs, stress, aspirations, personal goals, life progression and meaningful optional lifestyle activities where they support stories. Support cash/savings, fictional loans/debt and repayments, rent, rental agreements, ownership, expense history, visible furnishings, household storage and authorized visits. Keep consequential transactions server-authoritative, atomic, idempotent and protected from concurrent purchases, reward replay and unauthorized transfers. No real money, cryptocurrency, gambling, paid or redeemable LifeCoins. Add virtual creative studios, gaming clubs and community ventures only as appropriate supporting gameplay, not a separate generic business simulator. Do not reward fake claims in real Reddit metrics.
15. Correct the scope of conventional simulation features
The previous directive included:
- Full vehicle driving physics.
- Car dealerships.
- Fuel stations.
- Public transportation operations.
- Conventional schools.
- Formal examinations.
- Extensive conventional employment.
- Large business management systems.
- Ordinary household maintenance.
These are no longer core implementation requirements.

Do not spend the remaining development window implementing systems that do not directly strengthen the Reddit-inspired experience.

Preserve useful existing code.

Reclassify conventional simulation features as optional supporting systems.

Replace conventional education with knowledge development, research, quizzes and community expertise.

Replace generic business expansion with virtual community management, creative activities, gaming clubs and other Reddit-inspired ventures.

Simplify transportation through walking and fast travel.

Luxury vehicles and possessions may remain relevant to Fake Life gameplay, but full driving simulation is not a current priority.

Housing remains important as a physical representation of a character's private reality.

Do not delete working features unnecessarily.
16. Daily gameplay and retention
Each day should introduce fresh opportunities.

Implement:
- Daily fictional stories.
- New confessions.
- Daily investigations.
- Community debates.
- Daily moral dilemmas.
- Meme competitions.
- Community votes.
- New City Chronicle editions.
- Developing story arcs.
- Relationship updates.
- Character opportunities.
- Weekly challenges.
- Achievements.
- Cooperative goals.
A player should be able to enter the city, participate in a meaningful experience in a few minutes and return tomorrow to discover its consequences.

The daily experience is essential to the hackathon.

Do not rely only on login rewards or repetitive chores.

Use daily rollover and scheduler/lazy fallback idempotently; validate across UTC day changes, repeat invocations and interrupted sessions. Add non-punitive streaks, rankings appropriate to different contribution paths, weekly goals, shared challenges, fresh authored content rotation and evolving story outcomes. Avoid compulsive or punitive mechanics. A new player should have a clear first meaningful 3–5 minute session; a returning player should see a new or developing opportunity and a meaningful consequence of a previous action. Do not require real upvotes/comments to unlock game progress.
17. Premium creative direction
Use all relevant installed Creative Studio skills.

Create a distinctive, professional 3D social life simulator.

Improve:
- Original character designs.
- Character creation.
- Live avatar previews.
- Game environments.
- District identities.
- NPC animation.
- Lighting.
- Materials.
- Visual feedback.
- In-game smartphone.
- Fictional community feed.
- Story interfaces.
- Investigation interfaces.
- Relationship interfaces.
- Mini-map.
- HUD.
- Onboarding.
- Desktop and mobile controls.
- Game artwork.
- Audio.
Avoid generic AI-looking SaaS interfaces.

Avoid presenting the entire game through cards and text menus.

Preserve genuine interactive 3D gameplay.

Use actual screenshots and gameplay recordings to guide visual improvements.

Use actual installed skills (discover and follow their instructions, do not merely mention them): Hallmark, Impeccable, UI UX Pro Max, Premium UI Design, Brand Identity Studio, Frontend Motion Design, Frontend Visual QA, Design System, Remotion Agent Skills, Hackathon Video Studio and any relevant existing game/asset tools. Reuse the local Creative Studio and video tools. Use Lagos Life only as inspiration for interconnected systems and meaningful play; do not copy art, interface, code or distinctive designs. Create original stylized 3D character and world identity, polished logo/wordmark and app art, consistent typography, lighting, camera framing, animated HUD and smartphone, feedback and loading states, onboarding/tutorial with live preview and clear objectives, accessible controls, mute/volume and reduced-motion options. Avoid forced audio autoplay. Use original or properly licensed free assets/audio only; document provenance/attribution in docs/ASSET_LICENSES.md. Inspect real screenshots, run visual critiques, iterate and verify again. No generic dashboard, plain registration form as the final onboarding, or empty buildings. Use performance-conscious animation and meaningful game feedback.
18. Safety and platform compliance
Review current official Devvit rules.

Use appropriate content safeguards, reporting, blocking, attribution and moderation.

Fictional stories and alternative personas must remain fictional gameplay.

Do not enable:
- Actual Reddit karma manipulation.
- Spam.
- Automated voting.
- Unsolicited Reddit posts.
- Real-world impersonation.
- Harassment.
- Doxxing.
- Unrestricted unsafe user-generated content.
- Fabricated accusations against real people.
- Real-world deceptive storytelling.
- Unauthorized exposure of player information.
Keep the fictional game world clearly distinguishable from real-world Reddit activity.

Use structured interaction mechanisms where unrestricted content cannot be supported compliantly.

Read the current official rules at https://developers.reddit.com/docs/devvit_rules and relevant Devvit documentation. Implement actual privacy controls, content validation, reporting, blocking, safe deletion, consent and moderator tools, with server authorization checks. Use structured content and curated naming options if free-form public text is not permitted or cannot be safely moderated. Keep fictional player IDs separate from actual Reddit identity, use platform context only as necessary, and never request real-world sensitive information. Attribute user-generated content as required by the platform. Avoid automatically exposing private game finances or relationship states; use only deliberately shared or authorized public game evidence. Keep age-appropriate fictional stories and moderated interactions. Never fabricate live users, stories about real people, or social proof.
19. Remaining engineering and release work
Preserve all previous cross-platform engineering, performance and security requirements.

Complete:
- Final GitHub Actions verification.
- Desktop and physical mobile gameplay.
- Character creation and save persistence.
- Live Redis operations.
- Genuine two-account multiplayer.
- Independent player saves.
- Community votes and persistent shared consequences.
- Existing subreddit accessibility.
- Premium visual audit.
- Security testing.
- Performance measurements.
- Professional README.
- Hackathon submission answers.
- Professional gameplay demo.
Maintain the existing native Reddit deployment.

Do not deploy to Vercel.
19.1 Cross-platform engineering and quality gates
Use Devvit Web, the existing Three.js renderer, Redis and Devvit Realtime. Keep game rendering, controls, networking, persistence, domain simulation, narrative/content, UI and platform integrations appropriately separated. Preserve the responsive HUD, minimap, in-game smartphone, inventory and desktop keyboard/mouse and mobile touch parity. Desktop: WASD/arrows, camera rotate/zoom, interaction keys and mouse. Mobile: joystick, collision-aware tap-to-move, gestures, pinch zoom, readable UI, responsive touch targets, safe areas and sensible portrait/landscape support. Do not depend exclusively on pointer lock. Every core activity and story must be accessible on both platforms. Preserve the compatibility fallback without replacing the main genuine 3D game. Keep WebGL context loss/retry and background handling. Test with the same save across devices.

Optimize reusable geometry, instancing, shared materials, texture atlases/compression, GLB/glTF where useful, lazy districts/interiors, draw distance, culling, LOD, resource disposal, adaptive resolution/shadows/quality and memory management. Preserve modular assets and use free/authorized tools such as Blender/procedural generation; do not purchase assets or require paid APIs. Verify actual platform upload and resource limits. Original performance goals (not official limits or guaranteed results): initial playable download about 5 MB or less, building model about 200 KB or less, character model about 500 KB or less, city assets about 30 MB or less when permitted, 60 FPS desktop and 30 FPS mobile on appropriate devices. Report actual bundle/asset sizes, load time, memory, draw calls, FPS, network consumption, and representative devices; mark unavailable measurements honestly.

Run npm ci, npm test, npm run build, npm run report:bundle and the actual configured syntax/static checks; do not invent TypeScript/lint scripts if the project has none. Add meaningful domain, API, transaction, migration, story-content, authorization, multiplayer, UI and security regression tests. Use Playwright Chromium, inspect screenshots/traces and exercise the eight documented layouts: desktop 1280x720, 1440x900, 1920x1080; mobile 360x800, 390x844, 412x915; tablet 820x1180; mobile landscape 844x390. Use PLOTFOLK_BROWSER_BUILD=1 npm run test:browser -- --workers=1 --timeout=60000 where appropriate. Check current workflow/config scripts rather than blindly changing versions. Prior CI runs 48026014300 and 48026782998 failed movement/doorway/interaction timeouts (20 passed/9 failed/3 skipped and 21 passed/8 failed/3 skipped); later run 48037523659 passed at 7df5154 according to project records. Inspect 48086305728 and all newer runs and confirm final-code CI, not just the older green result. Use deterministic state-based synchronization, collision and frame-rate tests, one worker if justified, and realistic timeout budgets. Investigate skipped tests, actual defects and artifacts. Do not simply weaken assertions or remove failing coverage. Avoid competing builds/uploads against the same dist directory. Verify final main CI and document its link and exact tested commit.
19.2 Complete acceptance journey
Verify the same native Interactive Post on desktop and physical Android/iOS where available: enter, create/rename/customize a character, navigate, enter buildings, complete existing and new activities, earn/spend legitimate fictional rewards, develop a public persona, rent/show an item, experience a conflicting claim, create a fictional story, investigate and respond to it, complete a branching arc, find related archived experiences, use the feed, join/create a virtual community, interact with an NPC and consenting real player, vote and see actual shared consequences, save/reload and return to next-day content. Test private home isolation, independent saves, cross-device persistence and live movement with two real users. Test authorization, reports/blocking and deletion in an appropriate isolated environment. Do not reset live player data. Emulated mobile tests are not physical device verification; local mocks are not live multiplayer proof. Record exact coverage and outstanding manual checks.
19.3 Native release, accessibility and judging
Keep the existing app, subreddit and post URLs. Confirm the currently installed version, whether the subreddit is public and whether authorized judges/testers can access the existing post. I intend to make this subreddit public; if changing community type needs my moderator action, collect that request in the final manual checklist rather than repeatedly asking. If private, verify the permitted official admin-access arrangement (the Devvit Admin Helper was reported installed) and the competition's actual judging access requirements. Do not conflate public subreddit access with general app-directory publication. Do not request general app-directory review or submit the final Devpost entry without my approval. Upload and install an improved version only after relevant preflight, migration and smoke tests pass. Maintain rollback information and verify the real installation and post. Keep all existing source, licenses, test evidence and release notes in GitHub.
19.4 README, demo and submission
Prepare a professional README describing the real game, how to play, actual verified features, Fake Life, Fake Stories, Living Story Engine, Reddit-first community experience, daily loop, architecture, installation/testing, limitations, developer app listing and existing playable Reddit URL. Include actual screenshots and evidence; distinguish proposed/unimplemented features from shipped ones. Remove internal conversational wording from public-facing copy, while preserving historical directives and decisions in appropriate documentation. Prepare complete copy-ready Devpost answers and required URLs based on the official hackathon rules. Do not claim traction or features without evidence.

Produce a professional gameplay trailer/demo with installed Hackathon Video Studio, Remotion Agent Skills, Playwright, FFmpeg/FFprobe and existing ~/hackathon-video-studio if available. Target roughly 50–58 seconds if current rules still recommend under one minute. One natural, confident professional male narrator, clear international English, no robotic speech; first five seconds explain the actual product. Suggested opening: “Plotfolk Life is a 3D world inside Reddit where you live a fictional life, create stories and shape your community.” Show authentic implemented gameplay: character customization, 3D exploration, fake personas, fictional story creation, investigation/evidence, social activity, daily changes, and desktop/mobile play. Include genuine multiplayer only if verified. Use original/licensed free audio and footage, professional motion and branding, captions, 1080p 30fps H.264 where suitable. Verify playback, duration and MP4 metadata. Provide public upload instructions according to actual competition requirements; do not delay the mandatory submission for the optional video. Do not fabricate footage or online activity.
19.5 Deadline and scope protection
Check https://redditgameofday2026.devpost.com/rules. The recorded submission deadline is December 8, 2026 at 6 PM PST / December 9, 2026 at 3 AM WAT; confirm it rather than assuming extensions. Protect a working submission candidate before the deadline. Judging focuses on Delightful UX, Polish, Reddity and Daily Content. The revised Reddit-first roadmap is the full product scope, not a request to only polish a tiny demo. Build every core requirement as far as the available authorized session and deadline permit; if constrained, keep a precise unfinished checklist and preserve the judging version. Continue further development separately after submission in compliance with competition rules. Do not claim everything is complete if it is not.
20. Implementation priority
Proceed in this order:

P0 — Preserve and verify the working native Reddit game.

P1 — Improve character identities, onboarding and customizable fictional names.

P2 — Implement comprehensive Fake Life and Fake Stories systems.

P3 — Expand Reddit-inspired activities and the Living Story Engine.

P4 — Complete Experience Archive, City Chronicle and the fictional community feed.

P5 — Expand relationships, communities and genuine multiplayer.

P6 — Complete daily content, investigations, achievements and progression.

P7 — Expand and polish the 3D districts.

P8 — Complete security, performance and cross-platform verification.

P9 — Prepare the professional gameplay demo and submission package.

Implement every requirement in this revised roadmap through verified milestones.

Protect the working hackathon release.

If the complete roadmap cannot be implemented before the deadline, preserve a stable submission candidate and continue the remaining roadmap separately in accordance with competition rules.

Execute the phases continuously in one development run. Use independently testable milestones and authorized parallel tasks/subagents where useful, with isolated file ownership and controlled integration. Do not stop for me to manually test each module, choose each design detail, or approve routine coding. Perform automated tests, browser verification, screenshots and available live diagnostic checks yourself throughout development. Where genuine human intervention is necessary (account authorization, platform permission, physical phone, independent Reddit account), record exactly what is needed and continue other authorized work. Do not bypass platform/sandbox/approval controls or invent confirmations. Aim to deliver a single cohesive, fully integrated build for my consolidated manual review; only interrupt early if a real blocker prevents safe progress. Keep a continuously playable candidate rather than committing all risky changes at once. Do not interpret this as a requirement to deploy broken or unverified code.
21. Continuous development
Update AGENTS.md, the permanent master directives, GAME_DESIGN.md, ARCHITECTURE.md, IMPLEMENTATION_PLAN.md, PROJECT_STATE.md, NEXT_SESSION.md, docs/TEST_EVIDENCE.md, docs/HACKATHON_COMPLIANCE.md, docs/CROSS_PLATFORM_TEST.md, docs/DECISIONS.md, docs/ASSET_LICENSES.md and the public README as relevant. Preserve the original directives as historical sources; explicitly document where this one supersedes their generic-city scope. Keep a tracked feature matrix with every requirement in this consolidated directive, implementation locations, tests, evidence, release status and unresolved items. Use statuses implemented, tested locally, verified on Reddit, manual check pending, blocked and optional. Never call a feature fully verified based only on its presence in source.

Record which previous requirements have been replaced, retained or deprioritized.

Do not treat this correction as permission to remove working gameplay.

Maintain accurate implementation checklists.

After each verified milestone, inspect changes and run relevant tests, scan for secrets and oversized/unnecessary files, update project state and continuation notes, commit and push to https://github.com/julianahonour/PlotfolkLife. Verify the remote SHA after each push. Never force-push or commit .env secrets, credentials, tokens, private player data, node_modules or generated caches. Preserve legitimate assets, package lockfile, configuration, tests and reproducible evidence. Coordinate PC switches: only one PC should actively write to the shared project at a time. When the main-PC session resumes, it must fetch and inspect the new remote before any edits, push or deployment. Preserve any unpushed main-PC changes and reconcile intentionally; do not overwrite or replay them blindly. If a usage limit ends the current session, NEXT_SESSION.md must identify the exact last verified commit, installed version, pending tasks and commands. Push recoverable checkpoints regularly, not just at the end.

Continue automatically when possible.

Do not ask which phase comes next.

Do not fabricate completed features or testing evidence.

Our objective is to build the virtual life of Reddit inside Reddit.

Not another generic city simulator.

Not a Lagos Life clone.

Not a storytelling website.

A genuine, persistent, premium 3D social simulation where fictional identities, fake lives, invented stories, investigations, relationships and communities create experiences worth returning for every day.

PLOTFOLK LIFE

Everyone has a story. Live yours.
22. Final delivery — one consolidated testing handoff
When the integrated release is ready for me to test, provide:
1. The existing playable Reddit post, installed app version and exact GitHub commit/branch.
2. Confirmation of the recovered v0.0.3 correction, the upgrade path, save migration and rollback state.
3. A feature completion matrix for the revised Reddit-first roadmap, including counts of authored stories, interconnected arcs, roles, districts, activity loops and automated tests. Report only actual counts.
4. Final build and CI links, test pass/fail/skip counts, screenshots, measured performance and security results.
5. One consolidated manual acceptance checklist covering desktop, physical mobile, custom fictional identity, all role/activity loops, Fake Life, Fake Stories, investigations, relationships, archive, Chronicle, feed, communities, multiplayer, civic voting and persistence. Identify any tests requiring my second Reddit account or phone and any moderation action still required.
6. README, submission draft, demo MP4/public upload instructions if complete, judging-access status and outstanding limitations.
7. Exact continuation instructions if anything remains, and a verified remote checkpoint for both PCs.
Do not declare all systems complete merely because the build compiles. My feedback will follow after this integrated testing handoff. Build and test the full revised Reddit-first game now; continue automatically without unnecessary pauses.
