# Architecture

The client owns movement and rendering. The server owns all progression. A shared map defines interiors and interaction points. Pure domain reducers take a server clock and versioned state. A single Redis transaction per installation coordinates player and civic state in the slice. A local file adapter is development-only. The Three.js renderer is lazy-loaded and the compatibility renderer shares input and collision.

## Cross-platform client and presence

The same expanded entry handles keyboard and touch. Its input module produces movement vectors from keys, an analog joystick or a bounded grid path to a chosen ground point. Camera drag works without Pointer Lock. Pinch and wheel input both change zoom. Graphics preferences alter device pixel ratio, falloff, draw distance and remote animation detail. Automatic quality samples presented frame intervals and reduces load sooner than it increases it.

Presence uses a transient installation Redis key and Devvit Realtime room channels. The authoritative save establishes which public location a player can announce in. A fixed cap allows eight active players per zone. Updates include a per-session sequence and server timestamp. Clients reconcile periodically over HTTP and interpolate Realtime samples. Public data includes a rotating presence ID, preset fictional name, appearance, pose and trajectory. Homes do not publish presence. Movement does not debit money or grant progress.

The target update interval is 250 ms while walking, 500 ms near the budget, and 1.5 seconds for an idle heartbeat. Records expire after five seconds. The Redis key expires after ten seconds of inactivity. A watched transaction reserves up to 36 broadcasts per rolling second per installation. That reserves capacity below Reddit's documented 100 messages per second. Budget and latency still need measurement inside Reddit.

The official FAQ documents a 4 MB request, 10 MB response, 30-second Devvit request limit, 100 MB unpublished Redis quota, 5 MB Redis request cap and 1 MB Realtime message cap. These are platform ceilings and our smaller payload and quality targets are separate. Review bundle and asset restrictions during a real CLI build and upload.

Planet Outpost documents a working Three.js, Hono and Devvit Realtime approach, chunk-based terrain, dynamic lighting and iframe Pointer Lock limitations. Its public listing gives no traffic or latency benchmark. The official Three.js starter confirms the Web build path.

- https://developers.reddit.com/apps/planet-outpost
- https://developers.reddit.com/docs/examples/template-library
- https://developers.reddit.com/docs/capabilities/realtime/overview
- https://developers.reddit.com/docs/guides/faq#limits-and-policies
