# Cross-platform playtest

Status: the existing post is live. The user confirmed v0.0.3 creation, 3D entry and refresh on desktop and a physical phone. Eight-layout Chromium verification is being rerun on recovered source. Full physical-device and two-account acceptance remains pending; preserve that distinction.

## Automated viewport checks

From the repository root after installing dependencies and Chromium, run `npm run test:browser`. Playwright starts the local development server and saves traces on failures. Screenshots are written to each test's output directory.

| Target | Viewports |
| --- | --- |
| Desktop Chromium | 1280 × 720, 1440 × 900, 1920 × 1080 |
| Touch portrait | 360 × 800, 390 × 844, 412 × 915 |
| Touch landscape | 844 × 390 |
| Touch tablet | 768 × 1024 and 820 × 1180 |

The workflow starts at the feed entry, creates a character, walks into Sunbeam Café, completes an order, confirms wages, opens inventory, and reloads the same save. The touch suite also sends touch gestures for ground navigation, camera orbit and pinch zoom. The compatibility suite exercises WebGL refusal, reduced motion and reload. Chromium emulation does not establish Android Reddit, iOS Reddit or device performance.

## Physical Reddit journey

Current post: https://www.reddit.com/r/plotfolk_life_dev/comments/1yfymw9/plotfolk_life_everyone_has_a_story_live_yours/. Keep the same post and installation. For the consolidated Reddit-first handoff also test character rename and preview; truthful/aspirational Fake Life choices and rental evidence; structured Fake Stories, reactions and verdicts; role loops; related experiences in the Archive; connected feed and Chronicle; club invitations and roles; two-account presence, consent and blocking; a shared ballot with next-day consequences; and same-account cross-device persistence. Mark each unimplemented or untested item explicitly before handoff.

Once a test post exists, use its native expanded view in desktop Reddit, the Android Reddit app and the iOS Reddit app. Record date, post URL, app and OS versions, device model, browser where applicable, portrait/landscape, quality setting and any failure. Test the same authenticated Reddit identity on desktop and at least one phone for the persistence checks.

1. Open the feed post and use **Enter the city**. Verify that expanded view opens within Reddit and shows the 3D world. Confirm that the phone browser does not scroll while walking or dragging on the canvas.
2. Create a character. Check that the form can scroll on a short landscape screen and every control remains readable.
3. Walk and rotate the camera. On desktop use WASD, arrow keys, mouse drag and scroll. On mobile use the joystick, tap reachable ground, drag a finger to rotate and pinch to zoom. Release each control and confirm movement stops. Rotate the device and repeat.
4. Walk to Sunbeam Café, enter, approach the counter and complete the order. Confirm cash increases by the shift total once, then repeat with the parcel sorting and delivery workflows.
5. Buy food or a home item, approach the apartment bed and wash station, and use any placed possession after purchase. Check that costs, needs and inventory reflect actions immediately.
6. Trigger the gold-jacket sequence through its gameplay conditions, record the resulting story and verify the consequence persists after relaunch.
7. Open **Bag** and **Phone**, including journal and settings, with both tap and keyboard where available. Confirm labels, visit actions and HUD values stay accessible around safe areas and zoom.
8. Vote at Civic Hall using two independent Reddit users, then read the current Chronicle. Record the tally and confirm the policy changes on the next UTC day.
9. Close and reopen the post, first on the original device and then on a second device signed into the same account. Check cash, story, possessions, progress and the new daily content.
10. On suitable hardware record frame rate before and after changing graphics quality, repeat a building transition, background and return to Reddit, and document recovery. Capture actual desktop, portrait, landscape and tablet screenshots.
