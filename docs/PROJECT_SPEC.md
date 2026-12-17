# Santa's Wild Cards — Product & Gameplay Specification

**Authority:** Notion source of truth, page [SANTA'S WILD CARDS](https://app.notion.com/p/4260395a75c6818ca1b5e44a8b332d2d).  
**Captured:** 2026-12-17.  
**Rule:** Newer dated user-approved revisions override older conflicting notes. Distinguish approved rules, proposals, implementation, and verified behaviour.

## 1. Product direction

Santa's Wild Cards is a competitive creature-card drafting game. In the current MVP, the player competes against an AI. Five timed maze-tracing draft rounds determine first choice between two face-up creature cards. Each side receives five creatures, arranges a lineup, and fights an automatic five-matchup battle.

The former Recall Duel memory-matching concept is superseded. Do not reintroduce the 4×6 memory board, matching pairs, memorisation timer, tile-reveal turn loop, or memory-based recruiting.

## 2. Core level loop

1. Enter Tournament opens Level Select.
2. Level 1 starts unlocked. Level N+1 unlocks only after beating Level N. Progress persists.
3. A selected level begins a five-round draft.
4. Each draft round presents two face-up creatures and their combat stats to both sides.
5. Player and AI attempt the same maze/sigil trace. The faster successful tracer chooses first; the other receives the remaining creature. Each side receives exactly one card per round.
6. After five rounds, each side has five creatures. The player arranges their lineup; the AI independently arranges its lineup.
7. Five sequential one-on-one matchups play automatically. The level result is based on matchup wins.
8. A level win unlocks only the next level. A loss leaves the next level locked and permits retry.

## 3. Mandatory draft choreography

1. Prominent animated round-start announcement.
2. An animated 2D Santa hand enters and physically deals/throws two face-up creature cards. Use a designed 2D hand illustration/asset with a convincing motion sequence; do not use emoji or a static hand icon.
3. Cards land, settle, and reveal identity and stats.
4. Only after cards settle, the trace panel visibly slides upward from below the play area.
5. Trace panel occupies approximately the lower 40% of available screen without obscuring card faces or key stats.
6. Show TRACE STARTS IN 3–2–1, then a three-second trace challenge.
7. Resolve trace, slide panel down and out, then animate cards to permanent Home/Away positions.
8. Repeat for all five rounds; round five proceeds to lineup.

The beats are sequential; do not overlap the initial deal and trace-panel entrance.

## 4. Trace challenge

- Square, compact, maze-like route with corridors and turns; not a rectangular zigzag.
- Route points are visibly numbered in correct sequence and readable on mobile.
- Three-second input window after the 3–2–1 pre-start countdown.
- Current UI revision requires a horizontal time bar after countdown, draining across three seconds and changing green → yellow/orange → red.
- Timer display and valid input window must be synchronized.
- Higher levels progressively increase maze complexity/number of route points.

## 5. Creature roles and asset registry

Roles describe combat function, not creature identity. Each role contains three approved Nine Chronicles asset tags. Preserve tags exactly.

| Role | Function | Approved 9C asset tags |
|---|---|---|
| Tank | Durable and defensive | `boar_demon_mace`, `boar_chief`, `boar_undead_mage` |
| Assassin | Fast, focused damage | `ghost_knight_gold`, `treant_dryad`, `scarecrow_dark_witch` |
| Heavy | Slow, high-impact attacks | `ogre_club`, `ogre_warrior_woman`, `scarecrow_ice_warrior` |
| Ranger | Ranged damage | `ogre_archer`, `hela_phantom`, `treant_scorpion` |
| Support | Healing or team buffs | `fairy`, `fairy_ice`, `fairy_midnight` |
| Agile | Evasion and counter-attacks | `fox_warrior_daggers`, `lizard_warrior_spear`, `neko_boy_demon_armor` |

**Total:** 18 assets, six archetypes, three assets per archetype.

Creature identity, portrait, sprite, and animation references must be modular in an asset registry so art can change without changing combat rules.

### Stat policy

- The latest current gameplay direction explicitly names ATK, HP, and SPD as combat attributes.
- ATK influences outgoing damage; HP determines survivability; SPD influences combat effectiveness/damage/initiative.
- Visible attack cadence must still alternate left → right → left → right while both creatures live. SPD must not cause repeated consecutive attacks from one side.
- Do not add DEF to the current UI/stat model unless the user approves it. Older technical notes mention DEF and a provisional formula; those notes conflict with the newer current gameplay rules and are not an approved current balance spec.
- Exact per-creature numerical values and role-specific scaling are not yet approved. Do not invent final numbers. Propose and label balance values as test data until playtested and approved.
- Higher levels use stronger enemy teams. Scaling must be deterministic, documented, and testable.

## 6. Lineup and battle

- Player arranges their five creatures in deployment order.
- AI independently arranges its own five creatures.
- One active creature per side at a time in a strict 2D side-view arena.
- Both full-body creatures stand on the same ground plane, face one another, and share scale/camera perspective.
- Combat is automatic; no manual Block, Parry, Dodge, Counter, or other intervention controls in the current direction.
- Attacks visibly alternate sides while both are alive.
- Health bars and damage feedback communicate hits.
- Defeated creature receives a clear defeat/fall/exit animation. The next creature enters from its own side.
- After five matchups, level result is determined by matchup wins. No result may be awarded merely because a button was clicked; derive it from combat state.

## 7. Synergies — proposal, not approved balance

Notion contains an assistant-owned first-pass proposal for playtesting, not user sign-off:
- Tank + Ranger: while Tank lives, Ranger takes 10% less damage.
- Assassin + Support: while Support lives, Assassin gains 10% attack speed.
- Heavy + Agile: after Agile is deployed, Heavy's next successful hit deals 15% bonus damage.

Treat these as unapproved tuning proposals. Do not silently ship them as accepted balance. Validate compatibility with the current automatic combat rules before implementation.

## 8. Campaign and current Level Select UI

- Campaign design contains 50 sequential levels.
- Current UI revision exposes only Levels 1–20; do not show pagination or Levels 21–50 yet.
- Level 1 unlocked by default; sequential unlock only.
- Completed, playable, and locked states must be visually distinct; progress persists.

## 9. UI and art direction

- Mature dark winter-fantasy game interface; deep navy/charcoal, restrained icy blue and gold/brass accents.
- Dimensional ice/metal materials, layered bevels, inset highlights, directional shadows, controlled lighting.
- Avoid generic web-dashboard styling, thin flat outlines, fake snow particles, and random decorative clutter.
- Mobile-first hierarchy and readable tap targets.
- Preserve the approved home-menu composition and sizing. Remove the global website-style top bar everywhere; do not replace it.
- Settings is a real in-game menu with master/music/effects volume and mute controls. Only expose settings that actually work.
- How to Play is an in-game field guide, not a web article.
- Purposeful entrance, transition, and interaction animations across menu, level select, settings, guide, draft, lineup, battle, result, and pause. Respect reduced-motion preferences where supported.
- Use production-quality creature art and animation from the approved asset sources. Do not claim placeholder art is final.

## 10. Latest UI revision (2026-12-17)

- Level Select displays exactly 20 levels; remove Previous/Next and page/count labels.
- Back button bottom-left, red and dimensional, on Level Select, How to Play, and Settings. Remove Level Select's top-right Exit.
- Settings content scrolls vertically inside its own area when necessary.
- Trace puzzle is square and maze-like with sequential numbered points.
- After 3–2–1, show a synchronized horizontal three-second green-to-red timer bar.
- Add purposeful animations across every screen.
- Preserve the approved home composition and unrelated gameplay rules.

## 11. Platform and cost constraints

- Target: Verse8 / Agent8, mobile-browser-first and desktop-browser-supported.
- Zero-cost operation is a user requirement. Do not add paid hosting, databases, third-party services, subscriptions, or usage charges.
- Verse8 managed GameServer is the preferred architecture only if the actual account allowance supports the required online gameplay at no cost. Verify before committing.
- Keep deterministic gameplay rules in a shared TypeScript module where the project structure permits.
- For online play, server owns authoritative state, validates every action, and protects hidden information. Client animations are presentation only.
- Local AI play must not require an online account.
- Do not claim multiplayer/server architecture is implemented until it is built and tested on the target platform.

## 12. Acceptance gates

- Complete five-round draft with correct race outcome and exactly one card per side per round.
- Required staged deal/trace choreography, including the animated 2D Santa hand choreography.
- Ordered maze tracing with collision/path validation and synchronized three-second timer.
- Correct five-creature lineups, independently generated AI lineup, and deterministic combat simulation.
- Alternating attack cadence, stat-derived damage, defeat/replacement, matchup wins, and sequential level unlock.
- All screens navigate correctly; settings controls actually affect audio.
- Persistent progression.
- Mobile layout, touch, orientation, background/resume, and reduced-motion checks.
- Distinguish implementation from verified behaviour in all reports.

## 13. Conflict-resolution rule

The Notion page contains historical material from the former memory-matching design and older combat proposals. For current implementation, use the newest dated revisions and the "CURRENT IMPLEMENTATION SOURCE OF TRUTH" section. In particular:
- Timed maze-tracing draft replaces memory matching.
- Current ATK/HP/SPD automatic battle rules supersede older DEF/intervention notes.
- Current Level Select UI revision (20 visible levels, no pagination) supersedes older UI pagination instructions, while campaign design remains 50 levels.
- If two current dated instructions conflict and no clear precedence exists, stop and record the conflict rather than guessing.


## 14. User clarification — maze is the path (2026-12-17)

This clarification supersedes any interpretation of the trace challenge as a separate route graphic layered over a maze.

- The maze's traversable corridor IS the route. The player traces through the corridor from its entrance to its exit.
- Do not draw a separate highlighted/dashed route over the maze, a numbered-node sequence floating on top of it, or a second trace graphic that the player follows instead of navigating the maze.
- Maze walls and corridor geometry must define the valid path. The player's continuous pointer/finger movement is evaluated against the corridor; leaving the corridor or crossing walls is invalid.
- The visual should read as one coherent maze puzzle, not a maze background with an unrelated trace path superimposed on it.
- Preserve the timed challenge and AI race. The faster successful solver chooses a creature first.
- Any numbered markers, if retained in a future revision, must be integrated into the maze's actual corridor/navigation design and must not create a separate overlaid route. Do not assume numbered waypoints are required without checking the latest user-approved direction.


## 15. User-approved revision — 2D Santa hand (2026-12-17)

- Replace the previously specified 3D Santa hand with a 2D animated Santa hand.
- The hand must enter the play area and visibly deal/throw the two face-up creature cards onto the table. It is an animated 2D visual element, not a static emoji/icon.
- Preserve the sequential choreography: round announcement → 2D hand deals both cards → cards settle/reveal → trace panel slides up → 3–2–1 → timed trace.
- This later explicit user instruction supersedes the earlier 3D-hand requirement.


## 16. Game UI art direction — Notion BID LINE references adapted to winter fantasy (2026-12-17)

The supplied Notion screenshots are the visual reference basis. They show a dark, atmospheric, full-screen game composition with a strong central focal area, layered ornamental framing, dramatic scene lighting, prominent character/creature art, compact but readable HUD information, and large tactile controls. Adapt the visual language; do not copy auction branding, auction mechanics, labels, coins, bids, or wooden materials.

### Global visual direction
- Design every screen as a scene inside one cohesive winter-fantasy game world, not as a website page or dashboard.
- Use deep midnight/navy/charcoal environments, cold ice and frosted-metal frames, restrained warm gold/brass accents, and controlled seasonal reds. Snow/ice replaces the reference's wood surfaces.
- Use layered dimensional borders, carved/bevelled edges, inset highlights, directional shadows, ambient scene lighting, and clear foreground/midground/background separation. Avoid thin one-pixel outlines, flat generic cards, dashboard tiles, and random decorative clutter.
- Preserve a strong central focal point and a clear visual hierarchy. Gameplay arena/action takes priority over navigation chrome.
- Creature artwork must be a major visual element. Stats should be integrated into designed game panels with readable labels and consistent semantic colour, not presented as a web data table.
- Controls must look and behave like tactile game objects: substantial tap targets, clear idle/hover/pressed/disabled states, physical depth, and meaningful feedback.
- Maintain mobile-first readability and safe touch areas. Do not shrink important controls to fit a desktop-style layout.

### Screen composition
- No persistent website header or global branding strip on any screen.
- Home menu retains its already-approved composition and sizing; remove only the prohibited global header.
- Level Select, Settings, How to Play, Draft, Lineup, Battle, and Results are in-world game screens with scene-specific composition and transitions.
- Gameplay-only HUD information appears only during gameplay and is integrated into the scene. Do not show level/round/score/pause HUD on the home menu.
- Settings is a complete in-game menu with functional master/music/SFX controls and mute. How to Play is an illustrated field guide, not a documentation article.
- Back navigation is a dimensional red game button at bottom-left on Level Select, How to Play, and Settings.
- Latest dated UI revision: expose Levels 1–20 only in the current Level Select prototype; no previous/next pagination controls and no page/count labels. Campaign design remains 50 sequential levels; do not expose Levels 21–50 in this current screen until explicitly revised.

### Motion and staging
- Motion is part of the interface language: use anticipation, purposeful entrances, staggered reveals, follow-through, and deliberate holds. Motion must communicate state and focus, not decorate randomly.
- Keep a coherent spatial world across transitions; prefer object-led hand-offs and scene transitions over unrelated web-style page fades.
- Respect reduced-motion preferences where supported; keep input and state changes immediate and reliable.

### Gameplay-specific constraints retained
- The 2D animated Santa hand deals the pair of creature cards; this supersedes the historical 3D-hand requirement.
- Card deal and settle precede trace-panel entrance; then automatic 3–2–1 and timed maze challenge.
- The maze corridor itself is the route. No separate route overlay, floating numbered nodes, or independent path graphic.
- Preserve five draft rounds, player/AI first-pick logic, lineup arrangement, alternating automatic battle, and sequential campaign progression.

### Explicitly rejected visual approaches
- Website header/navigation bar, web-dashboard layout, generic settings forms, article-style instruction page.
- Flat outlined boxes, generic rounded information cards, thin one-pixel borders, or unlayered buttons.
- Auction-specific visual language or mechanics copied from BID LINE references.
- Random snowflake/particle clutter or fake decorative effects that obscure the scene.
- Reintroducing the old numbered route overlay or 3D hand.


## 17. Trace choreography — automatic card deal to 40% maze panel (2026-12-17)

This requirement supersedes prototype behavior that inserts a manual Prepare to Trace / Start Trace button.

- Round start triggers the 2D Santa hand card-deal animation automatically. Two face-up creature cards slide naturally into the arena and settle; no user input is required to reveal them.
- After the card settle animation, the trace panel automatically rises from the bottom and settles at approximately 40% of viewport height. It must be a substantial bottom panel, not a small footer.
- The maze is fully visible inside this panel. Mark only Point 1 (entrance) and Point 2 (destination). The player continuously drags/touches through connected maze corridors from Point 1 to Point 2.
- Maze corridors themselves are the only valid path; walls reject movement. No separate solution line, dashed route, route overlay, or intermediate numbered nodes.
- Countdown/challenge start is automatic and part of the animation choreography. No manual confirmation or tap-to-continue gate at any stage.
- Mobile touch input is a first-class acceptance requirement.

Explicitly prohibited: “PREPARE TO TRACE” button, “START TRACE” button, any manual control between card deal and trace panel, and any intermediate path nodes/overlay.

Acceptance: player can start a round and touch nothing; cards slide in and settle; the bottom trace panel rises to ~40%; Point 1 and Point 2 are obvious; continuous drag through open corridors reaches Point 2; wall crossing is rejected.
