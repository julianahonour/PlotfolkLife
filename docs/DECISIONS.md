# Decisions

- Keep Threadville as the internal repository name. Use Switchyard Stories provisionally in public-facing assets.
- Keep local development dependency-free at runtime. npm registry DNS was unavailable during inspection.
- Limit the initial city to a connected neighborhood with full interiors. Use reusable geometry and an overhead camera.
- Use an optimistic installation-scoped Redis transaction to keep civic and economy effects consistent. Revisit contention before broad release.
- Use a stable judging post that displays the live UTC day. This avoids duplicate scheduled posts. Keep the requirement for dedicated daily posts in the expansion backlog.
- Start with the same small playable map in local and Reddit builds. Keep a real dependency-free WebGL renderer for local work and a Canvas compatibility path for either build.
- Lagos Life’s public guide links work, rent and daily care in a way that informs the loop. Devvit’s official Three.js starter and React server template informed the split between an inline feed entry and expanded scene.
  - https://lagoslife.app/wiki/how-to
  - https://developers.reddit.com/apps/arcane-arena
  - https://github.com/reddit/devvit-template-react
