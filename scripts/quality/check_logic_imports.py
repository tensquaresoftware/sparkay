#!/usr/bin/env python3
"""Fail if mobile logic imports UI packages or UI paths.

Usage:
  python3 check_logic_imports.py
  python3 check_logic_imports.py --all
"""

from __future__ import annotations

import argparse
import json
import os
import re
import subprocess
import sys
from pathlib import Path

DEFAULTS = {
    "logic_roots": ["src/core/", "core/"],
    "ui_path_prefixes": [
        "src/app/",
        "src/components/",
        "src/screens/",
        "src/ui/",
        "src/hooks/",
        "app/",
    ],
    "ui_packages": [
        "react",
        "react-dom",
        "react-native",
        "expo",
        "expo-router",
        "expo-status-bar",
    ],
}

# Product persistence / locale packages used by logic. Every other expo-* import stays UI.
LOGIC_ALLOWED_EXPO_PACKAGES = {"expo-sqlite", "expo-localization"}
SOURCE_SUFFIXES = {".ts", ".tsx", ".js", ".jsx"}
IMPORT_RE = re.compile(
    r"""(?x)
    (?:import|export)\s+(?:type\s+)?(?:[^'"\n;]+?\s+from\s+)?['"]([^'"]+)['"]
    | require\(\s*['"]([^'"]+)['"]\s*\)
    | import\(\s*['"]([^'"]+)['"]\s*\)
    """
)


def load_config(root: Path) -> dict:
    cfg = dict(DEFAULTS)
    path = root / "quality-gate.json"
    if path.is_file():
        cfg.update(json.loads(path.read_text(encoding="utf-8")))
    return cfg


def git_lines(root: Path, command: list[str]) -> list[str]:
    try:
        out = subprocess.check_output(
            command, cwd=root, text=True, stderr=subprocess.DEVNULL
        ).strip()
    except (subprocess.CalledProcessError, FileNotFoundError):
        return []
    return [line for line in out.splitlines() if line]


def is_logic_file(rel: str, cfg: dict) -> bool:
    norm = rel.replace("\\", "/")
    return any(norm.startswith(prefix) for prefix in cfg.get("logic_roots", [])) and Path(
        norm
    ).suffix.lower() in SOURCE_SUFFIXES


def collect_logic_files(root: Path, cfg: dict, *, all_files: bool, base: str) -> list[str]:
    if all_files or not git_lines(root, ["git", "rev-parse", "--is-inside-work-tree"]):
        found: list[str] = []
        for prefix in cfg.get("logic_roots", []):
            target = root / prefix.rstrip("/")
            if not target.exists():
                continue
            if target.is_file():
                rel = str(target.relative_to(root)).replace("\\", "/")
                if is_logic_file(rel, cfg):
                    found.append(rel)
                continue
            for path in target.rglob("*"):
                if not path.is_file():
                    continue
                rel = str(path.relative_to(root)).replace("\\", "/")
                if is_logic_file(rel, cfg):
                    found.append(rel)
        return sorted(found)

    names: set[str] = set()
    names.update(git_lines(root, ["git", "diff", "--name-only", "--diff-filter=ACMR", "HEAD"]))
    names.update(git_lines(root, ["git", "diff", "--name-only", "--diff-filter=ACMR", "--cached"]))
    names.update(git_lines(root, ["git", "ls-files", "--others", "--exclude-standard"]))
    if git_lines(root, ["git", "rev-parse", "--verify", base]):
        names.update(
            git_lines(root, ["git", "diff", "--name-only", "--diff-filter=ACMR", f"{base}...HEAD"])
        )
    return sorted(n for n in names if is_logic_file(n, cfg) and (root / n).is_file())


def imported_specs(text: str) -> list[tuple[int, str]]:
    found: list[tuple[int, str]] = []
    for index, line in enumerate(text.splitlines(), start=1):
        stripped = line.strip()
        if stripped.startswith("//"):
            continue
        for match in IMPORT_RE.finditer(line):
            spec = next(group for group in match.groups() if group)
            found.append((index, spec))
    return found


def normalize_alias(spec: str) -> str:
    if spec.startswith("@/"):
        return "src/" + spec[2:]
    return spec


def resolve_relative(file_rel: str, spec: str) -> str:
    base = str(Path(file_rel).parent).replace("\\", "/")
    joined = os.path.normpath(f"{base}/{spec}").replace("\\", "/")
    return joined


def is_allowed_logic_package(spec: str) -> bool:
    return any(
        spec == allowed or spec.startswith(f"{allowed}/")
        for allowed in LOGIC_ALLOWED_EXPO_PACKAGES
    )


def is_ui_package(spec: str, packages: list[str]) -> bool:
    if is_allowed_logic_package(spec):
        return False
    if spec.startswith("react-native") or spec.startswith("react-dom"):
        return True
    if spec == "react" or spec.startswith("react/"):
        return True
    if spec == "expo" or spec.startswith("expo/") or spec.startswith("expo-") or spec.startswith("@expo/"):
        return True
    if spec.startswith("@react-navigation/"):
        return True
    return spec in packages


def is_ui_path(resolved: str, prefixes: list[str]) -> bool:
    norm = resolved.replace("\\", "/").lstrip("./")
    return any(norm.startswith(prefix) or f"/{prefix}" in f"/{norm}" for prefix in prefixes)


def analyse_file(root: Path, rel: str, cfg: dict) -> list[str]:
    text = (root / rel).read_text(encoding="utf-8", errors="replace")
    packages = list(cfg.get("ui_packages", []))
    prefixes = list(cfg.get("ui_path_prefixes", []))
    findings: list[str] = []
    for lineno, spec in imported_specs(text):
        aliased = normalize_alias(spec)
        if spec.startswith(".") or aliased.startswith("src/"):
            resolved = aliased if aliased.startswith("src/") else resolve_relative(rel, spec)
            if is_ui_path(resolved, prefixes):
                findings.append(f"{rel}:{lineno}: logic imports UI ({spec})")
            continue
        if is_ui_package(spec, packages):
            findings.append(f"{rel}:{lineno}: logic imports UI package ({spec})")
    return findings


def main() -> int:
    parser = argparse.ArgumentParser(description="Logic must not import UI")
    parser.add_argument("--root", default=".")
    parser.add_argument("--base", default="origin/main")
    parser.add_argument("--all", action="store_true")
    args = parser.parse_args()
    root = Path(args.root).resolve()
    cfg = load_config(root)

    if not cfg.get("logic_roots"):
        print("Logic import gate skipped (no logic roots).")
        return 0

    files = collect_logic_files(root, cfg, all_files=args.all, base=args.base)
    print(f"Logic import gate — {len(files)} file(s)")
    findings: list[str] = []
    for rel in files:
        findings.extend(analyse_file(root, rel, cfg))

    if not findings:
        print("Logic import gate OK.")
        return 0
    for item in findings:
        print(f"  {item}")
    print(
        "Logic import gate FAILED — logic must not import UI.",
        file=sys.stderr,
    )
    return 1


if __name__ == "__main__":
    sys.exit(main())
