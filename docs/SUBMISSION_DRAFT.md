# Devpost submission draft — Plotfolk Life

**Tagline:** Everyone has a story. Live yours.

The published submission window closed December 9, 2026 at 02:00 UTC. This draft is retained for the project record. See the [official rules](https://redditgameofday2026.devpost.com/rules) and [release record](../PROJECT_STATE.md).

- **App listing:** https://developers.reddit.com/apps/plotfolk-life
- **Test subreddit:** https://www.reddit.com/r/plotfolk_life_dev/
- **Playable Interactive Post:** https://www.reddit.com/r/plotfolk_life_dev/comments/1yfymw9/plotfolk_life_everyone_has_a_story_live_yours/
- **Source:** https://github.com/julianahonour/PlotfolkLife

## Inspiration

Reddit is full of distinct voices, imagined possibilities, careful investigations and communities that return each day. We asked what those social dynamics would feel like as a walkable fictional life. Plotfolk Life treats a story as the result of actions, clues, relationships and shared decisions inside a 3D world.

## What it does

Players make a fictional identity and enter an original low-poly neighborhood inside a Reddit Interactive Post. They walk into functional venues, work short café and delivery activities, manage personal needs and finances, and return to new daily goals. A public persona can express aspirations or make checkable in-world claims; private cash and obligations remain private. A rented gold jacket can become a branching story when its bill comes due.

The Story Workshop composes original labelled fiction for an in-game feed. Players can react, give advice and add follow-ups. The Living Story Engine connects location-specific clues to choices and saved outcomes. Ten daily roles span fictional moderation, investigation, fact-checking, debate, advice, memes, gaming, organizing, collecting and observation. Virtual clubs pursue proven shared goals and vote on in-game improvements. Civic Hall's daily ballot changes the next day's actual market price or delivery wage, which the source-labelled City Chronicle reports.

The eight current venue districts are Thread Square, Persona Hills, Mystery District, Story Quarter, Drama Court, Meme and Gaming District, Lurker Village and Community District. All eight have walkable 3D interiors and in-game interactions. Gameplay includes desktop controls, touch controls, adaptive graphics and a Canvas compatibility mode.

## How we built it

The client uses Three.js and Vite. Devvit Web hosts the Interactive Post and Hono API. Reddit Redis stores the versioned world, private players and shared civic state through watched transactions. Devvit Scheduler rolls daily content, and Devvit Realtime relays public-zone avatars. Curated names and structured fictional content avoid publishing unreviewed free text. Node and Playwright tests cover core actions and responsive journeys. The original save keys and installed app identity are preserved.

## Challenges and lessons

The first native release exposed a Devvit Redis transaction getter behavior that the local adapter did not model: `TxClient.get()` returned the transaction builder. Reading with `redis.get()` after `watch()` preserved optimistic conflict protection and fixed character creation in v0.0.3. Slow software-rendered 3D tests also revealed that ingredient buttons could become ready before the server's work timer; the UI now waits on server-backed state while the browser tests wait for enabled controls.

## Current verification before submission

The user verified v0.0.3 character creation, 3D entry and refresh on desktop and a physical phone. The larger integrated candidate is on `checkpoint/plotfolk-development` and awaits final browser, CI and native release checks. The private test subreddit has Devvit Admin Helper installed, but independent judge access is unverified. Do not submit this draft as if the integrated candidate were already installed. Update the exact commit, installed version, CI run, screenshots and honest feature counts after release verification.

**Video:** Optional under the official rules. If ready, use actual game footage and one natural professional male narrator, opening with the product premise in the first five seconds. Keep it under one minute and host it publicly on a permitted platform. Do not delay the playable submission for the video.
