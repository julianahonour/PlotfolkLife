# MASTER DEVELOPMENT DIRECTIVE — THREADVILLE

## Persistent 3D Multiplayer Life Simulation for Reddit

Working concept: Redditor Life  
Working public brand: Threadville  
Tagline: Everyone has a story. Live yours.

You are acting as the principal game developer, game designer, 3D environment artist, software architect, backend engineer, creative director, QA engineer and release engineer for this project.

Your assignment is to build, test, polish and prepare for deployment a genuine, original, playable 3D multiplayer life simulation game running natively inside Reddit through Devvit Web.

This is an implementation assignment, not a brainstorming exercise.

Do not respond with only a plan, design document, architecture proposal, landing page, prototype dashboard or collection of fictional scenarios.

Build the actual game.

---

## 1. NON-NEGOTIABLE PRODUCT VISION

Threadville is a persistent virtual city inspired by internet culture, Reddit communities and the extraordinary diversity of human experiences shared through online storytelling.

Inspirational references:

- Lagos Life: culturally recognizable life simulation, economic progression and virtual lifestyles.
- The Sims: character customization, needs, housing, relationships and life progression.
- Animal Crossing: world attachment, daily activities and community.
- Stardew Valley: routines, progression, relationships and meaningful activities.
- BitLife: unexpected life consequences.
- Reddit: storytelling, confessions, mysteries, humour, community debates, investigations and shared experiences.

Study what makes these experiences enjoyable. Do not copy their code, artwork, characters, branding, distinctive interfaces or protected assets.

Create an original game.

Players must be able to physically explore a stylized 3D world, control characters, interact with buildings, work, earn money, manage needs, acquire possessions, develop relationships and participate in an evolving community.

The core experience must be gameplay rather than reading scenario cards.

The game should feel like a real virtual life, where individual decisions produce meaningful and sometimes unexpected consequences.

Our central differentiator:

**Every player lives a life. Every life creates stories. Those stories can influence the community. The community influences what happens next.**

---

## 2. HACKATHON OBJECTIVE AND COMPLIANCE

Competition:

Reddit's Game of the Day Hackathon 2026.

Official resources:

- https://redditgameofday2026.devpost.com/
- https://redditgameofday2026.devpost.com/rules
- https://developers.reddit.com/docs/
- https://developers.reddit.com/docs/devvit_rules
- https://developers.reddit.com/docs/capabilities/devvit-web/devvit_web_overview
- https://developers.reddit.com/new

Deadline: December 8, 2026, at 6:00 PM Pacific Standard Time, equivalent to December 9, 2026, at 3:00 AM West Africa Time.

Verify current official requirements immediately.

Target Best Daily Game.

Optimize equally for:

1. Delightful user experience.
2. Polish and release quality.
3. Reddit cultural fit and community participation.
4. Recurring daily content and engagement.

The project must run through Reddit Interactive Posts.

A standalone website may be used for local development and automated testing, but it must never replace the actual Reddit-hosted game.

Do not use Reddit trademarks, Snoo, or official brand assets as the game's brand without authorization. Check the availability and suitability of Threadville before finalizing branding. Redditor Life is an internal concept description, not the proposed official app name.

Create an independent game identity without implying official endorsement.

Do not modify or reuse my separate Faultline hackathon application, credentials, subreddit, installation or data.

This project is a substantially different submission.

Use free tools, dependencies, assets and platform capabilities. Do not purchase anything or activate paid services.

---

## 3. AUTONOMOUS EXECUTION AND ANTI-DRIFT PROTOCOL

You have the complete specification for all development phases.

Do not stop after completing a phase merely to ask which phase comes next.

Continue automatically through the phases while the session remains available and work is authorized.

Before implementation, inspect:

- Repository contents.
- Git status, branches, remotes and history.
- Installed Node.js and package managers.
- Devvit CLI availability and authentication.
- Existing global Codex skills.
- Available browser testing tools.
- Available 3D asset creation tools.
- Available video-production tools.
- Current date, time and remaining hackathon window.

Create and maintain:

- AGENTS.md
- GAME_DESIGN.md
- ARCHITECTURE.md
- IMPLEMENTATION_PLAN.md
- PROJECT_STATE.md
- NEXT_SESSION.md
- CHANGELOG.md
- docs/DECISIONS.md
- docs/ASSET_LICENSES.md
- docs/TEST_EVIDENCE.md
- docs/HACKATHON_COMPLIANCE.md

Save this master directive verbatim in docs/MASTER_BUILD_DIRECTIVE.md.

AGENTS.md must instruct every future coding agent to read the master directive, project state, game design and next-session documents before making changes.

PROJECT_STATE.md must contain:

- Current phase and completion status.
- Implemented and verified functionality.
- Incomplete functionality.
- Last known working commit.
- Tests executed and actual results.
- Current architectural decisions.
- Deployment status.
- Outstanding risks and blockers.
- Next concrete implementation tasks.

NEXT_SESSION.md must contain precise resume instructions.

Update these files continuously, not only at the end of a session.

Create small, meaningful Git commits after verified milestones. Push safe checkpoints to the configured remote when authorized.

Never commit credentials, passwords, authentication tokens or sensitive local configuration.

If interrupted by an account limit, session termination or environment failure, another authorized Codex session must be able to continue from the repository without needing the conversation history.

Do not rebuild completed systems from scratch.

Do not silently remove planned features.

Do not substitute unrelated features.

Do not weaken the product into a generic dashboard.

If a genuine technical limitation requires changing the design, document the limitation, evidence, alternative and impact.

Only request my assistance when a real external dependency requires human action, such as account authentication, CAPTCHA, permissions or a consequential external operation.

When blocked on one task, continue other independent authorized tasks.

---

## PHASE 0 — RESEARCH, GAME DESIGN AND ARCHITECTURE

Research:

1. The current official Devvit Web documentation.
2. Official Three.js Devvit starter templates.
3. Reddit Interactive Posts and expanded game mode.
4. Reddit Redis, Scheduler and Realtime capabilities.
5. Reddit-supported user actions, score sharing, flair and Journeys.
6. Mobile WebGL capabilities and constraints.
7. Devvit package, asset, execution and networking limits.
8. Previous Reddit daily game winners and their gameplay loops.
9. Lagos Life's publicly documented gameplay.
10. Successful browser-based 3D life simulation games.

Understand the difference between a life simulation game and a conventional web application.

Produce an architecture supporting:

- A genuine 3D game world.
- Persistent player characters.
- Server-authoritative economic and progression state.
- Daily community events.
- Original procedural and authored storytelling.
- Social and multiplayer interaction.
- Low-end mobile compatibility.
- Future world expansion.

Preferred stack:

- TypeScript.
- Three.js.
- React for game UI and overlays.
- Vite or the build tooling in the current official Devvit template.
- Current official Devvit Web SDK.
- Devvit Redis.
- Devvit Scheduler.
- Devvit Realtime where appropriate.
- Vitest.
- Playwright.

Use React Three Fiber only if compatible and beneficial. Avoid unnecessarily heavy dependencies.

Do not introduce an external database, WebSocket server, paid LLM, separate authentication platform or third-party hosting dependency unless genuinely necessary and permitted.

Use supported Devvit capabilities instead.

Separate:

- Rendering engine.
- World simulation.
- Player controls.
- Game domain logic.
- Content definitions.
- Persistence layer.
- Network synchronization.
- UI.
- Audio.
- Tests.

Create typed game entities, versioned schemas and a deterministic simulation where appropriate.

Immediately establish the implementation order and critical path.

---

## PHASE 1 — BRANDING AND DEVVIT FOUNDATION

Initialize the repository using the current official Devvit Web template or compatible architecture.

Build a working Reddit Interactive Post early.

The feed-level experience must include:

- Attractive game artwork.
- Today's city headline.
- A short explanation of the game.
- A clear Play or Continue action.
- Today's shared event.
- A route into expanded gameplay.

The expanded game must open through supported Devvit APIs.

Implement:

- Authenticated player identification through server-provided Reddit context.
- Guest or logged-out handling.
- Persistent player loading.
- Error recovery.
- Versioned data migration.
- Development-only test identities clearly isolated from production.
- Server health checks.
- Installation configuration.
- Local development mode.
- Automated build and test scripts.
- GitHub Actions CI.

Develop original branding with my installed Brand Identity Studio.

Brand personality:

- Playful.
- Witty.
- Social.
- Warm.
- Slightly satirical.
- Urban.
- Story-driven.
- Memorable.

Create:

- Original wordmark.
- Original icon.
- SVG and PNG variants.
- Light and dark variations.
- Favicon.
- App icon.
- Game splash artwork.
- Social preview.
- Brand palette.
- Typography system.
- UI design tokens.
- Repository preview image.

The game should have its own identity, not resemble a corporate SaaS template.

---

## PHASE 2 — REAL PLAYABLE 3D WORLD

Build an actual Three.js game environment.

Use an original stylized low-poly art direction with polished composition, readable shapes, attractive colours, atmospheric lighting and coherent visual identity.

Implement a compact, connected, explorable city.

### City districts

1. Karma City — central public square and social hub.
2. Hustle Street — workplaces, businesses, shops, bank and training centre.
3. Lurker Village — residential neighbourhood and starter apartments.
4. Influencer Hills — luxury houses, boutiques, expensive cars and status symbols.
5. Gaming District — arcade, entertainment and skill challenges.
6. Drama Court — fictional community disputes, elections and investigations.
7. Story Quarter — newspaper office, library, archive and storytelling venues.

District names may be refined during branding research without changing their gameplay purposes.

Start with a compact playable version of the city. Reuse modular buildings and props while ensuring each district feels distinct.

Prioritize at least four functional locations in the earliest playable release, followed by additional districts.

### World functionality

Implement:

- Controllable animated 3D character.
- Third-person or elevated third-person camera.
- Smooth camera movement.
- Camera rotation and zoom where appropriate.
- Keyboard movement.
- Mobile virtual joystick or tap-to-move.
- Touch-friendly camera controls.
- Collision detection.
- Walkable streets and paths.
- Buildings and usable entrances.
- Interactive doors and objects.
- NPCs.
- Interior environments.
- Wayfinding.
- Mini-map.
- Location markers.
- Context-sensitive interaction.
- Day and night visual transitions.
- Appropriate ambient lighting.
- Weather variation when performance permits.
- Vehicle ownership and transportation.
- Environmental animation.
- Optional ambient sound.

Objects should visibly respond to player interaction.

When a player enters their apartment, they should be able to see and interact with their bed, kitchen, furniture and possessions.

When entering a workplace, the player should actually perform or begin a work activity.

Buildings must not merely open generic information cards. Use actual interior spaces and meaningful interactions for core buildings.

Use procedural geometry, reusable 3D models, original vector textures and properly licensed free assets.

Use Blender if available and helpful, but do not introduce an unnecessary dependency on manual modelling.

Avoid a world made entirely from untextured cubes or placeholder primitives.

Implement efficient rendering:

- Mesh instancing.
- Texture atlases.
- Geometry reuse.
- Asset compression where supported.
- Appropriate draw-distance limits.
- Mobile pixel-ratio limits.
- Visibility culling.
- Adaptive quality.
- Lazy-loading of noncritical assets.
- Resource cleanup.

Provide a playable compatibility mode for devices without adequate WebGL support. It must preserve functional gameplay and access to saved progress rather than becoming a static error page.

Verify that the primary game is genuinely rendered in 3D.

---

## PHASE 3 — CHARACTER CREATION AND LIFE SIMULATION

Allow players to create and customize an original 3D avatar.

Customization should include:

- Skin tone.
- Hair.
- Clothing.
- Accessories.
- Body and facial options where practical.
- Character name or safe predefined nickname.
- Starting personality.
- Personal aspiration.

Create original avatars, not Reddit Snoo clones.

### Starting personalities

Implement the following backgrounds with balanced advantages and disadvantages:

- The Lurker.
- The Memelord.
- The Keyboard Warrior.
- The Karma Farmer.
- The Moderator.
- The Hustler.
- The Investigator.
- The Wholesome One.
- The Conspiracy Enthusiast.
- The Fake Millionaire.

These are fictional game identities and must not alter real Reddit accounts or assign labels to real users.

Personalities should influence starting resources, event probabilities, career opportunities and skill development.

No background should be permanently disadvantaged.

### Persistent player needs

Implement:

- Hunger.
- Energy.
- Hygiene.
- Happiness.
- Social connection.

Players satisfy needs by performing actual activities:

- Eating.
- Sleeping.
- Showering.
- Visiting entertainment locations.
- Socializing.
- Exercising or resting.

Needs must influence gameplay without excessively punishing casual players.

Use a manageable in-game time system.

One real-world UTC day defines shared daily content and daily progression. Visual day/night cycles and personal activities may progress at a faster in-game pace.

Use lazy server-side time calculations where practical rather than continuously running per-player simulation processes.

Do not allow time manipulation or refreshing the page to duplicate rewards.

Avoid permanent losses merely because a user misses a day.

Implement:

- Inventory.
- Skill levels.
- Character experience.
- Achievements.
- Life goals.
- Daily journal.
- Persistent character location where appropriate.

Create an onboarding sequence that enables the player to enter the city and perform a meaningful action quickly.

Do not force a long tutorial.

---

## PHASE 4 — GAME ECONOMY, CAREERS, HOUSING AND BUSINESS

Implement a meaningful server-authoritative virtual economy.

### Core resources

1. LifeCoins — fictional currency.
2. Clout — virtual popularity.
3. Credibility — trustworthiness.
4. Energy — ability to perform activities.
5. Happiness — personal wellbeing.
6. Reputation — social standing.
7. Connections — meaningful social opportunities.

Also track:

- Cash.
- Savings.
- Debt.
- Assets.
- Net worth.
- Income.
- Expenses.
- Skills.
- Career experience.

These resources must be connected to gameplay.

LifeCoins are non-purchasable, non-redeemable fictional game currency.

No crypto, blockchain, real-money gambling, cash-out or payment integration.

### Careers

Create multiple meaningful careers such as:

- Delivery worker.
- Shop assistant.
- Café worker.
- Technician.
- Journalist.
- Storyteller.
- Content creator.
- Investigator.
- Community mediator.
- Software developer.
- Business owner.

Careers should include:

- Entry requirements.
- Skill requirements.
- Work schedules or bounded work sessions.
- Wages.
- Promotion paths.
- Performance.
- Workplace relationships.
- Career-specific challenges.
- Unexpected workplace events.

Implement at least three distinct interactive work activities initially, expanding the catalogue afterward.

Work must be more than clicking an unlimited Earn Money button.

Examples:

- Deliver a package through the city.
- Restock or organize items in a shop.
- Find evidence and assemble a news report.
- Complete a short memory, logic or timing challenge.
- Prepare an order correctly.

Make activities enjoyable and accessible.

### Banking

Implement:

- Savings.
- Fictional loans.
- Repayment.
- Debt records.
- Financial history.
- Rent obligations.
- A transaction ledger.

Prevent double-spending, duplicate rewards, negative balances outside explicitly supported debt and concurrent transaction exploits.

### Housing

Implement:

- Starter accommodation.
- Apartment rentals.
- Home purchases.
- Luxury houses.
- Recurring rent or ownership costs.
- Furniture.
- Home upgrades.
- Functional furniture interactions.
- Visitor permissions.

### Lifestyle and possessions

Implement:

- Clothing shops.
- Accessories.
- Furniture shops.
- Food.
- Vehicles.
- Collectibles.
- Lifestyle upgrades.

Items must provide actual visual, economic or gameplay effects.

### Businesses

Allow eligible players to establish fictional businesses such as cafés, shops, media studios or delivery companies.

Implement business setup costs, inventory, operational expenses, income, bounded passive earnings and upgrades.

Do not claim that a business system is implemented if it is only a decorative interface.

Create a balanced economy with meaningful sources and sinks.

Simulate progression over 1, 7 and 30 game days using automated tests.

Ensure starting players can make meaningful progress without grinding excessively.

---

## PHASE 5 — THE LIVING STORY ENGINE

This is the central product differentiator.

Reddit is a home of stories and human experiences.

People share love stories, relationship drama, revenge, confessions, mysteries, workplace disputes, true experiences, embarrassing moments, financial struggles and unusual events.

Threadville must translate the cultural appeal of those stories into actual gameplay.

Do not build a simple collection of scenario cards.

Build a structured event engine that reacts to real player state and actions.

### Event architecture

Each event definition should support:

- Event ID.
- Category.
- Trigger conditions.
- Required game state.
- Participating entities.
- Location.
- Relationship requirements.
- Preconditions.
- Evidence.
- Branches.
- Available actions.
- Immediate consequences.
- Delayed consequences.
- Resolution conditions.
- Follow-up event IDs.
- Cooldown.
- Story visibility.
- Content safety classification.

Use authored event templates, deterministic rules and seeded procedural variation.

Do not require an external LLM or paid AI API.

### Story categories

Support:

- Love and romance.
- Friendship.
- Betrayal.
- Rivalry.
- Revenge and poetic justice.
- Fictional crime and mystery.
- Confessions.
- Workplace disputes.
- Family expectations.
- Fake wealth.
- Social embarrassment.
- Inspirational success.
- Financial struggles.
- Unbelievable encounters.
- Wholesome experiences.
- Community politics.
- Unexpected opportunities.
- Personal moral dilemmas.

Keep crime content non-graphic and fictional. Focus on investigation, evidence, community consequences and resolution rather than harmful criminal instructions.

No exploitation of actual victims, identifying information or real-world accusations.

### Emergent storytelling

Generate narrative consequences from actions.

Example:

A player rents an expensive apartment and vehicle.

Their public lifestyle becomes impressive.

They borrow more money than they can sustainably repay.

A payment becomes overdue.

A fictional NPC notices an inconsistency.

A story emerges about a character pretending to be wealthy.

The character can repay their debt, admit the exaggeration, sell assets or continue maintaining the fictional lifestyle.

Each action affects credibility, relationships, debt and future opportunities.

The story is a consequence of actual game systems, not a predetermined question displayed regardless of player activity.

### Minimum story content

Target:

- At least 40 reusable event definitions.
- At least 12 meaningful multi-stage story arcs.
- Multiple branching resolutions.
- Delayed consequences that can span daily sessions.
- Cross-system relationships between finance, career, housing and social status.

Protect quality over raw counts. Track actual implemented and tested content.

### The Experience Archive

Create an in-game archive inspired by the observation that someone else has often experienced something similar.

A player facing unemployment, betrayal, debt or sudden fame should discover relevant fictional gameplay stories.

Support:

- Search or category filtering.
- Original fictional authored stories.
- Anonymized game-generated stories where sharing is permitted.
- Optional player-approved publication.
- Related experiences.
- Story timelines.
- Outcome summaries.

Players should be able to learn from the experiences of others.

### The City Chronicle

Create an in-game newspaper and storytelling feed.

Daily issues should include:

- Fictional city news.
- Community events.
- Public election outcomes.
- Business milestones.
- Mystery developments.
- Interesting gameplay achievements.
- Consented player stories.

Generate headlines from actual verified game state.

Never invent player achievements or present fictional events as real Reddit news.

NPC stories and player-generated stories must be clearly distinguishable.

### Story creation

Allow players to create shareable story summaries using safe predefined narrative templates derived from their gameplay.

Examples:

- How I became wealthy and lost everything.
- How I discovered the truth about a mystery.
- My first week in Threadville.
- From debt to owning a business.
- How one decision changed my reputation.

Do not scrape Reddit posts.

Do not copy actual confession stories, true-crime narratives or personal content without appropriate permission.

Avoid unrestricted in-game free-text submissions in the initial release. Use predefined expressions, templates and supported Reddit comments for voluntary discussion.

Do not require commenting to access rewards or progress.

---

## PHASE 6 — FAKE LIFE, REPUTATION AND RELATIONSHIPS

Build one of our signature game systems: the difference between apparent success and actual life circumstances.

### Public Persona versus Private Reality

Public persona:

- Visible lifestyle.
- Clothing.
- House presentation.
- Vehicles.
- Public achievements.
- Clout.
- Public character status.

Private reality:

- Actual money.
- Debt.
- Financial obligations.
- Private needs.
- Unfulfilled promises.
- Personal objectives.
- Private relationships where appropriate.

All data refers to fictional characters.

Real user financial information must never be requested or inferred.

Players may rent expensive in-game items, display fictional achievements or portray an exaggerated virtual lifestyle.

The simulation should create consequences:

- Financial pressure.
- Increased obligations.
- NPC suspicion.
- Contradictions in public game evidence.
- Damaged credibility.
- Reputational recovery.
- Opportunities for honesty.
- Unexpected story developments.

Implement safe investigative mechanics based only on public or explicitly discoverable fictional evidence.

Never reveal private player records to another user without authorized game rules and appropriate player expectations.

Do not facilitate real-world doxxing, stalking or accusations.

### Relationships

Implement:

- Friendships.
- Trust.
- Rivalries.
- NPC relationships.
- Consensual player connections.
- Fictional romance with appropriate non-explicit content.
- Relationship progression.
- Shared activities.
- Broken promises.
- Reconciliation.
- Boundaries.
- Blocking and privacy controls.

Start with meaningful NPC relationships and approved player friendships.

Player-to-player romance should only be implemented if compatible with platform rules and suitable safety safeguards.

No direct private messaging system or unrestricted player chat is required for the hackathon release.

### Reputation

Differentiate:

- Clout.
- Credibility.
- Professional reputation.
- Community contribution.
- Relationship trust.

A famous character may be distrusted.

A wealthy character may be unhappy.

A low-income character may be highly respected.

There must be many paths to personal success.

---

## PHASE 7 — MULTIPLAYER AND COMMUNITY SIMULATION

Threadville must not be only a single-player game with an ornamental leaderboard.

Implement genuine persistent shared interaction between authenticated players.

Respect Devvit's actual networking limitations.

Use supported server endpoints, Redis and Devvit Realtime.

Do not assume ordinary WebSockets or persistent server processes are available.

### Multiplayer implementation

Support:

- Shared community world state.
- Public player profiles.
- Visible player avatars or presence where appropriate.
- Approved friendships.
- Permission-based home visits.
- Shared community activities.
- Community voting.
- Shared mysteries.
- Community achievements.
- Live or near-live updates for appropriate events.

Use zone-based presence, interpolation and bounded update frequency if real-time avatar movement proves feasible.

Never send movement updates on every rendered frame.

Use server-authoritative validation for important actions.

If synchronous avatar movement is unsuitable, implement reliable asynchronous social gameplay, shared locations, recent presence and actual persistent player interactions.

Clearly distinguish live players, offline characters and NPCs.

Never simulate fake online player counts.

### Community systems

Implement:

- Virtual clubs or communities.
- Community membership.
- Cooperative goals.
- Elections.
- Voting.
- Fictional community leaders.
- City-wide initiatives.
- Shared resources where appropriate.

Ensure the outcome of at least one shared community decision changes actual future world state.

Example:

Players vote on whether the city should fund improved public transportation or a new entertainment venue.

The winning decision changes available activities, prices, accessibility or subsequent events.

Do not merely display a vote percentage.

Use separate fictional community roles, not real Reddit moderator permissions.

### Reddit-native features

Where supported and compliant:

- Optional score and story sharing.
- Reddit comment discussions.
- Spoiler-free results.
- Community-specific daily Interactive Posts.
- Flair integration with appropriate permissions.
- Reddit Journeys if publicly supported.
- Community streaks.
- Achievement summaries.

Posting or commenting must be a distinct, explicit user action with clear attribution and preview.

Do not automatically comment as players.

Do not reward real upvotes, manipulate karma or require subscriptions, posting or commenting for core gameplay.

Provide graceful degradation if an integration requires prior app approval.

Use installation-scoped world state unless official capabilities support a different model.

---

## PHASE 8 — DAILY GAMEPLAY, RETURN LOOPS AND PROGRESSION

The game must satisfy the hackathon's daily experience requirement without requiring hours of play.

Design three levels of engagement.

### Quick session: approximately 1–3 minutes

- Open today's Interactive Post.
- Discover today's city event.
- Enter the city.
- Complete a meaningful activity.
- Receive an outcome.
- Contribute to a shared community goal.
- See a personal progress summary.

### Regular session: approximately 5–15 minutes

- Complete work.
- Manage needs.
- Explore.
- Progress a story.
- Socialize.
- Purchase an item.
- Participate in a daily event.

### Extended session

- Explore additional locations.
- Build a business.
- Customize a home.
- Complete investigations.
- Participate in community activities.
- Develop long-term life goals.

### Daily systems

Implement:

- UTC-based daily reset.
- Daily world seed.
- Today's shared event.
- Daily personal objectives.
- Daily mystery or rotating activity.
- Daily Chronicle issue.
- Daily earnings limits where appropriate.
- Daily progression summary.
- Non-punitive streak tracking.
- Daily and weekly achievements.
- Weekly community challenges.
- Weekly leaderboards.
- Recurring elections or world events.

Use Devvit Scheduler for shared jobs.

Ensure scheduler execution is idempotent.

Add safe lazy initialization when a scheduled job is missed.

Do not generate duplicate daily posts.

### Return motivation

Players should return because:

- They have a life to develop.
- Their career can progress.
- Their home can improve.
- Their business can grow.
- Their relationships can evolve.
- Their fictional reputation can change.
- A story is unresolved.
- A new mystery has emerged.
- Their community made a decision.
- New opportunities appeared.
- Their character has personal ambitions.

Avoid manipulative urgency, severe absence penalties, paid advantages or deliberately frustrating waiting mechanics.

### Leaderboards

Implement multiple paths to recognition:

- Wealth.
- Career achievement.
- Credibility.
- Investigation.
- Creativity.
- Community contribution.
- Business success.

Do not define the entire game's success by wealth.

---

## PHASE 9 — MINI-GAMES, CONTENT AND WORLD EXPANSION

Build original mini-games integrated into physical locations and life activities.

Possible implementations:

1. Delivery Route — navigate the city and deliver packages.
2. Detective Desk — inspect fictional evidence and resolve inconsistencies.
3. Café Rush — complete food orders.
4. Headline Hunt — assemble an accurate story from discovered evidence.
5. Memory Arcade — complete a short skill challenge.
6. Business Challenge — manage limited inventory and customer demand.
7. Community Puzzle — contribute toward a shared objective.

Prioritize at least three polished, distinct activities rather than seven unfinished games.

Mini-game rewards must affect the actual economy, skills or story progression.

Implement:

- Difficulty progression.
- Accessible controls.
- Score validation.
- Reward limits.
- Replayability.
- Daily variations.

Expand the content catalogue with:

- NPC personalities.
- Conversations.
- Career events.
- Property tiers.
- Clothing.
- Furniture.
- Vehicles.
- Collectibles.
- Businesses.
- Original mysteries.
- Multi-day story arcs.

Use data-driven definitions and reusable systems so new content can be added without modifying core engine code.

---

## PHASE 10 — MASTER CREATIVE DIRECTION

Use my installed global Codex Creative Studio and all relevant design and video-production skills.

Discover and use:

- Hallmark.
- Impeccable.
- UI UX Pro Max.
- Premium UI Design.
- Brand Identity Studio.
- Frontend Motion Design.
- Frontend Visual QA.
- Design System.
- Remotion Agent Skills.
- Hackathon Video Studio.

Inspect actual installed skill instructions and follow them.

Reuse existing dependencies and resources. Do not reinstall tools that already work.

### Research professional visual references

Consult relevant publicly accessible free references from:

- https://www.framer.com/marketplace/templates/
- https://21st.dev
- https://recent.design
- https://mobbin.com
- https://landdding.com
- https://motionin.design
- https://60fps.design
- https://reactbits.dev
- https://magicui.design
- https://beui.dev
- https://ui.shadcn.com
- https://footer.design
- https://backgrounds.supply

Also research professionally designed indie games, life simulators, mobile game HUDs and stylized 3D city environments.

Record relevant references and design decisions.

Do not blindly copy complete websites, commercial game interfaces or restricted assets.

Use the references for typography, spacing, animation, visual hierarchy, interaction patterns and art direction.

### Game UI

Build an actual game HUD, not a website dashboard.

Required interfaces include:

- Character creation.
- Game onboarding.
- 3D world HUD.
- Mini-map.
- Need indicators.
- Currency and status indicators.
- Interaction prompts.
- Inventory.
- In-game smartphone.
- Career interface.
- Banking.
- Housing.
- Shops.
- Character relationships.
- Daily objectives.
- Story journal.
- Experience Archive.
- City Chronicle.
- Community activities.
- Settings.
- Accessibility controls.

### In-game smartphone

The virtual phone should become a natural hub for game functions:

- Messages from fictional NPCs.
- Job opportunities.
- City news.
- Bank account.
- Property listings.
- Transportation.
- Character contacts.
- Daily objectives.
- Community events.
- Personal stories.

The phone must support actual gameplay systems, not decorative app icons.

### Motion and visual polish

Use Frontend Motion Design for:

- Animated menus.
- Smooth camera transitions.
- Character movement.
- Environmental animation.
- Inventory interactions.
- Subtle achievement celebrations.
- Building entry transitions.
- Story reveal sequences.
- Smartphone transitions.
- Day/night transitions.
- Loading states.
- Responsive interaction feedback.

Include reduced-motion support.

Avoid unnecessary gradients, glassmorphism, repetitive card grids and generic AI-generated SaaS design patterns.

### Sound

Where appropriate implement:

- Ambient city sound.
- Footsteps.
- Interaction feedback.
- Shop ambience.
- Achievement sounds.
- Optional background music.

Use properly licensed free or original audio.

Respect browser autoplay restrictions and provide mute controls.

---

## PHASE 11 — SECURITY, PERFORMANCE AND QUALITY ASSURANCE

Implement robust game-state security.

Never trust the client for:

- Currency.
- Inventory ownership.
- Rewards.
- Career progression.
- Votes.
- Player identity.
- Relationship changes.
- Business income.
- Achievement eligibility.
- Story outcomes.

Validate all consequential actions on the server.

Implement:

- Typed request validation.
- Authorization.
- Idempotency keys.
- Atomic economic updates.
- Concurrency protection.
- Rate limits.
- Duplicate request handling.
- Versioned persistence.
- Safe data migrations.
- Input bounds.
- Error recovery.
- Server-time validation.
- Moderation tools.
- Reporting.
- Blocking.
- User content and data deletion.
- Privacy notices.
- Appropriate data minimization.

Respect Reddit's developer policies and current deletion requirements.

Do not collect unnecessary personal information.

### Test coverage

Create meaningful automated tests covering:

- Character creation.
- Authentication boundaries.
- Save persistence.
- Game reload.
- Needs calculations.
- Work completion.
- Rewards.
- Rent.
- Loans.
- Purchases.
- Housing.
- Inventory.
- Business operations.
- Reputation.
- Story triggers.
- Delayed consequences.
- Story branch resolution.
- Daily reset.
- Scheduler idempotency.
- Community voting.
- Shared world changes.
- Multiplayer authorization.
- Duplicate transactions.
- Concurrent requests.
- Rate limits.
- Data deletion.
- Mobile controls.
- Keyboard controls.
- Building entry.
- Context loss and recovery.
- Reduced-motion preferences.

Test different character backgrounds.

Verify at least two distinct authenticated player profiles during supported Reddit playtesting.

Do not present local mock users as real production multiplayer evidence.

### Performance targets

Target:

- Quick feed-level loading.
- Playable initial 3D scene within a reasonable loading period.
- Smooth gameplay on representative mobile hardware.
- Approximately 30 FPS or better on suitable mid-range devices.
- Responsive desktop gameplay.
- Controlled memory usage.
- No unnecessary network traffic.
- No uncontrolled Realtime message volume.
- Stable game sessions.
- No broken touch controls.
- No critical console errors.

Treat these as targets until measured.

Use actual profiling results.

### Visual quality audit

Before declaring visual work complete:

1. Capture actual desktop screenshots.
2. Capture mobile screenshots.
3. Capture tablet screenshots.
4. Inspect the 3D world from multiple camera positions.
5. Inspect apartment interiors.
6. Inspect onboarding.
7. Inspect every core HUD and menu.
8. Run Hallmark and Impeccable critiques.
9. Identify weak typography, composition and spacing.
10. Refine the visual design.
11. Verify loading and animation states.
12. Run automated regression tests.
13. Repeat screenshots after improvements.

Do not claim visual audits, gameplay tests or platform verification succeeded unless they actually occurred.

---

## PHASE 12 — REDDIT DEPLOYMENT AND PUBLIC PLAYTEST

Deploy the game through the current supported Devvit process.

Verify official CLI commands rather than relying on outdated command syntax.

Establish a dedicated subreddit and app identity for Threadville.

Keep the app independent from Faultline.

Use the required Devvit testing and upload workflow.

Create the actual game Interactive Post.

Confirm:

- The feed-level experience loads.
- Expanded gameplay opens.
- The 3D city renders.
- Players can create characters.
- Progress persists.
- Work produces legitimate rewards.
- Property and inventory changes persist.
- Story progression works.
- Daily events are functional.
- Community voting produces real shared consequences.
- At least two player accounts can participate independently.
- Desktop Reddit works.
- Mobile Reddit works where test access is available.
- No developer-only interface is exposed to ordinary users.

Verify the test subreddit and demo post can be accessed under the current official hackathon rules.

The rules currently recommend a public testing subreddit with fewer than 200 members and also describe an administrator-access helper app as an alternative. Confirm the precise requirements.

Do not request general public app review or directory publication without my authorization unless explicitly required by current hackathon rules and approved by me.

Distinguish app upload, subreddit installation, accessible demo post and public app-directory review.

Provide verified URLs for:

- App listing.
- Test subreddit.
- Working Interactive Post.
- GitHub repository.
- Relevant testing evidence.

Keep the judging installation available and functional through the judging period.

Document any human authentication or moderator action I need to perform.

---

## PHASE 13 — PROFESSIONAL DEMO VIDEO AND SUBMISSION PACKAGE

This is a required deliverable for our project even if the competition treats video as optional.

Use my installed global Hackathon Video Studio and Remotion Agent Skills.

Reuse:

~/hackathon-video-studio

Research the current official video rules.

The competition currently recommends a demo under one minute. Target a polished video of approximately 50–58 seconds unless the official rules change.

The video should look like a premium indie game announcement combined with an authentic gameplay demonstration.

Do not create a generic animated SaaS promotional video.

### Suggested storyboard

0–5 seconds:

Hook.

Everyone has a story. What if you could live yours?

Show actual 3D city gameplay immediately.

5–13 seconds:

Show character creation, entering the city and exploration.

13–23 seconds:

Show real work, earning LifeCoins, housing and lifestyle progression.

23–35 seconds:

Show how actual gameplay generates an interesting story, including fake-life consequences or a mystery.

35–45 seconds:

Show verified social interaction, community voting, shared world state or the City Chronicle.

45–52 seconds:

Show tomorrow's events, daily progression and reasons to return.

52–58 seconds:

Brand outro and game identity.

Refine the script based on verified completed functionality.

Use two complementary narration voices if free, properly licensed, high-quality voices are available and the creative direction benefits.

One voice may provide energetic game narration while the other communicates character dialogue or a contrasting perspective.

Do not impersonate real people.

Use:

- Remotion.
- Playwright.
- FFmpeg.
- FFprobe.
- Three.js.
- Installed video-production skills.

Capture genuine working gameplay.

Use smooth transitions, cinematic camera movement, readable typography, elegant motion, intentional pacing and suitable sound design.

Do not fabricate gameplay, multiplayer activity, achievements or technical integrations.

Do not show unimplemented features as though they work.

Render a finished playable MP4.

Default to:

- 1920 × 1080.
- 30 FPS.
- 16:9.
- H.264-compatible video.
- Appropriate audio encoding.

Verify the rendered video using FFprobe and actual playback inspection.

Produce:

- Final MP4.
- Storyboard.
- Narration script.
- Scene timeline.
- Thumbnail.
- Game artwork.
- Social preview images.
- Demo screenshots.
- README.
- Gameplay instructions.
- Architecture overview.
- Technical evidence.
- Devpost submission draft.

### Devpost submission

Prepare:

- Project name.
- Tagline.
- Inspiration.
- What it does.
- How it works.
- What makes it original.
- How it integrates with Reddit.
- Daily engagement mechanics.
- Technical implementation.
- Challenges.
- Accomplishments.
- Future development.
- Built-with technologies.
- App listing URL.
- Playable game URL.
- Subreddit URL.
- Repository URL if authorized.
- Video upload instructions.

Provide an honest submission description based on implemented and verified features.

Do not invent users, traction, engagement statistics or test results.

Do not submit the final competition entry or upload externally using my accounts without explicit authorization.

---

## 4. DELIVERY PRIORITIES AND DEADLINE PROTECTION

This is an ambitious project with a short hackathon window.

Implement a vertical slice before attempting the entire city.

The first competitive playable release must contain:

1. Genuine 3D character movement in an explorable city.
2. Persistent character creation and save state.
3. At least four meaningful interactive locations.
4. Working needs and resource management.
5. Functional jobs and earnings.
6. Purchases, housing and possessions.
7. Meaningful reputation and fake-life mechanics.
8. A gameplay-driven multi-stage story.
9. Daily shared content.
10. Actual community interaction and voting.
11. A visible consequence of a collective decision.
12. Original polished game branding and UI.
13. A working Reddit Interactive Post.

Once verified, expand the remaining systems while retaining a stable release candidate.

Recommended priority:

**P0 — Essential competitive release**

Real 3D exploration, persistent life simulation, economy, housing, interactive work, Living Story Engine, fake-life mechanics, daily gameplay, shared voting and Reddit deployment.

**P1 — Expanded release**

Additional districts, deeper career paths, businesses, home visits, more story arcs, relationship development, additional mini-games, archive expansion and advanced community features.

**P2 — Further expansion**

Drivable vehicle simulation, larger city, richer synchronous multiplayer presence, additional environmental simulation, extensive content catalogue and advanced world systems.

P1 and P2 are part of the roadmap, not permission to forget them.

Continue implementing them when the P0 release is secured and time permits.

Do not risk losing a working submission by introducing unstable late-stage features.

Reserve sufficient time for Reddit deployment, mobile testing, video rendering and submission verification.

Reassess remaining time after each phase.

---

## 5. FINAL ACCEPTANCE TEST

A player should be able to:

Open the game inside Reddit.

Create a personalized 3D character.

Enter the city.

Walk to a workplace.

Perform a work activity.

Earn LifeCoins.

Buy food.

Manage their needs.

Rent an apartment.

Enter and interact with the apartment.

Purchase and visibly use possessions.

Develop a fictional relationship.

Experience a story triggered by their actual gameplay.

Make decisions with persistent consequences.

Build or damage their fictional reputation.

Participate in a shared community event.

See how the community affects the world.

Read the day's City Chronicle.

Save progress.

Return later and continue the same life.

Discover a fresh daily experience.

Share a fictional gameplay outcome through a separate, voluntary Reddit action.

This entire journey must work as a coherent game.

If any component remains incomplete, identify it explicitly.

---

## 6. EXECUTION INSTRUCTIONS

Begin now.

Inspect the repository and installed skills.

Create the permanent project documentation.

Research the official platform constraints.

Establish the Devvit foundation.

Implement the 3D vertical slice.

Proceed through the remaining phases.

Continuously test, refine, document and commit.

Do not wait for repeated phase approvals.

Do not stop at a beautiful mockup.

Do not turn this into a collection of multiple-choice questions.

Do not substitute a 2D website for the primary 3D gameplay.

Do not claim incomplete systems are functional.

Do not drift away from the Living Story Engine, fake-life simulation, virtual economy, social interaction or daily engagement vision.

Prioritize an outstanding playable release.

When approaching a session or account limit, ensure the repository contains an accurate checkpoint and exact continuation instructions.

Your objective is to deliver a memorable, polished, original 3D life simulation that Reddit users can genuinely play, enjoy, discuss and return to.

**Live a life. Create a story. Shape a community.**

Start implementation.