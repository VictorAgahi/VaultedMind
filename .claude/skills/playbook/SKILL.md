---
name: playbook
description: Run a repetitive project task by following a playbook with an explicit contract (exact inputs, what not to load, a single pass/fail check) in .claude/knowledge/playbooks/. Use when the task matches a playbook, or to write one from the template.
tags: general, process
---

# Follow (or write) a playbook

A playbook is a step contract (ICM method, skill `icm-architect`): it says what to read, what not to read, what to do, and a single check.

1. Look for the playbook in `.claude/knowledge/playbooks/index.md`. None: offer to write one from `templates/playbook.md` in the skills library (do not create one for a task done only once).
2. Read only the paths listed under "Inputs". Do not load what "Do NOT load" excludes. A missing or empty input: stop and say which one.
   "Scope" says what may be changed, as conditions (environment, owner, component), not as a list of targets. Check each target against it before a command that changes state; outside it, stop and ask. An older playbook without that line: ask once, then add it.
3. Copy the checklist into the answer; tick `[x]` only what is verified, with the proof (command output, HTTP code, diff). "Before": tick everything before writing or changing anything.
4. The "Done when" check is single and concrete (a person, a script or a small model, never a vague "review"). If it is not done by a person, write `check.md` next to the output, first line `pass` or `fail: <reason>`. On `fail`, stop: do not chain into the next step.
5. Task status = what exists on disk + the `check.md` files, not the conversation's memory.
6. Do not say "done" until every "Done when" line is verified; a line that cannot be verified is reported as such.
7. A step was missing: fix the playbook (skill `learn`).
8. A recurring process with several steps that have checks and output folders: see the skill `icm-architect`.
