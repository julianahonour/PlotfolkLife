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

Use the [existing Interactive Post](https://www.reddit.com/r/plotfolk_life_dev/comments/1yfymw9/plotfolk_life_everyone_has_a_story_live_yours/). Start by checking an existing save. Use a separate, authorized test account for fresh onboarding and any save deletion check.

Once a test post exists, use its native expanded view in desktop Reddit, the Android Reddit app and the iOS Reddit app. Record date, post URL, app and OS versions, device model, browser where applicable, portrait/landscape, quality setting and any failure. Test the same authenticated Reddit identity on desktop and at least one phone for the persistence checks.

1. Open the feed post and use **Enter the city**. Verify that expanded view opens within Reddit and shows the 3D world. Confirm that the phone browser does not scroll while walking or dragging on the canvas.
2. On the test account, create a fictional character and try the 3D preview. Check landscape scrolling. Rename from **Phone → Profile** and check that the same save remains accessible.
3. Walk and rotate the camera. On desktop use WASD, arrow keys, mouse drag and scroll. On mobile use the joystick, tap reachable ground, drag a finger to rotate and pinch to zoom. Release each control and confirm movement stops. Rotate the device and repeat.
4. Walk to Sunbeam Café, enter, approach the counter and complete the order. Confirm cash increases by the shift total once, then repeat with the parcel sorting and delivery workflows.
5. Buy food or a home item, approach the apartment bed and wash station, and use any placed possession after purchase. Check that costs, needs and inventory reflect actions immediately.
6. Present a fictional claim at the market, check it at the Chronicle, and reconcile a contradiction with Nia. Start a Living Story Engine story, travel to its evidence, finish it and check the Archive. Publish a fictional story at the Workshop and use the other account for a feed response.
7. Open **Bag** and **Phone** with tap and keyboard. Check the minimap, including **Club**, and enter the Meme Arcade and Community Commons. Complete a daily role task and try virtual club membership, a goal contribution, a report, and a proposal vote.
8. Vote at Civic Hall using two independent Reddit users, then read the current Chronicle. Record the tally and confirm the policy changes on the next UTC day.
9. Close and reopen the post, first on the original device and then on a second device signed into the same account. Check cash, story, possessions, progress and the new daily content.
10. On suitable hardware record frame rate before and after changing graphics quality, repeat a building transition, background and return to Reddit, and document recovery. Capture actual desktop, portrait, landscape and tablet screenshots.
11. Bring two authorized accounts into the same public zone. Check opt-in presence, movement and reconnect, then check independent balances and private homes. Accept a friendship or visit invitation explicitly, block the other character and check that new contact is prevented. Verify access from an authorized non-owner account or with an actual judge through Admin Helper.

Send one report with pass/fail beside the step numbers, the device and Reddit app versions, and screenshots for visible issues. See [the feature matrix](FEATURE_MATRIX.md) for roadmap requirements that still need implementation or separate verification.

### Future candidate additions

Use these checks only on an authorized installation of the future candidate. The existing judging post remains on v0.0.4.

12. Create a character with an expanded name, face and accessory, turn the preview with and without reduced motion, and change the outfit at the apartment mirror. Check the City Pin after earning 30 in-game XP.
13. At Civic Hall, open and repay a fictional credit agreement. Check the private Persona view and a separate account's view. Check the due date again after crossing UTC midnight.
14. Follow an NPC between scheduled stops, talk, form a friendship and check a saved promise. Complete a linked story and return on the following UTC day to find the destination offer and any Chronicle follow-up.
15. Create an invitation-only club with one account and enable discovery with the other. Confirm invite, decline, re-invite, join, steward assignment and leader transfer. Check that an unaffiliated account cannot use any of the management controls.
16. Complete the current weekly challenge using distinct gameplay actions. Confirm the reward once and that a new UTC week preserves the badge. Read earlier Chronicle issues and verify that feed response counts reflect actual actions.
