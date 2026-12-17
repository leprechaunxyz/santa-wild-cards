# Development Log

All entries are append-only. Record the date, source revision, files changed, behaviour changed, tests performed, outcomes, and remaining issues. Never rewrite history to make an incomplete feature appear complete.

## 2026-12-17 — Documentation baseline created
- Read the Notion source of truth before repository changes.
- Located repository: `leprechaunxyz/santa-wild-cards`.
- Inspected default-branch root: `README.md` and `SantaWildCards-source.zip`.
- Preserved the 12.3 MB source archive; no files were deleted.
- Added a canonical project specification, implementation status, and contribution guardrails.
- Recorded the latest UI Revision 05 preview as a prototype with explicit limitations.
- No application source code was modified.
- No build, automated test, device test, or Verse8 deployment was performed.

## 2026-12-17 — Mandatory UI prohibitions and build gate
- Re-read README, PROJECT_SPEC, IMPLEMENTATION_STATUS, DEVELOPMENT_LOG, WORKING_AGREEMENT, repository root, and recursive Git tree before proceeding.
- Confirmed repository: `leprechaunxyz/santa-wild-cards`, branch `main`.
- Added `docs/DEVELOPMENT_RULES.md` with the user's non-negotiable UI prohibitions and read-before-build/document-every-change workflow.
- Updated `docs/IMPLEMENTATION_STATUS.md` to record those constraints and clarify that the ZIP is currently the only application-source artifact in the repository tree.
- Explicitly prohibited a title-plus-tagline top bar on every page and homepage promotional/statistical count blocks such as "5 Draft Rounds, 5 Creatures".
- Attempted to retrieve the ZIP binary for extraction; the available GitHub/web fetch path did not provide a downloadable binary in this execution environment.
- No application source was changed; no build or runtime verification was possible. The source archive remains preserved.
- Blocker: need ZIP bytes available in a file-capable execution environment to inspect/extract the actual application before building. Do not substitute a speculative rewrite.


## 2026-12-17 — User correction: maze corridor is the trace path
- User reviewed the ChatGPT draft preview and rejected the trace UI because it displayed a separate numbered route/polyline over a maze graphic.
- Clarification: the traversable corridor of the maze itself is the path to trace. The player must navigate the corridor from entrance to exit; maze walls define invalid movement.
- Do not render a separate dashed/highlighted route, floating numbered-node sequence, or any second path layer that sits on top of the maze and substitutes for navigating it.
- Keep the timed three-second challenge and player-vs-AI race; faster successful solver receives first creature pick.
- Updated the product specification and implementation status to capture this explicit correction.
- Verification: documentation write only. The corrected interactive maze has not yet been implemented or tested; prior preview remains rejected and non-compliant.


## 2026-12-17 — User revision: replace 3D hand with animated 2D hand; rebuild preview
- User explicitly instructed that the 3D Santa hand be removed and replaced with a 2D hand.
- Required choreography retained: round announcement; animated 2D hand deals/throws two creature cards; cards settle and reveal; trace panel slides up; automatic 3–2–1; timed maze trace.
- Reaffirmed maze rule from prior correction: the maze corridor itself is the path. No separate route overlay, floating numbered nodes, or path graphic on top of the maze. Continuous touch/pointer navigation must respect corridor connectivity and walls.
- Scope of rebuilt preview: agreed HUD/navigation placement, five draft rounds, creature choices, lineup, automatic alternating battle direction, campaign progression structure, and functional screen navigation where supported by the preview.
- Updated PROJECT_SPEC.md and IMPLEMENTATION_STATUS.md to reflect the 2D-hand override and rebuild request.
- Discord: searched available connected/integratable apps; no Discord connector or messaging action was available. No Discord message sent. Do not represent this as completed.
- Verification: documentation updates only at this point. Preview code and runtime behaviour must be assessed separately; no Verse8 build or deployment claimed.
