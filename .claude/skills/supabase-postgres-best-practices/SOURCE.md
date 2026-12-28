# Source

- Repository: https://github.com/supabase/agent-skills (MIT license, see LICENSE)
- Pinned commit: c9be0e931b7930f7d02126d04774d904c381e7d7 (2026-10-02)
- Original path: skills/supabase-postgres-best-practices
- Read in full on 2026-12-05 before import: SKILL.md, CHANGELOG.md, the 34 files of references/ (31 rules, plus _sections.md, _contributing.md and _template.md) and LICENSE. Documentation only: no script, no network access, no command to run, no telemetry, no MCP, nothing resembling an injection. The examples are SQL to adapt. Links to postgresql.org and to supabase.com (vendor documentation); a few rules assume Supabase (auth.uid(), anon and authenticated roles, port 6543 of the pooler).
- Modifications: frontmatter description rewritten (834 characters originally, 299 here): the original asked to load the skill before any change in a Postgres database, even for a column or a query, and announced topics with no rule in the folder (pg_cron, pgmq, pgvector, pg_restore, triggers, RLS tests); tags line added to the frontmatter; LICENSE copied from the repository root (the original folder has none). No file of the folder left out: it contains neither evals nor test sets. The rest of the repository (build, tests, other skill) is not copied.
- Known limits: CHANGELOG.md, _contributing.md and _template.md are addressed to the skill's authors and are not used at run time; _sections.md keeps a template instruction meant for authors; the frontmatter announces version 1.1.1, CHANGELOG.md version 1.6.0.
- Size: SKILL.md of 2,718 characters; folder of 62,557 characters excluding SOURCE.md (37 files), of which 53,090 in references/, to read one rule at a time.
