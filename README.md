# Plotfolk Life

Everyone has a story. Live yours.

Plotfolk Life is a persistent 3D fictional-life game inside a Reddit Interactive Post. Players explore a neighborhood, form a persona, follow branching stories and shape the next day's community economy through civic voting. The current playable slice includes café and delivery work, a rented jacket story and a delivery-record investigation. The Reddit-first Fake Life, Fake Stories, wider role, community and district systems are under development; this README does not describe them as shipped.

Repository: https://github.com/julianahonour/PlotfolkLife

- Native Reddit playtest: https://www.reddit.com/r/plotfolk_life_dev/comments/1yfymw9/plotfolk_life_everyone_has_a_story_live_yours/
- Developer app: https://developers.reddit.com/apps/plotfolk-life
- Playtest subreddit: https://www.reddit.com/r/plotfolk_life_dev

The existing installation was upgraded from diagnostic v0.0.2 to v0.0.3. The user confirmed that v0.0.3 opens on desktop and a physical phone, creates a character, displays the 3D city and retains that character after refresh. Broader live gameplay and independent multiplayer verification remain pending. The playtest subreddit is private, with Devvit Admin Helper installed for administrator access. Local Chromium evidence below is separate from Reddit-hosted evidence.

## Play

1. Choose a nickname, background, skin, outfit, hair and aspiration.
2. Walk with WASD, arrow keys, the joystick or a tap on reachable ground. Drag to rotate the camera. Scroll or pinch to zoom. Use I for inventory and P for the phone.
3. Approach a door and press E or use the interaction button. Walk to the counter, bed, wash station or other marker to use it.
4. At Sunbeam Café, build the order in sequence. At Parcel Depot, sort colored packages or deliver a parcel to another physical location. Shifts pay LifeCoins.
5. Restore needs, buy items or upgrade your apartment. Nia at the café remembers your visits and how you handle an overdue jacket rental.
6. Vote at Civic Hall. The winning proposal changes tomorrow’s actual meal price or delivery wage. The City Chronicle reports the outcome.

LifeCoins are fictional and have no monetary value. Player saves use a Reddit user ID on the platform. Phone → Settings includes save deletion.

## Run and verify

Use Node 24 or newer. For the local preview, run `npm run dev` and visit http://127.0.0.1:4173. Each browser session gets a local test identity. The preview uses native WebGL and saves to a gitignored file. It also offers the gameplay-preserving Canvas 2D compatibility renderer on devices without WebGL. The local preview is separate from Reddit authentication and persistence.

```sh
npm ci
npm test
npm run build
npm run report:bundle
npx playwright install chromium
npm run test:browser
```

The Devvit build uses Three.js, Hono, Devvit Redis, Scheduler and Realtime. No external fetch domains are configured. Platform testing is tracked in [NEXT_SESSION.md](NEXT_SESSION.md), and actual test results are in [docs/TEST_EVIDENCE.md](docs/TEST_EVIDENCE.md).

Genuine Chromium captures of the [desktop city](docs/evidence/desktop-1280-city.png) and [mobile city](docs/evidence/mobile-390-city.png) show the current Three.js build. Native Reddit and physical-device checks are still pending.

For testing the built Three.js client with the local server, run `PLOTFOLK_BROWSER_BUILD=1 npm run test:browser` after a successful build. This mode uses local test identities. See the [native Reddit acceptance checklist](docs/CROSS_PLATFORM_TEST.md) for device verification.
