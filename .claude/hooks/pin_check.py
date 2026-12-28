#!/usr/bin/env python3
# PostToolUse Edit|Write: flags unpinned versions in the edited file. Never blocks: adds context for the model.
# Workflows: `uses:` without a 40-hex SHA. Dockerfiles: `FROM` without @sha256. YAML: `image: name:tag` without a
# digest, or `:latest`. Silent when the file is clean or not concerned. Switch: SKILLS_HOOK_PIN_CHECK=0.
import json, os, re, sys
if os.environ.get("SKILLS_HOOKS_OFF") == "1" or os.environ.get("SKILLS_HOOK_PIN_CHECK") == "0": sys.exit(0)
USES = re.compile(r"^\s*-?\s*uses:\s*['\"]?([^\s'\"#]+)")
FROM = re.compile(r"^\s*FROM\s+(?:--platform=\S+\s+)?(\S+)", re.I)
IMAGE = re.compile(r"^\s*-?\s*image:\s*['\"]?([^\s'\"#]+)")
try:
    p = json.load(sys.stdin).get("tool_input", {}).get("file_path", "")
    if not os.path.isfile(p) or os.path.getsize(p) > 1_000_000: sys.exit(0)
    name, norm = os.path.basename(p), p.replace(os.sep, "/")
    workflow = "/.github/workflows/" in norm and name.endswith((".yml", ".yaml"))
    docker = name == "Dockerfile" or name.startswith("Dockerfile.") or name.endswith(".Dockerfile")
    yaml = name.endswith((".yml", ".yaml"))
    if not (workflow or docker or yaml): sys.exit(0)
    issues, stages = [], set()
    for n, line in enumerate(open(p, encoding="utf-8", errors="replace"), 1):
        if line.lstrip().startswith("#"): continue
        if workflow and (m := USES.match(line)):
            ref = m.group(1)
            if not ref.startswith(("./", "docker://")) and not re.search(r"@[0-9a-f]{40}$", ref):
                issues.append(f"{n}: action not pinned by SHA: {ref}")
        elif docker and (m := FROM.match(line)):
            img = m.group(1)
            alias = re.search(r"\bAS\s+(\S+)", line, re.I)
            if img.lower() != "scratch" and img not in stages and "$" not in img and "@sha256:" not in img:
                issues.append(f"{n}: base image without digest: {img}")
            if alias: stages.add(alias.group(1))
        elif yaml and not workflow and (m := IMAGE.match(line)):
            img = m.group(1)
            if "<%" in img or "${" in img or "{{" in img: continue
            tag = img.rsplit("/", 1)[-1]
            if tag.endswith(":latest"):
                issues.append(f"{n}: floating tag: {img}")
            elif ":" in tag and "@sha256:" not in img:
                issues.append(f"{n}: image tag without digest: {img}")
    if issues:
        msg = (f"pin_check: {p} has unpinned versions (pin by SHA or tag@sha256, then let Renovate bump them). "
               "Ignore if intentional and documented:\n" + "\n".join(issues[:15]))
        print(json.dumps({"hookSpecificOutput": {"hookEventName": "PostToolUse", "additionalContext": msg}}))
except Exception:
    pass
sys.exit(0)
