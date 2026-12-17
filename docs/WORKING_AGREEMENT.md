# Working Agreement for Changes

## Mandatory pre-change sequence

1. Read `README.md`, `docs/PROJECT_SPEC.md`, `docs/IMPLEMENTATION_STATUS.md`, and the relevant entries in `docs/DEVELOPMENT_LOG.md`.
2. Inspect the actual source files and current branch state before editing.
3. Check the Notion source of truth when a requirement is new, ambiguous, or changed. If a user-approved decision changes, update Notion and reread it before coding.
4. Identify conflicts between the current code and approved specification. Do not silently choose an interpretation.
5. Make the smallest targeted change. Preserve unrelated working behaviour.

## Mandatory post-change sequence

1. Run the available build, lint, and relevant tests. If a command cannot be run, state that plainly.
2. Verify the actual changed behaviour; distinguish code inspection from runtime testing.
3. Update `docs/IMPLEMENTATION_STATUS.md` with implemented, incomplete, and verified states.
4. Append a dated entry to `docs/DEVELOPMENT_LOG.md` recording files, rationale, tests, results, and unresolved issues.
5. Update the README if project entry instructions or status materially change.

## Non-negotiable safeguards

- Never delete source, assets, or project history without identifying what they contain and why they are obsolete.
- Never replace the working build with a speculative rewrite.
- Never invent creature stats, mechanics, assets, test results, deployment links, or platform capabilities.
- Keep proposals separate from approved decisions.
- Treat the latest dated user-approved Notion revision as authoritative when older notes conflict.
- The user has a zero-cost requirement; do not incur or recommend paid services.
