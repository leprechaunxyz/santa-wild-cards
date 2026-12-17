# Development Rules — Non-negotiable

These rules apply to every screen, every iteration, and every build. They are user-approved constraints and may only be changed by an explicit later user instruction.

## Prohibited UI
- NEVER add a top bar/header that combines a page title and tagline. This prohibition applies globally, including the homepage. Do not reintroduce it under another name or move it to another page.
- NEVER add homepage promotional/statistical blocks such as "5 Draft Rounds, 5 Creatures" or similar invented feature-count slogans. Keep the homepage to its approved composition and functional navigation.
- Do not add decorative or explanatory UI that is not in the approved specification or explicitly requested.

## Mandatory workflow
1. Before EVERY build or code change, read the GitHub repository first: README, PROJECT_SPEC, IMPLEMENTATION_STATUS, DEVELOPMENT_LOG, DEVELOPMENT_RULES, WORKING_AGREEMENT, and inspect the relevant source files/current branch.
2. Treat GitHub as the durable engineering record. Do not rely on chat history as the only record.
3. Record decisions, do's/don'ts, progress, issues, root causes, resolutions, verification, and remaining work in GitHub.
4. After each change, update implementation status and append to the development log. Never claim a build, test, preview, deployment, or fix that was not actually completed and verified.
5. Preserve existing project source and assets. Inspect before replacing, deleting, or rewriting anything.
6. Make the smallest targeted change consistent with the approved product specification. Do not invent mechanics, features, layouts, assets, statistics, or copy.

## Build gate
A build must not begin until the repository instructions and relevant source have been read. If source cannot be accessed or built in the available environment, report the precise blocker; do not fabricate a replacement and call it the project build.
