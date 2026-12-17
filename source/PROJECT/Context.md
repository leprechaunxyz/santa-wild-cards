# Project Context

Santa's Wild Cards is a browser-based memory and auto-battle game. The existing HTML/JavaScript game remains the gameplay foundation; a reusable React navigation shell and React-backed Agent8 GameServer bridge supplement it, with the winter-fantasy visual identity retained.

## Stack

- HTML, CSS, and browser JavaScript for existing single-player/local mechanics
- React bridge with `@agent8/gameserver` 2.x for genuine room matchmaking and synchronized online matches
- React navigation pages live in `src/navigation.jsx`; the dedicated Collection component lives in `src/collection.jsx`. Browser history/hash routes track navigation, collection/rules/settings, matchmaking, memory, lineup, battle, and results. The legacy game engine remains in the root page.
- The Verse8 entry remains a Vite single-page app; Next.js is not part of the supported project runtime.
- Authoritative room functions keep turn validation, card reveal/recruitment, and remote battle state on the server
- VARCO-generated OGG theme is registered in `src/assets.json`; local settings persist mute, master, music, and effects levels
- Vite serves and builds the root `index.html`
- Browser local storage persists audio and reduced-motion settings
- `src/locales/en.json` is the player-visible text dictionary and starting point for future locales
- Nine Chronicles integration uses the official `nine-chronicles-assets` pack under `public/library/`; exact tags and per-tag files are registered in `src/assets.json`.
- The 18-creature order is shared with `server/src/server.ts` because online card IDs are numeric indexes. Preserve this order or update client/server together.
- Spine actors are loaded on demand for two battle slots and three reusable Collection preview slots; the Collection previews loop each asset's registered default motion. Static fallbacks retain uniform aspect-ratio scaling and use the same Collection fit defaults.
- Spine runtime and core are both pinned to 4.1.24. The Neko Boy Demon Armor pack note describes reconstructed shared hair/facial part textures; its referenced default skeleton/atlas/part files are included, but visual alignment merits preview review.
- Character stills are alpha-trimmed at runtime and fitted to one shared square-frame reference height and baseline; Spine scale uses sampled union bounds across each actor's motion clips and aligns the idle ground baseline.
- Mobile now uses native portrait orientation and a portrait install-manifest preference. The application reads the actual `100dvh`/`100dvw` viewport and has no orientation lock, landscape emulation transform, or orientation-specific coordinate remapping.

## Project identity

The canonical Verse identity is managed by the platform in `.agent8.lock`; do not edit that file.
