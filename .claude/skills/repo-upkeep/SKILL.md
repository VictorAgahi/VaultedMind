---
name: repo-upkeep
description: Keep the repository as clean as on day one, at the end of every task - pinned versions with a bot to bump them, no dead scripts or docs, docs that match the code, CI that gates deploys, expiry dates next to the code, nothing eternally red. Use after finishing a change in a repo, before committing, or when the user asks for a repo audit or cleanup.
tags: general, process
---

# Repo upkeep

Goal: the repo never needs a cleanup sprint. After each task, do a short pass on what the task touched. Fix what is small. List anything larger and ask before touching it. Report the result in one "Upkeep" line: what was fixed, what is proposed.

Sources: lessons from dixneuf19/brassberry-gitops, playground and whats-on-fip (read 2026-12-07). There, about half of the commits are bot bumps, and humans touch the repo only a few days a year.

## Checklist (touched files first, then cheap global checks)

1. **Versions are pinned and a bot bumps them.**
   - Every new dependency is pinned: Actions by SHA with a `# vX.Y.Z` comment, images as `tag@sha256:...`, exact versions for providers, collections and tools, and the lockfile is committed.
   - If the repo has no `renovate.json` or Dependabot config, propose one (skill `renovate-homelab` for infra).
   - A version pinned by hand carries a comment saying why, plus a link to an ADR or issue, and when to revisit.
2. **No dead material.**
   - Look for scripts, Makefile targets, workflows, secret names, env vars, config keys and doc sections that point to something that no longer exists (kubectl targets after leaving Kubernetes, secrets of a removed API).
   - Delete them in the same change, or list them if their use is uncertain.
   - A retired component is removed from the main branch and kept as a git tag `archive/<name>`, which the README links to.
3. **The docs follow the code.**
   - The commands in README / AGENTS.md / CLAUDE.md still run.
   - A new component appears in the "where to find what" index.
   - An "adding a <thing>" checklist is updated when the procedure changes.
   - AGENTS.md and CLAUDE.md hold rules, not copies: a version, a type name, a count or a module list that the code already states becomes a pointer to the file. Agents follow the stale copy and rarely notice the conflict. A rule about the architecture ("X never imports Y") is checked against the code the day it is written.
4. **One entry point.** A new command goes into the Makefile (or justfile) that both CI and humans call, not only into a doc or a workflow.
5. **CI gates what it ships.**
   - Build and deploy `needs:` the tests.
   - `paths:` filters keep docs-only and tests-only changes from deploying.
   - `permissions:` is minimal, and each workflow job has a timeout.
   - Repeated workflows become a reusable workflow, not copies.
6. **Expiries live next to the code.** A token, certificate or key gets its expiry date where it is created (a comment or an `expires_at` field) and in the repo's reminder list.
7. **Everything scheduled can alert.** A new cron, timer, backup or public endpoint has a check that alerts someone when it stops (skill `homelab-monitoring` for a lab).
8. **Nothing stays red or skipped forever.** A monitor that is always red, a test skipped as "flaky", or a TODO without an owner or date is fixed, deleted, or turned into an issue with a date.
9. **Commits explain the why.** Use `type(scope): summary`. The body says why, and what drift or incident led to the change.

## Rules

- Small fixes only, inside the task's scope. Ask before deleting something whose use is uncertain, renaming, or reorganising folders.
- Never bump a version by hand when a bot manages it; change the bot's config instead.
- Never reformat whole files to "clean up": the diff must stay readable.
- An audit on request covers the whole repo, but it only reports: a prioritised list (risk, effort), applied after the user agrees.
