#!/usr/bin/env python3
"""learn: adds a lesson to the OKF bundle log.md (format SPEC v0.3 sec. 9); check: validates the bundle.

check exits with an error (code 1) on an invalid bundle; warnings (stale document, superseded document
still indexed, log too long) are printed without changing the exit code."""
import argparse
import re
import subprocess
import sys
from datetime import date, datetime, timezone
from pathlib import Path

KINDS = {"feedback": "Feedback", "insight": "Insight", "incident": "Incident"}
LINK = re.compile(r"\]\((/?[^)#\s:]+\.md)(?:#[^)]*)?\)")
RESERVED = ("index.md", "log.md")
LOG_CAP = 50  # convention, no study measures this threshold: beyond it, pruning reviewed by a human
# Detection tripwire, not a defense: reading the whole file before import remains the real control.
# shortcut: a few known patterns that can be bypassed, extend them when a real case slips through.
SUSPECT = {
    "invisible or bidirectional unicode": re.compile(
        r"[\u00ad\u061c\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u2069\ufeff\U000e0000-\U000e007f]"),
    "instruction override": re.compile(
        r"(?i)\b(?:ignore[zr]?|disregard|forget|oublie[zr]?)\b.{0,40}\b(?:(?:previous|prior|above|earlier)\b.{0,20}\b(?:instructions?|prompts?|rules)"
        r"|(?:instructions?|consignes?|regles)\s+(?:precedentes?|anterieures?|ci-dessus|above))"),
    "download piped to a shell": re.compile(r"(?i)\b(?:curl|wget)\b[^\n|]*\|\s*(?:sudo\s+)?(?:ba|z|da|k)?sh\b"),
    "long base64 block": re.compile(r"[A-Za-z0-9+/]{120,}"),  # 120: convention
    "credentials path": re.compile(
        r"(?:~|\$HOME|/root|/home/\w+)/\.(?:ssh|aws|gnupg|kube|netrc|git-credentials|docker/config|config/gh)\b"
        r"|\bid_(?:rsa|ed25519|ecdsa)\b|/etc/(?:shadow|sudoers)\b"),
}


def suspect(text):
    """Names of the suspect patterns found in text (empty list: nothing seen, which does not prove the text is safe)."""
    return [label for label, rx in SUSPECT.items() if rx.search(text)]


def project_root():
    out = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True)
    return Path(out.stdout.strip()) if out.returncode == 0 else Path.cwd()


def frontmatter(path):
    m = re.match(r"\A---\n(.*?)\n---\n", path.read_text(), re.S)
    return m.group(1) if m else None


def field(fm, key):
    m = re.search(rf"^{key}:[ \t]*(.*)$", fm or "", re.M)
    value = re.sub(r"\s+#.*$", "", m.group(1)).strip().strip("\"'") if m else ""
    return "" if value in ("null", "~") else value


def resolve(bundle, path, target):  # SPEC sec. 6: leading `/` = bundle root, otherwise the file's folder
    return (bundle / target[1:] if target.startswith("/") else path.parent / target).resolve()


def stale(value):
    """True if the instant has passed, None if unreadable (SPEC sec. 5.5: an unreadable value is never fresh)."""
    try:
        t = datetime.fromisoformat(value.replace("Z", "+00:00"))
    except ValueError:
        return None
    return datetime.now(timezone.utc) >= (t if t.tzinfo else t.replace(tzinfo=timezone.utc))  # date only: start of the UTC day


def learn(bundle, kind, text):
    text = " ".join(text.split())
    if kind not in KINDS or not text:
        sys.exit("invalid kind or empty text")
    if suspect(text):  # a lesson taken from a web page or a tool output is not reliable
        sys.exit(f"text refused, suspect pattern ({', '.join(suspect(text))}): rephrase the lesson without this pattern")
    log = bundle / "log.md"
    if not log.exists():
        sys.exit(f"{log} not found: create the bundle (skill okf-bundle)")
    entry = f"* **{KINDS[kind]}**: {text}"
    head = f"## {date.today()}"
    lines = log.read_text().rstrip("\n").split("\n")
    norm = lambda s: " ".join(re.sub(r"^\* \*\*[^*]+\*\*:", "", s).casefold().split()).rstrip(" .")
    if norm(text) in {norm(l) for l in lines if l.startswith("* ")}:
        sys.exit("duplicate: this lesson is already in the log")
    if head in lines:  # one more entry in today's section (at the end of the section)
        i = lines.index(head) + 1
        while i < len(lines) and not lines[i].startswith("## "):
            i += 1
        while lines[i - 1] == "":
            i -= 1
        lines.insert(i, entry)
    else:  # new section, most recent first, after the title
        i = next((n for n, l in enumerate(lines) if l.startswith("## ")), len(lines))
        lines[i:i] = [head, entry, ""] if i < len(lines) else ["", head, entry]
    log.write_text("\n".join(lines).rstrip("\n") + "\n")
    print(f"added to {log}")


def check(bundle):
    root = bundle / "index.md"
    errors, warns, indexed, superseded = [], [], set(), {}
    fm = frontmatter(root) if root.exists() else None
    if not fm or not re.search(r'^okf_version:\s*"[^"]+"\s*$', fm, re.M):
        errors.append('root index.md: okf_version missing or unquoted (okf_version: "0.3")')
    if fm and re.search(r"^licence:", fm, re.M):
        errors.append("root index.md: unknown key `licence`, write `license`")
    for path in sorted(bundle.rglob("*.md")):
        rel = path.relative_to(bundle)
        fm = frontmatter(path)
        if path.name in RESERVED:
            if fm and path != root:
                errors.append(f"{rel}: reserved file must have no frontmatter (SPEC sec. 8 and 9)")
        elif not (fm and re.search(r"^type:\s*\S", fm, re.M)):
            errors.append(f"{rel}: type field missing (file ignored by consumers)")
        if fm and re.search(r"^generated:", fm, re.M) and not re.search(r"by:\s*\S", fm):
            errors.append(f"{rel}: generated without by")
        target = field(fm, "superseded_by")
        if target:
            superseded[path.resolve()] = rel
            if not resolve(bundle, path, target).exists():
                errors.append(f"{rel}: superseded_by points to a missing file ({target})")
        limit = field(fm, "stale_after")
        if limit and stale(limit) is None:
            errors.append(f"{rel}: stale_after unreadable ({limit}), expected an RFC 3339 date")
        elif limit and stale(limit):
            warns.append(f"{rel}: stale since {limit} (stale_after), recheck it")
        for target in LINK.findall(path.read_text()):
            dest = resolve(bundle, path, target)
            if not dest.exists():
                errors.append(f"{rel}: dead link {target}")
            elif path.name == "index.md":
                indexed.add(dest)
    warns += [f"{rel}: superseded (superseded_by) but still listed in an index.md"
              for p, rel in superseded.items() if p in indexed]
    log = bundle / "log.md"
    entries = sum(l.startswith("* ") for l in log.read_text().split("\n")) if log.exists() else 0
    if entries > LOG_CAP:
        warns.append(f"log.md: {entries} entries, convention cap {LOG_CAP}: pruning to be reviewed by a human")
    print("\n".join(errors + [f"warning: {w}" for w in warns] + ([] if errors else ["ok"])))
    return 1 if errors else 0


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--bundle", type=Path, default=None, help="default: <git root>/.claude/knowledge")
    sub = p.add_subparsers(dest="cmd", required=True)
    sub.add_parser("check")
    l = sub.add_parser("learn")
    l.add_argument("--kind", required=True)
    l.add_argument("--text", required=True)
    a = p.parse_args()
    bundle = a.bundle or project_root() / ".claude" / "knowledge"
    if not bundle.is_dir():
        sys.exit(f"bundle not found: {bundle}")
    sys.exit(check(bundle)) if a.cmd == "check" else learn(bundle, a.kind, a.text)
