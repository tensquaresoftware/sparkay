#!/usr/bin/env bash
# Local quality gate — same commands as the CI quality-gate / test jobs.
#
# Usage:
#   bash scripts/quality/run_quality_gate.sh
#   bash scripts/quality/run_quality_gate.sh --base origin/main
#
# Common scripts live next to this file under scripts/quality/.

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT=""
BASE=""
ALL=false

usage() {
  cat <<'EOF'
Usage: run_quality_gate.sh [options]

  --root DIR    Project root (default: git toplevel, else cwd)
  --base REF    Diff base (default: origin/main, else main, else HEAD~1)
                Missing base: first-import fallback (comments blocking)
  --all         Full-tree diagnostic for metrics / comments (exit 0 on those)
  -h, --help    Show this help
EOF
}

while [ $# -gt 0 ]; do
  case "$1" in
    --root)
      ROOT="$2"
      shift 2
      ;;
    --base)
      BASE="$2"
      shift 2
      ;;
    --all)
      ALL=true
      shift
      ;;
    -h | --help)
      usage
      exit 0
      ;;
    *)
      echo "Unknown option: $1" >&2
      usage >&2
      exit 2
      ;;
  esac
done

if [ -z "$ROOT" ]; then
  ROOT="$(git rev-parse --show-toplevel 2>/dev/null || pwd)"
fi
ROOT="$(cd "$ROOT" && pwd)"

resolve_common() {
  local name="$1"
  if [ -f "$SCRIPT_DIR/$name" ]; then
    echo "$SCRIPT_DIR/$name"
    return
  fi
  echo "Missing common gate script: $name" >&2
  exit 2
}

LINT_COMMENTS="$(resolve_common lint_comments.py)"
CHECK_PATHS="$(resolve_common check_machine_paths.py)"
LINT_TS="$SCRIPT_DIR/lint_touched.mjs"
CHECK_LAYERS="$SCRIPT_DIR/check_logic_imports.py"

if [ ! -f "$LINT_TS" ] || [ ! -f "$CHECK_LAYERS" ]; then
  echo "Missing mobile gate script next to run_quality_gate.sh" >&2
  exit 2
fi

if ! command -v node >/dev/null 2>&1; then
  echo "Missing dependency: node." >&2
  exit 2
fi

if ! command -v npm >/dev/null 2>&1; then
  echo "Missing dependency: npm." >&2
  exit 2
fi

if [ ! -d "$ROOT/node_modules/typescript" ]; then
  echo "Missing dependency: typescript." >&2
  echo "Install with: npm ci" >&2
  exit 2
fi

if [ -z "$BASE" ]; then
  if git -C "$ROOT" rev-parse --verify origin/main >/dev/null 2>&1; then
    BASE="origin/main"
  elif git -C "$ROOT" rev-parse --verify main >/dev/null 2>&1; then
    BASE="main"
  else
    BASE="HEAD~1"
  fi
fi

FIRST_IMPORT=false
if [ "$ALL" != true ] && ! git -C "$ROOT" rev-parse --verify "$BASE" >/dev/null 2>&1; then
  FIRST_IMPORT=true
fi

echo "== quality gate root: $ROOT =="
echo "== base: $BASE =="
echo "== node: $(node -v) =="
if [ "$FIRST_IMPORT" = true ]; then
  echo "== base not found — first-import fallback (comments blocking, metrics diagnostic) =="
fi

python3 "$CHECK_PATHS" --root "$ROOT"

if [ "$ALL" = true ] || [ "$FIRST_IMPORT" = true ]; then
  if [ "$ALL" = true ]; then
    python3 "$LINT_COMMENTS" --root "$ROOT" --all
  else
    python3 "$LINT_COMMENTS" --root "$ROOT" --base "$BASE"
  fi
  node "$LINT_TS" --root "$ROOT" --all
  python3 "$CHECK_LAYERS" --root "$ROOT" --all
else
  python3 "$LINT_COMMENTS" --root "$ROOT" --base "$BASE"
  node "$LINT_TS" --root "$ROOT" --base "$BASE"
  python3 "$CHECK_LAYERS" --root "$ROOT" --base "$BASE"
fi

(
  cd "$ROOT"
  npm run lint
  npm run typecheck
  npm test -- --watchAll=false
)

echo
echo "Quality gate OK."
