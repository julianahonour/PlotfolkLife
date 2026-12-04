# MASTER DIRECTIVE AMENDMENT — PLOTFOLK LIFE

## Branding, Cross-Platform 3D Engineering, Technical Blocker Resolution, Multiplayer, Performance and Accelerated Development

This directive combines and supersedes the previous Branding and Technical Blocker Correction and the 3D Engineering, Multiplayer, Performance and Desktop-First Delivery amendments.

It supplements the complete original 13-phase master development directive.

Preserve the entire game vision, architecture, planned features and development phases.

Continue from the current implementation. Do not restart the project.

This is an implementation directive, not a request for another development proposal.

---

## 1. OFFICIAL HACKATHON REQUIREMENTS

Competition: Reddit's Game of the Day Hackathon 2026.

Official resources:

- https://redditgameofday2026.devpost.com/
- https://redditgameofday2026.devpost.com/rules
- https://developers.reddit.com/docs/
- https://developers.reddit.com/docs/devvit_rules
- https://developers.reddit.com/docs/guides/launch/launch-guide
- https://developers.reddit.com/docs/guides/launch/feature-guide

Submission deadline:

December 8, 2026, at 6:00 PM Pacific Standard Time.

Equivalent Nigerian deadline:

December 9, 2026, at 3:00 AM WAT.

The official competition rules have been checked.

Although mobile gameplay is not explicitly stated as a separate mandatory eligibility requirement, Reddit's official developer documentation expects games to work across desktop and mobile.

Therefore, we are no longer pursuing a desktop-only or desktop-first release.

**Build a cross-platform 3D game with genuinely playable desktop and mobile experiences.**

The judging criteria are equally weighted:

- Delightful UX: 25%.
- Polish: 25%.
- Reddity: 25%.
- Daily Content: 25%.

Target the Best Daily Game grand prize.

The game must run through Reddit Interactive Posts using Devvit.

Prioritize an intuitive, bite-sized daily gameplay loop within the larger persistent life simulation.

A standalone development server is useful for testing but does not satisfy the final Reddit integration requirement.

Review current platform rules and document compliance.

---

## 2. BRANDING AND GAME NAME

Original internal concept: Redditor Life.

Previous working repository identity: Threadville.

New preferred public brand:

**Plotfolk Life**

Tagline:

**Everyone has a story. Live yours.**

Secondary marketing statement:

Live a life. Create a story. Shape a community.

The name represents people whose individual lives generate interconnected stories.

The original concept remains inspired by the cultural diversity, storytelling, humour, relationships, confessions, mysteries and community interactions found on Reddit.

Switchyard Stories is not the preferred direction because it does not clearly communicate a life simulation experience.

Do not use Redditor Life, Redito Life or similar names as the official public branding without establishing compliance with Reddit's trademark and branding requirements.

Changing spelling alone does not eliminate trademark concerns.

Perform a focused availability check for Plotfolk Life across:

- Reddit Developer Platform.
- GitHub.
- Steam.
- Roblox.
- Relevant app stores.
- General web search.
- Relevant publicly accessible trademark databases.

Do not claim legal trademark clearance from a simple availability search.

If there is a material conflict, select a distinctive alternative that preserves the life simulation identity and document the decision.

Do not spend excessive development time repeatedly changing names.

Centralize all branding in a single configuration module, including:

- Public game name.
- Internal project identity.
- App display name.
- Tagline.
- Logo assets.
- Marketing descriptions.
- Brand colours.
- Social preview assets.

Preserve the existing Git repository and history.

Do not create another repository solely because the public game name changes.

Do not recreate an existing Devvit application unnecessarily.

Keep app identifiers stable where appropriate.

Do not use Reddit's logo, Snoo mascot or confusingly similar branding without appropriate written authorization.

Create original branding and original game characters.

Use the installed Brand Identity Studio to develop a professional identity.

---

## 3. REPOSITORY AND WORKSPACE VERIFICATION

Before proceeding, inspect:

- Current working directory.
- Git repository root.
- Git status.
- Current branch.
- Recent commits.
- Git remotes.
- Existing application files.
- Existing project documentation.
- Uncommitted work.
- Existing build and test configuration.
- Installed tools and skills.

If an existing repository has already been created and cloned, use that repository.

If work has already been created in a separate local repository, identify it and preserve it before making changes.

Do not delete or overwrite existing work.

Do not create redundant repositories.

Do not modify my separate Faultline project, Devvit application, subreddit, installation or stored data.

Maintain the original master directive and all continuation documentation in the correct repository.

Required persistent documentation:

- AGENTS.md
- GAME_DESIGN.md
- ARCHITECTURE.md
- IMPLEMENTATION_PLAN.md
- PROJECT_STATE.md
- NEXT_SESSION.md
- CHANGELOG.md
- docs/MASTER_BUILD_DIRECTIVE.md
- docs/MASTER_DIRECTIVE_AMENDMENT.md
- docs/DECISIONS.md
- docs/ASSET_LICENSES.md
- docs/TEST_EVIDENCE.md
- docs/HACKATHON_COMPLIANCE.md

Save this complete amendment in docs/MASTER_DIRECTIVE_AMENDMENT.md.

Update AGENTS.md so future Codex sessions automatically read both the original directive and this amendment.

The original directive remains authoritative for all unchanged gameplay requirements.

This amendment takes precedence where there are conflicting branding, platform or engineering priorities.

---

## 4. REDDIT AUTHENTICATION AND APPLICATION SETUP

I will log into my Reddit account through Chrome on this second laptop.

Check whether the Devvit CLI is installed and authenticated.

Verify the currently supported authentication commands through official documentation.

Where supported, use:

npx devvit whoami

If authentication is required, provide the appropriate command and browser authorization instructions.

For example:

npx devvit login

Do not request my Reddit password, session cookie or authentication token.

Use the official browser authentication workflow.

Create or configure a separate Devvit app identity and dedicated playtest subreddit for this project.

Keep Faultline completely independent.

Establish an actual working Reddit Interactive Post as early as possible.

Do not delay Reddit deployment until every gameplay feature is completed.

Verify the initial native integration before investing heavily in additional features.

Do not request public app-directory review or publication without my approval.

Distinguish development upload, subreddit installation, playable test post and public app review.

---

## 5. RESOLVE THE PACKAGE REGISTRY BLOCKER

The previously reported package registry connectivity issue must be resolved as an immediate technical priority.

Inspect:

- Node.js version.
- npm version.
- npm registry configuration.
- DNS resolution.
- HTTPS connectivity.
- TLS certificate configuration.
- Proxy settings.
- WSL networking.
- Codex sandbox and network permissions.
- Existing npm caches.
- Installed global packages.
- Existing Three.js dependencies.
- Existing Devvit dependencies.
- Available local development resources.

Run appropriate diagnostics, including:

node -v

npm -v

npm config get registry

npm ping

curl -I https://registry.npmjs.org/

Identify whether the problem originates from:

1. Laptop connectivity.
2. WSL networking.
3. DNS configuration.
4. Proxy or certificate configuration.
5. Codex sandbox restrictions.
6. npm configuration.
7. Temporary registry failure.

If network access requires authorized approval, request it through the supported mechanism.

If commands must be executed manually outside Codex, provide exact Ubuntu commands.

Do not disable TLS certificate verification.

Do not introduce insecure package sources.

Do not blindly reinstall working dependencies.

Use compatible package versions and official package sources.

A temporary dependency-free Node simulation and test harness is acceptable while resolving connectivity.

However, this must remain an isolated development aid.

It must not replace the production architecture.

The final product must be a genuine playable 3D game using Three.js and Devvit Web.

Continue independent domain simulation, content development and asset production while any genuine external blocker remains unresolved.

Do not claim Reddit integration has succeeded until the real SDK has been installed, the application built and a working Reddit playtest verified.

---

## 6. CROSS-PLATFORM 3D GAME ENGINEERING

Build one unified game that runs natively inside Reddit on desktop and mobile.

Do not develop two unrelated applications.

Do not interpret performance constraints as permission to replace genuine 3D gameplay with a website, dashboard, static illustrated map or scenario-card application.

Use the expanded game mode supported by Devvit.

The feed-level Interactive Post should provide an attractive, fast-loading entry into the game.

The expanded experience should provide the complete playable 3D world.

### Desktop controls

Implement:

- WASD movement.
- Arrow-key movement.
- Mouse-controlled camera.
- Camera rotation.
- Camera zoom.
- Interaction keys.
- Click-based interaction where useful.
- Animated character movement.
- Building entry and exit.
- Inventory shortcuts.
- Mini-map.
- In-game smartphone.
- Appropriate camera transitions.

Verify actual browser iframe restrictions.

Do not depend exclusively on Pointer Lock.

Provide camera controls that work without it.

### Mobile controls

Mobile gameplay is a release requirement for our project.

Implement:

- Virtual movement joystick.
- Tap-to-move where appropriate.
- Touch-based camera rotation.
- Pinch-to-zoom where practical.
- Context-sensitive interaction button.
- Accessible inventory controls.
- Touch-friendly in-game smartphone.
- Responsive mini-map.
- Readable game HUD.
- Appropriate safe-area handling.
- Support for small screens.
- Portrait and landscape compatibility where feasible.
- Sensible camera framing.

Prevent movement controls from accidentally scrolling the containing Reddit interface.

Do not require a physical keyboard on mobile.

Do not hide essential features from mobile players.

Ensure that every core work activity, housing interaction, purchase, investigation and community event can be completed using touch controls.

### Shared gameplay

Both platforms must support:

- Character creation.
- Persistent saved progress.
- 3D city exploration.
- Jobs.
- Economy.
- Housing.
- Inventory.
- Relationships.
- Living Story Engine.
- Fake-life mechanics.
- Daily events.
- Community interaction.
- Multiplayer systems.
- Achievements.

A player should be able to start playing on a desktop and continue the same life on a mobile device using the same authenticated Reddit identity.

Implement one authoritative game state rather than independent platform saves.

### Adaptive graphics

Allow visual quality to differ by device capabilities without changing the game rules.

Implement quality presets:

- Low.
- Medium.
- High.
- Automatic.

Adjust:

- Rendering resolution.
- Device pixel ratio.
- Shadow quality.
- Draw distance.
- Environmental effects.
- Lighting complexity.
- Particle effects.
- Decorative object density.
- Character animation complexity.
- Texture quality where appropriate.

Use adaptive quality based on measured performance.

Desktop target: approximately 60 FPS on representative suitable hardware.

Mobile target: approximately 30 FPS or better on representative suitable hardware.

These are engineering targets, not guaranteed measurements.

Maintain a functional compatibility experience for genuinely unsupported devices.

The primary game must remain a real 3D experience on supported mobile and desktop devices.

---

## 7. RESEARCH EXISTING 3D REDDIT GAME PRECEDENTS

Inspect:

https://developers.reddit.com/apps/planet-outpost

Planet Outpost is a relevant technical reference for 3D multiplayer gameplay on Reddit.

Investigate its publicly documented use of:

- Three.js.
- Devvit Realtime.
- Player movement synchronization.
- Procedural terrain.
- Dynamic lighting.
- Multiplayer game-state updates.

Study only legally accessible technical references.

Do not copy protected artwork, proprietary code or distinctive gameplay implementations.

Inspect the official Three.js Devvit template:

https://developers.reddit.com/docs/examples/template-library

Verify the current official SDK and supported game-development APIs.

Record relevant findings in ARCHITECTURE.md and docs/DECISIONS.md.

Use practical experiments to establish that Three.js rendering and multiplayer communication work in actual Reddit environments.

---

## 8. MULTIPLAYER NETWORKING ARCHITECTURE

Implement genuine multiplayer using Devvit Realtime, Redis and supported server endpoints.

Do not assume conventional persistent WebSocket connections or long-running server processes are available.

Build a reusable networking abstraction supporting:

- Local simulation.
- Server-authoritative economic and progression state.
- Zone-based subscriptions.
- Player presence.
- Movement updates.
- Client-side interpolation.
- Sequence numbers.
- Timestamps.
- Connection recovery.
- Stale presence cleanup.
- Rate limiting.
- Compact state messages.
- Delta updates where appropriate.
- Reconnection state synchronization.

Separate the rendering frame rate from networking frequency.

Do not transmit character movement on every animation frame.

Initially investigate a target of approximately eight simultaneous players in a shared zone and four movement updates per second per active player.

Verify whether the current platform limits allow this.

Measure actual networking consumption.

Dynamically adapt update frequency based on load.

Enforce an installation-wide messaging budget below the current documented Reddit limit.

Reserve networking capacity for:

- Economic actions.
- Player interactions.
- Community voting.
- Story updates.
- Shared world events.
- Important state changes.

Avoid broadcasting unrelated player positions across the entire city.

Only subscribe players to relevant zones.

Do not store every movement update permanently in Redis.

Use bounded presence records and appropriate expiration.

Distinguish transient movement data from authoritative saved game state.

Validate consequential actions on the server.

Prevent players from manipulating client-side balances, inventories, career rewards, votes or story outcomes.

### Multiplayer functionality

Preserve:

- Visible player presence.
- Authenticated player profiles.
- Friendships.
- NPC relationships.
- Permission-based home visits.
- Shared locations.
- Community events.
- Cooperative goals.
- Community voting.
- Shared mysteries.
- Actual persistent player interactions.
- Shared world changes.

Support genuine asynchronous multiplayer independently of synchronous avatar movement.

If synchronous movement cannot be stabilized within the hackathon window, maintain working persistent multiplayer interactions and community systems.

Clearly distinguish real players, offline characters and NPCs.

Do not simulate fake online players.

Do not claim multiplayer is verified based only on mock accounts or local browser fixtures.

Test with at least two independent authenticated Reddit users when available.

Measure message rates, latency, reconnect behaviour and failure recovery.

---

## 9. ORIGINAL 3D ASSET PRODUCTION PIPELINE

Use available tools to automate original 3D asset production.

Where appropriate, use:

- Blender Python scripting.
- Procedural geometry.
- Three.js geometry generation.
- GLB and glTF formats.
- Meshopt compression.
- Draco compression.
- Texture compression.
- Modular asset systems.
- Reusable character rigs.

Research properly licensed free assets from:

- https://kenney.nl/assets
- https://quaternius.com/
- https://poly.pizza/
- https://polyhaven.com/
- https://ambientcg.com/
- https://opengameart.org/

Verify individual asset licenses.

Maintain docs/ASSET_LICENSES.md.

Do not assume every asset on a free asset website has identical licensing terms.

Record source URLs, licenses, attribution requirements and modifications.

Do not purchase assets.

Create a coherent original visual direction.

Produce reusable modular assets for:

- Residential buildings.
- Apartments.
- Shops.
- Cafés.
- Offices.
- Banks.
- Workplaces.
- Roads.
- Sidewalks.
- Streetlights.
- Parks.
- Trees.
- Furniture.
- Vehicles.
- Character bodies.
- Hairstyles.
- Clothing.
- Accessories.
- Interior environments.
- Environmental decorations.

Use modular architecture to create variety without requiring completely unique geometry for every building.

Avoid inconsistent asset packs.

Avoid placeholder-looking cities consisting entirely of untextured cubes.

Develop a stylized, visually polished 3D world with attractive materials, lighting, readable shapes, recognizable buildings and meaningful interactive spaces.

Create an original city identity.

Use procedural generation where appropriate, but retain intentional artistic composition.

---

## 10. ASSET OPTIMIZATION AND PERFORMANCE

Implement:

- Geometry reuse.
- Mesh instancing.
- Shared materials.
- Texture atlases.
- Compressed models.
- Compressed textures.
- Lazy-loaded districts.
- Lazy-loaded building interiors.
- Distance-based rendering.
- Frustum culling.
- Level-of-detail systems where beneficial.
- Resource disposal.
- Efficient animation updates.
- Adaptive rendering quality.
- Memory management.

Keep large source assets outside the deployed client bundle.

Avoid placing unused asset libraries inside the production build.

Create automated asset optimization scripts and bundle-size reports.

Suggested engineering targets:

- Initial playable download: approximately 5 MB or less where practical.
- Individual building model: approximately 200 KB or less where practical.
- Character model: approximately 500 KB or less where practical.
- Initial city assets: approximately 30 MB or less where supported.
- Desktop gameplay: approximately 60 FPS.
- Mobile gameplay: approximately 30 FPS or better.

These are internal targets, not official platform limits.

Verify current Devvit restrictions for:

- Application bundle sizes.
- Individual assets.
- Server response sizes.
- Redis storage.
- Realtime messaging.
- Execution time.
- Networking.
- Asset delivery.

If the proposed targets conflict with platform limits, follow the platform limits.

Optimize actual measurements rather than assumptions.

Record:

- Production bundle sizes.
- Compressed asset sizes.
- Initial loading time.
- Frame rates.
- Draw calls.
- Memory usage.
- Network traffic.
- Mobile rendering performance.
- Realtime message consumption.

Implement loading feedback and graceful recovery.

Test WebGL context loss and restoration.

Avoid memory leaks during repeated building entry, world navigation and game restarts.

Do not allow the 3D renderer to consume resources unnecessarily when the game is backgrounded.

---

## 11. PRESERVE THE COMPLETE GAME VISION

Do not simplify this project into a storytelling website.

Do not replace actual gameplay with a collection of fictional scenarios and multiple-choice questions.

The original master development directive remains in force.

The game must preserve the following planned systems.

### Genuine 3D life simulation

- Explorable city.
- Customizable animated characters.
- Interactive buildings.
- Actual interior environments.
- Character movement.
- Shops.
- NPCs.
- Day/night cycles.
- Transportation.
- Vehicles and possessions.
- Interactive objects.
- Personal goals.
- Character progression.

### City districts

Preserve the functional purposes of:

- Central community district.
- Hustle Street.
- Residential neighbourhood.
- Luxury lifestyle district.
- Gaming District.
- Drama Court.
- Story Quarter.

District names can be adapted to the new branding.

### Game economy

Preserve:

- LifeCoins.
- Clout.
- Credibility.
- Energy.
- Happiness.
- Reputation.
- Connections.
- Cash.
- Savings.
- Debt.
- Assets.
- Net worth.
- Income.
- Expenses.
- Skills.
- Career experience.

Implement genuine interactions between these systems.

LifeCoins remain fictional, non-purchasable and non-redeemable.

No real-money gambling or payment system.

### Careers and lifestyle

Preserve:

- Employment.
- Interactive work activities.
- Career promotions.
- Skill development.
- Banking.
- Savings.
- Fictional loans.
- Rent.
- Housing.
- Property purchases.
- Furniture.
- Clothing.
- Vehicles.
- Businesses.
- Collectibles.
- Personal needs.
- Lifestyle progression.

Players should work, earn money, spend money, acquire possessions and visibly improve their virtual lives.

### Fake-life mechanics

Preserve our signature distinction between:

Public Persona:

- Visible wealth.
- Housing.
- Clothing.
- Vehicles.
- Clout.
- Apparent achievements.

Private Reality:

- Actual fictional wealth.
- Debt.
- Obligations.
- Happiness.
- Personal struggles.
- Unfulfilled promises.

Create meaningful consequences from discrepancies between the two.

Use only fictional gameplay evidence.

Do not expose real user financial information or unauthorized private player data.

### Relationships

Preserve:

- Friendship.
- NPC relationships.
- Trust.
- Rivalry.
- Appropriate fictional romance.
- Broken promises.
- Betrayal.
- Reconciliation.
- Cooperation.
- Relationship progression.
- Privacy and consent controls.

### Living Story Engine

This remains our principal innovation.

Reddit is a home of stories and human experiences.

People come to Reddit to discover:

- Love stories.
- Revenge stories.
- Relationship drama.
- Confessions.
- Workplace experiences.
- Mysteries.
- Crime-related stories.
- Embarrassing experiences.
- Financial struggles.
- Unexpected success.
- Family disputes.
- Inspirational stories.
- Unbelievable experiences.

Our game should allow players to live original fictional experiences generated by their actual actions.

Do not copy or scrape real Reddit users' stories.

Do not exploit actual victims or personal tragedies.

Create original fictional content with appropriate safeguards.

Story outcomes must arise from gameplay state, relationships, decisions, finances, reputation, evidence and world events.

Implement:

- Conditional story triggers.
- Multi-stage story arcs.
- Branching consequences.
- Delayed outcomes.
- NPC involvement.
- Evidence discovery.
- Investigations.
- Community consequences.
- Story journals.
- Daily story developments.

Preserve the Experience Archive.

Players should discover similar fictional experiences that other characters have lived.

Preserve the City Chronicle.

Generate daily fictional news from actual gameplay events and shared world state.

Only share player stories with appropriate consent.

### Multiplayer and community

Preserve:

- Friendships.
- Home visits.
- Virtual communities.
- Elections.
- Community voting.
- Shared mysteries.
- Cooperative activities.
- Community goals.
- Shared consequences.
- Community rankings.
- Optional Reddit discussion and sharing.

Do not manipulate real Reddit karma.

Do not require real-world upvotes or comments to unlock gameplay.

### Daily engagement

Preserve:

- Daily events.
- Daily objectives.
- Recurring mysteries.
- Daily Chronicle issues.
- Daily progression.
- Personal life goals.
- Achievements.
- Weekly rankings.
- Non-punitive streaks.
- Career advancement.
- Housing progression.
- Business growth.
- Relationship developments.
- Unresolved stories.
- Community elections.
- Shared world changes.

Every player should have meaningful reasons to return tomorrow.

Do not rely exclusively on login rewards.

---

## 12. MASTER CREATIVE DIRECTION

Use my installed global Codex Creative Studio and all relevant skills.

Discover and follow the actual installed skill instructions for:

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

Reuse installed tools and dependencies.

Do not reinstall tools that already work.

### Research professional references

Consult relevant publicly accessible free references:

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

Also study professionally designed life simulators, indie games, mobile game interfaces, character customization systems and stylized 3D environments.

Research typography, layout, navigation, spacing, animation, visual hierarchy, branding, lighting and game composition.

Do not copy complete websites, games or restricted assets.

Use references to create an original visual identity.

### Game interface

Create an actual premium game interface.

Avoid generic AI-looking SaaS templates.

Avoid unnecessary gradients, random glassmorphism, repetitive cards and corporate dashboard layouts.

Produce:

- Original logo.
- Icon-only logo.
- Wordmark.
- SVG and PNG assets.
- Light and dark variations.
- Brand colour palette.
- Professional typography.
- Game icon.
- Favicon.
- Loading screen.
- Splash artwork.
- Character creation interface.
- Game HUD.
- Mini-map.
- In-game smartphone.
- Inventory.
- Career interfaces.
- Banking.
- Shops.
- Story journal.
- City Chronicle.
- Experience Archive.
- Community interaction interfaces.
- Settings.
- Accessibility controls.
- Social preview assets.
- Repository preview graphic.

### Motion design

Implement appropriate:

- Character animation.
- Smooth camera transitions.
- Building entry transitions.
- Animated game menus.
- Interactive object feedback.
- Navigation animation.
- Inventory transitions.
- Loading states.
- Achievement effects.
- Story reveals.
- Environmental animation.
- Day/night transitions.
- Mobile interaction feedback.

Keep effects performant.

Respect reduced-motion preferences.

Use original or properly licensed free audio.

Provide mute and volume controls.

Do not force audio autoplay.

---

## 13. ACCELERATED DEVELOPMENT STRATEGY

Retain the original complete 13-phase development roadmap.

Use the following implementation priority to protect the hackathon release:

1. Resolve package registry and authentication blockers.
2. Establish a working native Reddit Interactive Post.
3. Implement an actual playable 3D city.
4. Implement both desktop and mobile character controls.
5. Implement character creation and persistent state.
6. Implement interactive life simulation.
7. Implement working economy, jobs and housing.
8. Implement the Living Story Engine.
9. Implement fake-life and reputation mechanics.
10. Implement meaningful social relationships.
11. Implement daily content and engagement.
12. Implement shared multiplayer interactions.
13. Implement and stabilize live movement synchronization.
14. Expand city locations and gameplay content.
15. Complete visual polish and performance optimization.
16. Verify desktop and mobile Reddit gameplay.
17. Produce the professional demo video and submission package.

Build a coherent vertical slice before attempting massive world expansion.

Do not spend the entire development window perfecting one building, one logo or dozens of decorative assets.

The game must remain continuously playable after the first complete vertical slice.

Use authorized parallel development tasks or Codex subagents when available and beneficial.

Assign isolated responsibilities where appropriate:

- Game engine and rendering.
- Mobile controls and responsive interface.
- Life simulation and economy.
- Living Story Engine.
- Networking and Devvit integration.
- Asset creation.
- Testing and security.
- Visual polish.
- Demo production.

Coordinate shared interfaces and integration.

Avoid concurrent edits that create conflicts or incompatible architectures.

Run independent tests in parallel where safe.

Use existing skills and dependencies rather than wasting time reinstalling working tools.

Reassess available development time after each milestone.

Reduce the number of districts, models and optional content items before sacrificing core gameplay.

Never silently remove the original roadmap.

Document incomplete systems and carry them into future development.

---

## 14. MANDATORY DESKTOP AND MOBILE TESTING

Desktop and mobile gameplay must be treated as acceptance criteria for our hackathon release.

Test representative desktop viewports, including:

- 1280 × 720.
- 1440 × 900.
- 1920 × 1080.

Test representative mobile viewports, including:

- 360 × 800.
- 390 × 844.
- 412 × 915.

Also test:

- Tablet layouts.
- Landscape mobile orientation.
- Touch input.
- Mobile camera controls.
- Virtual joystick.
- Tap-to-move.
- Mobile inventory.
- In-game smartphone.
- Responsive HUD.
- Building entry.
- Dialog interactions.
- Small-screen readability.

Use Playwright for automated desktop and mobile viewport testing.

Distinguish viewport emulation from actual physical-device testing.

Where available, verify actual gameplay inside:

- Desktop Reddit.
- Android Reddit application.
- iOS Reddit application.

Do not claim physical-device or iOS verification if unavailable.

Request my assistance for physical mobile testing if necessary.

Provide a precise testing checklist and the actual Reddit post link.

### Cross-platform acceptance journey

A player must be able to perform the following on both desktop and mobile:

1. Open the Reddit Interactive Post.
2. Enter expanded gameplay.
3. Create a character.
4. Navigate the 3D city.
5. Enter a workplace.
6. Complete a work activity.
7. Receive legitimate LifeCoins.
8. Purchase food or an item.
9. Manage character needs.
10. Rent or enter an apartment.
11. Interact with possessions.
12. Trigger a gameplay-driven story.
13. Experience persistent consequences.
14. Participate in a community activity.
15. View the City Chronicle.
16. Save progress.
17. Return and continue the same life.
18. Discover fresh daily content.

Test cross-device persistence using the same authenticated player identity.

Verify that mobile players are not prevented from accessing core systems.

Do not declare the project fully cross-platform until appropriate tests have passed.

---

## 15. SECURITY, RELIABILITY AND DATA PROTECTION

Preserve all security requirements from the original master directive.

Implement:

- Server-side authentication.
- Authorization.
- Typed input validation.
- Atomic economy updates.
- Transaction idempotency.
- Duplicate reward prevention.
- Concurrent request protection.
- Rate limiting.
- Safe state migrations.
- Safe scheduler execution.
- Data minimization.
- Content moderation.
- Reporting.
- Blocking.
- Privacy controls.
- Supported user data deletion.

Never trust the client for money, purchases, inventory ownership, voting eligibility, career rewards, story outcomes or achievements.

Protect private fictional character information.

Use only explicitly authorized game-state disclosures.

Prevent real-world harassment, doxxing and impersonation.

Do not scrape Reddit users' private or personal experiences.

Keep all initial story content original and fictional.

Run meaningful automated unit, integration, security and browser tests.

Record actual results.

Do not invent successful tests.

---

## 16. FINAL VISUAL QUALITY AUDIT

Before declaring visual implementation complete:

1. Capture actual desktop gameplay screenshots.
2. Capture mobile gameplay screenshots.
3. Capture tablet screenshots.
4. Inspect multiple 3D camera positions.
5. Inspect building interiors.
6. Inspect character customization.
7. Inspect onboarding.
8. Inspect the HUD.
9. Inspect virtual joystick and touch controls.
10. Inspect inventory and smartphone.
11. Run Hallmark and Impeccable critiques.
12. Identify weak composition, lighting, typography, spacing and visual hierarchy.
13. Refine the visual design.
14. Verify real gameplay functionality.
15. Test loading and animation states.
16. Run automated regression tests.
17. Capture updated screenshots after improvements.

Do not claim visual audit success without actually inspecting screenshots.

Do not confuse attractive screenshots with working gameplay.

Both visual quality and functional quality are required.

---

## 17. REDDIT DEPLOYMENT AND HACKATHON SUBMISSION

Deploy an actual Devvit application.

Create a working Interactive Post.

Verify the app listing and game URLs.

Provide:

- Unique Reddit developer app listing URL.
- Dedicated test subreddit URL.
- Actual playable Reddit post URL.
- GitHub repository URL where authorized.
- Detailed README.md in the application root.
- Gameplay instructions.
- Testing instructions.
- Architecture documentation.
- Compliance documentation.
- Verified screenshots.
- Honest feature descriptions.

Follow the official judging-access requirements.

Use a public testing subreddit with fewer than 200 members where practical, or the official permitted administrator-access mechanism.

Keep the game available free of charge and accessible to the judges throughout the judging period.

Do not request general public app review merely for hackathon judging unless required and separately authorized.

Do not submit the final Devpost entry without my authorization.

---

## 18. PROFESSIONAL DEMO VIDEO

Produce a polished gameplay demonstration video as specified in the original master directive.

Use:

- Hackathon Video Studio.
- Remotion Agent Skills.
- Remotion.
- Playwright.
- FFmpeg.
- FFprobe.
- Three.js where appropriate.

Reuse:

~/hackathon-video-studio

Verify official competition video requirements.

The current rules make the video optional and recommend a duration below one minute.

For our submission, produce approximately 50–58 seconds of high-quality footage.

Show genuine functionality:

- 3D city exploration.
- Character customization.
- Desktop gameplay.
- Mobile gameplay.
- Work and earnings.
- Housing.
- Fake-life consequences.
- Living Story Engine.
- Community interaction.
- Daily return motivation.

Show the most compelling implemented workflows.

Do not attempt to explain every feature in one minute.

Create:

- Storyboard.
- Narration script.
- Scene timeline.
- Motion direction.
- Brand introduction.
- Game footage.
- Sound design.
- Brand outro.
- Final playable MP4.

Use two complementary professional narration voices where suitable free and properly licensed options are available.

Do not require paid APIs.

Default output:

- 1920 × 1080.
- 30 FPS.
- 16:9.
- H.264-compatible encoding.

Verify the final rendered video with FFprobe and actual playback.

Do not fabricate functionality, users, traction, multiplayer activity or results.

Prepare the complete Devpost submission draft.

---

## 19. FUTURE EXPANSION ARCHITECTURE

The hackathon is our first release, not the end of the product.

Keep the following modules appropriately separated:

- Game renderer.
- Character controls.
- World simulation.
- Economic simulation.
- Narrative engine.
- Multiplayer networking.
- Persistence.
- Content definitions.
- UI.
- Audio.
- Platform integrations.

After the hackathon, we intend to expand Plotfolk Life into a substantially larger simulation game.

Future capabilities include:

- Larger cities.
- Additional districts.
- Larger multiplayer populations.
- Fully drivable vehicles.
- Advanced businesses.
- More careers.
- More properties.
- Richer character customization.
- Expanded relationships.
- Extensive story catalogues.
- More sophisticated NPC behaviour.
- Richer investigations.
- Advanced environmental simulation.
- Improved animation.
- Expanded mobile optimization.
- Potential standalone desktop and mobile editions.

Do not implement unnecessary standalone infrastructure now.

Keep the current hackathon version native to Reddit.

Document future expansion requirements without delaying the current release.

Preserve the submitted judging version.

Conduct subsequent expansion in a separate branch or deployment as appropriate.

---

## 20. ANTI-DRIFT AND CONTINUATION PROTOCOL

Update all permanent project documentation to incorporate this amendment.

Do not restart completed phases.

Do not ask me which phase comes next.

Proceed automatically through authorized development phases.

Maintain:

- Accurate phase status.
- Git checkpoints.
- Test results.
- Visual evidence.
- Deployment evidence.
- Implementation decisions.
- Outstanding blockers.
- Exact continuation instructions.

Use PROJECT_STATE.md and NEXT_SESSION.md to ensure another authorized Codex session can resume from the exact checkpoint if the current session ends.

Preserve all existing work and the original product vision.

Do not silently remove important features.

Do not substitute a generic website for the game.

Do not fabricate successful tests or working integrations.

Request human assistance only where an external dependency genuinely requires it.

When blocked, continue independent authorized tasks.

Prioritize an early working release.

Secure a coherent, polished and genuinely playable 3D experience on desktop and mobile before expanding optional systems.

Our non-negotiable core identity is:

1. Genuine 3D gameplay.
2. Persistent virtual life.
3. Functional economy.
4. Fake-life mechanics.
5. Living Story Engine.
6. Meaningful social relationships.
7. Genuine shared community interaction.
8. Recurring daily experiences.
9. Native Reddit integration.
10. Premium cross-platform game quality.

The original 13-phase master directive remains in effect.

Continue implementation now.

**PLOTFOLK LIFE**

**Everyone has a story. Live yours.**