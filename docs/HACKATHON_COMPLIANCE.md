# Hackathon compliance

Post-hackathon work is isolated on `development/post-hackathon`, based on release record `93c4bc3074278d48361d48af8a733ab0d15ee3a3`. The user reported completing the Devpost entry manually. The submission window closed at 02:00 UTC on December 9, 2026 and v0.0.4 was built at 09:22 UTC and installed afterward. Preserve the submitted entry and judging installation. No submission, deployment or access change is authorized for this branch.

[Official competition rules, sections 4–5](https://redditgameofday2026.devpost.com/rules) restrict changes to the submission after close and require judging access through the judging period. Post-hackathon source work is separate from the entry.

December 8 second-PC check: the [official rules](https://redditgameofday2026.devpost.com/rules) still show a December 8, 2026, 6 PM PST deadline. The [current Devvit rules](https://developers.reddit.com/docs/devvit_rules) require honest app descriptions, privacy and safety practices, and a descriptive README; private test uploads do not require general app-directory publication. The existing app and post are preserved. Installed v0.0.3 has a limited successful user-reported live creation/refresh check; comprehensive native and judge access remain unverified. No final submission or public app-directory review was requested.

Verified December 8, 2026. The deadline is December 8 at 6 PM PST, December 9 at 02:00 UTC and 03:00 WAT. Judging ends December 16 at 6 PM PST. The entry needs an uploaded Devvit app listing, README, written submission, testing subreddit and working Interactive Post. The rules recommend a public subreddit under 200 members and provide an administrator-access helper app as an alternative. Directory publication is unnecessary. Video is optional and must not delay the playable submission. If produced, it should run under one minute and show the game on its target device. A submitted video must be public on YouTube, Vimeo, Facebook Video, or Youku.

- https://redditgameofday2026.devpost.com/rules
- https://redditgameofday2026.devpost.com/
- https://developers.reddit.com/docs/devvit_rules
- https://developers.reddit.com/docs/capabilities/devvit-web/devvit_web_overview

Plotfolk Life is the restored public name and the GitHub repository is https://github.com/julianahonour/PlotfolkLife. The preferred Devvit handle is unregistered from this workspace and needs an authenticated availability check. See [the name search record](BRAND_AVAILABILITY.md). The naming and repository migration does not establish Reddit app registration or hackathon eligibility.

Desktop and mobile play are project release criteria. The general launch and featuring guides cover a later public release. The competition allows a private app upload with an accessible judging installation. Equal-weight criteria are Delightful UX, Polish, Reddity and Daily Content.

The official rules and current Devvit CLI/playtest documentation were rechecked December 8. The submission deadline remains 6 PM PST on December 8. A working Interactive Post, an app listing URL, a README, a test subreddit and a playable post URL are required for the entry. A video is optional; if included, it must be publicly hosted on a supported video platform. The CLI documentation distinguishes private `devvit upload` from general publication and says the first upload automatically creates a private playtest subreddit. Native installation and judge access still need live verification.

- https://developers.reddit.com/docs/guides/launch/launch-guide
- https://developers.reddit.com/docs/guides/launch/feature-guide

### Future release and rollback boundary

Freeze judging version 0.0.4 under app `plotfolk-life` and the existing post. The post-hackathon branch is preview-only until separately authorized. Before a future upgrade, select an exact green source commit, qualify old saves and current Redis transaction behavior, and run a rehearsal in a separately authorized environment with isolated test saves. Rehearse the rollback build against saves produced by the candidate, including new curated names, wardrobe fields and private credit. The historical 0.0.4 binary predates those features and has narrower appearance validation, so redisplaying or synchronizing expanded identities after a rollback is not yet qualified. Use a compatible forward correction if the older binary would hide or invalidate new state. Keep the same app and installation identifiers and never clear either Redis namespace.
