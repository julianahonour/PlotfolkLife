# Resume Plotfolk Life

1. Read AGENTS.md, docs/MASTER_BUILD_DIRECTIVE.md, docs/MASTER_DIRECTIVE_AMENDMENT.md, PROJECT_STATE.md and GAME_DESIGN.md. Run `git status -sb` and `git log -3 --oneline` from this repository.
2. Use the Ubuntu terminal workflow in [docs/WORKSPACE_ACCESS.md](docs/WORKSPACE_ACCESS.md) to isolate package access from the restricted Codex environment. Install packages, commit the generated lockfile, run the unit suite and build, report bundle sizes, then run Playwright against the built Three.js client. Inspect screenshots and traces. Fix any viewport, touch or lost-context failures.
3. Use a separate Devvit app and subreddit. Confirm the preferred `plotfolk-life` handle, authorize the CLI, start a playtest and create the Interactive Post through the moderator menu.
4. Follow [docs/CROSS_PLATFORM_TEST.md](docs/CROSS_PLATFORM_TEST.md) on desktop Reddit, Android Reddit and iOS Reddit where available. Use two independent Reddit users for live zone movement and civic voting. Use one account across devices to verify the same save. Measure message rate, latency and FPS. Record actual URLs and evidence.
5. Run `npx devvit upload` after the judging build passes, then install that uploaded version and verify judging access through December 16 at 6 PM PST. Directory review, remote pushes and submission are separate external actions.
6. Capture genuine gameplay for the Remotion demo and add verified URLs to the Devpost draft. Continue the original roadmap in parallel while preserving the judging build.
