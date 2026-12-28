---
name: secrets-hygiene
description: Zero-secret rules for any project - never print, commit or pass as a visible argument a token, password or key; use sops + age or the project's secret manager. Use before handling a credential, a .env or a state.
tags: general, security
---

# Zero secrets

- Never in the repo, the output, a commit, a log, a URL or a visible command argument (`ps`).
- Storage: `*.sops.*` files (sops + age) or the project's secret manager; `.gitignore` covers `.env`, `*.tfstate*`, keys, `*.dec.*`.
- Read without printing: `sops -d --extract '["KEY"]' file | command`; `--extract` writes no trailing newline.
- Create without printing: generate the value, encrypt it through a pipe (`sops -e --filename-override <path> /dev/stdin`), check only the key names and the length.
- The user enters the secrets they own; the agent does not invent any for a third-party service.
- A value printed by mistake is considered compromised: rotate it.
- Rotation: the old value must be rejected and the new one accepted before concluding.
