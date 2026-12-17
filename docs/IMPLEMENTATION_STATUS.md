# Implementation Status

**Last recorded:** 2026-12-17  
**Status:** Prototype only; not release-ready.  
**Source of truth:** [Notion specification](https://app.notion.com/p/4260395a75c6818ca1b5e44a8b332d2d), [PROJECT_SPEC.md](PROJECT_SPEC.md), and [DEVELOPMENT_RULES.md](DEVELOPMENT_RULES.md).

## Repository baseline
- Repository: `leprechaunxyz/santa-wild-cards`, default branch `main`.
- Root contains `README.md`, preserved `SantaWildCards-source.zip` (12,315,517 bytes), and `docs/`.
- The ZIP is the only application-source artifact visible in the repository tree. No extracted application source tree is currently committed.
- ZIP binary contents have not yet been inspected in this execution environment. No source code has been modified.

## Mandatory UI constraints (added 2026-12-17)
- No global/page top bar combining a title and tagline, on the homepage or any other page.
- No homepage promotional/statistical count block such as "5 Draft Rounds, 5 Creatures" or equivalent invented slogans.
- Read repository documentation and relevant source before every build/change.
- Record decisions, progress, issues, resolutions, tests, and remaining work in GitHub.

## Existing ChatGPT preview prototype (UI Revision 05)
A ChatGPT AppBlock prototype was previously emitted. It is not the repository application source and is not a verified or deployed build.

Known prototype limitations:
- Real 3D Santa hand and production creature assets absent.
- Draft race is not a true synchronized player-vs-AI tracing race.
- Trace input is point hit-testing, not continuous ordered path tracing with maze-wall collision.
- Timer pause/resume does not preserve exact remaining state.
- Battle is a placeholder, not stat-driven combat simulation.
- AI lineup is not independently optimized.
- Results/progression are not derived from actual five-matchup combat outcomes.
- Audio controls are UI state only; playback engine/assets are not connected.
- Not tested on Verse8 deployment or real devices.

These are prototype limitations, not claims about the contents of the source ZIP.

## Next required engineering steps
1. Extract and inspect the preserved ZIP; inventory its source tree and build scripts.
2. Compare actual code against PROJECT_SPEC.md and DEVELOPMENT_RULES.md.
3. Establish a reproducible build/preview from the actual application source.
4. Implement and test game rules, tracing race, AI lineup, automatic battle, results, and progression.
5. Verify responsive behaviour and zero-cost Verse8 deployment constraints.

## Verification policy
Implemented means code exists. Verified means a reproducible test or direct execution confirms it. A visual mock, clickable placeholder, or saved UI state is not proof of a working system.


## User correction recorded — trace maze presentation (2026-12-17)
- The recent ChatGPT draft preview used a numbered polyline over a maze background. This is incorrect and rejected by the user.
- Required mechanic: the maze corridor itself is the route. The player navigates/traces continuously through the corridor from entrance to exit.
- Prohibited: separate route overlay, dashed path over the maze, floating numbered-node sequence, or tracing a graphic that is not the maze corridor.
- Required validation: continuous finger/pointer movement must remain inside the maze corridor; walls define invalid movement. Keep the timed player-vs-AI race and winner-first creature pick.
- Current prototype is still not a verified implementation. This correction is documented; the faulty preview has not yet been replaced or tested.


## User-approved revision — 2D hand and rebuilt preview (2026-12-17)
- User explicitly replaced the previous 3D Santa hand requirement with an animated 2D Santa hand that deals/throws the two creature cards.
- Preserve the previously recorded maze correction: the corridor itself is the path; no separate route overlay or floating numbered nodes. Continuous pointer/touch movement is constrained by corridor connectivity and walls.
- Rebuild the ChatGPT preview with the approved staged deal/countdown/trace choreography and the broader agreed game flow.
- Current verification state at documentation update: requirements recorded; new preview still being authored. No production source build, Verse8 test, or deployment claimed.
- Discord logging: no connected Discord messaging integration was discoverable in this session; do not claim a Discord post.


## 2026-12-17 — Game UI direction correction (Notion reference review)
- Reviewed the supplied BID LINE screenshots embedded in the Santa's Wild Cards Notion source page. The reference direction is a dark, atmospheric, scene-based game UI: central focal composition, dramatic lighting, ornamental layered framing, prominent creature art, compact structured HUD, and large tactile controls.
- Adapt the reference to Santa's Wild Cards: winter-fantasy environment, ice/frosted metal instead of wood, midnight/navy dark surfaces, restrained gold and seasonal red accents. Do not copy auction branding, labels, coins, bid controls, or auction mechanics.
- Correct the overall design model: this is a game, not a website. Remove persistent website header/navigation and generic dashboard/page layouts. Build each screen as an in-world game scene; gameplay HUD is contextual and absent from the home menu.
- Apply dimensional material treatment to panels and buttons: layered bevels, inset highlights, directional shadows, scene lighting, and clear pressed/disabled states. Avoid thin one-pixel borders and flat generic cards.
- Keep the approved home-menu composition/sizing locked. Settings must be a functional in-game menu; How to Play must be an illustrated field guide. Back button is red, dimensional, and bottom-left on Level Select, How to Play, and Settings.
- Latest dated Notion UI revision: current Level Select prototype shows Levels 1–20 only, without pagination controls or page-count labels; campaign remains 50 levels and sequential progression. This supersedes the older pagination instruction for the current screen.
- Preserve later gameplay overrides: 2D animated Santa hand and maze corridor as the only trace path (no separate route overlay or numbered nodes).
- Status: design direction documented; visual implementation and screenshot review remain pending. No production source build or deployment claimed.


## 2026-12-17 — Trace flow correction (user-approved exact choreography)
- Removed manual Prepare to Trace / Start Trace as a design requirement. This is not a player-triggered phase.
- Card deal must auto-play: 2D Santa hand deals two face-up cards; cards slide into the arena naturally and settle.
- When card motion completes, the maze/trace panel automatically slides up from the bottom to approximately 40% viewport height.
- Maze is fully visible in the panel with only Point 1 and Point 2 endpoints. Player traces continuously through actual corridors; walls reject movement.
- No route overlay, dashed solution, numbered intermediate nodes, tap-to-continue gate, or start button.
- Countdown and challenge activation are automatic, integrated into the transition. Mobile touch support is mandatory.
- Notion source of truth updated with this exact sequence. UI implementation and device testing still pending at time of this entry.
