# Plotfolk Life agent instructions

This repository is the continuation of the Threadville, Switchyard Stories and Plotfolk Life development history. Plotfolk Life is the public identity. The authorized GitHub repository is https://github.com/julianahonour/PlotfolkLife. Do not push to sopskistar/Threadville or the former KarmaLife URL.

Before editing, read docs/MASTER_BUILD_DIRECTIVE.md, docs/MASTER_DIRECTIVE_AMENDMENT.md, PROJECT_STATE.md, GAME_DESIGN.md and NEXT_SESSION.md. Preserve the original 13-phase directive and the cross-platform amendment as historical source documents. Record verified changes, test results and blockers in the project documents. Keep this app independent of Faultline, LastDrop and other projects.

Read docs/REDDIT_FIRST_MASTER_DIRECTIVE.md as the current product-scope authority. It supersedes generic-city expansion priorities in the historical directives while retaining their unchanged engineering, security, visual, testing and native Reddit requirements. Keep the feature-by-feature status in docs/FEATURE_MATRIX.md accurate.

The user lifted the migration pause on December 8, 2026. Prioritize a verified native Reddit release and preserve frequent GitHub checkpoints. Preserve existing save and Devvit identifiers until their compatibility and registration status are established.

## Mandatory shutdown recovery checkpoints

Read `docs/DEVELOPMENT_CHECKPOINT.md` before editing. During active development, inspect status and update `PROJECT_STATE.md`, `NEXT_SESSION.md` and that recovery record about every five minutes where practical. About every ten minutes, and immediately after an important bug fix, gameplay system, content, UI improvement, successful build or verification milestone, review changes, scan for secrets, run relevant fast checks, commit, push to the authorized remote and verify its SHA. Push a recoverable checkpoint before long tests, uploads, asset generation, video rendering or major refactoring. Keep `main` as stable integration; push incomplete or failing work to `checkpoint/plotfolk-development` or another clearly named checkpoint branch, then integrate only after relevant checks pass. Never force-push, reset, clean, discard saves or commit secrets/private player data. Do not deploy every checkpoint. If a usage limit approaches, prioritize documentation and a verified remote checkpoint over new code.
