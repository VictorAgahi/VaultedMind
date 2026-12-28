---
name: okf-bundle
description: Create or extend a project's knowledge base in Open Knowledge Format (OKF v0.3, Google Cloud) in .claude/knowledge - root index, documents with a typed header, links, log. Use when documenting a project for agents.
tags: general, knowledge
---

# A project's OKF bundle

A bundle = a folder of Markdown files with a YAML header (OKF v0.3). Location: `.claude/knowledge/`. Normative source: https://github.com/open-knowledge-format/open-knowledge-format (`SPEC.md`, checked at commit `527e81a`, 2026-11-18). The old repo `GoogleCloudPlatform/open-knowledge-format` is deprecated (v0.2) and the `okf/` folder of `GoogleCloudPlatform/knowledge-catalog` is frozen at v0.2: do not rely on them.

- **Root `index.md`**: header `okf_version: "0.3"` (quoted string), `title`, `description` (one sentence: scope and when to use it), `license` (SPDX, e.g. `UNLICENSED`). Body: `# Title` sections and entries `* [Title](/path.md) - concept description`.
- **Subfolder `index.md`** and **`log.md`**: reserved files, **without frontmatter** (never concepts).
- **`log.md`**: `# Title`, then `## YYYY-MM-DD` sections (most recent first), entries `* **Update**: text`.
- **Concept**: a `.md` with a header containing **`type`** (the only required field; otherwise the file is ignored). Optional: `title`, `description` (feeds the indexes), `tags`, `resource`, `generated: { by: <producer>/<version>, at: "<RFC 3339>" }` (replaces `timestamp` since v0.2), `verified`, `status`, `superseded_by`, `stale_after`. Actors: `<producer>/<version>` for a tool, `human:<id>` for a person. Custom keys: `x-` prefix.
- **Links**: plain Markdown; `/path.md` starts at the bundle root, a path without `/` starts at the file's folder.
- One fact = one short document; the long truth stays in the project's docs. No secrets, ever.

Start: copy `templates/okf-bundle/`, adapt, then `python3 .claude/skills/learn/scripts/evolve.py check`.
