---
name: learn
description: Correct a project's knowledge after a mistake - one line in the OKF bundle log (.claude/knowledge), fix of the faulty passage only, validation. Use when you are corrected, asked to remember a fact, or after a real incident; for a discovery made alone, propose the line and wait for approval.
tags: general, knowledge
---

# Learn and correct knowledge

Prerequisite: the project has an OKF bundle in `.claude/knowledge/` (otherwise: skill `okf-bundle`).

1. Record (one line, no secret):
   ```bash
   python3 .claude/skills/learn/scripts/evolve.py learn --kind feedback --text "Short, precise sentence"
   ```
   `--kind`: `feedback` (explicit correction from the user) and `incident` (test or real incident) are written directly. `insight` (discovery) rests on your own judgment alone: show the line to the user and wait for approval before writing. The script refuses a duplicate and a text with a suspect pattern (injection): rephrase, do not bypass.
2. Fix the relevant bundle document (the log does not replace the fix): change only the faulty passage, never regenerate a whole document. A superseded fact: `status: deprecated` and `superseded_by: <path of the replacement>` on the old one, which leaves the index.
3. Validate: `python3 .claude/skills/learn/scripts/evolve.py check`. An error gets fixed; a warning (stale document, superseded document still indexed, log too long) is reported to the user.
4. Lasting lesson: copy it into `AGENTS.md`/`CLAUDE.md` only if an agent cannot discover it alone (command, non-standard tool, house rule), in one line, with the user's approval and at the end of the session (these files are in the prefix loaded on every turn).
5. Log beyond 50 entries (convention cap, reported by `check`): pruning reviewed by a human. Lasting lessons become typed documents, superseded entries are marked, no model rewrites the whole file.
6. Commit with the user's approval.
7. Same correction a second time (same mistake class): stop adding prose and propose that the user types `/correct`, which turns it into an enforced check (architecture, types, lint, tests).
