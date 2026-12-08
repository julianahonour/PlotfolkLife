# Decisions

- The December 8 Reddit-first consolidated directive is current product-scope authority. Preserve historical directives verbatim; conventional vehicles, schools and broad business simulation are optional. The 3D Reddit culture, fictional identities, Fake Life, Fake Stories, investigations and communities are the core.
- Recover the live v0.0.3 Redis correction through an isolated `createRedisState()` module with the unchanged production keys and optimistic write pattern. Normal `redis.get()` follows `watch()`; transaction getters are unsuitable for reads in the installed 0.15.4 SDK. Empty or malformed persisted values are errors and cannot seed a new world.

- Plotfolk Life is the restored public game identity and `julianahonour/PlotfolkLife` is the sole authorized GitHub destination. This repository continues the Threadville and Switchyard Stories history. Keep the local `.threadville*` save filename and unregistered `plotfolk-life` Devvit slug until compatibility and registration are verified.
- Preserve the original master directive and its cross-platform amendment verbatim as historical development instructions. The December 8 migration pause was lifted after verification; the roadmap remains active.
- Keep the existing pinned Devvit and Three.js versions while establishing a reproducible npm lockfile and first authenticated Reddit release. The browser build was validated with these declared versions before considering upgrades.
- Merge the destination's unrelated initial history with the recovered game history, retaining its MIT license and useful ignore rules, without force-pushing or squashing checkpoint `694f6ea`.
- Keep local development dependency-free at runtime. npm registry DNS was unavailable during inspection.
- Limit the initial city to a connected neighborhood with full interiors. Use reusable geometry and an overhead camera.
- Use an optimistic installation-scoped Redis transaction to keep civic and economy effects consistent. Revisit contention before broad release.
- Use a stable judging post that displays the live UTC day. This avoids duplicate scheduled posts. Keep the requirement for dedicated daily posts in the expansion backlog.
- Start with the same small playable map in local and Reddit builds. Keep a real dependency-free WebGL renderer for local work and a Canvas compatibility path for either build.
- Lagos Life’s public guide links work, rent and daily care in a way that informs the loop. Devvit’s official Three.js starter and React server template informed the split between an inline feed entry and expanded scene.
  - https://lagoslife.app/wiki/how-to
  - https://developers.reddit.com/apps/arcane-arena
  - https://github.com/reddit/devvit-template-react
- Give desktop, mobile and tablet the same simulation and progression. Use Pointer Events and tap routing across renderers. This follows the deployed iframe constraints reported by Planet Outpost.
- Use HTTP plus Devvit Realtime and keep each presence record ephemeral. The installation-wide budget is intentionally lower than the documented platform ceiling. Asynchronous voting remains available independently of live movement.
- Keep original procedural meshes and export the original open-book and rowhouse mark from a shared palette. No third-party model pack was imported. Collect real size, lighting and frame data after building the app.
- Treat release evidence in this order: local domain tests, production bundle, actual desktop and mobile browser checks, then an authenticated Reddit test post.
