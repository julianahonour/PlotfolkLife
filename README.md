# Plotfolk Life

**Everyone has a story. Live yours.**

Plotfolk Life turns fictional Reddit-style identities, stories and communities into a persistent 3D game inside a Reddit Interactive Post. Walk through a neighborhood, live a public persona alongside private circumstances, investigate clues, play daily roles, publish original fictional stories and help decide what changes tomorrow.

- [Existing playable Reddit post](https://www.reddit.com/r/plotfolk_life_dev/comments/1yfymw9/plotfolk_life_everyone_has_a_story_live_yours/)
- [Devvit app listing](https://developers.reddit.com/apps/plotfolk-life)
- [Test subreddit](https://www.reddit.com/r/plotfolk_life_dev/)
- [Source repository](https://github.com/julianahonour/PlotfolkLife)

**Release status:** See [PROJECT_STATE.md](PROJECT_STATE.md) for the exact installed version, source commit and current native test results. The user verified character creation, 3D entry and refresh on desktop and a physical phone in the existing post. The test subreddit is private with Devvit Admin Helper installed for judging access; independent judge access has not been tested.

## How to play

1. Open the post, choose **Enter the city**, then create a fictional character. Mix one of 48 first names with 32 surname choices, a background, an aspiration and appearance options. You can rename the character later from **Phone → Profile** without changing the save identity.
2. Walk with **WASD** or the arrow keys on desktop, or the joystick or a tap on reachable ground on touch devices. Drag to rotate the camera; scroll or pinch to zoom. Use **E** or the on-screen prompt near doors and objects. **P** opens the phone and **I** opens inventory.
3. Approach a building and use its door. Inside, walk to its counter or object before choosing an action. Sunbeam Café has an ingredient-order shift; Parcel Depot has sorting and delivery. Work pays fictional LifeCoins once per completed daily activity. The market sells food and possessions; the apartment has a usable bed and wash station.
4. Shape a **Fake Life** at the market’s Persona Booth. An aspiration is labelled as such; claims about actual game events can be checked against fictional records at the Chronicle. Talk with Nia at the café when a claim is contradicted. Cash, savings, obligations and personal journal entries stay private.
5. Create an original fictional tale at the **Story Workshop** in the Chronicle. Other players can respond inside the game. The phone’s **Stories** tab shows physical clues and branching choices in the Living Story Engine. Travel to the named location to investigate; completed outcomes appear in your Experience Archive. Fiction made here is labelled as game fiction and is never posted to unrelated Reddit communities.
6. Choose a role at Civic Hall, then visit its actual venue. Ten structured activities include fictional moderation, fact-checking, investigation, advice, debate, meme creation, gaming, organizing, collecting and observation. They grow persistent role skills and have daily limits. The Meme Arcade hosts the gaming and meme roles; Community Commons hosts organizing and virtual clubs.
7. Join a virtual community through **Phone → Communities**. Membership, proven shared goals, proposals, votes, invitations, reports and opt-in discovery are saved by the game. Friendship and home visits require consent; blocking removes their links. These are in-game clubs, not real Reddit communities or moderation powers.
8. Vote at Civic Hall. The shared ballot changes the following UTC day’s actual meal price or delivery wage. Read the source-labelled result in the City Chronicle. Daily goals and role challenges give returning players a new action without punishing missed days.

The eight current venue districts are Thread Square (Sunbeam Café), Persona Hills (Corner Market), Mystery District (Parcel Depot), Story Quarter (City Chronicle), Drama Court (Civic Hall), Meme and Gaming District (Meme Arcade), Lurker Village (Juniper Apartments), and Community District (Community Commons). Each venue has a walkable 3D interior and a gameplay purpose. The larger district environments and NPC routines remain in development.

LifeCoins are fictional, cannot be purchased or redeemed, and have no monetary value. Public game activity uses curated fictional names. The private save is keyed to an authenticated Reddit user on the Devvit server. **Phone → Settings** includes graphics controls, a presence choice and save deletion.

## Local development and verification

Use Node.js 24 or newer. `npm run dev` serves the local preview at `http://127.0.0.1:4173`; local browser sessions get test identities and a gitignored save file. This preview is separate from Reddit authentication, Redis and Realtime.

```sh
npm ci
npm test
npm run build
npm run report:bundle
npx playwright install chromium
PLOTFOLK_BROWSER_BUILD=1 npm run test:browser -- --workers=1 --timeout=60000
```

The built client lazy-loads Three.js and offers a gameplay-preserving Canvas compatibility renderer when WebGL fails. The server uses Hono, Devvit Redis watched transactions, Scheduler and Realtime. Redis retains the original `switchyard:world` and `switchyard:presence:v1` keys. There are no external data services or real-money systems.

See [project state](PROJECT_STATE.md), [test evidence](docs/TEST_EVIDENCE.md) and the [native testing checklist](docs/CROSS_PLATFORM_TEST.md) for release results and checks that require Reddit accounts or devices. Chromium gameplay captures show the [Meme Arcade](docs/evidence/arcade-interior.png), [390px mobile layout](docs/evidence/release-mobile-390-city.png) and [768px tablet layout](docs/evidence/release-tablet-768-city.png).

## Post-hackathon development

The separate `development/post-hackathon` branch builds on the native v0.0.4 release. Its local preview includes expanded fictional names, a wardrobe mirror, private Civic Hall credit, invitation-only virtual clubs, scheduled fictional neighbors and next-day story follow-ups. See the [feature matrix](docs/FEATURE_MATRIX.md) for evidence and remaining acceptance. The follow-up build has its own test history, separate from the installed release.
