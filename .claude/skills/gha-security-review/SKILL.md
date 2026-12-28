---
name: gha-security-review
description: 'GitHub Actions security review for workflow exploitation vulnerabilities. Use when asked to "review GitHub Actions", "audit workflows", "check CI security", "GHA security", "workflow security review", or review .github/workflows/ for pwn requests, expression injection, credential theft, and supply chain attacks. Exploitation-focused with concrete PoC scenarios.'
tags: security, process
allowed-tools: Read Grep Glob
---

<!-- Attack patterns from the HackerBot Claw campaign analysis by StepSecurity (2025): https://www.stepsecurity.io/blog/hackerbot-claw-github-actions-exploitation -->

# GitHub Actions security review

Find exploitable vulnerabilities in workflows. Every finding carries a concrete exploitation scenario: if you cannot build the attack, do not report it. If no check produces a finding, report zero findings; never invent one.

**Scope**: `.github/workflows/*.yml`, `action.yml`/`action.yaml`, `.github/actions/*/action.yml`, and files workflows load (`CLAUDE.md`, `AGENTS.md`, `Makefile`, scripts under `.github/`). Trace into the codebase as needed. Workflows of other repositories and GitHub App permissions: only note them.

**Threat model**: an external attacker without write access. They can open fork PRs, issues and comments; they cannot push, nor trigger `workflow_dispatch` or manual workflows. So do not flag `workflow_dispatch` input injection, injection in `push`-only workflows on protected branches, `workflow_call` inputs whose callers are all internal, or secrets in `workflow_dispatch`/`schedule`-only workflows.

**Confidence**: report HIGH (full attack path traced, confirmed) and MEDIUM (path partly confirmed, "needs verification"); never LOW (theoretical or mitigated elsewhere). A HIGH finding names all five: entry point (fork PR, comment, branch name...), payload (the actual input), execution mechanism, impact (token theft, code execution, repo write), PoC steps. Missing one: MEDIUM.

## Step 1: classify triggers, check, load only the matching reference

| Trigger or pattern | Check | Reference |
|---|---|---|
| `pull_request_target` | Checks out fork code (`actions/checkout` with `ref:` to the PR head), runs local actions from the fork, or a `run:` executes PR code | `references/pwn-request.md` |
| `${{ }}` in `run:` | Every `${{ }}` in every `run:` of an externally triggerable workflow; the value is attacker-controlled (PR title, branch name, comment body; not IDs, SHAs, repo names) | `references/expression-injection.md` |
| `issue_comment` commands | `author_association` check present? Can any user trigger it? Injectable expressions in the handler? | `references/comment-triggered-commands.md` |
| PATs, deploy keys, elevated credentials | Reachable by untrusted code? Blast radius of each secret, long-lived tokens | `references/credential-escalation.md` |
| PR checkout plus config loading | Loads `CLAUDE.md`, `AGENTS.md`, `.cursorrules`, `Makefile` or scripts from the PR | `references/ai-prompt-injection-via-ci.md` |
| Third-party actions | Pinned to a full SHA? Flag only third-party actions and reusable workflows, and only in jobs with secrets, OIDC, a write token, release, deploy, package or signing power | `references/supply-chain.md` |
| `permissions:`, secrets | Minimal permissions, properly scoped secrets | `references/permissions-and-secrets.md` |
| Self-hosted runners, cache, artifacts | Poisoning and persistence across runs | `references/runner-infrastructure.md` |
| Any confirmed finding | Compare with real attacks | `references/real-world-attacks.md` |

## Safe patterns (do not flag)

| Pattern | Why |
|---|---|
| `pull_request_target` without checkout of fork code | Never runs attacker code |
| `github.event.pull_request.number`, `github.repository`, `github.repository_owner`, `secrets.*` in `run:` | Numeric or owner-controlled; secrets are not an injection vector |
| `${{ }}` in `if:`, `with:`, job or step `env:` | Evaluated by the Actions runtime, not the shell |
| Third-party actions pinned to a full SHA | Immutable |
| First-party `actions/*`, `github/*` on version tags; same-repo `./.github/actions/...` | Outside the third-party pinning policy (still review pwn requests) |
| `pull_request` (not `_target`) | Fork context, read-only token |
| Anything only reachable via `workflow_dispatch`, `schedule` or `push` to protected branches | Needs write access |

## Step 2: validate before reporting

1. Read the full workflow, not grep output.
2. Trace the trigger and the `if:` conditions that gate it.
3. Confirm the expression sits in a `run:` block, or the checkout really brings fork code.
4. Confirm an external attacker sets the value.
5. Check mitigations: env var wrapping, `author_association`, restricted permissions, SHA pinning.

A broken link: MEDIUM or drop it.

## Step 3: report

````markdown
## GitHub Actions Security Review

### Findings

#### [GHA-001] [Title] (Severity: Critical/High/Medium)
- **Workflow**: `.github/workflows/release.yml:15`
- **Trigger**: `pull_request_target`
- **Confidence**: HIGH, confirmed through attack path tracing
- **Exploitation Scenario**:
  1. [Step-by-step attack]
- **Impact**: [What attacker gains]
- **Fix**: [Code that fixes the issue]

### Needs Verification
[MEDIUM items and what to verify]

### Reviewed and Cleared
[Workflows reviewed and confirmed safe]
````

No findings: "No exploitable vulnerabilities identified. All workflows reviewed and cleared."
