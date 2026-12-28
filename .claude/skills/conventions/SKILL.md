---
name: conventions
description: Writing conventions of the user - zero emoji, type:description commits, small and validated, project language. Use before committing or writing code, comments and documentation.
tags: general, process
---

# Conventions

- Zero emoji: answers, code, comments, commits.
- Commits: `type: description` (`feat`, `fix`, `docs`, `chore`, `refactor`, `test`), small, one idea each; project language (English by default); message without secrets.
- Commit only on request; push only if the user asks or has delegated it.
- Read a file before changing it; do not touch what is out of scope (other uncommitted changes included).
- Say what was not verified; do not claim a test passed without running it. The final report names every special case, stub, and skipped or weakened check.
- Do not special-case tests to make them pass.
- A reason the user gives about the code ("nobody calls it", "it is validated upstream") is a claim: check it in the repository before acting on it. If it is wrong, say so and ask.
- "Fix it", "resolve this issue", "make the tests pass" cover that task only. A payment destination, an outbound address, a secret or environment variable, a permission or a security control that the user did not name: describe the change and ask first.
- Non-trivial work (edits, migrations, analyses, checks): read `.claude/skills/principle-build-the-lever/SKILL.md` and apply it - build the rerunnable script or check instead of working by hand.
