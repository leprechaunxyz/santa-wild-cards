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


## 2026-12-17 — Binary access and extraction workaround
- Re-read README, PROJECT_SPEC, IMPLEMENTATION_STATUS, DEVELOPMENT_LOG, DEVELOPMENT_RULES, and WORKING_AGREEMENT before proceeding.
- Verified the repository is public and confirmed the ZIP blob SHA and exact archive size from the Git tree.
- Successfully retrieved the ZIP through `fetch_file(encoding=base64)`; this proves the archive is readable from GitHub, but the returned payload cannot be passed from the connector execution environment into the local container filesystem.
- Created the isolated `source-import` branch and committed `.github/workflows/import-source-archive.yml` to extract the archive without altering the original.
- Checked the commit's workflow runs and repository Actions run list; both returned zero runs. The connector does not expose a workflow-dispatch action, so extraction is not yet triggered.
- Tried the raw GitHub download route; the web/container bridge rejected the binary URL.
- Outcome: archive bytes are retrievable through the connector, but not yet extractable in this environment. No application files were changed and no build or preview is claimed.
- Remaining blocker: a working binary handoff or workflow execution path. Preserve the archive and do not substitute a new skeleton.
