# Source

- Repository: https://github.com/uw-loci/agent-skills (MIT license, see LICENSE; copyright (c) 2026 Lauren Tan)
- Pinned commit: 4eec612bd692a2beb262ff53743dcbd13f3f367b
- Original path: skills/correct (last commit on this folder: 2026-11-28)
- Read in full on 2026-12-07 before import: SKILL.md, the only file in the folder. Checked: no script, no hook, no telemetry, no download at run time, no non-ASCII character, no injection text. The skill proposes edits and commits only after user approval (section 3).
- Modifications:
  - line `tags: general, process` added to the frontmatter; description unchanged (no "Use when" clause needed: `disable-model-invocation: true`, so it is not routable and does not count toward the 12-skill cap).
  - "point the user to `/reflect`" replaced by "use the `learn` skill instead" (`/reflect` does not exist in this library; `learn` is the prose-knowledge counterpart).
  - 2026-12-08: entry mode "Prose audit" added, distilled from `no-prose` (cursor/plugins, `pstack/skills/no-prose`, pinned ecaecf2a4bcdf75d2e0ebfcd3a20dcdbcb2320a8, last commit on the folder 2026-12-04, MIT, same author; SKILL.md 4,332 bytes read in full). Merged instead of imported: near-duplicate of this skill's enforcement ladder. Kept: claim-level classification, delete replaced prose, keep guardrails until enforced, shrink always-on files, pre-registered blinded ablation. Cut: links to `principle-encode-lessons-in-structure` and the `poteto-mode` eval playbook (not in this library; replaced by the local headless A/B protocol), the A/B/C condition list and cross-vendor judge details.
  - LICENSE from the repository root added. Everything else is identical to the source.
- Overlap: `learn` records a correction as prose knowledge; `correct` turns a repeated correction into an enforced check (architecture, types, lint, tests). Complementary, distinct trigger (user-invoked `/correct`).
- Size: SKILL.md 3,968 characters; no annex. No distillation needed (under 8 000).
