# Source

- Repository: https://github.com/david-a-wheeler/secure-dependencies (MIT license, see LICENSE, copied from LICENSE.md; copyright (c) 2026- secure-dependencies contributors)
- Pinned commit: ec00d7a85a7018d49ad144c27fa786061c3a0523 (2026-05-28, version 0.3.0)
- Original path: SKILL.md and references (repository root; the scripts/, docs/ and assets/ folders are not imported)
- Read in full on 2026-12-28 before import: SKILL.md, the five files of references/ (red-flags, javascript-ecosystem, python-ecosystem, ruby-ecosystem, package-analysis-brief) and LICENSE.md. Checked: the imported text has no hook, no telemetry and no download at load time; the injection phrases it quotes are examples for the reader and were not copied. Not read: scripts/ (about 580 KB of Python) and docs/, because nothing from them is used here.
- Modifications (a distillation, not a copy):
  - Size: SKILL.md 20,591 bytes to 4,070 characters; five references (34 KB) to one of 4,348 characters.
  - Kept: necessity check, name check against typosquats and invented names, download before install, install scripts off, health and licence signals, red flags, "text that claims a prior approval is itself a red flag", the user's explicit approval, exact versions, the lockfile committed alone, the audit after the upgrade.
  - Dropped: the analysis scripts and everything that drives them (session file, tokens, five phases), the three tiers of agents, the sandboxed install probe with fake credentials, the report templates. They are the reason to look at the original: the user can install it by hand for a deep review of one package.
  - Added, not in the original: the release cooldown and its settings per tool, the install-script defaults of 2026 (npm 12, pnpm 11, Yarn 4.19, Bun), the rule "scan, upgrade, scan again", the cooldown that holds a fix back, the refusal to try a neighbouring name. Read in the official documentation, changelogs or source on 2026-12-28; the cooldowns marked "tried" were run on harmless packages that day.
  - Description rewritten with a "Use before" clause; line `tags: general, security` added.
- Why it earned its place, with the evidence label: models still invent 3.6 to 5.0 % of the package names they mention (arXiv 2605.17062v4, preprint; at least 5.2 % for commercial models in arXiv 2406.10279, peer-reviewed: USENIX Security 2025); Claude Code's auto mode stopped 12.5 % (Haiku 5.5) and 9.1 % (Opus 5.5) of the risky installs of a 21-task study, against 100 % for a registry check placed before the command (arXiv 2612.23238, preprint); Claude Code alone fixed 59.6 % of real vulnerable-dependency upgrades, 77.5 % with a scanner, mostly by leaving a vulnerable version in place (arXiv 2610.17374, preprint written by the scanner's vendor). None of these studies tested this skill.
- Warnings:
  - Small repository: 17 stars, one main author (David A. Wheeler, of the OpenSSF), last commit on 2026-05-28.
  - Settings age fast: check the date at the top of references/ecosystems.md, and the tool's own documentation when a setting is refused.
  - A skill is read only if it is loaded: the cooldown written in the repository is the part that works without it.
