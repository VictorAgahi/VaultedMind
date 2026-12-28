#!/usr/bin/env python3
# PostToolUse Edit|Write: local syntax check. Silent when all is well.
import ast, json, os, shutil, subprocess, sys
if os.environ.get("SKILLS_HOOKS_OFF") == "1" or os.environ.get("SKILLS_HOOK_EDIT_CHECK") == "0": sys.exit(0)
try:
    p = json.load(sys.stdin).get("tool_input", {}).get("file_path", "")
    ext, err = os.path.splitext(p)[1].lower(), ""
    if not os.path.isfile(p) or os.path.getsize(p) > 2_000_000: sys.exit(0)
    if ext == ".py":
        try: ast.parse(open(p, encoding="utf-8", errors="replace").read(), p)
        except SyntaxError as e: err = f"{p}:{e.lineno}: {e.msg}"
    elif ext == ".json":
        try: json.load(open(p, encoding="utf-8"))
        except ValueError as e: err = f"{p}: {e}"
    else:
        cmd = {".sh": ["bash", "-n", p], ".js": ["node", "--check", p], ".mjs": ["node", "--check", p],
               ".cjs": ["node", "--check", p]}.get(ext)
        if cmd and shutil.which(cmd[0]):
            r = subprocess.run(cmd, capture_output=True, text=True, timeout=10)
            if r.returncode: err = (r.stderr or r.stdout).strip()[:600]
    if err:
        print(json.dumps({"decision": "block", "reason": "Syntax error after edit: " + err}))
except Exception:
    pass
sys.exit(0)
