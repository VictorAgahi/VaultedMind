---
name: diagnosing-bugs
description: Diagnosis loop for hard bugs and performance regressions. Use when the user says "diagnose"/"debug this", or reports something broken/throwing/failing/slow.
tags: backend, debugging
---

# Diagnosing bugs

A discipline for hard bugs. Skip a phase only with an explicit reason. When exploring, read `GLOSSARY.md` if it exists and the ADRs of the area.

**Redact** every secret in the commands, outputs and artifacts you show (`<REDACTED>`). Build loops on env vars so credentials stay in the environment; from captured artifacts, quote only the lines that carry the signal. If redacted output is not enough, say so and ask.

## Phase 1: build a feedback loop

**This is the skill.** With a tight pass/fail signal that goes red on *this* bug, you will find the cause: bisection, hypotheses and instrumentation only consume it. Without one, staring at code will not save you. Spend disproportionate effort here; be creative, do not give up.

Ways to build one, roughly in this order:
1. Failing test at whatever seam reaches the bug (unit, integration, e2e).
2. HTTP script against a running dev server.
3. CLI run on a fixture, diffing stdout against a known-good snapshot.
4. Headless browser script (Playwright, Puppeteer) asserting on DOM, console, network.
5. Replay of a captured request, payload or event log through the code path in isolation.
6. Throwaway harness: a minimal subset of the system (one service, mocked deps) hitting the bug path in one call.
7. Property or fuzz loop for "sometimes wrong": 1000 random inputs.
8. Bisection harness: automate "boot at state X, check" for `git bisect run` between two known states.
9. Differential loop: same input through old and new version (or two configs), diff the outputs.
10. Last resort, a human must click: drive them with `scripts/hitl-loop.template.sh` so the loop stays structured.

Then tighten it like a product: faster (cache setup, narrow scope), sharper (assert the specific symptom, not "did not crash"), deterministic (pin time, seed RNG, isolate filesystem, freeze network). A 30-second flaky loop is barely better than none.

Non-deterministic bugs: the goal is a higher reproduction rate, not a clean repro. Loop the trigger 100 times, parallelize, add stress, narrow timing windows, inject sleeps, until the rate is debuggable (50% is, 1% is not).

No loop possible: stop and say so, list what you tried, and ask for access to an environment that reproduces it, a redacted artifact (HAR, log dump, core dump, timestamped recording), or permission for temporary production instrumentation. Do not hypothesize without a loop.

**Done when** you can name one command you have already run (show it and its redacted output) that is:
- [ ] red-capable: drives the real bug path and asserts the user's exact symptom, so it goes red on this bug and green once fixed;
- [ ] deterministic (or a pinned, high reproduction rate);
- [ ] fast: seconds, not minutes;
- [ ] agent-runnable unattended (a human only via the HITL script).

Reading code to build a theory before this command exists is the exact failure this skill prevents. No red-capable command, no Phase 2.

## Phase 2: reproduce and minimize

Run the loop and confirm: it shows the failure the **user** described, not a nearby one (wrong bug, wrong fix); it reproduces across runs; the exact symptom (message, wrong output, timing) is captured to verify the fix later.

Then shrink to the smallest scenario that still goes red: cut inputs, callers, config, data and steps one at a time, re-running after each cut. Done when every remaining element is load-bearing (removing any one turns it green). The minimal repro narrows Phase 3 and becomes the Phase 5 regression test.

## Phase 3: hypothesize

Generate 3 to 5 ranked hypotheses before testing any: a single one anchors on the first plausible idea. Each is falsifiable: "If X is the cause, changing Y makes the bug disappear / changing Z makes it worse." No prediction, no hypothesis.

Show the ranked list to the user before testing: they often re-rank instantly ("we just deployed a change to #3") or have ruled some out. Do not block on it if they are away.

## Phase 4: instrument

Each probe maps to a prediction from Phase 3; change one variable at a time. Prefer a debugger or REPL (one breakpoint beats ten logs), then targeted logs at the boundaries that separate hypotheses; never "log everything and grep". Tag every debug log with a unique prefix (`[DEBUG-a4f2]`) so cleanup is one grep.

Performance regressions: logs are usually the wrong tool. Take a baseline measurement (timing harness, profiler, query plan), then bisect. Measure first, fix second.

## Phase 5: fix and regression test

Write the regression test before the fix, but only at a **correct seam**: one that exercises the real bug pattern as it occurs at the call site. A too-shallow seam (single caller when the bug needs several, a unit test that cannot replicate the triggering chain) gives false confidence. No correct seam is itself the finding: note it, the architecture prevents locking the bug down.

With a correct seam:
1. Turn the minimal repro into a failing test there.
2. Watch it fail. If you forced the red by mutating code or a fixture, `diff` against a pristine copy to prove the mutation landed.
3. Apply the fix; watch it pass.
4. Re-run the Phase 1 loop on the original, un-minimized scenario.

## Phase 6: cleanup

- [ ] The original repro no longer reproduces (Phase 1 loop re-run)
- [ ] The regression test passes, or the missing seam is documented
- [ ] Every `[DEBUG-...]` log removed (grep the prefix)
- [ ] Throwaway prototypes deleted or moved to a clearly marked debug location
- [ ] The hypothesis that proved correct is stated in the commit or PR message
